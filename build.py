#!/usr/bin/env python3
"""Build Iskor into one self-contained, offline HTML file.

    python build.py

Outputs
    dist/Iskor.html             the complete app (open in Chrome or Edge)
    desktop/app/index.html      the same app, used by the Windows / macOS / Linux desktop build
    android/www/index.html      the same app, used by the Android (Capacitor) build
    dist/web/                   the installable web app (PWA) published to GitHub Pages
"""
import base64, hashlib, json, pathlib, re, shutil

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


# ---------------------------------------------------------------------------
# Web app (PWA) for GitHub Pages: https://xycreatives26.github.io/iskor/
# ---------------------------------------------------------------------------
WEB = ROOT / 'dist/web'
if WEB.exists():
    shutil.rmtree(WEB)
(WEB / 'icons').mkdir(parents=True)
(WEB / 'screenshots').mkdir()

for f in ['iskor-192.png', 'iskor-512.png', 'iskor-maskable-192.png', 'iskor-maskable-512.png', 'iskor.svg']:
    shutil.copy(ROOT / 'assets/icons' / f, WEB / 'icons' / f)
shots = [('home.png', '1366x900', 'Home screen'), ('results.png', '1366x820', 'Results'),
         ('scannable-quiz.png', '1050x1485', 'A scannable quiz paper')]
for f, _, _ in shots:
    shutil.copy(ROOT / 'docs/screenshots' / f, WEB / 'screenshots' / f)

manifest = {
    'id': '/iskor/',
    'name': 'Iskor',
    'short_name': 'Iskor',
    'description': 'Print it. Scan it. Iskor it. Offline quiz printing and webcam grading for teachers.',
    'start_url': './',
    'scope': './',
    'display': 'standalone',
    'orientation': 'any',
    'background_color': '#ffffff',
    'theme_color': '#0f8b82',
    'lang': 'en',
    'categories': ['education', 'productivity'],
    'icons': [
        {'src': 'icons/iskor-192.png', 'sizes': '192x192', 'type': 'image/png', 'purpose': 'any'},
        {'src': 'icons/iskor-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any'},
        {'src': 'icons/iskor-maskable-192.png', 'sizes': '192x192', 'type': 'image/png', 'purpose': 'maskable'},
        {'src': 'icons/iskor-maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'},
    ],
    'screenshots': [
        {'src': 'screenshots/' + f, 'sizes': size, 'type': 'image/png', 'label': label,
         'form_factor': 'wide' if int(size.split('x')[0]) > int(size.split('x')[1]) else 'narrow'}
        for f, size, label in shots],
}
(WEB / 'manifest.webmanifest').write_text(json.dumps(manifest, indent=2), encoding='utf-8')

head_extra = ('<link rel="manifest" href="manifest.webmanifest">'
              '<meta name="theme-color" content="#0f8b82">'
              '<link rel="apple-touch-icon" href="icons/iskor-192.png">'
              '<meta name="mobile-web-app-capable" content="yes">'
              '<meta name="apple-mobile-web-app-title" content="Iskor">')
sw_register = ('<script>if("serviceWorker" in navigator){addEventListener("load",function(){'
               'navigator.serviceWorker.register("sw.js").catch(function(e){console.warn("Offline mode unavailable",e)})})}</script>')
# '</head>' first appears in the real head (the scripts come after it), but the app's own code
# contains '</body>' for its print windows, so the helper goes before the LAST '</body>'.
web_html = html.replace('</head>', head_extra + '</head>', 1)
_before, _tag, _after = web_html.rpartition('</body>')
web_html = _before + sw_register + _tag + _after
(WEB / 'index.html').write_text(web_html, encoding='utf-8')

# privacy.html from docs/PRIVACY.md (used for the Google Play listing)
def md_to_html(md):
    out, in_list = [], False
    def inline(t):
        t = t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
        t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
        t = re.sub(r'\*(.+?)\*', r'<i>\1</i>', t)
        t = re.sub(r'`(.+?)`', r'<code>\1</code>', t)
        return re.sub(r'\[(.+?)\]\((.+?)\)', r'<a href="\2">\1</a>', t)
    for line in md.splitlines():
        if line.startswith('- '):
            if not in_list:
                out.append('<ul>'); in_list = True
            out.append('<li>' + inline(line[2:]) + '</li>'); continue
        if in_list:
            out.append('</ul>'); in_list = False
        if line.startswith('## '):
            out.append('<h2>' + inline(line[3:]) + '</h2>')
        elif line.startswith('# '):
            out.append('<h1>' + inline(line[2:]) + '</h1>')
        elif line.strip():
            out.append('<p>' + inline(line) + '</p>')
    if in_list:
        out.append('</ul>')
    return '\n'.join(out)

privacy = (ROOT / 'docs/PRIVACY.md').read_text(encoding='utf-8')
(WEB / 'privacy.html').write_text(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Iskor Privacy Policy</title><link rel="icon" href="icons/iskor-192.png">
<style>body{{font-family:system-ui,"Segoe UI",Arial,sans-serif;max-width:760px;margin:0 auto;padding:28px 20px 60px;line-height:1.6;color:#1d2b2a}}
h1{{color:#0f8b82}}h2{{color:#0b4f4c;margin-top:28px}}a{{color:#0f8b82}}code{{background:#eef6f5;padding:1px 5px;border-radius:4px}}
.top{{display:flex;align-items:center;gap:12px}}.top img{{width:48px;height:48px}}</style></head><body>
<div class="top"><img src="icons/iskor-192.png" alt=""><a href="./">Open Iskor</a></div>
{md_to_html(privacy)}
</body></html>''', encoding='utf-8')

# Offline helper. Its version changes whenever the app changes, so phones pick up updates.
files = ['./', 'index.html', 'manifest.webmanifest'] + ['icons/' + p.name for p in sorted((WEB / 'icons').iterdir())]
version = hashlib.sha256(web_html.encode('utf-8') + json.dumps(manifest).encode() + (ROOT / 'web/sw.template.js').read_bytes()).hexdigest()[:12]
(WEB / 'sw.js').write_text((ROOT / 'web/sw.template.js').read_text(encoding='utf-8')
                           .replace('__VERSION__', version).replace('__FILES__', json.dumps(files)), encoding='utf-8')
(WEB / '.nojekyll').write_text('', encoding='utf-8')
print(f'Built web app: dist/web/ (version {version})')
