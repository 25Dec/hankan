import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.hankan.study',
  appName: 'Hankan',
  webDir: 'out',
  android: {
    allowMixedContent: false,
    backgroundColor: '#ecefe9',
  },
};

export default config;
