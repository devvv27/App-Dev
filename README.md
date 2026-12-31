# Expense Tracker

A React Native app for tracking personal expenses, with live sync across devices, offline support, spending charts and budget alerts.

**History:** I built the original version as a native Kotlin Android app in January 2026. This repository is its rebuild in React Native, started in December 2026. The original APK is in [`original/`](original/).

## Features

- Email and password login, with password reset
- Add, edit and delete expenses, and long-press to delete several at once
- Changes appear live on every device you are logged in on
- Works offline: changes are saved on the device and sync when the connection returns
- Monthly spending chart with a breakdown by category
- Monthly budget, with an alert at 80% and at 100%

## Tech stack

React Native, Expo (Expo Router), TypeScript, Firebase Authentication, Cloud Firestore, Expo Notifications.

## Architecture

```
src/app/         Screens (Expo Router: each file is a screen)
src/components/  Shared interface pieces
src/lib/         Expense logic, login state, live data and budget alerts
src/firebase/    index.ts for phones, index.web.ts for browsers
firestore.rules  Who can read and write what
tests/           Unit tests and security rule tests
```

Phones use the native Firebase SDK and browsers use the web SDK. Both files export the same functions, so every screen is shared.

There is no server to run. The app talks to Firestore directly, and the security rules decide what each request may do.

## Security

- **Private by user:** data lives under `users/{uid}`, and the rules only let that signed-in user read or change it.
- **Denied by default:** any path the rules do not mention is blocked.
- **Validated writes:** the database rejects wrong types, unknown fields, unknown categories and out-of-range amounts, even if someone skips the app.
- **Tested:** `tests/rules.test.ts` attacks the rules as another user, as a logged-out visitor and with invalid data.
- **Passwords** are handled by Firebase Authentication and never stored by the app. Login and reset messages do not reveal whether an email has an account.
- **On the device:** Android backups are off, unused permissions are removed, and notifications never show amounts, because they can appear on a locked screen.
- **No secrets in the code.** The Firebase config identifies the project and is not a password, but this app's config is kept out of git too.

## Run it locally

Needs Node.js and Java (for the Firebase emulators). No Firebase account is needed.

```sh
npm install
cp .env.example .env.development.local   # use the emulator values below
npm run emulators                        # in one terminal
npm run web                              # in another
```

```
EXPO_PUBLIC_FIREBASE_API_KEY=demo
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=localhost
EXPO_PUBLIC_FIREBASE_PROJECT_ID=demo-expense-tracker
EXPO_PUBLIC_FIREBASE_APP_ID=demo
EXPO_PUBLIC_USE_EMULATOR=1
```

## Tests

```sh
npm test            # expense, date and budget logic
npm run test:rules  # security rules, on the Firestore emulator
npm run typecheck
```

## Build the Android app

1. In the [Firebase console](https://console.firebase.google.com), create a project, turn on **Email/Password** sign-in, and create a **Firestore** database in production mode.
2. Add an Android app with the package name `com.devvv27.expensetracker`, and save its `google-services.json` in the project root.
3. Publish the rules: `npx firebase login`, then `npx firebase deploy --only firestore:rules --project YOUR_PROJECT_ID`.
4. Install Android Studio with the Android SDK, then run `npx expo run:android --variant release`.

The APK is created in `android/app/build/outputs/apk/release/`.
