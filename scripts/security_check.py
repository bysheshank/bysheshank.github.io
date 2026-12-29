"""Dependency-free security regression checks for this static portfolio."""
from html.parser import HTMLParser
from pathlib import Path
import re
import sys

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
class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(); self.path = path; self.csp = ""; self.script = False
    def handle_starttag(self, tag, attributes):
        a = dict(attributes)
        if tag == "meta" and a.get("http-equiv", "").lower() == "content-security-policy":
            self.csp = a.get("content", "")
        if tag == "script":
            src = a.get("src", "")
            if src and not re.fullmatch(r"\./[\w./-]+\.js(?:\?[\w=.-]+)?", src):
                ERRORS.append(f"{self.path}: unapproved script source")
            if not src and a.get("type") != "application/ld+json":
                ERRORS.append(f"{self.path}: inline executable script")
        if any(k.startswith("on") for k in a):
            ERRORS.append(f"{self.path}: inline event handler")
        if a.get("target") == "_blank" and "noopener" not in a.get("rel", "").split():
            ERRORS.append(f"{self.path}: unsafe new tab")
        if tag in ("iframe", "object", "embed"):
            ERRORS.append(f"{self.path}: unexpected embedded content")
        for attr in ("href", "src", "action"):
            value = a.get(attr) or ""
            if value.strip().lower().startswith(("javascript:", "http://")):
                ERRORS.append(f"{self.path}: insecure {attr}")

for name in ("index.html", "privacy.html"):
    page = Page(name)
    page.feed((ROOT / name).read_text())
    directives = {x.split()[0]: x.split()[1:] for x in page.csp.split(";") if x.strip()}
    scripts = directives.get("script-src", directives.get("default-src", []))
    if any(x in scripts for x in ("'unsafe-inline'", "'unsafe-eval'", "*", "https:", "http:")):
        ERRORS.append(f"{name}: overly permissive script policy")
    for d in ("default-src", "object-src", "base-uri", "form-action", "frame-src"):
        if directives.get(d) != ["'none'"]:
            ERRORS.append(f"{name}: missing restrictive {d}")
    if name == "index.html" and set(scripts) != {"'self'", "https://www.googletagmanager.com/gtag/"}:
        ERRORS.append(f"{name}: unexpected script allowlist")

for path in ROOT.rglob("*"):
    if not path.is_file() or path == Path(__file__) or ".git" in path.parts:
        continue
    if path.name in (".env", ".env.local", "id_rsa", "id_ed25519") or path.suffix in (".pem", ".key", ".p12"):
        ERRORS.append(f"{path.relative_to(ROOT)}: possible private credential file")
    if path.suffix.lower() not in (".js", ".html", ".css", ".svg", ".json", ".xml", ".yml", ".yaml", ".md", ".txt", ".py"):
        continue
    for label, pattern in PATTERNS.items():
        if pattern.search(path.read_text(errors="replace")):
            ERRORS.append(f"{path.relative_to(ROOT)}: possible {label}")
    if path.suffix == ".js" and re.search(r"\beval\s*\(|\bnew\s+Function\s*\(", path.read_text()):
        ERRORS.append(f"{path.relative_to(ROOT)}: dynamic code execution")

if ERRORS:
    print("\n".join(ERRORS), file=sys.stderr)
    sys.exit(1)
print("PASS: CSP, script restrictions, link safety and common credential patterns.")
