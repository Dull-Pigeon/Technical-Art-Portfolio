"""Check the public URL tree and optionally export the verified Pages artifact."""
import argparse
from html.parser import HTMLParser
import os
from pathlib import Path, PurePosixPath
import re
import shutil
from urllib.parse import urljoin, urlsplit, unquote

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--output', type=Path, help='Export the site to a new directory outside Dist')
output = parser.parse_args().output
base = os.environ.get('SITE_BASE_PATH', '').rstrip('/')
root = Path(__file__).resolve().parents[1] / 'Dist'

# Use case-sensitive URL keys even on Windows. Keep filename case (including OFL licenses).
files = {}
for source in root.rglob('*'):
    if source.is_symlink():
        raise ValueError(f'Unexpected symlink: {source}')
    if not source.is_file():
        continue
    directory = source.parent.relative_to(root).as_posix().lower()
    url = str(PurePosixPath('/') / directory / source.name)
    if url in files:
        raise ValueError(f'Duplicate public path: {url}')
    files[url] = source


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path, self.ids, self.links = path, set(), []
        self.feed(path.read_text())
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if 'id' in a:
            assert a['id'] not in self.ids, f'Duplicate ID {self.path}: {a["id"]}'
            self.ids.add(a['id'])
        for key in ('href', 'src', 'poster', 'data-src'):
            if a.get(key): self.links.append(a[key])
        if a.get('srcset'):
            self.links.extend(entry.split()[0] for entry in a['srcset'].split(','))
        if a.get('http-equiv') == 'refresh':
            self.links.append(a['content'].split('url=', 1)[1])


pages = {url: Page(path) for url, path in files.items() if path.suffix == '.html'}
links = {url: page.links for url, page in pages.items()}
for url, page in pages.items():
    text = page.path.read_text()
    assert 'lang="en"' in text and 'name="viewport"' in text and '<title>' in text
for url, path in files.items():
    if path.suffix == '.css':
        links[url] = re.findall(r'''url\(["']?([^"')]+)["']?\)''', path.read_text())

for url, targets in links.items():
    for link in targets:
        u = urlsplit(link)
        if u.scheme or u.netloc: continue
        target = urljoin(base + url, unquote(u.path))
        assert target.startswith(base + '/'), f'Outside site base {url}: {link}'
        target = target[len(base):]
        if target.endswith('/'): target += 'index.html'
        assert target in files, f'Missing target {url}: {link}'
        if u.fragment and target in pages:
            assert u.fragment in pages[target].ids, f'Missing fragment {url}: {link}'
print(f'PASS: {len(pages)} pages; all internal files, fragments, IDs and metadata checked.')

if output:
    output = output.resolve()
    if output == root or root in output.parents:
        parser.error('Choose a directory outside Dist')
    output.mkdir(parents=True, exist_ok=False)
    for url, source in files.items():
        destination = output / url.lstrip('/')
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, destination)
    print(f'Exported {len(files)} files to {output}')
