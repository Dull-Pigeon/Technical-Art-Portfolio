"""Heuristic pre-publication check. Review binary content and ownership separately."""
from pathlib import Path
import re
import subprocess
import sys
import zipfile
import hashlib

ROOT = Path(__file__).resolve().parents[1]
PATTERNS = {
    'encoded video': r'data\x3avideo/|[A-Za-z0-9+/]{1000,}={0,2}',
    'private key': r'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----',
    'GitHub credential': r'\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b',
    'cloud access key': r'\b(?:AKIA|ASIA)[A-Z0-9]{16}\b',
    'service credential': r'\b(?:sk-[A-Za-z0-9_-]{24,}|xox[baprs]-[A-Za-z0-9-]{20,})\b',
    'credential in URL': r'https?://[^\s/:]+:[^\s/@]+@',
    'local absolute path': r'(?:\x2fhome\x2f|\x2fUsers\x2f|\x2fworkspace\x2f|\x2froot\x2f|[A-Za-z]:\\(?:Users|Documents)\\)[^\s<>"\']+',
}
FORBIDDEN_PARTS = {'node_modules', '__pycache__', '.venv', '.sites-runtime', 'Library', 'Temp', 'Logs', 'Obj', 'Packages', 'ProjectSettings'}
FORBIDDEN_SUFFIXES = {'.pem', '.key', '.p12', '.pfx', '.unity', '.prefab', '.fbx', '.blend', '.psd', '.unitypackage', '.cs', '.mp4', '.mov', '.webm', '.avi', '.mkv', '.b64', '.base64'}
# Three Kinetica loops and two silent Confluence studies. No other local video.
APPROVED_VIDEO = {
    'Dist/Assets/Confluence/balcony-assembly.mp4': 'bcf8ce62a07d07cb1205c3bf669b6c2e11575a6def343686426b313aa4328a3a',
    'Dist/Assets/Confluence/building-assembly.mp4': 'feb837ca6ae84577e07b8b26cc446dd263a57365843c7bf53bdc55c2f00c23a8',
    'Dist/Assets/Kinetica/homepage-hammer-slime.mp4': '14851283d88b38cad2d4e343b1ea0c17db3923c213d7f6ffb9b5814430d8a78b',
    'Dist/Assets/Kinetica/material-comparison.mp4': '0a11da5133c9034784d16ec15a26d4578db90dd2f3b6436dd9e4dc7ad6bb7847',
    'Dist/Assets/Kinetica/weapon-comparison.mp4': '61af666f485f6e794ceb4f3644ae45707ffdee33daeab5c0d0d6fb74f042a300',
}
TEXT_SUFFIXES = {'.md', '.json', '.html', '.css', '.mjs', '.js', '.py', '.yml', '.yaml', '.txt', '.svg'}

def scan(label, text):
    for name, pattern in PATTERNS.items():
        if re.search(pattern, text):
            failures.append(f'{label}: possible {name}')

failures = []
try:
    names = subprocess.check_output(['git', 'ls-files', '-z'], cwd=ROOT).decode().split('\0')
except subprocess.CalledProcessError:
    sys.exit('Run in an initialized repository after staging files.')
for name in filter(None, names):
    p = ROOT / name
    if p.is_symlink():
        failures.append(f'{name}: symbolic link requires review')
        continue
    if any(part in FORBIDDEN_PARTS for part in p.relative_to(ROOT).parts) or (p.suffix.lower() in FORBIDDEN_SUFFIXES and name not in APPROVED_VIDEO) or p.name.startswith('.env'):
        failures.append(f'{name}: excluded file type or directory')
    if not p.is_file():
        failures.append(f'{name}: tracked file is missing')
        continue
    if p.stat().st_size > 20_000_000:
        failures.append(f'{name}: file exceeds 20 MB; review web export')
    if name in APPROVED_VIDEO and (p.stat().st_size > 6_000_000 or hashlib.sha256(p.read_bytes()).hexdigest() != APPROVED_VIDEO[name]):
        failures.append(f'{name}: clip differs from the reviewed web export')
    if p.suffix in TEXT_SUFFIXES or p.name == '.gitignore':
        text = p.read_text(encoding='utf-8')
        scan(name, text)
        if p.suffix == '.html':
            if name.startswith('Dist/Notes/') and re.search(r'<video\b|\.mp4\b', text, re.I):
                failures.append(f'{name}: local video is not allowed in Notes')
            if name != 'Dist/Projects/Confluence/index.html' and re.search(r'assets/confluence/[^"\s]+\.mp4', text, re.I):
                failures.append(f'{name}: assembly clips belong only on the Confluence page')
    elif p.suffix == '.docx':
        with zipfile.ZipFile(p) as archive:
            for entry in archive.namelist():
                if entry.endswith(('.xml', '.rels')):
                    scan(f'{name}:{entry}', archive.read(entry).decode('utf-8'))
if failures:
    print('\n'.join(failures))
    sys.exit(1)
print('PASS: tracked file names, common credential patterns, local paths and DOCX XML. Manual review remains required.')
