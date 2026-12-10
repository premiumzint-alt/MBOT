# OpenBot Studio Android App (Capacitor)

Android companion app that pairs with your desktop or self-hosted **OpenBot Studio** backend.

## Prerequisites
- Node.js 18+
- Android Studio (with Android SDK & Gradle)

## Build & Run on Android
```bash
cd mobile
npm install
npm run build:web
npx cap add android
npx cap sync android
npx cap open android
```

In Android Studio, click **Run** on an emulator or physical Android device (or **Build > Build APK(s)**).

## Pairing with Your PC / Server
1. Start the backend on your PC/server listening on LAN or Tailscale:
   ```bash
   OPENBOT_API_TOKEN=your-secret-token uvicorn app.main:app --host 0.0.0.0 --port 8420
   ```
2. Open **OpenBot Studio** on Android, go to **PAIRING**, and enter your host URL (e.g., `http://192.168.1.50:8420` or your Tailscale/HTTPS URL) and API token.
