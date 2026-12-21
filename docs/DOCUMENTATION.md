# Iskor.app: Project Documentation

**Iskor.app**: print, scan, grade.
Offline answer-sheet and quiz grading for teachers. You print bubble sheets or whole quizzes, scan them with a webcam or photos, and get instant scores and test statistics. It needs no internet and no account.

| | |
|---|---|
| Version | 1.0.0 |
| Deliverable | `Iskor.html` (one self-contained file, ~230 KB) |
| Runs on | Chrome or Edge (recommended), Firefox. Windows, macOS, Linux, Chromebook |
| Internet | Not required |
| Data location | The browser's local storage (IndexedDB) on that computer |
| Last updated | 15 Dec 2026 |

---

## Contents
1. [Name and brand](#1-name-and-brand)
2. [Visual design system](#2-visual-design-system)
3. [App icons](#3-app-icons)
4. [Getting started](#4-getting-started)
5. [Screens and features](#5-screens-and-features)
6. [Quiz Builder (paste a test)](#6-quiz-builder-paste-a-test)
7. [Printing](#7-printing)
8. [The Iskor code (sheet identifier)](#8-the-iskor-code-sheet-identifier)
9. [The scanner: how it works](#9-the-scanner-how-it-works)
10. [Scoring rules](#10-scoring-rules)
11. [Reports and statistics](#11-reports-and-statistics)
12. [Data, storage and backup](#12-data-storage-and-backup)
13. [Settings reference](#13-settings-reference)
14. [Test files](#14-test-files)
15. [Quality and testing](#15-quality-and-testing)
16. [Bug assessment (15 Dec 2026)](#16-bug-assessment-15-dec-2026)
17. [Known limitations](#17-known-limitations)
18. [Legal and originality notes](#18-legal-and-originality-notes)
19. [Source code and build](#19-source-code-and-build)
20. [History of the project](#20-history-of-the-project)
21. [Roadmap ideas](#21-roadmap-ideas)
22. [Desktop, GitHub and Play Store](#22-desktop-github-and-play-store)

---

## 1. Name and brand

**Iskor** is the Filipino spelling of *score*. Inside it is **Isko**, Filipino slang for a scholar or student. The wordmark makes both readings visible:

> **Isko**<span style="color:#ff7a59">**r**</span>**.app**: "Isko" in white or dark ink, the "r" in coral.

- **Tagline:** *print · scan · grade*
- **Greeting on Home:** "Magandang araw!" / "What are we grading today?"
- **Earlier working names:** Kwiz (dropped because several apps already use the name), Iskorer (dropped).

---

## 2. Visual design system

### Colours
| Role | Name | Hex |
|---|---|---|
| Primary (buttons, links, selected) | Teal | `#0f8b82` |
| Deep (headings, top bar start, sidebar) | Deep teal | `#0c3b3a` / sidebar `#0b2e2d` |
| Top bar gradient | Teal ramp | `#0b4f4c → #0f8b82 → #14a89c` |
| Accent (logo "r", highlights) | Coral | `#ff7a59` |
| Supporting | Mint | `#5eead4` |
| Supporting | Amber | `#f2b33d` / `#ffc857` |
| Supporting | Indigo | `#5b55c9` |
| Background | Pale teal-white | `#f3f8f7` |
| Lines and borders | | `#dce9e7` |
| Text | Ink / muted | `#17302f` / `#5f7372` |
| Correct / wrong | Green / red | `#1f9d55` / `#d64545` |

The home-screen cards rotate four icon colours: teal, coral, amber and indigo.

### Grade bands (default, editable)
| Band | Abbr. | From | Colour |
|---|---|---|---|
| Advanced | A | 90% | `#9ccc65` |
| Above Basic | AB | 80% | `#c5e1a5` |
| Basic | B | 70% | `#fff59d` |
| Below Basic | BB | 60% | `#ffb74d` |
| Far Below Basic | FBB | 0% | `#ef9a9a` |

There is also a one-click **PH preset (DepEd-style)**: Outstanding 90, Very Satisfactory 85, Satisfactory 80, Fairly Satisfactory 75, Did Not Meet Expectations below 75.

### Typography
- **App:** a rounded sans-serif. It uses **Nunito** or **Poppins** if installed, otherwise **Segoe UI** (Windows) or the system font.
- **Headings:** weight 800, slightly tight letter-spacing.
- **Printed sheets and worksheets:** Arial / Helvetica, so they print the same everywhere.

### Interface icons (custom set)
Two-tone style: a 1.8 px rounded outline over a soft filled shape at 22% opacity.

| Function | Icon |
|---|---|
| Home | house |
| Assignments | clipboard with a check |
| New assignment | clipboard with a plus |
| Classes | group of three people |
| Students | ID card |
| Insights / Reports | rising trend line with a filled area |
| Print | printer |
| Scan | scanner frame (four corners) with a scan line and two bubbles |
| Send grades | paper plane |
| Settings | two slider knobs |
| Quiz Builder | bubble sheet with a pencil |
| Help | question mark in a circle |

---

## 3. App icons

**Chosen design: "A · Stacked".** A teal rounded-square tile. On top is a 3×3 bubble grid: white top-left, coral centre and amber top-right are filled, and the rest are rings. Below it is the wordmark "isko" in white with a coral "r".

Files are in `Iskor app icons.zip`:

| File | Use |
|---|---|
| `iskor.svg` | Master vector, sharp at any size (fixed 15 Dec: now a valid standalone SVG file) |
| `iskor-1024.png` … `iskor-16.png` | 1024, 512, 256, 192, 128, 64, 48, 32, 16 px |
| `iskor.ico` | Windows app or shortcut icon (16–256 px inside) |
| `iskor.icns` | macOS app icon |
| 64 px PNG | Embedded as the browser-tab icon inside `Iskor.html` |

The icon can also be downloaded from inside the app: **Settings → About**.

**Other concepts that were considered:**
1. Bubble Grid only.
2. Isko·r wordmark only.
3. Scholar Bubble: a coral bubble wearing a graduation cap.
4. i-Bubble: an "i" whose dot is a shaded bubble.

The combined layouts were A (chosen), B ("o" drawn as a bubble) and C (grid as a corner badge). Preview images: `Iskor app icon concepts.png` and `Iskor icon combined.png`.

**In-app header logo:** a small bubble grid next to the corner bullseye, on a dark tile, followed by the "Isko**r**.app" wordmark.

---

## 4. Getting started

1. Save `Iskor.html` in a folder you'll keep, for example `Documents/Iskor/`, and double-click it to open it in Chrome or Edge.
2. **Optional:** on Home, click **Load sample data** to see a section (**10-Rizal**), a 10-item organic chemistry quiz and 14 scored students.
3. **Add students:** Students → **Import** (a CSV with Name, ID and Class), or add them by hand.
4. **Make a quiz:** Home → **Quiz Builder**, then paste a test or open a CSV/TXT file.
5. **Print:** use **Print Quiz (scannable)** for whole quizzes, or **Print Sheets** for bubble answer sheets.
6. **Scan:** open **Scan Papers**, allow the camera, then hold each sheet flat in view. It beeps when a sheet is saved.
7. **Review:** check the assignment's **Results** and **Insights**, then **Send Grades** to copy scores into Excel, Google Sheets or your LMS.

> **The camera needs permission.** The first time you scan, the browser asks to use the camera. Click *Allow*. If you denied it by mistake, click the camera icon in the address bar.

---

### Desktop app (Windows, macOS, Linux)
Iskor is also a real desktop program, so teachers don't need a browser (details in §22).
- **Windows installer:** `Iskor-Setup-1.0.0.exe` is a normal setup wizard with Welcome, License, Components (desktop and Start-menu shortcuts), Install location, Install and Finish ("Open Iskor now"). No admin rights are needed. It installs to `%LOCALAPPDATA%\Programs\Iskor` and appears in **Settings → Apps** with an uninstaller.
- **Windows portable:** `Iskor-Portable-1.0.0-win-x64.zip`. Extract it and double-click `Iskor.exe`. It also works from a USB drive.
- **Mac:** the `.dmg` (Apple-chip and Intel versions) is built by GitHub (§22). Drag Iskor to Applications, then the first time right-click → **Open**.
- **First launch on Windows:** the app isn't code-signed yet, so SmartScreen may say *"Windows protected your PC"*. Click **More info → Run anyway**.
- **Data:** the desktop app keeps its data in `%APPDATA%\Iskor` (Mac: `~/Library/Application Support/Iskor`). This is **separate from Chrome**. To move your classes and results, use Settings → Backup & Data → **Download backup** in Chrome, then **Restore** in the desktop app. Help → *Where is my data?* opens the folder.
- **Uninstall:** Settings → Apps → Iskor → Uninstall. You are asked whether to delete your saved data as well (the default is to keep it).
- The older HTML-shortcut installer (`Iskor Setup.zip`) still works, but it is replaced by the above.

## 5. Screens and features

### Top bar
Logo and wordmark (goes to Home) · **Print** · **Scan** · **Send Grades** · **Settings** · profile initials.

### Sidebar
Home · Assignments · Classes · Students · Insights · Scan · Quiz Builder · Help.

### Home
Nine cards: **Quiz Builder**, **Scan Papers**, New Assignment, My Assignments, Print Sheets, Insights, Classes, Students and Send Grades. Below them is a storage note with a **Back up your data** link and counts of assignments, classes, students and responses.

### Assignments
- **Current Assignments / Archive / Trash**, plus a label filter and search.
- **Columns:** Name (with label chips), Type, Status, Items, Submitted, Mean, Date.
- **Status:**
  - **Ready**: the key is complete.
  - **Partial Key**: some questions have no answer.
  - **Blank Key**: no answers set yet.
- **Bulk actions on ticked rows:** Label, Archive or Unarchive, Trash, Restore, Delete forever. Delete forever also removes that assignment's results and saved scan images.
- **Download:** CSV or Excel.

### Creating an assignment
- **Multiple-Question Assignment:** 1–100 questions, 2–10 choices, points per question, date, class.
- **Quiz Builder:** paste a test (see §6).
- **Credit / Score Assignment:** for labs, projects or essays. The student or teacher bubbles one score (0–999) on a score form.

### Inside an assignment
The header pill shows the name and total points, with a ▾ menu:
- Edit details (name, description, date, classes, labels)
- Duplicate
- Print forms
- Print scannable quiz
- Print worksheet + answer sheet
- Paste / import questions
- Scoring options
- Archive
- Move to trash

**Tab 1: Answer Key**
- Click bubbles to set the correct answer(s).
- **Question types:**
  - **Multiple Choice:** one answer. You can also mark several to accept any of them.
  - **Multiple Select:** the student must mark all correct answers. Partial credit is optional.
  - **True / False**
  - **Rubric (points):** the teacher bubbles 0…n−1 points.
- Each question has its number of choices (2–10) and points.
- **Standards:** turn on *Show Standards* to tag questions.
- **✎ editor:** question text, choice texts (multi-line boxes for long answers), a **question picture**, a **picture for each choice** (Multiple Choice and Multiple Select), partial credit, and **scoring mode** (Normal / Bonus / Give everyone credit / Exclude). Pictures are **auto-trimmed** of white borders and shrunk when added.
- **Toolbar:**
  - Add
  - **Bulk edit:** set type, choices or points for many questions, paste a key string like `BACDAB…`, add a standard
  - Remove
  - **Paste questions**
  - **Scoring** (wrong-answer penalty)
  - Download (key CSV, printable key)
- **Versions:** **Create Mapped Variation** makes Version B, C and so on with the questions shuffled. You can reshuffle, rename or delete a version. Scans are mapped back to the primary key automatically, and up to 8 versions are allowed.
- **Scan the key:** bubble one sheet with the correct answers and scan it to fill in the key.

**Tab 2: Results**
- **Scan papers** card (live webcam) and **Upload scanned images**.
- **Filters:**
  - Show: **Submitted / Missing / Everyone** (Missing lists roster students with no result yet)
  - Class
- **Columns:** Student, ID#, Class, Wrong items, Points, Score, Band, Scanned. A ⚑ marks blank or double-marked items.
- **Unknown IDs** appear in red ("Unknown ID 1234567"). Open the result and choose the student, or click **Add as new student**.
- **Item grid:** one column per question showing each student's answer, green for right and red for wrong.
- **Per question:** for each question, groups students by the answer they chose.
- **New:** enter a result by hand.
- **Delete** the ticked rows.
- **Download:** Excel, CSV, item responses (student × item with a KEY row), or Print.
- **Result editor:** click bubbles to correct marks. It shows the scanned image of each page and the pages scanned so far (for multi-page quizzes), and has a Delete button.

**Tab 3: Insights** (see §11)

### Classes
- A list of classes with student and assignment counts.
- **A class page:**
  - Add a student (new or existing), Rename, Import
  - **Print pre-filled forms:** one sheet per student with the name and ID bubbles already filled
  - Remove a student from the class, Delete the class
- Download all rosters as CSV.

### Students
- Search, class filter, New, Import, Delete selected, Download.
- **Student dialog:** name ("Last, First"), numeric ID (up to 10 digits, must be unique), classes, and that student's scores across assignments.
- IDs match **ignoring leading zeros**, so `0350144` bubbled on a 7-digit grid equals `350144`.

### Scan screen
- **Controls:**
  - Live camera with a green outline and coloured bubble overlay
  - Start / Pause / Resume
  - Camera selector
  - **Camera is facing me** (mirrors the preview)
  - **Stop on blank / double marks** (pauses and opens the editor)
  - **Generic forms belong to** (choose an assignment)
  - **Scan image files**
- **Results log:** student, assignment, page, score and warnings, with **review** and **add student** links.
- **Feedback:** a two-tone beep for success (or your own custom sound) and a low buzz on error, plus a green flash.

### Send Grades
Choose a class, the value (Percent, Points or Grade band) and the assignments.
- **Copy scores only:** paste straight into a gradebook column.
- **Copy table with names**
- CSV or Excel download.

### Help
- How Iskor works, step by step.
- A **labelled diagram of a sheet** showing the corner bullseyes, the two Iskor code rows, the student ID grid and the answers.
- **Sample files to try:** one-click downloads of the seven example files (two rosters, four quizzes in CSV, text and TSV formats including the 28-item long quiz, a standards list).
- The Iskor code explained, and pencil tips.

---

## 6. Quiz Builder (paste a test)

Open it from Home → Quiz Builder, the sidebar, Create Assignment → Quiz Builder, or **Paste questions** in an assignment's Answer Key tab (to append or replace questions).

It shows a live preview: each question, ✔ on the correct choice(s), the question type, points and standard. Problems are listed in red, for example "no answer found".

### Format 1: Plain text (Aiken-style)
```
1. Which functional group is present in ethanol?
A. Carbonyl
B. Hydroxyl
C. Carboxyl
D. Amino
ANSWER: B
POINTS: 2          (optional)
STANDARD: OC-FG    (optional; separate several with ; )

2. Which compounds are aldehydes? (select all that apply)
*A. Ethanal
B. Propanone
*C. Methanal
```
- Choices: `A.` `A)` `(A)`, up to J.
- The answer can be `ANSWER:`, `ANS:`, `KEY:` or `CORRECT:`, or a `*` before the correct choice.
- Question text may run over several lines.

### Format 2: CSV / TSV with a header
`Question, A, B, C, D, E, Answer, Points, Standard` (a `Type` column is optional).

### Format 3: CSV / TSV without a header
For copy-paste from Excel or Google Sheets: `Question, choice…, Answer`. The last column is read as the answer if it looks like one (`B`, `A;C`, `T`, `True`, `2`).

### Rules
- **True/False:** detected when the choices are exactly True / False, or the answer is T/F.
- **Multiple Select** ("all required"): the question says *select all*, *all that apply*, *choose two* and so on, or several choices have `*`, or the Type column says multi.
- **Multiple answers in any other case:** a Multiple Choice question where any of the listed answers is accepted.
- **Standards:** codes are created automatically if they don't exist.
- There's a **CSV template** download button.

---

## 7. Printing

Paper sizes: **A4, Letter, Long (8.5×13 in, "long bond"), Legal.** Printing uses the browser's print dialog, so you can choose *Save as PDF* there.

### A. Print Answer Sheets (bubble forms)
- **Assignment:** pick one, or leave blank for a **generic form**. When you scan a generic form, choose its assignment under *Generic forms belong to*.
- **Version:** a specific one, or **All versions (alternate)**.
- **Class (optional):** prints one **pre-filled** sheet per student, with the name printed and the ID bubbles filled.
- **Form type:** Exam, or Credit / Score (a 3-digit score grid).
- **Student ID digits:** 0, 4–10.
- **Questions and choices** (generic forms), with **20 / 50 / 100-question presets**.
- **Fit:** as many as fit, 1, 2 or 4 per page. Size 70–120%. Copies.
- **Alternating row shading.**
- **Layout:** up to 25 rows per column and up to 3 columns. The ID grid (and score grid) sits to the right.

### B. Print Quiz (scannable): the whole quiz is the answer sheet
- Every page carries its **own Iskor code**, the four corner bullseyes, and **a bubble beside every choice**.
- **Class roster mode:** each student's pages are personalised. Their name is printed and **their identity is built into the code**, so no ID bubbling is needed.
- **Generic mode:** an ID grid (horizontal rows) appears on every page.
- **Options:**
  - Version, or alternate all versions
  - Copies
  - Paper
  - Text size (small, normal, large)
  - ID digits
  - **Teacher answer-key page**
- **Layout:**
  - 11 mm page margin
  - Question text wrapped by measured width
  - Images up to 110 × 52 mm
  - Choices in 4, 2 or 1 columns depending on text length; long sentence choices wrap onto several lines in one column
  - **Picture choices** sit beside or under their bubble (2 or 4 per row, up to 70 × 34 mm), and a choice can have both text and a picture
  - A question block that doesn't fit moves to the next page
  - **Auto-fit:** if the last page would be mostly empty, Kwiz tightens the spacing and, if needed, shrinks the text slightly (never below about 8.5 pt) to save a sheet
- **Scanning:** each page can be scanned in any order, and pages from the same student **merge** into one result.

### Test copies (try before you print)
Both **Print Answer Sheets** and **Print Quiz (scannable)** have a **Make test copy** button. It downloads a JPEG of the first copy as if a student had filled it in with pencil (about 75% correct) and photographed it on a desk at a slight angle.
- **Roster prints:** the copy is for the first student in the class.
- **Generic prints:** a random student from the class is bubbled in the ID grid.
- **To use it:** go to Scan → **Scan image files** (or Results → Upload scanned images) and pick the file. This checks the key, the scoring and the whole scan workflow without wasting paper.
- Every page of a multi-page quiz is downloaded.

### C. Worksheet + answer sheet
A normal question booklet (reusable, photocopy-friendly), with the scannable answer sheet on a new page at the end.

---

## 8. The Iskor code (sheet identifier)

Every printed page has four **bullseye corner markers** and a **28-bit Iskor code** made of pre-filled bubbles.

### Geometry (millimetres; origin = centre of the top-left marker)
| Element | Size |
|---|---|
| Corner marker | 9 mm black square, 5.4 mm white square inside, 2.7 mm black centre |
| Markers | At (0,0), (W,0), (W,H), (0,H) |
| Bubble | 4.4 mm diameter, 0.25–0.3 mm outline |
| Bubble pitch | 5.8 mm (answer sheets), 5.4 mm (quiz ID rows) |
| Minimum marker-to-marker width | 96 mm |
| Code bubbles | 14 on the **top** marker line + 14 on the **bottom** marker line |
| Code bubble position | u = (j + 1.5) / 16 for j = 0…13, where u is the fraction of the marker-to-marker width |

The code lies **on the lines between the corner markers**. Because of this, the scanner can read it from the four markers alone, before it knows the sheet's size or layout.

### Encoding
- **Bits 1–20:** the **form number** (1 … 1,048,574), chosen at random when a layout is first printed and stored in the app's form registry.
- **Bits 21–28:** a **CRC-8 check** (polynomial 0x07, initial value 0xA5) over the form number. A misread or smudge almost never passes the check.
- Filled = 1, empty = 0, left to right, top row first.

### Form registry
Each form number maps to the assignment, the version, the exact bubble layout and the page number. For roster-printed quizzes it also maps to the student. Reprinting an identical layout reuses the same number.

⚠️ **The registry lives in that computer's Iskor data.** Sheets printed on one computer scan only on a computer that has the same data, either the same browser profile or a restored backup.

Label printed under the bottom row: `ISKOR CODE · DO NOT MARK · #number`.

---

## 9. The scanner: how it works

1. **Grayscale** each camera frame or photo.
2. **Adaptive threshold:** the local mean comes from an integral image with a window radius of width ÷ 28, and a pixel is "dark" below 82% of that mean.
3. **Connected components:** find dark blobs.
4. **Bullseye test:** for each blob, estimate its size and probe 16 directions. At least 13 points must be dark at 0.46 × size (the outer ring), at least 10 must be white at 0.235 × size (the white gap), and the centre must be dark.
5. **Full-resolution retry:** large frames are first processed at about 1000 px wide. If no sheet decodes, or markers are left over, it runs again at full resolution.
6. **Group the markers into sheets:**
   - Try sets of 4 markers, largest area first.
   - Skip any set that has another marker inside it.
   - Compute the perspective transform (homography).
   - Read the 28 code bubbles against white (gaps between bubbles) and black (the marker centres) references.
   - Try all 4 rotations plus the mirror image, then check the CRC and look up the registry.
7. **Shape check:** the four corners must form a near-rectangle (corner angle cosine < 0.4), and their spacing measured in marker widths must match the layout (ratio 0.7–1.45). This stops corners from two neighbouring sheets combining into a fake sheet.
8. **Read the bubbles** at their printed positions, sampling the inner 55% of each bubble.
   - **Darkness** is (local white − mean) / (white − black).
   - A bubble counts as **marked** at ≥ 0.35.
   - Of several marks, only those at ≥ 72% of the darkest count. This ignores erasure smudges; two dark marks are flagged as a double answer.
9. **Live camera only:** a result is saved after **2 identical consecutive frames**, and the same sheet isn't saved again for **6 s**.
10. **Saving:** the result goes to the matching assignment and student. A rescan **replaces** an answer sheet's result; quiz pages **merge** by page. A JPEG of the scan is stored for review.

### Measured performance
About 64–87 ms per 1080p frame, roughly 10 frames per second. Several sheets in one photo (for example a page of four forms) are all read.

### Tips for teachers
- Use good, even light and hold the paper flat, with **all four corner squares** in view.
- Use a dark pencil (HB or 2B) and fill bubbles completely.
- Erase cleanly. A faint leftover next to a dark mark is ignored; two dark marks count as a double answer.
- Never write on the corner squares or the Iskor code bubbles.

---

## 10. Scoring rules

| Type | Full marks when | Notes |
|---|---|---|
| Multiple Choice | Exactly one mark, and it's a key answer | Several key answers = any one is accepted |
| Multiple Select | The marked set equals the key set | Optional partial credit: points × (right − wrong) ÷ key size, minimum 0 |
| True / False | The one correct mark | |
| Rubric | Bubble *i* = *i* points | Maximum = choices − 1 |

**Per-question modes:**
- **Normal**
- **Bonus:** counts in points but not in the total.
- **Give everyone credit:** everyone gets full points.
- **Exclude:** ignored completely.

**Wrong-answer penalty** (Scantron-style, per assignment): none, −¼, −⅓, −½ or −1 × the question's points.
- Blank answers are never penalised.
- The total never goes below 0.

**Score assignments:** the bubbled score out of the possible points. A score above the possible points is flagged.

Scores are recalculated live, so changing a key or a mode updates every result instantly.

---

## 11. Reports and statistics

### Per assignment (Insights tab)
- **Score Distribution:** students per grade band, plus average, responses, SD, possible, max, min, range, median and mean.
- **Item Analysis:** one card per question with the % and count choosing each option (the correct one in green) and blanks. It also shows:
  - **p** (difficulty: share of students correct)
  - **D** (discrimination: p in the top 27% minus p in the bottom 27%), rated *good* ≥ 0.30, *fair* 0.20–0.29, *review* < 0.20
  - **r_pb** (corrected point-biserial)
  - It can sort by number, hardest first or lowest discrimination.
- **Right vs Wrong:** a two-sided bar for each question.
- **Test Statistics** (Scantron-style):
  - N, items, possible points, mean, median, SD, highest and lowest
  - **KR-20 reliability** and **standard error of measurement** (SD × √(1 − KR-20))
  - Mean p and mean D, and the penalty used
  - The **score distribution table** (raw score, frequency, percent, percentile rank)
  - **Distractor analysis:** for each option, the share of all students and of the upper and lower groups who chose it. A wrong option chosen more by stronger students is shown in red.
- **Students Overview:** ranked list with band and wrong items.
- **Exam Report:** one student's answers vs the key, points, ✔/✘ and standards. You can **print all students, one per page**.
- **Classes Overview:** mean, median, SD and band distribution for each class.
- **Standards Overview:** % of points earned for each standard.

### Global (sidebar → Insights)
- Assignment Overview
- By Standard
- **Students Overview** (gradebook: students × assignments, with an average)
- Classes Overview

Filters: current or archived assignments, label, class. Every report has a **Download** menu: CSV, Excel, Print.

---

## 12. Data, storage and backup

- Everything is stored **in the browser on this computer** (IndexedDB, named `kwiz` internally for compatibility, with localStorage as a fallback). Nothing is sent anywhere.
- In Chrome, all local `.html` files share one storage area. Renaming or moving `Iskor.html` keeps your data in the same browser profile.
- **Clearing browser data, using a different browser, or switching computers starts empty.** Use **Settings → Backup & Data → Download backup** regularly. **Restore from backup** replaces everything.
- **What's stored:** settings, classes, students, labels, standards, assignments (questions, keys, versions), the form registry, responses, and scan images (stored separately, about 60 KB each).
- **Erase all data** in Settings wipes everything. Printed sheets then stop scanning.

### Data model (summary)
```
settings   { bands[], bandName, sound, customSound, verify, cameraId, facingMe,
             pauseDefault, saveImages, paper, idDigits, teacher, school }
classes    [{ id, name }]
students   [{ id, name, sid, classIds[] }]
labels     [{ id, name, color }]
standards  [{ id, code, desc }]
assignments[{ id, name, desc, date, type:'exam'|'score', status, labelIds[], classIds[],
              penalty, possible,
              questions[{ type:'mc'|'ms'|'tf'|'rubric', choices, key[], points, partial,
                          mode, standardIds[], text, choiceTexts[], image }],
              versions[{ id, name, map[] | null }] }]
forms      { formNumber: { assignmentId, versionId, params(layout), page?, studentId?, quiz? } }
responses  [{ id, assignmentId, versionId, studentId|null, rawId, answers[[...]],
              score?, flags[], pages[], imgs[], scannedAt, source }]
```

---

## 13. Settings reference

| Section | Contents |
|---|---|
| Your Profile | Teacher name (shown on Home and in the avatar), school |
| Printing Defaults | Paper, ID digits |
| Assignment Labels | Add or delete coloured labels |
| Grade Bands | Name, abbreviation, minimum %, colour; add or remove; PH preset |
| Scanning | Camera, mirror, pause by default, verify blank/double marks, save scan images |
| Sounds | On/off, custom sound (wav, mp3, m4a or aac, ≤ 100 KB), preview |
| Grade Transfer | Opens Send Grades |
| Standards | Add, delete, **import CSV (Code, Description)** |
| Backup & Data | Download or restore a backup, load sample data, erase all |
| About Iskor | Logo, developer (**JCP Villanueva**, made by Joselito Christian Paulus Villanueva), version and release, what Iskor does, app icon downloads |
| Acknowledgements | Dedication *Para sa mga Gurong Pilipino*: thanks to Filipino teachers, ending with **Mabuhay ang mga Guro!** 🇵🇭 |
| References | Sources of the statistics, grading and scanning methods (Kuder & Richardson 1937, Kelley 1939, DepEd Order No. 8 s.2015, Hartley & Zisserman 2004, Bradley & Roth 2007, RA 10173 and others) |
| Privacy Policy | 7 sections: everything stays on the device, nothing is sent anywhere, camera use, student data and the Data Privacy Act of 2012 (RA 10173), deleting data, contact |

---

## 14. Test files

| File | What it tests |
|---|---|
| `1 - Students roster two classes.csv` | 30 students, a header row, creates 2 sections (**9-Bonifacio**, **9-Mabini**). Re-importing updates and doesn't duplicate |
| `2 - Students one class no header.csv` | 5 students in **8-Luna**, no header, 5-digit IDs (leading-zero matching) |
| `3 - Quiz Org Chem CSV.csv` | 15 questions: MC, T/F, select-all, 2-point items, 4 standards |
| `4 - Quiz Biostat plain text.txt` | 10 questions in plain-text format, `*`-marked multi-select |
| `5 - Quiz Bonding TSV no header.tsv` | 5 questions as copied from a spreadsheet |
| `6 - Standards list.csv` | 10 standard codes with descriptions |

**Suggested test order:**
1. Import the students.
2. Build a quiz.
3. Print Quiz (scannable) for a class.
4. Fill in a page or two with pencil and scan with the webcam.
5. Check Results and Insights.
6. Send Grades.

---

## 15. Quality and testing

Automated tests run in headless Chrome:

| Suite | Result |
|---|---|
| Distorted photos: 4 sheet sizes × flat, perspective, rotated, upside-down, with blur, uneven light and noise | 16 / 16 |
| Whole-quiz pages: 3-page roster quiz and 2-page generic quiz with shuffled Version B, each photographed two ways | 14 / 14; pages merged, version mapped back |
| Four answer sheets in one photo | 4 / 4 read correctly |
| Pencil variants: normal, light, scribble, small dot, blue pen, erased smudge, double mark, very faint | All handled as intended; very faint → blank and flagged |
| **Live camera:** a filled sheet fed as webcam video | Correct student and score; saved once only |
| Imports of all six test files | All parsed; no duplicates on re-import |
| Every screen and dialog, plus 112–127 random button clicks | No errors |
| Print output (sheets, quiz, worksheet) checked as PDF | Correct pages and sizes |
| No-sheet frames with clutter | No false detections |

---

## 16. Bug assessment (15 Dec 2026)

| # | Bug | Effect | Fix |
|---|---|---|---|
| 1 | Re-drawing the Scan screen while the camera was on reopened the camera | Extra camera streams, double scanning, camera light stuck on | The running camera is re-attached; start() stops any old stream first |
| 2 | Linking an unknown ID to a student who already had a result | Two results for the same student | Keeps the newest result and removes the older one |
| 3 | Selected rows carried over between screens | A stray "Delete" button on Results after ticking assignments | Selection and search reset when you change screens |
| 4 | Dates shown one day early in time zones west of UTC | Wrong assignment dates (not visible in the Philippines) | Dates parsed as local dates |
| 5 | Loading sample data twice | 14 duplicate student IDs | Sample loads only once |
| 6 | "Add as new student" on a brand-new manual result | The result could be lost | The draft is saved before linking |
| 7 | Deleting results left their scan images in storage | Storage slowly filling up | Images are deleted with their results |
| 8 | A bubbled score above the possible points | Silently scored over 100% | Now flagged for review |
| 9 | Perfectly clean page images (flatbed scan or PDF) failed to scan | A bold title letter looked like a corner marker and blocked the real sheet | Small look-alike markers are ignored; clean scans read at 64–254 dpi |

Earlier fixes during development:
- Full-page photos could miss the corner markers.
- Multiple sheets in one photo were mixed up.
- Plain-text quizzes with `STANDARD:` after `ANSWER:` were mis-parsed.
- A TSV first row was taken as a header.
- Select-all questions were imported as "any one answer".

---

## 17. Known limitations

- **Tested on simulated photos and video, not yet on a real webcam with real pencil marks.** Do one real print-and-scan test before using it with a class.
- **Data is per computer and browser.** Printed sheets scan only where their form registry exists, so back up and restore to move between computers.
- Drawn or handwritten answers (structures, free text) aren't auto-graded. Use rubric questions for teacher-scored items.
- Very faint pencil marks read as blank and get flagged for review.
- Quiz text uses Arial, so special chemistry formatting (subscripts, arrows) prints as plain text. Use question or choice pictures for structures.
- Pictures can't be pasted through the Quiz Builder (CSV/text); add them per question with ✎ in the Answer Key tab.
- Camera access needs Chrome, Edge or Firefox. Some browsers block the camera for local files; serving from `localhost` or packaging as a desktop app fixes this.
- `.xls` export is an HTML table that Excel opens (Excel may show a format notice).

---

## 18. Legal and originality notes

*Not legal advice; consult a lawyer before selling.*

- Iskor was written from scratch. **No GradeCam, ZipGrade or Scantron code, artwork, logos or text was copied.** Only general, widely used ideas were followed: printed bubble sheets, camera grading, item analysis.
- **Distinguishing elements now in place:**
  - Own name (Iskor) and wordmark
  - Teal and coral colours
  - Custom icon set and app icon
  - Different screen names: Answer Key / Results / Insights, Submitted, Wrong items, Score Distribution, Right vs Wrong, Grade Bands, Send Grades
  - Card-based home screen
  - Its own sheet-identification method: the code sits on the marker-to-marker lines with CRC-8 (GradeCam uses a separate bottom strip)
- **Recommendations:**
  - Do a **patent search** on camera-based answer-sheet scanning before commercial release.
  - Check trademarks for "Iskor".
  - Never describe Iskor as a "GradeCam clone" or use competitors' names in marketing.
- The research notes on GradeCam (`GradeCam_Gradient_Walkthrough.md`) are for internal reference only.

---

## 19. Source code and build

```
kwiz/
├── src/
│   ├── core.js     storage, data model, scoring, statistics, CSV
│   ├── layout.js   sheet geometry, Iskor code encode/decode, form registry, answer-sheet SVG
│   ├── quiz.js     scannable whole-quiz page layout, Quiz Builder parsers
│   ├── scan.js     scanner engine (threshold, markers, homography, decoding, bubbles)
│   ├── ui1.js      shell, router, icons, home, assignments, answer-key editor
│   ├── ui2.js      results, result editor, classes, students, imports, Quiz Builder UI, sample data
│   ├── ui3.js      printing (answer sheets, scannable quiz, worksheet)
│   ├── ui4.js      scan screen, camera loop, saving scans, image uploads, sounds
│   ├── ui5.js      reports and statistics
│   ├── samples.js  test copies, Iskor-code diagram, sample-file and icon downloads
│   ├── credits.js  About, Acknowledgements, References, Privacy Policy
│   ├── ui6.js      settings, Send Grades, help, start-up
│   └── style.css   theme and layout
├── build.py        bundles everything into one Iskor.html
├── icons/          icon concepts and exported app icons
└── testdata/       sample CSV/TXT/TSV files
```

- **Build:** run `python3 build.py`. It joins the CSS and JS into `Iskor.html` and embeds the tab icon.
- **No external libraries.** Plain JavaScript, so it works fully offline.

---

## 20. History of the project

1. Studied GradeCam Gradient (Teacher Limited) and wrote up its features.
2. Built the offline app as **Kwiz** with GradeCam-style features. Added a scannable whole quiz (no separate answer sheet), the Quiz Builder, and ZipGrade/Scantron-style extras: penalty scoring, KR-20, distractor analysis, scan images, bonus/credit/exclude questions.
3. Look changed from green/amber, to red/gold ("Iron Man"), to **teal/coral**. The bubble-grid logo was kept.
4. Renamed from Kwiz to Iskorer to **Iskor.app**, with a friendlier sans-serif font.
5. New custom icons and GradeCam-like wording replaced; "Form Identifier" became **Iskor code**.
6. App icon chosen: **A · Stacked** (bubble grid + Isko·r).
7. Bug assessment and fixes (§16).
8. Built-in sample tools: test copies, Iskor-code diagram, sample files, icon downloads.
9. About, Acknowledgements, References and Privacy Policy pages. Developer: JCP Villanueva.
10. Desktop program (Windows installer and portable), GitHub project with automatic Mac/Windows/Linux builds, Android groundwork (§22).

---

## 21. Roadmap ideas

- **Code signing** for Windows and Mac, so no security warnings appear on first launch.
- **Android / Play Store** release (see §22: printing and file saving on phones still to be done).
- **Phone scanning:** use a phone camera as a wireless scanner on the same Wi-Fi.
- **Sync between computers** (export/import of the form registry, or an optional cloud sync).
- Chemistry formatting in quiz text (subscripts like CH₃, charges, arrows).
- Question bank shared across assignments; random question pools per version.
- Shuffled answer choices per version (not only question order).
- Student result slips (print one small report per student).

---

## 22. Desktop, GitHub and Play Store

### How the desktop app is made
The desktop app uses **Electron** (version 45), which is the Chromium browser engine packaged as a program. It shows the same `Iskor.html`, so every feature behaves exactly as in Chrome. The desktop shell (`desktop/main.js`) adds:
- One window only (opening Iskor again focuses the existing window)
- The camera is allowed automatically, so there is no permission bar
- Downloads open a **Save as…** dialog
- Web links open in the normal browser
- Menu: File, View, Help (*Where is my data?*, *About Iskor*)

| File | Platform | Notes |
|---|---|---|
| `Iskor-Setup-1.0.0.exe` | Windows 10/11, 64-bit | Setup wizard (custom NSIS script `desktop/installer/iskor.nsi`). Teal sidebar art: "Mabuhay ang mga Guro!" |
| `Iskor-Portable-…` | Windows | No installation |
| `Iskor-1.0.0-mac-arm64.dmg` / `-x64.dmg` | macOS 12 or later | Apple-chip / Intel. Ad-hoc signed, so the first time you open it, right-click → Open |
| `Iskor-1.0.0-linux-x86_64.AppImage`, `.deb` | Linux | |

The program's file details show *Iskor*, version 1.0.0, © 2026 Joselito Christian Paulus Villanueva.

### GitHub project (`iskor-github.zip`)
```
iskor/
├── src/  samples/  assets/icons/        app source, sample files, icons
├── build.py                             builds dist/Iskor.html (+ desktop and android copies)
├── desktop/                             Electron app, installer script and art
├── android/                             Capacitor (Android) groundwork, experimental
├── tests/                               Playwright tests (scanner, photos, clean scans, UI)
├── docs/                                documentation, privacy policy, release guide, screenshots
└── .github/workflows/                   build.yml (all platforms), android.yml (APK + Play Store .aab)
```
- **Mac installer without a Mac:** GitHub's macOS machines build the `.dmg`. Push a tag such as `v1.0.0`; after about 15 minutes, a **Release** page lists every installer (see `docs/RELEASING.md`).
- The project is set up for the GitHub account `xycreatives26` (repository `iskor`).

### Play Store (phase 2)
`android/` holds a **Capacitor** setup (app id `com.xycreatives.iskor`, camera permission). The *Android (experimental)* workflow builds a test APK. Before a Play Store release:
1. **Printing:** Android WebView has no `window.print()`. It needs a print plugin, or PDFs that are saved and shared.
2. **Saving files** (backups, CSV, PDFs): blob downloads don't work in a WebView. They need the Filesystem and Share plugins.
3. **Phone layout:** the sidebar and tables need a small-screen design.
4. **Camera:** the runtime permission prompt and the rear camera by default.
5. **Store items:** a Google Play developer account (one-time US$25), a signed release bundle (.aab), a privacy-policy URL (`docs/PRIVACY.md` via GitHub Pages), screenshots, a feature graphic, the content rating, and the Data safety form ("no data collected").
