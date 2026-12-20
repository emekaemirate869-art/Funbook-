import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.funbook.app',
  appName: 'Funbook',
  webDir: '.',
  server: {
    androidScheme: 'https'
  }
};

export default config;
