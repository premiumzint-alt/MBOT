#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
npm install
npm run build:web
if [ ! -d "android" ]; then
  npx cap add android
fi
npx cap sync android
cd android
./gradlew assembleDebug
echo "APK ready at: mobile/android/app/build/outputs/apk/debug/app-debug.apk"
