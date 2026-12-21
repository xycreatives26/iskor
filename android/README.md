# Iskor for Android (phase 2)

This folder holds the groundwork for a Play Store version. It uses **Capacitor**, which wraps the same `Iskor.html` in an Android app.

## Try a test ## Build on GitHub (no Android Studio needed)
Go to Actions → **Android** → **Run workflow**, enter the version (for example `1.0.0`), then click Run. After about 10 minutes the run's page has:
- **iskor-android-test**: an APK to install on your own phone for testing (allow "Install unknown apps")
- **iskor-android-release**: `Iskor-1.0.0-N.aab` for Google Play, plus a signed APK. This appears only after the signing key below is set up.

Each run gets a new version code (the run number), which Google Play requires for every upload.

## One-time: create your upload key
Google Play needs every upload signed with *your* key.
1. On a PC with Java installed (Android Studio includes it), run:
   ```
   keytool -genkeypair -v -keystore iskor-upload.jks -alias iskor -keyalg RSA -keysize 2048 -validity 10000
   ```
   Choose a password and answer the name questions (for example *Joselito Christian Paulus Villanueva*, *PH*).
2. **Back up `iskor-upload.jks` and the password** (for example on a USB drive and in Google Drive). Never put it in the repository.
3. Turn the file into text. In Windows PowerShell:
   ```
   [Convert]::ToBase64String([IO.File]::ReadAllBytes("iskor-upload.jks")) | Set-Clipboard
   ```
4. On GitHub, go to the repository → **Settings → Secrets and variables → Actions → New repository secret** and add these four:

| Name | Value |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | paste (the text copied in step 3) |
| `ANDROID_KEYSTORE_PASSWORD` | your keystore password |
| `ANDROID_KEY_ALIAS` | `iskor` |
| `ANDROID_KEY_PASSWORD` | your key password (often the same) |

Secrets stay hidden, even in a public repository.

## Upload to Google Play
1. In Play Console: **Create app** → name *Iskor*, app, free.
2. Turn on **Play App Signing** (the default). Google keeps the final signing key; yours is only the *upload* key, so a lost upload key can be reset.
3. **Testing → Closed testing** → create a release → upload the `.aab`.
4. Fill in the store listing, privacy policy URL, Data safety and content rating (checklist below).

## Build on your own PC (optional)
Needs Node 22, JDK 21 and Android Studio:
```
python ../build.py
npm install
npx cap add android
node add-camera-permission.js
npx cap sync android
npx cap open android
```

now
The app opens, and the Quiz Builder, classes, students, the answer keys, scanning with the phone camera and Insights all work. Data stays on the phone.

## To do before a Play Store release
| Area | Problem in Android WebView | Fix |
|---|---|---|
| Printing | `window.print()` does nothing | Add a print plugin (Android Print Manager), or save PDFs and share them |
| Saving files (backup, CSV, PDF, test copies) | Blob downloads are ignored | Use the `@capacitor/filesystem` and `@capacitor/share` plugins |
| Camera | Needs a runtime permission prompt; should use the rear camera | `@capacitor/camera` permissions plus `facingMode: "environment"` |
| Layout | Designed for laptop screens | A phone layout: bottom navigation and card lists instead of wide tables |
| Opening files | File inputs need the `READ_MEDIA_IMAGES` flow | Test the upload of photos and CSV files |

## Play Store checklist
- [ ] Google Play Console developer account (one-time US$25)
- [ ] App id `com.xycreatives.iskor` (cannot be changed after publishing)
- [ ] Release signing key (keep it safe and backed up) and an `.aab` bundle (`./gradlew bundleRelease`)
- [ ] Privacy-policy URL: turn on GitHub Pages for `docs/`, then use `…/PRIVACY`
- [ ] Data safety form: *No data collected or shared*
- [ ] Content rating questionnaire, target audience (teachers, 18+)
- [ ] Store listing: icon 512×512 (`assets/icons/iskor-512.png`), a 1024×500 feature graphic, at least 2 phone screenshots, and a short and full description
- [ ] Closed testing with 12+ testers for 14 days (required for new personal accounts)
