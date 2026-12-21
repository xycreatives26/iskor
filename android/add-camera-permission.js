// Adds the camera permission to the generated Android manifest (needed for scanning).
const fs = require('fs');
const f = 'android/app/src/main/AndroidManifest.xml';
let s = fs.readFileSync(f, 'utf8');
if (!s.includes('android.permission.CAMERA')) {
  s = s.replace('<application', '<uses-permission android:name="android.permission.CAMERA" />\n    <uses-feature android:name="android.hardware.camera" android:required="false" />\n\n    <application');
  fs.writeFileSync(f, s);
  console.log('camera permission added');
}
