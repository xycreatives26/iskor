#!/usr/bin/env python3
"""Build Iskor into one self-contained, offline HTML file.

    python build.py

Outputs
    dist/Iskor.html             the complete app (open in Chrome or Edge)
    desktop/app/index.html      the same app, used by the Windows / macOS / Linux desktop build
    android/www/index.html      the same app, used by the Android (Capacitor) build
"""
import base64, json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / 'src'
ORDER = ['core.js', 'layout.js', 'quiz.js', 'scan.js', 'ui1.js', 'ui2.js', 'ui3.js', 'ui4.js',
         'ui5.js', 'samples.js', 'credits.js', 'ui6.js']

css = (SRC / 'style.css').read_text(encoding='utf-8')
samples = {p.name: p.read_text(encoding='utf-8')
           for p in sorted((ROOT / 'samples').iterdir()) if p.suffix in ('.csv', '.txt', '.tsv')}
icon_svg = (ROOT / 'assets/icons/iskor.svg').read_text(encoding='utf-8')
favicon = base64.b64encode((ROOT / 'assets/icons/iskor-64.png').read_bytes()).decode()

js = ('const SAMPLE_FILES = ' + json.dumps(samples) + ';\nconst ICON_SVG = ' + json.dumps(icon_svg) + ';\n'
      + '\n'.join((SRC / f).read_text(encoding='utf-8') for f in ORDER)).replace('</script', '<\\/script')

html = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Iskor.app — print, scan & grade</title>
<meta name="description" content="Iskor: offline quiz printing and webcam grading for teachers. Developed by JCP Villanueva.">
<meta name="author" content="Joselito Christian Paulus Villanueva">
<link rel="icon" type="image/png" href="data:image/png;base64,{favicon}">
<style>{css}</style></head><body>
<script>{js}</script>
</body></html>'''

for out in [ROOT / 'dist/Iskor.html', ROOT / 'desktop/app/index.html', ROOT / 'android/www/index.html']:
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding='utf-8')
print(f'Built Iskor ({len(html) // 1024} KB): dist/Iskor.html, desktop/app/index.html, android/www/index.html')
