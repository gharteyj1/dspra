#!/usr/bin/env python3
"""Checks every internal link and image in site/**/*.html points at a file that exists.
No network, no downloads. Exit code 1 if anything is broken.  Usage: python3 tools/check-links.py"""
import glob, os, re, sys

SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'site')
SKIP = re.compile(r'^(https?:|mailto:|tel:|#|data:|javascript:)')
broken = []
for page in glob.glob(os.path.join(SITE, '**', '*.html'), recursive=True):
    html = open(page, encoding='utf-8').read()
    for url in re.findall(r'(?:href|src)="([^"]+)"', html):
        if SKIP.match(url) or '{' in url:
            continue
        path = url.split('#')[0].split('?')[0]
        if not path:
            continue
        target = os.path.join(SITE, path.lstrip('/')) if path.startswith('/') else os.path.join(os.path.dirname(page), path)
        target = os.path.normpath(target)
        if os.path.isdir(target):
            target = os.path.join(target, 'index.html')
        if not os.path.exists(target):
            broken.append((os.path.relpath(page, SITE), url))

for page, url in broken:
    print(f'::error file=site/{page}::broken link or image: {url}')
print(f'{len(broken)} broken internal link(s)')
sys.exit(1 if broken else 0)
