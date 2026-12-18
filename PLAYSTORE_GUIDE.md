# Panduan Build Android, Google AdMob & Rilis Play Store — Teman Ibadah

Aplikasi **Teman Ibadah** (`com.temanibadah.app`) sudah dikonfigurasi menggunakan **Next.js Static Export + Capacitor 8 Android + Google AdMob**.

---

## 1. Prasyarat di Komputer (Wajib untuk Build `.apk` / `.aab`)

Capacitor 8 (`targetSdkVersion 36`, `compileSdkVersion 36`) memerlukan:

1. **Android Studio** terbaru (versi Otter 2025.2.1 atau lebih baru) — download di https://developer.android.com/studio
   - Saat instalasi, pastikan mencentang **Android SDK**, **Android SDK Platform 36**, dan **Android SDK Build-Tools**.
2. **JDK 21** (Android Studio terbaru sudah menyertakan JetBrains Runtime JDK 21 secara bawaan, atau bisa install terpisah seperti Eclipse Temurin JDK 21).
   - Set environment variable `ANDROID_HOME` ke `%LOCALAPPDATA%\Android\Sdk` jika ingin menjalankan Gradle dari terminal.

---

## 2. Alur Kerja Harian (Setiap Kali Ada Perubahan Kode Web)

Setiap kali Anda mengubah tampilan/fitur di folder `src/`, jalankan perintah berikut agar aset terbaru masuk ke proyek Android:

```bash
npm run android:sync
```

Lalu buka proyek Android di Android Studio untuk menjalankan di Emulator / HP Android:

```bash
npm run cap:open
```

> Catatan: Di Android Studio, klik tombol **Run (▶)** untuk test langsung di Emulator atau HP Android (dengan USB Debugging aktif).

---

## 3. Setup Google AdMob (Ganti Test ID ke ID Produksi)

Saat ini aplikasi memakai **Google Official Test ID** agar aman selama pengembangan dan tidak melanggar kebijakan invalid traffic AdMob:
- Sample App ID: `ca-app-pub-3940256099942544~3347511713`
- Sample Banner Ad Unit ID: `ca-app-pub-3940256099942544/6300978111`

### Langkah Mengaktifkan Iklan Produksi:
1. Buat aplikasi Android baru di **Google AdMob Console** (https://admob.google.com) dan catat:
   - **App ID** (format: `ca-app-pub-xxxxxxxxxxxxxxxx~yyyyyyyyyy`)
   - **Banner Ad Unit ID** (format: `ca-app-pub-xxxxxxxxxxxxxxxx/zzzzzzzzzz`)
2. Ganti `admob_app_id` di `android/app/src/main/res/values/strings.xml`:
   ```xml
   <string name="admob_app_id">ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY</string>
   ```
3. Buat file `.env.local` (salin dari `.env.example`) dan isi:
   ```env
   NEXT_PUBLIC_ADMOB_TESTING=false
   NEXT_PUBLIC_ADMOB_ANDROID_BANNER_ID=ca-app-pub-XXXXXXXXXXXXXXXX/ZZZZZZZZZZ
   ```
4. Jalankan ulang sinkronisasi sebelum build rilis:
   ```bash
   npm run android:sync
   ```

---

## 4. Membuat Upload Keystore untuk Google Play Store

Google Play mewajibkan file `.aab` ditandatangani dengan **Upload Keystore**.

1. Jalankan perintah berikut di folder `android/app/` (ganti password & nama sesuai keinginan):
   ```bash
   keytool -genkey -v -keystore upload-keystore.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload
   ```
2. Salin `android/keystore.properties.example` menjadi `android/keystore.properties`, lalu isi password & alias sesuai langkah 1:
   ```properties
   storeFile=upload-keystore.jks
   storePassword=PASSWORD_KEYSTORE_ANDA
   keyAlias=upload
   keyPassword=PASSWORD_KEY_ANDA
   ```
3. **PENTING:** File `*.jks` dan `android/keystore.properties` sudah masuk `.gitignore` agar tidak bocor ke GitHub. Simpan cadangan file `upload-keystore.jks` dan password-nya di tempat aman!

---

## 5. Build Android App Bundle (`.aab`) untuk Play Store

### Cara A — Lewat Android Studio (Paling Mudah)
1. Jalankan `npm run android:sync` lalu `npm run cap:open`.
2. Di Android Studio, pilih menu **Build → Generate Signed App Bundle / APK...**
3. Pilih **Android App Bundle** → pilih keystore Anda → pilih build variant **release**.
4. File `.aab` akan tersimpan di `android/app/release/app-release.aab`.

### Cara B — Lewat Terminal (Jika JDK 21 & `ANDROID_HOME` sudah terpasang)
```bash
npm run android:sync
cd android
.\gradlew.bat bundleRelease
```
Hasilnya ada di `android/app/build/outputs/bundle/release/app-release.aab`.

> **Catatan Update Versi:** Setiap kali mengunggah rilis baru ke Play Store, naikkan `versionCode` (bilangan bulat, misal `1` → `2`) dan `versionName` (misal `"1.0.0"` → `"1.0.1"`) di `android/app/build.gradle`.

---

## 6. Checklist Upload ke Google Play Console

- [ ] Buat aplikasi baru di https://play.google.com/console dengan package name `com.temanibadah.app`.
- [ ] Aktifkan **Play App Signing** saat membuat rilis pertama.
- [ ] Di menu **App Content**:
  - **Ads:** Pilih *"Yes, my app contains ads"* (karena memakai Google AdMob).
  - **Advertising ID:** Centang bahwa aplikasi memakai Advertising ID untuk *Advertising or marketing* (`com.google.android.gms.permission.AD_ID` sudah ditambahkan di `AndroidManifest.xml`).
  - **Privacy Policy:** Masukkan tautan URL Kebijakan Privasi aplikasi Anda (wajib jika menggunakan AdMob & Lokasi).
  - **Data Safety:** Deklarasikan penggunaan *Approximate/Precise Location* (untuk Jadwal Shalat & Kompas Kiblat) dan *Device or other IDs* (untuk AdMob).
- [ ] Siapkan ikon aplikasi 512×512 px (PNG), Feature Graphic 1024×500 px, serta minimal 2 screenshot HP.
- [ ] Unggah file `app-release.aab` ke jalur **Internal Testing / Closed Testing** dulu untuk verifikasi iklan & fitur di HP nyata sebelum **Production**.
- [ ] Setelah aplikasi live di Play Store, hubungkan aplikasi di **AdMob Console → App Settings** agar iklan produksi mulai tayang penuh.
