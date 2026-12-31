# Expense Tracker

An app to keep track of what I spend, see where it goes each month, and get a warning before I blow the budget.

I first made this in January 2026 as an Android app in Kotlin. It worked, but it only ran on Android and had no login, so everyone using it shared one list. In December 2026 I started rebuilding it in React Native to fix that. The old APK is still in [`original/`](original/) if you want to compare.

## What it does

- Log in with email and password, so your expenses are yours
- Add, edit and delete expenses (long-press to pick a few and delete them together)
- Works without internet. Anything you add offline syncs once you're back online
- Stays in sync if you're logged in on more than one device
- Shows the last six months as a chart. Tap a month to see what you spent on
- Set a monthly budget and get an alert at 80% and again at 100%

## Built with

React Native, Expo, TypeScript, Firebase Authentication and Cloud Firestore.

I went with Firebase because there's no server to host, and it handles offline storage and syncing on the phone. The phone app uses the native Firebase SDK and the browser version uses the web one. `src/firebase` hides that difference, so all the screens are shared.

## Keeping data private

With no server in between, the app talks straight to the database, so the rules in [`firestore.rules`](firestore.rules) are what keep people out:

- You can only read or change your own expenses. Everything else is blocked.
- Bad data is rejected by the database too, not just by the form. Negative amounts, made-up categories and extra fields don't get in.
- [`tests/rules.test.ts`](tests/rules.test.ts) tries to break in as another user, as someone logged out, and with junk data.

A few smaller things: passwords are handled by Firebase and never stored by the app, Android backups are turned off, and budget alerts don't show amounts because they can pop up on a locked screen.

## Trying it out

You'll need Node.js and Java. You don't need a Firebase account, since it runs against a local emulator.

```sh
npm install
npm run emulators   # leave this running
npm run web         # in a second terminal
```

Before starting, make a file called `.env.development.local` with:

```
EXPO_PUBLIC_FIREBASE_API_KEY=demo
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=localhost
EXPO_PUBLIC_FIREBASE_PROJECT_ID=demo-expense-tracker
EXPO_PUBLIC_FIREBASE_APP_ID=demo
EXPO_PUBLIC_USE_EMULATOR=1
```

To run the tests:

```sh
npm test
npm run test:rules   # stop the emulators first
```

## Building it for Android

1. Create a project in the [Firebase console](https://console.firebase.google.com). Turn on email/password login and create a Firestore database in production mode.
2. Add an Android app called `com.devvv27.expensetracker` and put its `google-services.json` in this folder.
3. Upload the rules with `npx firebase login`, then `npx firebase deploy --only firestore:rules --project YOUR_PROJECT_ID`.
4. With Android Studio installed, run `npx expo run:android --variant release`.

The APK ends up in `android/app/build/outputs/apk/release/`.
