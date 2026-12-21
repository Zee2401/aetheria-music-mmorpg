# Aetheria

A polished music-themed mobile MMORPG prototype built with Expo and React Native.

## Run locally

```bash
npm install
npm run web
```

For Android:

```bash
npx expo start --android
```

For iOS:

```bash
npx expo start --ios
```

## Build

This project includes an `eas.json` configured for development, preview APK, and production app-bundle builds.

```bash
npx eas-cli build --platform android --profile preview
npx eas-cli build --platform android --profile production
```
