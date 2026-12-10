# OpenBot Studio (Android Build Package)

ชุดไฟล์สำหรับสร้างไฟล์ `.apk` บน GitHub Actions โดยไม่ต้องใช้คอมพิวเตอร์

## ขั้นตอนสร้าง APK ผ่านมือถือ
1. แตกไฟล์ `openbot-studio-android.zip`
2. สร้าง Repository ใหม่บน GitHub (เลือก Public หรือ Private ก็ได้)
3. อัปโหลดไฟล์และโฟลเดอร์ทั้งหมดในนี้ขึ้น Repository (`main` branch) โดยต้องมี `.github/workflows/build-android.yml`
4. เปิดแท็บ **Actions** บน GitHub รอ Build เสร็จ แล้วดาวน์โหลด **`openbot-studio-apk`** (`app-debug.apk`) มาติดตั้งลงเครื่อง
