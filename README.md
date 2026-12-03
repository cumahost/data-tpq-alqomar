# 🕌 Sistem Pendataan Ulang Santri — TPQ Al-Qomar Denpasar

Aplikasi formulir digital berbasis web untuk pendataan ulang santri **TPQ Al-Qomar** secara mandiri oleh wali santri, terintegrasi langsung dengan **Google Sheets** melalui **Google Apps Script (GAS)** dan di-hosting menggunakan **GitHub + Cloudflare Pages**.

> **Latar Belakang:**  
> Formulir ini dibuat sebagai tindak lanjut atas musibah banjir di **Musholla Al-Qomar** yang mengakibatkan hilangnya arsip fisik data santri. Dengan sistem ini, wali santri dapat mengisi data ananda dari ponsel masing-masing dengan tampilan yang bersih dan mudah dipahami.

---

## 📍 Informasi Lembaga

* **Nama Lembaga:** TPQ Al-Qomar
* **Alamat:** Musholla Al-Qomar, Jl. Pura Demak No. 5, Pemecutan Klod, Kec. Denpasar Barat, Kota Denpasar, Bali 80119
* **Kepala TPQ:** Ustadz Faqih

---

## ✨ Fitur Utama

### 1. Halaman Formulir (`index.html`)
* **Tampilan Mandiri & Bebas Banner Pihak Ketiga:** Di-hosting di Cloudflare Pages sehingga menggunakan domain sendiri dan tidak memunculkan bilah peringatan bawaan Google Apps Script.
* **Auto Title Case (Huruf Awal Kapital):** Setiap nama dan alamat yang diketik wali santri (meski huruf kecil semua atau kapital semua) otomatis dirapikan menjadi huruf kapital di setiap awal kata.
* **Validasi Cerdas:**
  * Data santri, nama & nomor WA orang tua, serta alamat domisili wajib diisi.
  * Tempat & tanggal lahir Ayah/Ibu bersifat **opsional** (antisipasi apabila wali lupa tanggal lahir pastinya).
* **Bukti Pengiriman:** Menampilkan ringkasan data dan nomor registrasi setelah data berhasil tersimpan.

### 2. Backend & Spreadsheet (`Code.gs`)
* **Setup Tabel 1x Klik:** Dilengkapi menu khusus **`🕌 TPQ Al-Qomar → ⚙️ Setup Format Tabel Awal`** di Google Sheets untuk membuat kop, header bertingkat, lebar kolom, dan dropdown jenis kelamin secara otomatis.
* **Penomoran Otomatis & Kolom Induk Siap Pakai:** Kolom `No` terisi berurutan otomatis, sedangkan kolom `No. Induk` disiapkan dalam format teks polos untuk diisi oleh pengurus TPQ.
* **Anti-Tabrakan Data (`LockService`):** Menggunakan sistem antrean sehingga aman apabila beberapa wali santri mengirim data di detik yang bersamaan.
* **Format Nomor Telepon Aman:** Disimpan sebagai teks (`@`) agar angka `0` di depan nomor WhatsApp tidak hilang.

---

## 📂 Struktur File Repositori

```text
├── index.html   # Halaman formulir utama (di-deploy ke Cloudflare Pages)
├── Code.gs      # Script backend Google Apps Script (disimpan di editor Apps Script)
└── README.md    # Dokumentasi dan panduan instalasi
```

---

## 📊 Struktur Kolom Google Sheets (`Data Santri`)

| Kolom | Nama Header | Keterangan | Pengisi |
| :---: | :--- | :--- | :--- |
| **A** | `No` | Nomor urut otomatis | Sistem |
| **B** | `No. Induk` | Nomor induk santri (format teks) | Pengurus TPQ |
| **C** | `Nama Lengkap Santri` | Otomatis Title Case | Wali Santri |
| **D - F** | `TTL Santri` | Tempat, Tgl & Bln (misal: `14 Mei`), Tahun | Wali Santri |
| **G** | `Jenis Kelamin` | Dropdown (`Laki-Laki` / `Perempuan`) | Wali Santri |
| **H** | `Nama Ayah` | Otomatis Title Case | Wali Santri |
| **I - K** | `TTL Ayah` | Tempat, Tgl & Bln, Tahun *(Opsional)* | Wali Santri |
| **L** | `No. Telepon Ayah` | Nomor WA aktif (format teks) | Wali Santri |
| **M** | `Nama Ibu` | Otomatis Title Case | Wali Santri |
| **N - P** | `TTL Ibu` | Tempat, Tgl & Bln, Tahun *(Opsional)* | Wali Santri |
| **Q** | `No. Telepon Ibu` | Nomor WA aktif (format teks) | Wali Santri |
| **R** | `Alamat Domisili` | Alamat tempat tinggal saat ini | Wali Santri |
| **S** | `Waktu Input` | Timestamp otomatis zona WITA (`Asia/Makassar`) | Sistem |

---

## 🚀 Panduan Instalasi & Deployment

### Tahap 1: Setup Google Sheets & Apps Script
1. Buka Google Spreadsheet tujuan pendataan santri.
2. Klik menu **Ekstensi (Extensions) → Apps Script**.
3. Hapus seluruh kode bawaan di file `Code.gs`, lalu salin dan tempel seluruh isi file **`Code.gs`** dari proyek ini.
4. Klik ikon **Simpan (Ctrl + S)**.
5. Jalankan fungsi **`setupInitialSheet`** dengan klik tombol **Jalankan (Run)** di bagian atas editor (atau *refresh* halaman Google Sheets lalu klik menu **`🕌 TPQ Al-Qomar → ⚙️ Setup Format Tabel Awal`**).
6. Saat diminta otorisasi izin akses, klik **Tinjau izin → Lanjutan (Advanced) → Buka proyek (tidak aman) → Izinkan (Allow)**.

### Tahap 2: Deploy Google Apps Script sebagai API Web
1. Di editor Apps Script, klik tombol **Terapkan (Deploy) → Deployment baru (New deployment)**.
2. Pada ikon roda gigi di samping *Pilih jenis*, pilih **Aplikasi web (Web app)**.
3. Isi konfigurasi berikut:
   * **Deskripsi:** `API Pendataan Santri TPQ Al-Qomar`
   * **Jalankan sebagai (Execute as):** `Saya` *(email pemilik spreadsheet)*
   * **Yang memiliki akses (Who has access):** `Siapa saja` *(Anyone)*
4. Klik **Terapkan (Deploy)**, lalu salin **URL Aplikasi Web** yang berakhiran `/exec`.

### Tahap 3: Hubungkan URL ke `index.html`
1. Buka file **`index.html`**.
2. Cari bagian konfigurasi di dalam tag `<script>` bagian bawah:
   ```javascript
   const GAS_WEB_APP_URL = 'PASTE_URL_WEB_APP_GAS_ANDA_DI_SINI';
   ```
3. Ganti `'PASTE_URL_WEB_APP_GAS_ANDA_DI_SINI'` dengan URL `/exec` yang disalin pada Tahap 2.

### Tahap 4: Upload ke GitHub & Deploy ke Cloudflare Pages
1. Buat repositori baru di **GitHub** (misalnya: `pendataan-tpq-alqomar`) dan upload file `index.html` serta `README.md`.
2. Masuk ke dashboard **[Cloudflare Pages](https://pages.cloudflare.com/)**.
3. Klik **Create a project → Connect to Git**, lalu pilih repositori GitHub tersebut.
4. Pada pengaturan build:
   * **Framework preset:** `None`
   * **Build command:** *(kosongkan)*
   * **Build output directory:** `/` *(atau biarkan default)*
5. Klik **Save and Deploy**. Dalam beberapa detik, halaman formulir siap digunakan dan dibagikan ke wali santri.

---

## 🛠️ Catatan Pemeliharaan

* **Jika melakukan perubahan pada `Code.gs`:**  
  Setiap kali mengubah kode di Apps Script, Anda wajib membuat versi deployment baru melalui **Terapkan → Kelola deployment → Ikon Pensil (Edit) → Versi: Versi baru → Terapkan**, agar perubahan aktif pada URL `/exec` yang sudah terpasang di `index.html`.
* **Pengisian Nomor Induk:**  
  Pengurus TPQ dapat mengisi kolom **B (`No. Induk`)** kapan saja secara langsung di Google Sheets tanpa mengganggu urutan baris data baru yang masuk dari formulir.
