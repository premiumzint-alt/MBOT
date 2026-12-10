$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
npm install
npm run build:web
if (!(Test-Path "android")) {
  npx cap add android
}
npx cap sync android
Set-Location android
.\gradlew.bat assembleDebug
Write-Host "APK ready at: mobile\android\app\build\outputs\apk\debug\app-debug.apk"
