# Releasing Iskor

## One-time setup
1. Create a **public** repository on GitHub named `iskor` (account `xycreatives26`). It must be public so that teachers can download installers from the Releases page without a GitHub account; builds are also free. The licence (all rights reserved) still applies to the code.
2. Upload this folder's contents to it. Either drag the files onto the GitHub page, or use the command line:
   ```
   git init && git add . && git commit -m "Iskor 1.0.0"
   git branch -M main
   git remote add origin https://github.com/xycreatives26/iskor.git
   git push -u origin main
   ```
3. The project is already set up for the GitHub account `xycreatives26`.

## Make a release (Windows, Mac and Linux installers)
1. Change the version in `desktop/package.json` and `src/ui6.js` (`KWIZ_VERSION`), then add notes to `CHANGELOG.md`.
2. Push a tag:
   ```
   git tag v1.0.1 && git push origin v1.0.1
   ```
3. Wait about 15–20 minutes. The **Actions** tab shows the progress.
4. The **Releases** page then has these files:
   - `Iskor-Setup-1.0.1.exe`
   - `Iskor-Portable-1.0.1.exe`
   - `Iskor-1.0.1-mac-arm64.dmg`
   - `Iskor-1.0.1-mac-x64.dmg`
   - Linux `.AppImage` and `.deb`
   - `Iskor.html`

To test a build without publishing, open Actions → **Build Iskor** → **Run workflow**. The files then appear under *Artifacts* on that run's page.

> GitHub Actions minutes: the build uses about 15 minutes of Linux, 15 of Windows and 10 of macOS time. Public repositories build for free. Private ones count against the monthly free allowance, and macOS minutes count 10×.

## Code signing (optional, removes security warnings)
| | Without signing (now) | With signing |
|---|---|---|
| Windows | SmartScreen says "Windows protected your PC" → *More info → Run anyway* | A code-signing certificate (about US$100–400 a year, or Azure Trusted Signing). Add `CSC_LINK` / `CSC_KEY_PASSWORD` secrets |
| macOS | First launch: right-click → **Open** → **Open** | Apple Developer Program (US$99 a year). Add a Developer ID certificate and notarization secrets, and remove `"identity": null` and `afterPack` from `desktop/package.json` |

## Building locally
- **Windows** (on a Windows PC with Node.js 22 and Python):
  ```
  python build.py
  cd desktop
  npm ci
  npm run dist:win
  ```
- **Mac** (on a Mac): the same steps, with `npm run dist:mac`.
- **Custom installer script:** `desktop/installer/iskor.nsi` is the hand-made setup wizard used for 1.0.0. To use it, build `npx electron-builder --win dir`, then compile the script with NSIS 3 (`makensis desktop/installer/iskor.nsi`). The automatic GitHub build uses electron-builder's own NSIS wizard, which has the same pages and options.
