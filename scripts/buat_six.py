from isi_cpmk import CACHE, FOLDER, MATKUL, baca_json, tulis_json

SIX = FOLDER.parent / "data" / "six.json"


def main():
    cache = baca_json(CACHE)
    ada = {mk["kode"] for mk in baca_json(MATKUL)}
    urut = sorted(
        cache.items(),
        key=lambda item: (bool(item[1][1]), int(item[0])),
    )
    data = {kode: nomor for nomor, (kode, _) in urut if kode in ada}

    tulis_json(SIX, data)
    print(f"{len(data)} kode disimpan ke {SIX.name}")


if __name__ == "__main__":
    main()