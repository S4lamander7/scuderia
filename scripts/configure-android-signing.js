import fs from 'fs';
import path from 'path';

const gradlePath = path.join(process.cwd(), 'android', 'app', 'build.gradle');
const versionJsonPath = path.join(process.cwd(), 'public', 'version.json');

let content = fs.readFileSync(gradlePath, 'utf8');

// Auto-sync versionCode & versionName from public/version.json so Android always updates cleanly over older APKs!
try {
  const { version } = JSON.parse(fs.readFileSync(versionJsonPath, 'utf8'));
  const [maj = 1, min = 0, pat = 0] = String(version)
    .split('.')
    .map((n) => parseInt(n, 10) || 0);
  const versionCode = maj * 10000 + min * 100 + pat;
  content = content.replace(/versionCode\s+\d+/, `versionCode ${versionCode}`);
  content = content.replace(/versionName\s+"[^"]+"/, `versionName "${version}"`);
  console.log(`Set Android versionName="${version}", versionCode=${versionCode}`);
} catch (err) {
  console.warn('Could not sync version from public/version.json:', err);
}

if (!content.includes('signingConfigs')) {
  const signingBlock = `
    signingConfigs {
        release {
            storeFile file("release.keystore")
            storeType "PKCS12"
            storePassword System.getenv("STORE_PASSWORD")
            keyAlias System.getenv("KEY_ALIAS")
            keyPassword System.getenv("KEY_PASSWORD")
        }
    }
`;
  content = content.replace(/buildTypes\s*\{/, `${signingBlock}\n    buildTypes {`);
  content = content.replace(
    /release\s*\{/,
    `release {\n            signingConfig signingConfigs.release`
  );
  console.log('Configured Gradle release signing successfully.');
} else {
  console.log('signingConfigs already present in build.gradle.');
}

fs.writeFileSync(gradlePath, content, 'utf8');
