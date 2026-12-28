import re
import sys

from ambil_cpmk import JUDUL_CPMK, JUDUL_LAIN, jadi_baris
from ambil_id import DASAR, unduh


def baca_kajian(html):
    kajian = []
    sedang_kajian = False
    for teks in jadi_baris(html):
        pendek = len(teks) < 80
        if pendek and re.match(r"Bahan Kajian", teks, re.I):
            sedang_kajian = True
        elif pendek and (JUDUL_CPMK.search(teks) or JUDUL_LAIN.match(teks)):
            sedang_kajian = False
        elif sedang_kajian:
            kajian.append(teks)

    return kajian


if __name__ == "__main__":
    nomor = sys.argv[1] if len(sys.argv) > 1 else "47106"
    for butir in baca_kajian(unduh(f"{DASAR}/matakuliah/{nomor}")):
        print(" -", butir)