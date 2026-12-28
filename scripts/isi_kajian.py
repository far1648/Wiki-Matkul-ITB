import time
import re
from concurrent.futures import ThreadPoolExecutor, as_completed

from ambil_cpmk import baca_halaman
from ambil_id import DASAR, unduh
from ambil_kajian import baca_kajian
from isi_cpmk import (DAFTAR_ID, FOLDER, MATKUL, baca_json, bersihkan_label,
                        tulis_json)
from wordfreq import zipf_frequency

CACHE = FOLDER / "cache_kajian.json"
KAJIAN = FOLDER.parent / "data" / "kajian.json"

def ambil_satu(nomor):
    time.sleep(0.5)
    html = unduh(f"{DASAR}/matakuliah/{nomor}")
    kode, _ = baca_halaman(html)
    return kode, baca_kajian(html)


def ambil_semua(belum, cache):
    pekerja = ThreadPoolExecutor(max_workers=4)
    tugas = {pekerja.submit(ambil_satu, nomor): nomor for nomor in belum}
    try:
        for urutan, selesai in enumerate(as_completed(tugas), 1):
            nomor = tugas[selesai]
            try:
                kode, kajian = selesai.result()
            except Exception as error:
                print(f"Gagal {nomor}: {error}")
                continue

            cache[nomor] = [kode, kajian]
            print(f"{urutan}/{len(belum)} {kode}: {len(kajian)} baris")
            if urutan % 50 == 0:
                tulis_json(CACHE, cache)
    finally:
        pekerja.shutdown(cancel_futures=True)
        tulis_json(CACHE, cache)

def skor_inggris(teks):
    kata = re.findall(r"[a-z]{3,}", teks.lower())
    selisih = sum(zipf_frequency(k, "en") - zipf_frequency(k, "id") for k in kata)
    return selisih / max(1, len(kata))

def topik_inggris(teks):
    skor = skor_inggris(teks)
    ada_kata_hubung = re.search(r"\b(of|the|and)\b", teks, re.I)
    return skor >= 1 or (skor > 0 and bool(ada_kata_hubung))

def buang_topik_inggris(topik):
    if not any(skor_inggris(t) < -1 for t in topik):
        return topik
    return list(dict.fromkeys(t for t in topik if not topik_inggris(t)))

def simpan_kajian(cache):
    kode_ada = {mk["kode"] for mk in baca_json(MATKUL)}
    data = {}
    for kode, kajian in cache.values():
        bersih = buang_topik_inggris(bersihkan_label(kajian))
        if kode in kode_ada and bersih:
            data[kode] = bersih

    tulis_json(KAJIAN, data)
    print(f"{len(data)} dari {len(kode_ada)} matkul punya Bahan Kajian")
    for kode in ("FI1101", "MA1101", "AE4002"):
        print(kode, data.get(kode))

def main():
    cache = baca_json(CACHE) if CACHE.exists() else {}
    belum = [n for n in baca_json(DAFTAR_ID) if n not in cache]
    ambil_semua(belum, cache)
    ambil_semua(belum, cache)
    simpan_kajian(cache)


if __name__ == "__main__":
    main()