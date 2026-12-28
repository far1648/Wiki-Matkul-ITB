from isi_cpmk import MATKUL, baca_json, tulis_json

# Sumber: jadwal kuliah SIX semester 1 2026/2027
DAFTAR_KU = [
    ("KU2071", "Pancasila dan Kewarganegaraan", 2),
    ("KU4012", "Komposisi (Literasi Penulisan Tugas Akhir)", 3),
    ("KU4074", "Politik dan Tata Pemerintahan", 2),
    ("KU4078", "Studium Generale", 2),
    ("KU4172", "Hukum Perburuhan", 2),
    ("KU4173", "Hukum Milik Perindustrian", 2),
    ("KU4183", "Sosiologi Industri", 2),
    ("KU4225", "Filsafat Ilmu", 2),
    ("KU4281", "Kontroversi Isu Sosial", 2),
    ("KU4294", "Motivasi Berprestasi", 2),
    ("KU5001", "Komunikasi Pembangunan", 2),
    ("KU5002", "Retorika dan Komposisi", 2),
    ("KU5003", "Analisis Retorika Teks", 2),
    ("KU5004", "Komunikasi Efektif", 2),
    ("KU5005", "Bahasa Inggris untuk Komunikasi Profesional", 2),
    ("KU5006", "Penulisan Teks Persuasif", 2),
    ("KU5008", "Jurnalisme Sains, Teknologi dan Seni", 2),
    ("KU5009", "Komposisi Multimodal Digital", 2),
    ("KU5010", "Komunikasi Lintas Budaya", 2),
    ("KU5011", "Proses Kreatif Penulisan Karya Sastra", 2),
    ("KU5014", "Teknik Penyelesaian Masalah Terstruktur", 3),
]


def main():
    semua = baca_json(MATKUL)
    ada = {mk["kode"] for mk in semua}
    baru = [
        {
            "id": kode, "kode": kode, "nama": nama, "sks": sks,
            "semester": "", "prodi": "Lintas prodi",
            "deskripsi": [], "prasyarat": [], "bobot": {},
            "tips": [], "referensi": [],
        }
        for kode, nama, sks in DAFTAR_KU
        if kode not in ada
    ]
    tulis_json(MATKUL, semua + baru)
    print(f"{len(baru)} matkul ditambahkan")


if __name__ == "__main__":
    main()