# MedX Global

Bare React Native app generated with the React Native Community CLI. It does not use the Expo app workflow.

## Requirements

- Node.js 24.3+ (recommended), 22.13+, or 26+
- Xcode and CocoaPods for iOS
- Android Studio and the Android SDK for Android

The `.nvmrc` file selects Node 24 when using `nvm`:

```sh
nvm install
nvm use
npm install
```

## Run the app

Start Metro in one terminal:

```sh
npm start
```

Run a native target in another terminal:

```sh
npm run ios
npm run android
```

For iOS, install CocoaPods dependencies after cloning or changing native packages:

```sh
cd ios
pod install
cd ..
```

When building from Xcode, open `ios/MedXGlobal.xcworkspace` (the CocoaPods workspace), not `ios/MedXGlobal.xcodeproj`. The workspace builds the React Native pods and exposes the `React` and `React_RCTAppDelegate` modules used by `SceneDelegate.swift`.

## App structure

```text
src/
  app/                         app composition
  assets/images/               bundled visual assets
  features/auth/               login, two-step verification, and auth API
    api/
    components/
    hooks/
    screens/
    types/
  features/dashboard/          authenticated ePCR and Check In module choices
    components/
    screens/
  features/epcr/                mobile ePCR section menu and Agency Information
    api/
    components/
    hooks/
    screens/
    types/
  shared/
    api/                        form-encoded HTTP client
    components/common/           shared app components
    components/ui/               reusable UI primitives
    config/                      service configuration
    lib/                         small shared utilities
```

Keep feature behavior in its feature module. Screens compose feature components; shared UI components stay domain-neutral.

## Login API

The login UI follows the MedX staging page. Its service configuration is centralized in `src/shared/config/apiConfig.ts` and currently targets `https://app.medx-global.com/staging`.

The auth feature sends the existing login form fields to `Login.aspx?type=login`, including the SHA-256 password representation used by the staging page. It also supports the server's email verification and authenticator verification/setup calls through `RequestHandler.ashx`. Requests include the native cookie jar for the server session. Passwords and verification codes are not persisted or logged. If the server requires an image CAPTCHA after repeated failed attempts, the app offers the existing web login to complete that challenge.

Forgot-password opens the staging site's existing `forgotPassword.aspx` flow. The API base URL is intentionally explicit; change it only after the production host and auth contract are confirmed.

## Styling

The app uses Tailwind CSS 4.3.5 with NativeWind 5.0.0-rc.2. `@expo/metro-config` supplies the CSS pipeline for the framework-less setup; a `patch-package` patch resolves its optional Expo peer without adding the Expo SDK or Expo CLI workflow.
