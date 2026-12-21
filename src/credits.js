'use strict';
/* ============ About · Acknowledgements · References · Privacy Policy ============ */
const DEV = { short: 'JCP Villanueva', full: 'Joselito Christian Paulus Villanueva' };
const RELEASE = 'December 2026';
const iconBig = (px = 110) => ICON_SVG.replace(/width="512" height="512"/, `width="${px}" height="${px}" style="filter:drop-shadow(0 6px 14px rgba(12,59,58,.25))"`);
const credLinks = cur => `<div class="ctrl" style="justify-content:center;margin-top:14px">${[['about', 'About'], ['ack', 'Acknowledgements'], ['refs', 'References'], ['privacy', 'Privacy Policy']].map(([k, t]) => `<button class="btn ${k === cur ? '' : 'ghost'} sm" data-set="${k}">${t}</button>`).join('')}</div>`;

function aboutHTML() {
  return `<div class="center" style="padding:14px 10px 4px">${iconBig()}
    <h2 style="font-size:34px;margin:8px 0 0;font-weight:800">Isko<span style="color:#ff7a59">r</span><span style="font-size:16px;color:#5f7372">.app</span></h2>
    <div class="muted">Print · Scan · Grade, offline</div>
    <div class="small muted" style="margin-top:2px"><b>Iskor</b> = score · <b>Isko</b> = the scholar it serves</div>
    <div class="card" style="max-width:440px;margin:16px auto 0;text-align:left">
      <table style="width:100%;font-size:13.5px;border-collapse:collapse">
        <tr><td class="muted" style="padding:4px 0;width:42%">Version</td><td><b>${KWIZ_VERSION}</b> (${RELEASE})</td></tr>
        <tr><td class="muted" style="padding:4px 0">Developer</td><td><b>${DEV.short}</b></td></tr>
        <tr><td class="muted" style="padding:4px 0">Made by</td><td><b>${DEV.full}</b></td></tr>
        <tr><td class="muted" style="padding:4px 0">Made in</td><td>the Philippines 🇵🇭</td></tr>
        <tr><td class="muted" style="padding:4px 0">Works</td><td>100% offline: no account, no internet</td></tr>
      </table></div>
    <p class="small" style="max-width:480px;margin:14px auto 0;line-height:1.55">Iskor helps teachers create quizzes, print scannable answer sheets and test papers, grade them in seconds with a webcam or photos, and understand results through item analysis, all on their own computer.</p>
    <div class="ctrl" style="justify-content:center">${ic('dl', 15)}<span class="small">App icon:</span>${[1024, 512, 256, 128, 64].map(s => `<button class="btn ghost sm" data-act="iconDl" data-s="${s}">${s} px</button>`).join('')}<button class="btn ghost sm" data-act="iconDl" data-s="svg">SVG</button></div>
    <p class="small muted" style="margin:6px 0 0">© 2026 ${DEV.full}. All rights reserved.</p>
    <p style="font-size:18px;font-weight:800;color:#0f8b82;margin:12px 0 0">Mabuhay ang mga Guro! 🍎</p>
    ${credLinks('about')}</div>`;
}

function ackHTML() {
  return `<div style="padding:6px 4px;line-height:1.6">
    <div class="center">${iconBig(64)}<h2 style="margin:6px 0 2px;font-weight:800">Acknowledgements</h2><div class="small muted">Pasasalamat</div></div>
    <div class="card" style="margin-top:14px;border-left:5px solid #ff7a59;background:#fffaf7">
      <h3 style="margin:0 0 6px;color:#0c3b3a">Para sa mga Gurong Pilipino</h3>
      <p style="margin:0">Iskor is dedicated to the <b>Filipino teachers</b> who check stacks of test papers late into the night, who teach in crowded classrooms and far-flung schools, who buy materials with their own money, and who still show up every day for their students.</p>
      <p style="margin:8px 0 0">Kayo ang tunay na <i>iskolar ng bayan</i>, at kayo ang dahilan kung bakit may mga Isko. Sana'y mapagaan ng Iskor kahit kaunti ang inyong trabaho, para mas marami kayong oras sa pagtuturo, sa inyong mga estudyante, at sa inyong pamilya.</p>
      <p style="margin:10px 0 0;font-size:20px;font-weight:800;color:#0f8b82">Mabuhay ang mga Guro! 🇵🇭</p></div>
    <h3>Thank you to</h3>
    <ul style="margin-top:0">
      <li>The <b>students</b>, our <i>Iskos at Iskas</i>, whose answer sheets inspired this app.</li>
      <li>The <b>teachers and colleagues</b> who shared how they grade, what slows them down, and what they wish a grading tool could do.</li>
      <li>The <b>educational measurement researchers</b> whose methods power Iskor's reports (see References).</li>
      <li>The makers of the open web platform and <b>Electron</b>, which let Iskor run offline on any computer.</li>
    </ul>
    <p class="small muted">Developed by <b>${DEV.short}</b>, made by <b>${DEV.full}</b>.</p>
    ${credLinks('ack')}</div>`;
}

function refsHTML() {
  const R = [
    ['Test reliability (KR-20)', 'Kuder, G. F., & Richardson, M. W. (1937). The theory of the estimation of test reliability. <i>Psychometrika, 2</i>(3), 151–160.'],
    ['Upper–lower 27% groups (discrimination index D)', 'Kelley, T. L. (1939). The selection of upper and lower groups for the validation of test items. <i>Journal of Educational Psychology, 30</i>(1), 17–24.'],
    ['Item analysis, difficulty (p) and point-biserial correlation', 'Crocker, L., & Algina, J. (1986). <i>Introduction to Classical and Modern Test Theory</i>. Holt, Rinehart and Winston.'],
    ['Item discrimination guidelines (≥ 0.30 good, 0.20–0.29 fair)', 'Ebel, R. L., & Frisbie, D. A. (1991). <i>Essentials of Educational Measurement</i> (5th ed.). Prentice Hall.'],
    ['Standard error of measurement', 'Harvill, L. M. (1991). Standard error of measurement. <i>Educational Measurement: Issues and Practice, 10</i>(2), 33–41.'],
    ['Philippine grading descriptors (grade-band preset)', 'Department of Education. (2015). <i>DepEd Order No. 8, s. 2015: Policy Guidelines on Classroom Assessment for the K to 12 Basic Education Program</i>.'],
    ['Perspective correction of photographed sheets (homography)', 'Hartley, R., & Zisserman, A. (2004). <i>Multiple View Geometry in Computer Vision</i> (2nd ed.). Cambridge University Press.'],
    ['Adaptive thresholding for uneven lighting', 'Bradley, D., & Roth, G. (2007). Adaptive thresholding using the integral image. <i>Journal of Graphics Tools, 12</i>(2), 13–21.'],
    ['Error-detecting check on the Iskor code (CRC-8)', 'Peterson, W. W., & Brown, D. T. (1961). Cyclic codes for error detection. <i>Proceedings of the IRE, 49</i>(1), 228–235.'],
    ['Plain-text quiz format used by the Quiz Builder', 'Moodle documentation: “Aiken format” for multiple-choice questions.'],
    ['Data privacy (Philippines)', 'Republic Act No. 10173, <i>Data Privacy Act of 2012</i>, and its Implementing Rules and Regulations (National Privacy Commission, 2016).']
  ];
  return `<div style="padding:6px 4px"><div class="center">${iconBig(64)}<h2 style="margin:6px 0 2px;font-weight:800">References</h2><div class="small muted">The methods behind Iskor's scanning and reports</div></div>
    <table class="t" style="margin-top:14px">${R.map(([w, c]) => `<tr><td style="width:34%;vertical-align:top"><b>${w}</b></td><td class="small" style="line-height:1.5">${c}</td></tr>`).join('')}</table>
    <p class="small muted" style="margin-top:10px">Iskor was written independently. It is not affiliated with, endorsed by, or derived from the code of any other grading product. Product names mentioned in its documentation belong to their owners.</p>
    ${credLinks('refs')}</div>`;
}

function privacyHTML() {
  return `<div style="padding:6px 4px;line-height:1.6"><div class="center">${iconBig(64)}<h2 style="margin:6px 0 2px;font-weight:800">Privacy Policy</h2><div class="small muted">Effective ${RELEASE} · Iskor ${KWIZ_VERSION}</div></div>
    <div class="card" style="margin-top:14px;background:#f2fbf9;border-color:#bfe5df"><b>In short:</b> Iskor works entirely on your computer. It does not collect, send, sell or share any data. There is no account, no tracking and no internet connection.</div>
    <h3>1. What Iskor stores</h3>
    <p style="margin-top:0">To grade papers, Iskor keeps the information <i>you</i> enter or scan: class and student names, student ID numbers, quizzes and answer keys, students' answers and scores, settings, and (if enabled) a small image of each scanned paper. These are personal data of your students.</p>
    <h3>2. Where it is stored</h3>
    <p style="margin-top:0">Only on this computer: in the browser's local storage when Iskor is opened as a file, or in Iskor's own data folder when installed as a desktop app. Iskor makes no network connections: no servers, analytics, advertising or cloud sync.</p>
    <h3>3. Camera</h3>
    <p style="margin-top:0">The webcam is used only on the Scan screen, after you allow it. Frames are analysed on your computer to read answer sheets and are discarded immediately. Only the cropped image of a successfully read sheet is saved, for your review, and you can turn this off in Settings → Scanning.</p>
    <h3>4. Files you create</h3>
    <p style="margin-top:0">Backups, CSV/Excel exports, PDFs and test copies are saved only where you choose. Treat them as confidential: they may contain student names, IDs and grades.</p>
    <h3>5. Your responsibilities as a teacher</h3>
    <ul style="margin-top:0"><li>Use student information only for teaching and assessment, following your school's policies and the <b>Data Privacy Act of 2012 (RA 10173)</b>.</li>
      <li>Protect the computer with a password, and don't leave backups on shared or public computers.</li>
      <li>Remove data you no longer need, for example at the end of the school year (Settings → Backup & Data → Erase all data).</li></ul>
    <h3>6. Deleting data</h3>
    <p style="margin-top:0">You can delete individual results, students, classes or assignments at any time, or erase everything from Settings → Backup & Data. Uninstalling the desktop app does not delete your data automatically; erase it first if you want it gone.</p>
    <h3>7. Changes and contact</h3>
    <p style="margin-top:0">If this policy changes, the new version will be shown here with a new effective date. Questions: contact the developer, <b>${DEV.full}</b> (${DEV.short}).</p>
    ${credLinks('privacy')}</div>`;
}
