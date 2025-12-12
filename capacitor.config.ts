import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.h1d023059.activitytracker',
  appName: 'Daily Activity Tracker',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    CapacitorSQLite: {
      iosDatabaseLocation: 'Library/CapacitorDatabase',
      iosIsEncryption: false,
      iosKeychainPrefix: 'activity-tracker',
      iosBiometric: {
        biometricAuth: false,
        biometricTitle: 'Biometric login for Activity Tracker'
      },
      androidIsEncryption: false,
      androidBiometric: {
        biometricAuth: false,
        biometricTitle: 'Biometric login for Activity Tracker',
        biometricSubTitle: 'Log in using your biometric credential'
      },
      electronIsEncryption: false,
      electronWindowsLocation: 'C:\\ProgramData\\CapacitorDatabases',
      electronMacLocation: '/Users/YOUR_NAME/CapacitorDatabases',
      electronLinuxLocation: 'Databases'
    }
  }
};

export default config;
