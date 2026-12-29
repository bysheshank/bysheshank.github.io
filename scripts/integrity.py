"""Generate immutable URLs and SRI for the local JS and CSS shipped with the site."""
import base64
import hashlib
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ASSETS = re.compile(
    r'(<(?:script\b[^>]*?src|link\s+rel="stylesheet"\s+href)=")'
    r'(\./[\w.-]+\.(?:js|css))(?:\?[^"]*)?"(?: integrity="[^"]*")?'
)

def asset_attributes(asset):
    digest = hashlib.sha384(asset.read_bytes()).digest()
    return digest.hex()[:16], 'sha384-' + base64.b64encode(digest).decode('ascii')

def refreshed(page):
    def attach(match):
        tag, path = match.groups()
        version, integrity = asset_attributes(page.parent / path)
        return f'{tag}{path}?v={version}" integrity="{integrity}"'
    return ASSETS.sub(attach, page.read_text(encoding='utf-8'))

if __name__ == '__main__':
    for path in sorted(ROOT.rglob('*.html')):
        if '.git' in path.parts:
            continue
        updated = refreshed(path)
        if updated != path.read_text(encoding='utf-8'):
            path.write_text(updated, encoding='utf-8')
            print('Updated', path.relative_to(ROOT))
