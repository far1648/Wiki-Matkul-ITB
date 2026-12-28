import re
import sys
from html.parser import HTMLParser

from ambil_id import DASAR, unduh

TAG_BLOK = {"p", "br", "li", "div", "tr", "td", "th", "table", "ul", "ol",
            "h1", "h2", "h3", "h4", "h5", "h6", "dt", "dd"}
JUDUL_CPMK = re.compile(r"CPMK|Capaian Pembelajaran Mata Kuliah", re.I)
JUDUL_LAIN = re.compile(
    r"(Bahan Kajian|Metode Pembelajaran|Modalitas|Metode Penilaian|"
    r"Jenis Nilai|Catatan Tambahan|Silabus)", re.I)


class PengambilTeks(HTMLParser):
    def __init__(self):
        super().__init__()
        self.potongan = []

    def handle_starttag(self, tag, attrs):
        if tag in TAG_BLOK:
            self.potongan.append("\n")

    def handle_endtag(self, tag):
        if tag in TAG_BLOK:
            self.potongan.append("\n")

    def handle_data(self, data):
        self.potongan.append(data)


def jadi_baris(html):
    pengambil = PengambilTeks()
    pengambil.feed(html)
    teks = "".join(pengambil.potongan)
    return [" ".join(b.split()) for b in teks.splitlines() if b.strip()]


def baca_halaman(html):
    baris = jadi_baris(html)
    cocok = re.search(r"\b[A-Z]{2}\d[0-9A-Z]{3}\b", " ".join(baris))
    kode = cocok.group() if cocok else None

    cpmk = []
    sedang_cpmk = False
    for teks in baris:
        if len(teks) < 80 and JUDUL_CPMK.search(teks):
            sedang_cpmk = True
        elif len(teks) < 80 and JUDUL_LAIN.match(teks):
            sedang_cpmk = False
        elif sedang_cpmk:
            cpmk.append(teks)

    return kode, cpmk


if __name__ == "__main__":
    nomor = sys.argv[1] if len(sys.argv) > 1 else "47106"
    html = unduh(f"{DASAR}/matakuliah/{nomor}")
    kode, cpmk = baca_halaman(html)

    print("Kode:", kode)
    print("CPMK:")
    for butir in cpmk:
        print(" -", butir)

    if not cpmk:
        print("\n".join(jadi_baris(html)))