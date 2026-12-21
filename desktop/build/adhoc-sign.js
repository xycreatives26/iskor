// macOS only: give the app an "ad-hoc" code signature so it can run on Apple Silicon Macs
// without a paid Apple Developer certificate. (Users still right-click > Open the first time.)
// When you have a Developer ID certificate, remove "afterPack" and "identity": null from package.json.
const { execSync } = require('child_process');
exports.default = async function adhocSign(context) {
  if (context.electronPlatformName !== 'darwin') return;
  const app = `${context.appOutDir}/${context.packager.appInfo.productFilename}.app`;
  console.log(`  • ad-hoc signing ${app}`);
  execSync(`codesign --force --deep --sign - "${app}"`, { stdio: 'inherit' });
};
