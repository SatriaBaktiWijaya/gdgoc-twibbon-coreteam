# GDGoC TUP — Twibbon Core Team

Website pembuat Twibbon resmi khusus **Core Team Google Developer Groups On Campus (GDGoC) Telkom University Purwokerto**, mengadopsi tampilan dan editor Twibbon dari `web-gdgoc`.

## Fitur Utama

- **Pemilihan Nama Core Team (29 Anggota)**: Cari nama, role, atau filter berdasarkan divisi (`Leadership`, `Executive`, `Education`, `Creative`, `Event`).
- **Otomatis Memilih 7 Template Twibbon**:
  - `Lead` -> `public/frames/lead.png`
  - `Co-Lead` -> `public/frames/co-lead.png`
  - `Chief of Staff` -> `public/frames/chief-of-staff.png`
  - `Executive` -> `public/frames/executive.png`
  - `Education` -> `public/frames/education.png`
  - `Creative` -> `public/frames/creative.png`
  - `Event` -> `public/frames/event.png`
- **Auto-detect Dimensi Frame PNG**: Ukuran kanvas dan hasil ekspor PNG otomatis mengikuti resolusi asli file frame di `public/frames/` (mendukung 1:1, 4:5, 3:4, atau resolusi kustom).
- **Editor Interaktif 3 Langkah**: Unggah foto (drag & drop / file picker), atur posisi langsung di kanvas + Zoom & Rotasi, lalu salin caption otomatis & unduh hasil PNG resolusi tinggi.
- **Caption Otomatis**:
  ```text
  Hi, my name is @nama, as @role from Division @divisi! I'm excited and ready to connect, learn, and grow together with GDGoC Telkom University Purwokerto. Let's create, collaborate, and make an impact together! 🚀

  #GDGoCTUP #GoogleDeveloperGroups #BuildWithGDGoC
  ```

## Mengganti Desain Frame Twibbon Asli

Timpa 7 file PNG transparan berikut di folder `public/frames/` dengan desain final (nama file harus sama persis):

| Template | Path File |
| --- | --- |
| Lead | `public/frames/lead.png` |
| Co-Lead | `public/frames/co-lead.png` |
| Chief of Staff | `public/frames/chief-of-staff.png` |
| Executive | `public/frames/executive.png` |
| Education | `public/frames/education.png` |
| Creative | `public/frames/creative.png` |
| Event | `public/frames/event.png` |

Setelah mengganti file PNG, cukup `git add`, `git commit`, dan `git push` — Vercel akan otomatis melakukan redeploy.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.
