# Arah Calculator

A simple, fast, fully offline everyday calculator built with Expo, React Native and TypeScript.

- App name: **Arah Calculator**
- Android package: `com.arah.calculator`
- Version: 1.0.0 (versionCode 1)
- Brand colour: Deep teal `#0F766E`

## Features
- Addition, subtraction, multiplication and division
- Decimal numbers, percentages and sign toggle
- Backspace, clear and repeated equals
- Expression preview and division-by-zero handling
- Automatic light and dark themes
- Offline operation; no backend, account, ads or tracking

## Develop
```bash
npm install
npm start
npm run typecheck
```

## Android builds
Create a new EAS project for this repository before building. Do not reuse the LEL Calculator EAS project.
```bash
eas init
eas build --platform android --profile preview

eas build --platform android --profile production
```

All calculations run locally on the device. The app does not transmit calculation data.
