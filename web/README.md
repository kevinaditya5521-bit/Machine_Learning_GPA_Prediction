# GradeOwl: web

GradeOwl menebak nilai akhir mahasiswa (0 sampai 100) dari kebiasaan belajarnya,
lalu memberi saran yang paling ngefek buat menaikkannya. Ini versi web statis
dengan tampilan baru ("buku catatan di kedai kopi", maskot Kopi).

**Tidak ada yang jalan di server.** Model XGBoost (R² 0,75) diekspor ke JSON dan
dihitung dengan TypeScript langsung di browser pengunjung. Statistik data
(halaman Insight) sudah dihitung sebelumnya dari CSV latih. Semua halaman
diekspor jadi HTML statis, jadi tidak ada cold start dan tidak butuh Python saat
situs dibuka. Riwayat prediksi hanya disimpan di `localStorage` browser.

Asal proyek: kode, model, dan data dasar adalah karya tim dari repo GradeOwl
aslinya (aplikasi Streamlit), dengan lisensi MIT. Lihat `LICENSE` di folder
induk. Versi ini membuat ulang tampilan dan pengalaman pengguna.

## Halaman

| Rute | Isi |
|---|---|
| `/` | Mulai: sapaan Kopi, cara kerja 3 langkah, angka ringkas |
| `/prediksi` | Form 4 langkah (16 pertanyaan) dengan slider dan pilihan |
| `/hasil` | Skor dari model, kategori, kekuatan, saran, dan "Gimana kalau…?" |
| `/riwayat` | Grafik nilai dari prediksi ke prediksi, semua catatan, hapus semua (dua klik) |
| `/insight` | Statistik dataset dari `public/data/eda.json`, grafik bisa diklik |
| `/kamus` | 25 istilah dengan pencarian |
| `/tentang-model` | Alur kerja, perbandingan 4 model, metrik, hasil user testing |

## Menjalankan di laptop

Butuh Node.js 20.9 atau lebih baru.

```bash
cd web
npm install
npm run dev
```

Buka http://localhost:3000.

Cek tipe dan build statis:

```bash
npm run typecheck
npm run build
```

Hasil build ada di `out/`. Untuk mencobanya seperti di hosting:

```bash
cd out
python -m http.server 8080
```

Lalu buka http://localhost:8080.

## Deploy ke Vercel

1. Push repo ke GitHub.
2. Di Vercel: **Add New → Project**, lalu impor repo itu.
3. Isi **Root Directory** dengan `web`. Sisanya (framework, perintah build,
   folder output) terdeteksi otomatis.
4. Klik **Deploy**.

Atau dari terminal, di folder `web/`:

```bash
npx vercel
```

Karena `next.config.ts` memakai `output: "export"` dan `trailingSlash: true`,
hasil build di `out/` juga bisa di-host apa adanya di Netlify, Cloudflare Pages,
atau GitHub Pages (tiap halaman jadi `nama-halaman/index.html`).

## Membuat ulang data model dan EDA

`public/data/` dibuat dari artefak model di folder induk. Setelah melatih ulang
model atau mengganti dataset:

```bash
npm run export-data
```

Perintah ini menulis ulang `public/data/model.json` (model), `eda.json` (statistik
Insight), dan `features.json` (urutan fitur).

## Cek kecocokan model (parity)

Prediksi TypeScript harus sama persis dengan model Python. Cek ini menghitung
2.000 profil acak dengan keduanya dan gagal kalau ada selisih:

```bash
npm run verify-parity
```

Butuh Python dengan `numpy`, `pandas`, `scikit-learn`, `xgboost`, dan `joblib`.
Contoh menyiapkannya di folder induk:

```bash
python -m venv .venv
.venv\Scripts\python -m pip install numpy pandas scikit-learn xgboost joblib
```

Lalu jalankan `npm run verify-parity` dari folder `web/` dengan `.venv\Scripts`
di depan `PATH`. Jalankan setiap kali `src/lib/xgboost.ts` atau
`src/lib/features.ts` berubah.

Dua hal yang membuat hasilnya sama persis, bukan cuma mirip:

- Ambang split dibaca lewat `Float32Array` dan nilai fitur lewat `Math.fround`,
  karena XGBoost membandingkan dalam float32.
- Nilai daun dijumlahkan dalam float32, sama seperti booster aslinya.

## Struktur

```
src/app/            tujuh halaman (lihat tabel di atas), layout, globals.css
src/components/     Kopi.tsx (maskot, 5 ekspresi), SiteHeader.tsx (menu atas)
src/lib/
  xgboost.ts          membaca model dan menelusuri pohon (jangan diubah)
  features.ts         rekayasa fitur dan one-hot encoding (jangan diubah)
  useModel.ts         memuat model.json di browser (jangan diubah)
  content.ts          pertanyaan, rentang, kamus, kategori, persentil
  saran.ts            kekuatan dan saran yang dihitung dengan model asli
  eda.ts              tipe data eda.json
  AppState.tsx        state bersama dan riwayat di localStorage
public/data/        model.json, eda.json, features.json (hasil export-data)
```

Tidak ada pustaka grafik atau framework CSS. Grafik dibuat dengan SVG dan div
biasa, dan tema ada di `src/app/globals.css`. Dependensinya cuma Next dan React.
