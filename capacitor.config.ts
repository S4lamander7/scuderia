import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.scuderia.home',
  appName: 'Scuderia',
  webDir: 'dist',
  server: {
    // Loads live GitHub Pages PWA inside native Android shell so every git push delivers instant OTA updates!
    url: 'https://s4lamander7.github.io/scuderia/',
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#fffaf7',
  },
};

export default config;
