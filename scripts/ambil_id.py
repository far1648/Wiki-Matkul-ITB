import json
import re
import time
from pathlib import Path
from urllib.request import Request, urlopen

DASAR = "https://six.itb.ac.id/pub/kur2024"
HASIL = Path(__file__).with_name("daftar_id.json")


def unduh(url):
    permintaan = Request(url, headers={"User-Agent": "WikiMatkulITB/1.0"})
    with urlopen(permintaan, timeout=30) as respons:
        return respons.read().decode("utf-8")


def main():
    halaman_prodi = sorted(set(re.findall(r"kur2024/(\d{3})\b", unduh(DASAR))))
    print(f"Ditemukan {len(halaman_prodi)} prodi")

    daftar_id = set()
    for prodi in halaman_prodi:
        try:
            html = unduh(f"{DASAR}/{prodi}")
        except OSError as error:
            print(f"Gagal prodi {prodi}: {error}")
            continue

        daftar_id.update(re.findall(r"matakuliah/(\d+)", html))
        print(f"Prodi {prodi}: total {len(daftar_id)} ID")
        time.sleep(1)

    HASIL.write_text(json.dumps(sorted(daftar_id, key=int)), encoding="utf-8")
    print(f"Disimpan ke {HASIL}")


if __name__ == "__main__":
    main()