import fs from 'fs';
import path from 'path';

// 1. Ensure POST_NOTIFICATIONS permission in AndroidManifest.xml (Android 13+)
const manifestPath = path.join(
  process.cwd(),
  'android',
  'app',
  'src',
  'main',
  'AndroidManifest.xml'
);

if (fs.existsSync(manifestPath)) {
  let manifest = fs.readFileSync(manifestPath, 'utf8');
  if (!manifest.includes('android.permission.POST_NOTIFICATIONS')) {
    manifest = manifest.replace(
      '<uses-permission android:name="android.permission.INTERNET" />',
      `<uses-permission android:name="android.permission.INTERNET" />\n    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />`
    );
    console.log('Added POST_NOTIFICATIONS permission to AndroidManifest.xml');
  }
  // Set minimalist Scuderia icon & high-priority channel for background FCM pushes!
  if (!manifest.includes('default_notification_icon')) {
    manifest = manifest.replace(
      '</application>',
      `    <meta-data android:name="com.google.firebase.messaging.default_notification_icon" android:resource="@drawable/ic_stat_scuderia" />\n        <meta-data android:name="com.google.firebase.messaging.default_notification_channel_id" android:value="scuderia_updates" />\n    </application>`
    );
    console.log('Added FCM default_notification_icon & channel metadata to AndroidManifest.xml');
  }
  fs.writeFileSync(manifestPath, manifest, 'utf8');
}

// 2. Add minimalist white vector status-bar icon (ic_stat_scuderia.xml)
const drawableDir = path.join(
  process.cwd(),
  'android',
  'app',
  'src',
  'main',
  'res',
  'drawable'
);
fs.mkdirSync(drawableDir, { recursive: true });

const vectorIconXml = `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <!-- Minimalist Scuderia peaked house roof + heart center -->
    <path
        android:fillColor="#00000000"
        android:strokeColor="#FFFFFFFF"
        android:strokeWidth="2.2"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:pathData="M3.5,11.5 L12,4 L20.5,11.5 M6,10.5 L6,19.5 L18,19.5 L18,10.5" />
    <path
        android:fillColor="#FFFFFFFF"
        android:pathData="M12,16.8 C12,16.8 8.8,14.5 8.8,12.7 C8.8,11.7 9.6,11 10.5,11 C11.1,11 11.7,11.4 12,11.9 C12.3,11.4 12.9,11 13.5,11 C14.4,11 15.2,11.7 15.2,12.7 C15.2,14.5 12,16.8 12,16.8 Z" />
</vector>
`;

fs.writeFileSync(
  path.join(drawableDir, 'ic_stat_scuderia.xml'),
  vectorIconXml,
  'utf8'
);
console.log('Created minimalist ic_stat_scuderia.xml status-bar notification icon');
