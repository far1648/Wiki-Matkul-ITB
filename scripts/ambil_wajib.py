import re
import time
from collections import Counter
from html.parser import HTMLParser

from ambil_id import DASAR, unduh
from isi_cpmk import FOLDER, MATKUL, baca_json, tulis_json

WAJIB = FOLDER.parent / "data" / "wajib.json"


class PengambilTabel(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tabel = []
        self.kedalaman = 0

    def handle_starttag(self, tag, attrs):
        if tag == "table":
            if self.kedalaman == 0:
                self.tabel.append([])
            self.kedalaman += 1

    def handle_endtag(self, tag):
        if tag == "table" and self.kedalaman:
            self.kedalaman -= 1

    def handle_data(self, data):
        if self.kedalaman:
            self.tabel[-1].append(data)


def kode_wajib(html):
    pengambil = PengambilTabel()
    pengambil.feed(html)
    hasil = set()
    for tabel in pengambil.tabel:
        teks = " ".join(tabel)
        if "Semester" in teks:
            hasil.update(re.findall(r"\b[A-Z]{2}\d[0-9A-Z]{3}\b", teks))
    return sorted(hasil)


def main():
    sks = {mk["kode"]: mk["sks"] for mk in baca_json(MATKUL)}
    nomor_prodi = sorted(set(re.findall(r"kur2024/(1\d\d)\b", unduh(DASAR))))

    data = {}
    for nomor in nomor_prodi:
        kode = kode_wajib(unduh(f"{DASAR}/{nomor}"))
        awalan = Counter(k[:2] for k in kode if k[:2] not in ("WI", "WF"))
        if awalan:
            prodi = awalan.most_common(1)[0][0]
            data[prodi] = kode
            total = sum(sks.get(k, 0) for k in kode)
            print(f"{nomor} {prodi}: {len(kode)} matkul, {total} SKS")
        time.sleep(1)

    tulis_json(WAJIB, data)


if __name__ == "__main__":
    main()