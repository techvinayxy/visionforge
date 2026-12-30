# VISIONFORGE Mobile App

Native Expo / React Native Android and iOS application. The mobile app uses dedicated native screens and does not render the website inside a WebView.

## Implemented in this branch

- Native welcome, sign-in, registration and email OTP screens.
- Session token and profile stored with Expo SecureStore.
- Native marketplace home, category filtering and product-detail view.
- Public live inventory snapshot from the existing API; missing inventory records are shown as unavailable rather than inheriting catalogue stock.
- Android hardware-back handling for the current screen flow.

## Known limitations

- Product descriptions and base catalogue information currently come from the shared catalogue module, not a dedicated public product API.
- PC Builder is a placeholder and is not yet implemented.
- Cart, wishlist, checkout, order history, seller functions and push notifications are not implemented in the native app.
- Session restoration currently uses locally stored session data; server-side token validation and expiry handling remain to be completed.
- Device-level testing is still required. A successful APK build is not proof that all flows work.

## Android APK test build

1. Open the repository's **Actions** tab.
2. Select **Build VISIONFORGE Android APK**.
3. Open the completed run and download the `visionforge-android-apk` artifact.
4. Extract the ZIP and install `app-release.apk` on an Android phone.

The APK is a test build, not a Play Store release. No production deployment or merge is performed from this branch.

## Local development

```bash
cd mobile
npm install
npx expo start
```
