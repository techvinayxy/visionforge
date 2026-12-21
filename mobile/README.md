# VISIONFORGE Mobile App

A separate Expo / React Native application for Android and iOS. It reuses the shared VISIONFORGE product catalogue and the existing production API; it does not modify the website, backend, or database schema.

## Android APK test build

A GitHub Actions workflow builds a debug APK whenever this branch is updated, or when manually started:

1. Open the repository's **Actions** tab.
2. Select **Build VISIONFORGE Android APK**.
3. Select **Run workflow** (or wait for the branch push build).
4. Open the completed run and download the `visionforge-android-apk` artifact.
5. Extract the ZIP and install `app-debug.apk` on an Android phone. Android may ask you to allow installation from that source.

The APK is a test build, not a Play Store release. No signing key or paid build service is required for this debug APK.

## Local development

```bash
cd mobile
npm install
npx expo start
```

The catalogue is imported from `../shared/catalogue.mjs`; live stock and approved seller listings are read from `https://visionforge-api.vercel.app`.
