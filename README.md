# GDGoC TUP — Twibbon Core Team

Website pembuat Twibbon resmi khusus **Core Team Google Developer Groups On Campus (GDGoC) Telkom University Purwokerto**, mengadopsi tampilan dan editor Twibbon dari `web-gdgoc`.

## Fitur Utama

- **Pemilihan Nama Core Team (29 Anggota)**: Cari nama, role, atau filter berdasarkan divisi (`Leadership`, `Executive`, `Education`, `Creative`, `Event`).
- **Otomatis Memilih 7 Template Twibbon (2160×2880 px / 3:4 HD)**:
  - `Lead` → `public/frames/Twibbon - Lead.png`
  - `Co-Lead` → `public/frames/Twibbon - CoLead.png`
  - `Chief of Staff` → `public/frames/Twibbon - Chief of Staff.png`
  - `Executive` → `public/frames/Twibbon - Executive.png`
  - `Education` → `public/frames/Twibbon - Education.png`
  - `Creative` → `public/frames/Twibbon - Creative.png`
  - `Event` → `public/frames/Twibbon - Event.png`
- **Ekspor PNG HD Lossless (2160×2880 px)**: Menggambar langsung foto asli + frame resolusi penuh dengan `imageSmoothingQuality = "high"` dan `canvas.toBlob("image/png")` agar hasil tajam dan stabil di mobile maupun desktop.
- **Editor Interaktif 3 Langkah**: Unggah foto (drag & drop / file picker), atur posisi langsung di kanvas + Zoom & Rotasi, lalu salin caption otomatis & unduh hasil PNG resolusi tinggi.
- **Caption Otomatis**:
  ```text
  Hi, my name is @nama, as @role from Division @divisi! I'm excited and ready to connect, learn, and grow together with GDGoC Telkom University Purwokerto. Let's create, collaborate, and make an impact together! 🚀

  @gdgoctuptelkomunivpwt
  #GDGoCTUP #GoogleDeveloperGroups #BuildWithGDGoC
  ```

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.
