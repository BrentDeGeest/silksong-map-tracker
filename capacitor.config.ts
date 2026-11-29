import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.silksong.maptracker',
  appName: 'Silksong Map Tracker',
  webDir: 'www',
  android: {
    backgroundColor: '#14110f',
    allowMixedContent: false
  }
};

export default config;
