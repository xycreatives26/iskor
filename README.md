<p align="center"><img src="assets/icons/iskor-256.png" width="128" alt="Iskor app icon"></p>
<h1 align="center">Iskor</h1>
<p align="center"><b>Print it. Scan it. Iskor it.</b><br>
Offline quiz printing and webcam grading for teachers<br>
<sub>Developed by <b>JCP Villanueva</b> · made by Joselito Christian Paulus Villanueva</sub></p>

---

Iskor lets teachers:
- build a quiz by pasting it
- print scannable answer sheets, or whole test papers that are their own answer sheets
- grade them in seconds by holding each paper up to a webcam, or by uploading photos or scans

Everything runs on the teacher's own computer. There is no account and no internet, and student data never leaves the device.

<p align="center"><img src="docs/screenshots/home.png" width="720" alt="Iskor home screen"></p>

## Use it in your browser
Open **https://xycreatives26.github.io/iskor/** in Chrome or Edge. Click the **Install** icon in the address bar (or *Add to Home screen* on a phone) to keep it as an app. After the first visit it works offline.

## Download
Go to **[Releases](https://github.com/xycreatives26/iskor/releases/latest)** and download the file for your computer:

| Your computer | File |
|---|---|
| Windows 10/11 | `Iskor-Setup-x.y.z.exe` (installer) or `Iskor-Portable-x.y.z.exe` |
| Mac with Apple chip (M1–M4) | `Iskor-x.y.z-mac-arm64.dmg` |
| Mac with Intel chip | `Iskor-x.y.z-mac-x64.dmg` |
| Linux | `.AppImage` or `.deb` |
| Any computer with Chrome or Edge | `Iskor.html`: just open it |

**First launch:**
- **Windows:** if *"Windows protected your PC"* appears, click **More info → Run anyway**.
- **Mac:** right-click Iskor → **Open** → **Open**.

The app isn't code-signed yet, which is why these warnings appear.

## Features
- **Quiz Builder:**
  - Paste a test as plain text, CSV or TSV.
  - Multiple choice, multiple select, true/false and rubric questions.
  - Pictures in questions and choices.
- **Scannable quizzes:** the printed test paper is the answer sheet. It supports multi-page quizzes, versions A/B, a printed roster or a generic ID grid, and A4 / Letter / Long / Legal paper.
- **Bubble answer sheets:** 10–100 questions, with 1, 2 or 4 sheets per page.
- **Fast scanning:**
  - Webcam scanning with the **Iskor code** identifier (works in any rotation and with tilted papers).
  - Photos and scanned PDFs/images are also accepted.
- **Scoring:** bonus, credit and excluded items; wrong-answer penalty; grade bands (DepEd preset).
- **Insights:**
  - Score distribution.
  - Item difficulty and discrimination, point-biserial, distractor analysis.
  - KR-20 reliability and SEM.
  - Standards mastery.
- **Class records:** classes and students (CSV import), and **Send Grades** to Excel, Google Sheets or an LMS.
- **Data:** backup and restore.
- **Privacy:** fully offline (see the [Privacy Policy](docs/PRIVACY.md)).

| Scannable quiz | Results | Iskor code |
|---|---|---|
| <img src="docs/screenshots/scannable-quiz.png" width="260"> | <img src="docs/screenshots/results.png" width="260"> | <img src="docs/screenshots/iskor-code.png" width="260"> |

## For developers
```
python build.py            # → dist/Iskor.html (single offline file)
cd desktop && npm ci && npm start          # run the desktop app
npm run dist:win | dist:mac | dist:linux   # make installers
```
| Folder | What's inside |
|---|---|
| `src/` | App source: plain JavaScript and CSS, no libraries |
| `desktop/` | Electron desktop app and installer |
| `android/` | Android (Capacitor) groundwork, experimental |
| `tests/` | Automated tests |
| `samples/` | Sample rosters and quizzes |
| `docs/` | [Full documentation](docs/DOCUMENTATION.md), [release guide](docs/RELEASING.md) |

Pushing a tag such as `v1.0.0` makes GitHub build the Windows, **macOS** and Linux installers automatically. See [RELEASING.md](docs/RELEASING.md).

## Credits
Developed by **JCP Villanueva** (Joselito Christian Paulus Villanueva). © 2026, all rights reserved; see [LICENSE](LICENSE).

*Para sa mga Gurong Pilipino* — dedicated to the Filipino teachers who check stacks of papers late into the night.
**Mabuhay ang mga Guro!** 🇵🇭
