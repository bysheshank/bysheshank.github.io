"""Dependency-free security regression checks for this static portfolio."""
from html.parser import HTMLParser
from pathlib import Path
import re
import sys
from urllib.parse import urlsplit
from integrity import asset_attributes

ROOT = Path(__file__).resolve().parents[1]
ERRORS = []
PATTERNS = {
    "private key": re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----"),
    "GitHub credential": re.compile(r"\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b"),
    "AWS access key": re.compile(r"\b(?:AKIA|ASIA)[A-Z0-9]{16}\b"),
    "Google API key": re.compile(r"\bAIza[A-Za-z0-9_-]{35}\b"),
    "Stripe secret key": re.compile(r"\bsk_(?:live|test)_[A-Za-z0-9]{20,}\b"),
    "literal credential": re.compile(r'''(?i)\b(?:password|api[_-]?secret|client[_-]?secret|access[_-]?token)\s*[:=]\s*["'][^"'\s]{12,}["']'''),
}

# Changes to the approved network destinations require a deliberate review.
GTM = "https://www.googletagmanager.com"
GA = "https://*.google-analytics.com"
DENY = "'none'"
LOCAL = "'self'"
common = {
    "default-src": DENY, "base-uri": DENY, "object-src": DENY,
    "form-action": DENY, "style-src": LOCAL, "frame-src": DENY,
    "upgrade-insecure-requests": "",
}
policies = {
    "index.html": dict(common, **{
        "script-src": f"{LOCAL} {GTM}/gtag/", "script-src-attr": DENY,
        "style-src-attr": DENY, "font-src": LOCAL, "media-src": LOCAL,
        "img-src": f"{LOCAL} {GA} {GTM}", "manifest-src": LOCAL,
        "connect-src": f"{GA} {GTM} https://*.google.com",
        "child-src": DENY, "worker-src": DENY,
    }),
    "privacy.html": dict(common, **{"font-src": LOCAL, "img-src": LOCAL}),
    "tests/responsive.html": dict(common, **{"script-src": LOCAL, "frame-src": LOCAL}),
}
expected = {
    "index.html": ["main.css", "projects.js", "main.js", "studio.css", "recognition.css",
                   "desk.css", "recognition.js", "studio.js", "exhibits.js", "desk.js", "analytics.js"],
    "privacy.html": ["privacy.css"],
    "tests/responsive.html": ["responsive.css", "responsive.js"],
}

class Page(HTMLParser):
    def __init__(self, name):
        super().__init__()
        self.name = name
        self.csp = None
        self.referrer = None
        self.assets = []

    def error(self, reason):
        ERRORS.append(f"{self.name}:{self.getpos()[0]}: {reason}")

    def handle_starttag(self, tag, attributes):
        a = {k: v or "" for k, v in attributes}
        if len(a) != len(attributes):
            self.error("duplicate attribute")
        if tag == "meta":
            header = a.get("http-equiv", "").lower()
            if header == "content-security-policy":
                if self.csp is not None:
                    self.error("duplicate CSP")
                parts = [x.strip().split() for x in a.get("content", "").split(";") if x.strip()]
                self.csp = {p[0]: " ".join(p[1:]) for p in parts}
                if len(parts) != len(self.csp):
                    self.error("duplicate CSP directive")
            elif header:
                self.error("unexpected HTTP equivalent")
            if a.get("name", "").lower() == "referrer":
                self.referrer = a.get("content")
        if tag in ("script", "link", "body", "img") and self.csp is None:
            self.error("CSP must precede resources")
        if tag == "script":
            if "src" in a:
                self.asset(a["src"], "js", a)
            elif a.get("type") != "application/ld+json":
                self.error("inline executable script")
        if tag == "link" and "stylesheet" in a.get("rel", "").lower().split():
            self.asset(a.get("href", ""), "css", a)
        if "style" in a or any(k.startswith("on") for k in a):
            self.error("inline style or event handler")
        if a.get("target", "").lower() == "_blank" and not {"noopener", "noreferrer"} <= set(a.get("rel", "").split()):
            self.error("unprotected new tab")
        if tag in ("object", "embed", "form", "style", "base") or (tag == "iframe" and self.name != "tests/responsive.html"):
            self.error("unexpected " + tag)
        for attr in ("href", "src", "action", "xlink:href", "poster"):
            url = a.get(attr, "").strip()
            parsed = urlsplit(url)
            if parsed.scheme not in ("", "https", "mailto", "tel") or url.startswith("//") or "\\" in url:
                self.error(f"unapproved URL type in {attr}")
            if parsed.hostname and parsed.hostname not in {
                "bysheshank.github.io", "wa.me", "www.linkedin.com",
                "docs.github.com", "policies.google.com"
            }:
                self.error("unexpected destination, review before adding")

    def asset(self, url, ext, attributes):
        item = urlsplit(url)
        if not re.fullmatch(r"\./[A-Za-z0-9_-]+\." + ext, item.path) or item.netloc or item.scheme:
            self.error("unapproved asset path")
            return
        path = (ROOT / self.name).parent / item.path
        self.assets.append(path.name)
        if not path.is_file():
            self.error("missing asset " + path.name)
            return
        version, digest = asset_attributes(path)
        if attributes.get("integrity") != digest or item.query != "v=" + version:
            self.error(f"{path.name} integrity mismatch. Review changes, then run python3 scripts/integrity.py")

for path in ROOT.rglob("*"):
    if ".git" in path.parts or "__pycache__" in path.parts:
        continue
    name = path.relative_to(ROOT).as_posix()
    if path.is_symlink():
        ERRORS.append(f"{name}: unexpected symlink")
        continue
    if not path.is_file() or path == Path(__file__):
        continue
    if path.name.startswith(".env") or path.name in ("id_rsa", "id_ed25519", ".netrc", ".npmrc") or path.suffix.lower() in (".pem", ".key", ".p12", ".pfx", ".kdbx"):
        ERRORS.append(f"{name}: possible credential file")
    if path.suffix.lower() not in (".js", ".html", ".htm", ".css", ".svg", ".json", ".xml", ".yml", ".yaml", ".md", ".txt", ".py", ".mjs", ".cjs", ".vcf", ".toml", ".sh"):
        continue
    text = path.read_text(errors="replace")
    for label, pattern in PATTERNS.items():
        if pattern.search(text):
            ERRORS.append(f"{name}: possible {label}")
    if path.suffix.lower() in (".js", ".mjs", ".cjs") and re.search(
        r"\beval\s*\(|\bnew\s+Function\s*\(|\.(?:innerHTML|outerHTML|cssText)\s*[+]?=|\.insertAdjacentHTML\s*\(|document\.write(?:ln)?\s*\(", text):
        ERRORS.append(f"{name}: unsafe dynamic code or markup sink")
    if path.suffix.lower() in (".htm", ".html") and name not in policies:
        ERRORS.append(f"{name}: page needs a security policy and check")

for name, policy in policies.items():
    page = Page(name)
    page.feed((ROOT / name).read_text(encoding="utf-8"))
    page.close()
    if page.csp != policy or page.referrer not in {"no-referrer", "strict-origin"}:
        ERRORS.append(f"{name}: unexpected content or referrer policy")
    if page.assets != expected[name]:
        ERRORS.append(f"{name}: unexpected or missing scripts/styles")

if ERRORS:
    sys.exit("\n".join(ERRORS))
print("PASS: policies, resource integrity, approved sources, external links and credential patterns.")
