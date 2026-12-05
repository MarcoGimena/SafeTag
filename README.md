# SafeTag

SafeTag is a browser-based prototype for a smart keychain and lost-item recovery experience with NFC, BLE detection, and mobile-friendly public contact sharing.

## Features

- Landing page for SafeTag introduction
- Sign-up and login flow
- Dashboard with BLE and location status
- BLE connection workflow using the Web Bluetooth API
- Map display using Leaflet and OpenStreetMap
- Editable user profile and public profile preview
- Emergency contact management
- Public profile page for NFC tag scanning
- Firebase-ready configuration notes and security rule template

## Local development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy the environment file:
   ```bash
   copy .env.example .env
   ```
3. Fill in Firebase values for your Firebase project.
4. Start the app:
   ```bash
   npm run dev
   ```

## Firebase setup

1. Create a Firebase project at https://console.firebase.google.com.
2. Enable Authentication and choose Email/Password sign-in.
3. Create a Firestore database and deploy the rules in `firestore.rules`.
4. Add your web app configuration to `.env`.
5. Keep secret values in local environment files only and never commit them to source control.

## BLE configuration

The app includes placeholder BLE UUID values in `src/config/bleConfig.js`.

- Update `serviceUuid` and `characteristicUuid` to match the actual ESP32-C6 firmware.
- The device should advertise using a recognizable SafeTag name.
- The firmware must expose a matching GATT service and characteristic with the same UUID values used by the browser.
- Web Bluetooth is only available in compatible Chromium-based browsers and requires HTTPS or localhost.

## NFC requirements

The app generates a public profile URL for the tag, but writing the URL to a real NTAG213 tag requires:

- a physical NTAG213 tag,
- a phone with NFC,
- a compatible NFC-writing application,
- a real public profile URL hosted on a secure HTTPS domain.

The website cannot directly write to the physical tag from a normal browser without compatible hardware and app support.

## Security note

This project is a prototype. Firebase credentials and private configuration should never be committed to a public repository.
