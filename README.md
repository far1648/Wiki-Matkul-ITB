# Wiki Mata Kuliah ITB

Wiki mata kuliah ITB buatan mahasiswa, untuk membantu memilih
matkul yang akan diambil. **Bukan situs resmi ITB.**

Buka di: https://far1648.github.io/Wiki-Matkul-ITB/

## Fitur

- Cari mata kuliah berdasarkan nama, kode, atau topik (penjelasan,
  CPMK, dan Bahan Kajian), dengan hasil yang cocok di nama di urutan atas
- Filter per kelompok kode, semester, dan jenis (wajib atau di luar
  kurikulum wajib)
- Filter spesialisasi dan minor sesuai prodi
- Halaman detail berisi penjelasan, Bahan Kajian, Capaian Pembelajaran
  Mata Kuliah (CPMK), bobot penilaian, dan batas indeks
- **Rencanaku**: simpan matkul incaran, lihat total SKS dan progres
  paket
- Mode gelap mengikuti pengaturan perangkat

Rencanaku dan pilihan prodi disimpan di browser masing-masing.

## Keterbatasan data

- Penjelasan, bobot, dan batas indeks baru tersedia untuk sebagian
  matkul.
- CPMK dan Bahan Kajian diambil otomatis dari SIX, sehingga sebagian
  teksnya mungkin kurang rapi atau masih berbahasa Inggris.
- Daftar spesialisasi dan minor belum tentu lengkap, dan sebagian
  kode matkulnya belum ada di database.
- Progres SKS yang penuh belum tentu memenuhi syarat paket.

Cek kembali ke dosen pengampu dan
[SIX](https://six.itb.ac.id/pub/kur2024).

## Kirim feedback

Buka halaman matkul, klik **Kirim feedback**, lalu isi bagian yang
diperlukan saja: info matkul, laporan bug, atau usul fitur.
Perlu akun GitHub.

## Menjalankan di komputer

1. Clone repo ini.
2. Buka foldernya di VS Code.
3. Klik kanan `index.html`, pilih **Open with Live Server**.

## Isi folder `data`

| File             | Isi                                  |
| ---------------- | ------------------------------------ |
| `matkul.json`    | Data dan penjelasan tiap mata kuliah |
| `cpmk.json`      | CPMK per kode mata kuliah            |
| `kajian.json`    | Bahan Kajian per kode mata kuliah    |
| `kode.json`      | Nama kelompok untuk tiap awalan kode |
| `semester.json`  | Semester tiap mata kuliah            |
| `peminatan.json` | Daftar spesialisasi dan minor        |

## Memperbarui data dari SIX

Perlu Python 3.9 atau lebih baru. Jalankan dari folder repo:

```
pip install wordfreq
python scripts/ambil_id.py
python scripts/isi_cpmk.py
python scripts/isi_kajian.py
```

`ambil_id.py` mengumpulkan ID halaman matkul, lalu dua skrip lainnya
mengunduh tiap halaman. Prosesnya lama, jadi hasil unduhan disimpan di
cache dan bisa dilanjutkan kalau terputus.

Untuk mengambil ulang semua halaman, hapus
`scripts/cache_cpmk.json` dan `scripts/cache_kajian.json` dulu.