# Tests

These are automated browser tests using Playwright and Chromium:

```
pip install playwright pillow numpy opencv-python-headless
python -m playwright install chromium
python build.py
python tests/run.py      # scanner: 16 photographed sheets (flat, perspective, rotated, upside-down) → expect "fails 0 / 16"
python tests/flat.py     # clean flatbed scans at 64–254 dpi → expect 6/6 at every resolution
python tests/e2e.py      # print → photograph → scan → score, incl. multi-page and version-B quizzes, 4-up sheets
python tests/ui.py       # opens every screen and dialog, reports page errors
python tests/bugs.py     # monkey test (random clicks); expect "errors": []
```
Output images are written to `tests/out/`.
