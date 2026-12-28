import json
import sys
import time
from pathlib import Path

from ambil_cpmk import baca_halaman
from ambil_id import DASAR, unduh

FOLDER = Path(__file__).parent
DAFTAR_ID = FOLDER / "daftar_id.json"
CACHE = FOLDER / "cache_cpmk.json"
MATKUL = FOLDER.parent / "data" / "matkul.json"


def baca_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def tulis_json(path, data):
    teks = json.dumps(data, indent=2, ensure_ascii=False)
    path.write_bytes(teks.encode("utf-8"))


def main():
    batas = int(sys.argv[1]) if len(sys.argv) > 1 else None
    cache = baca_json(CACHE) if CACHE.exists() else {}
    belum = [n for n in baca_json(DAFTAR_ID) if n not in cache][:batas]

    for urutan, nomor in enumerate(belum, 1):
        try:
            kode, cpmk = baca_halaman(unduh(f"{DASAR}/matakuliah/{nomor}"))
        except Exception as error:
            print(f"Gagal {nomor}: {error}")
        else:
            cache[nomor] = [kode, cpmk]
            tulis_json(CACHE, cache)
            print(f"{urutan}/{len(belum)} {kode}: {len(cpmk)} CPMK")
        time.sleep(1)

    hasil = {kode: cpmk for kode, cpmk in cache.values() if cpmk}
    semua = baca_json(MATKUL)
    terisi = 0
    for mk in semua:
        if mk["kode"] in hasil:
            mk["cpmk"] = hasil[mk["kode"]]
            terisi += 1

    tulis_json(MATKUL, semua)
    print(f"{terisi} dari {len(semua)} matkul terisi")


if __name__ == "__main__":
    main()