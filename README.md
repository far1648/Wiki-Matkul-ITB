# Wiki Mata Kuliah ITB

Wiki mata kuliah ITB buatan mahasiswa, untuk membantu memilih
matkul yang akan diambil. **Bukan situs resmi ITB.**

Buka di: https://far1648.github.io/Wiki-Matkul-ITB/

## Fitur

- Cari mata kuliah berdasarkan nama atau kode
- Filter per kelompok kode, semester, dan jenis (wajib atau di luar
  kurikulum wajib)
- Filter spesialisasi dan minor sesuai prodi
- Halaman detail berisi penjelasan, bobot penilaian, CPMK, dan batas indeks
- **Rencanaku**: simpan matkul incaran, lihat total SKS dan progres
  paket
- Mode gelap mengikuti pengaturan perangkat

Rencanaku dan pilihan prodi disimpan di browser masing-masing.

## Keterbatasan data

- Bobot dan batas indeks tidak tersedia untuk semua matkul.
- Daftar spesialisasi dan minor belum tentu lengkap, dan sebagian
  kode matkulnya belum ada di database.
- Progres SKS yang penuh belum tentu memenuhi syarat paket.

Cek kembali ke dosen pengampu dan
[SIX](https://six.itb.ac.id/pub/kur2024).

## Ikut menambah penjelasan

Buka halaman matkul, klik **Usulkan penjelasan**, lalu kirim issue.
Perlu akun GitHub.

## Menjalankan di komputer

1. Clone repo ini.
2. Buka foldernya di VS Code.
3. Klik kanan `index.html`, pilih **Open with Live Server**.

## Isi folder `data`

| File              | Isi                                  |
| ----------------- | ------------------------------------ |
| `matkul.json`     | Data dan penjelasan tiap mata kuliah |
| `kode.json`       | Nama kelompok untuk tiap awalan kode |
| `semester.json`   | Semester tiap mata kuliah            |
| `peminatan.json`  | Daftar spesialisasi dan minor        |

## Memperbarui data CPMK

Jalankan dari folder repo:

```
python scripts/ambil_id.py
python scripts/isi_cpmk.py
```

Hapus `scripts/cache_cpmk.json` dulu kalau ingin mengambil ulang semua halaman.