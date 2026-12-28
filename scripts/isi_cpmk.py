import json
import sys
import time
import re
from pathlib import Path

from concurrent.futures import ThreadPoolExecutor, as_completed
from ambil_cpmk import baca_halaman
from ambil_id import DASAR, unduh

FOLDER = Path(__file__).parent
DAFTAR_ID = FOLDER / "daftar_id.json"
CACHE = FOLDER / "cache_cpmk.json"
MATKUL = FOLDER.parent / "data" / "matkul.json"
CPMK = FOLDER.parent / "data" / "cpmk.json"


def baca_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def tulis_json(path, data):
    teks = json.dumps(data, indent=2, ensure_ascii=False)
    path.write_bytes(teks.encode("utf-8"))


KATA_INGGRIS = re.compile(r"\b(able|the|of|and|to|in|understand|students)\b", re.I)
KATA_INDONESIA = re.compile(
    r"\b(mampu|yang|dan|dalam|dengan|untuk|pada|memahami|mahasiswa)\b", re.I)


def buang_inggris(cpmk):
    indonesia = [
        butir for butir in cpmk
        if len(KATA_INDONESIA.findall(butir)) >= len(KATA_INGGRIS.findall(butir))
    ]
    return indonesia or cpmk

def ambil_satu(nomor):
    time.sleep(0.5)
    return baca_halaman(unduh(f"{DASAR}/matakuliah/{nomor}"))


def ambil_semua(belum, cache):
    pekerja = ThreadPoolExecutor(max_workers=4)
    tugas = {pekerja.submit(ambil_satu, nomor): nomor for nomor in belum}
    try:
        for urutan, selesai in enumerate(as_completed(tugas), 1):
            nomor = tugas[selesai]
            try:
                kode, cpmk = selesai.result()
            except Exception as error:
                print(f"Gagal {nomor}: {error}")
                continue

            cache[nomor] = [kode, cpmk]
            print(f"{urutan}/{len(belum)} {kode}: {len(cpmk)} CPMK")
            if urutan % 50 == 0:
                tulis_json(CACHE, cache)
    finally:
        pekerja.shutdown(cancel_futures=True)
        tulis_json(CACHE, cache)

def gabung_terpotong(cpmk):
    hasil = []
    for butir in cpmk:
        sambungan = butir.startswith("(") or (
            butir[0].islower() and not re.match(r"[a-z][.)]\s", butir))
        if hasil and sambungan and not hasil[-1].endswith((".", ";", ":")):
            hasil[-1] += " " + butir
        else:
            hasil.append(butir)
    return hasil

LABEL_AWAL = re.compile(
    r"^(?:(?:CPMK|CLO)\s*[-.]?\s*\d+(?:\.\d+)?\s*[.:)\-]?"
    r"|\d{1,2}\s*[.)](?:[a-z]\s*-)?(?!\d)|[-•*–])\s*", re.I)
LABEL_KODE = re.compile(
    r"\s*[\(\[]\s*(?:CPL|CPMK|PLO|KK)(?![a-z])[^()\[\]]*\d[^()\[\]]*[\)\]]", re.I)


def bersihkan_label(cpmk):
    hasil = [LABEL_KODE.sub("", LABEL_AWAL.sub("", butir)).strip()
             for butir in cpmk]
    return [butir for butir in hasil if butir]

def main():
    batas = int(sys.argv[1]) if len(sys.argv) > 1 else None
    cache = baca_json(CACHE) if CACHE.exists() else {}
    belum = [n for n in baca_json(DAFTAR_ID) if n not in cache][:batas]

    ambil_semua(belum, cache)

    hasil = {
        kode: buang_inggris(bersihkan_label(gabung_terpotong(cpmk)))
        for kode, cpmk in cache.values() if cpmk
    }
    semua = baca_json(MATKUL)
    data_cpmk = {}
    for mk in semua:
        lama = mk.pop("cpmk", [])
        cpmk = hasil.get(mk["kode"], lama)
        if cpmk:
            data_cpmk[mk["kode"]] = cpmk

    tulis_json(CPMK, data_cpmk)
    tulis_json(MATKUL, semua)
    print(f"{len(data_cpmk)} dari {len(semua)} matkul punya CPMK")


if __name__ == "__main__":
    main()