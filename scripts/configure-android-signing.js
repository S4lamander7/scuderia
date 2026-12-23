import fs from 'fs';
import path from 'path';

const gradlePath = path.join(process.cwd(), 'android', 'app', 'build.gradle');
let content = fs.readFileSync(gradlePath, 'utf8');

if (!content.includes('signingConfigs')) {
  const signingBlock = `
    signingConfigs {
        release {
            storeFile file("release.keystore")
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
  fs.writeFileSync(gradlePath, content, 'utf8');
  console.log('Configured Gradle release signing successfully.');
} else {
  console.log('signingConfigs already present in build.gradle.');
}
