const daftar = document.getElementById("daftar-matkul");
const pesan = document.getElementById("pesan");

let semuaMatkul = [];

function tampilkanPesan(teks) {
  pesan.textContent = teks;
  pesan.hidden = teks === "";
}

const pilihBatas = document.getElementById("batas");

try {
  pilihBatas.value = localStorage.getItem("batas") ?? "10";
} catch (error) {
  console.warn(error);
}

let BATAS_TAMPIL = Number(pilihBatas.value) || 10;

pilihBatas.addEventListener("change", () => {
  BATAS_TAMPIL = Number(pilihBatas.value);
  try {
    localStorage.setItem("batas", pilihBatas.value);
  } catch (error) {
    console.warn(error);
  }
  ubahPilihan();
});

const navigasi = document.createElement("div");
const tombolSebelum = document.createElement("button");
const tombolSesudah = document.createElement("button");
const infoHalaman = document.createElement("span");
tombolSebelum.type = "button";
tombolSesudah.type = "button";
tombolSebelum.textContent = "← Sebelumnya";
tombolSesudah.textContent = "Selanjutnya →";
navigasi.append(tombolSebelum, " ", infoHalaman, " ", tombolSesudah);
navigasi.className = "navigasi";
daftar.after(navigasi);

function bacaRencana() {
  try {
    const data = JSON.parse(localStorage.getItem("rencana"));
    return new Set(Array.isArray(data) ? data : []);
  } catch (error) {
    console.warn(error);
    return new Set();
  }
}

function tampilkanDaftar(matkul, halaman = 1) {
  daftar.replaceChildren();
  const awal = (halaman - 1) * BATAS_TAMPIL;

  const rencana = bacaRencana();

  for (const mk of matkul.slice(awal, awal + BATAS_TAMPIL)) {
    const item = document.createElement("li");
    const nama = document.createElement("h2");
    const info = document.createElement("p");

    const link = document.createElement("a");
    link.href = `detail.html?id=${encodeURIComponent(mk.id)}`;
    link.textContent = mk.nama;
    nama.append(link);

    const kelompok = daftarKode[awalanKode(mk.kode)] ?? "";
    const label = mk.kode in semesterMatkul ? "Wajib" : "Di luar kurikulum wajib";
    const tanda = rencana.has(mk.kode) ? " · ✓ Disimpan" : "";
    info.textContent = `${mk.kode} · ${mk.sks} SKS · ${kelompok} · ${label}${tanda}`;

    item.append(nama, info);
    daftar.append(item);
  }

  const jumlahHalaman = Math.ceil(matkul.length / BATAS_TAMPIL);
  tampilkanPesan(matkul.length === 0 ? "Mata kuliah tidak ditemukan." : "");

  navigasi.hidden = jumlahHalaman <= 1;
  infoHalaman.textContent = `Halaman ${halaman} dari ${jumlahHalaman}`;
  tombolSebelum.disabled = halaman === 1;
  tombolSesudah.disabled = halaman === jumlahHalaman;

  const pindah = (tujuan) => {
    try {
      sessionStorage.setItem("halaman", tujuan);
    } catch (error) {
      console.warn(error);
    }
    tampilkanDaftar(matkul, tujuan);
    daftar.scrollIntoView();
  };
  tombolSebelum.onclick = () => pindah(halaman - 1);
  tombolSesudah.onclick = () => pindah(halaman + 1);
}

async function muatData() {
  try {
    const respons = await fetch("data/matkul.json");
    if (!respons.ok) throw new Error(`HTTP ${respons.status}`);

    semuaMatkul = await respons.json();
    for (const mk of semuaMatkul) mk.teks = teksCari(mk);
    tampilkanDaftar(semuaMatkul);
  } catch (error) {
    console.error(error);
    tampilkanPesan("Data mata kuliah gagal dimuat.");
  }
}

const inputCari = document.getElementById("cari");
const pilihProdi = document.getElementById("prodi");

let daftarKode = {};

function awalanKode(kode) {
  return kode.match(/^[A-Z]+/)?.[0] ?? "";
}

const pilihSemester = document.getElementById("semester");

let semesterMatkul = {};
const pilihJenis = document.getElementById("jenis");

const pilihPaket = document.getElementById("paket");

let daftarPaket = [];

const pilihProdiku = document.getElementById("prodiku");

function isiPilihanPaket() {
  const prodiku = pilihProdiku.value;
  const lama = pilihPaket.value;
  pilihPaket.replaceChildren(new Option("Semua matkul", ""));

  for (const jenis of ["Spesialisasi", "Minor"]) {
    const isi = daftarPaket
      .filter((paket) => paket.jenis === jenis)
      .filter((paket) => !prodiku || (jenis === "Spesialisasi") === (paket.prodi === prodiku))
      .map((paket) => {
        const prodi = daftarKode[paket.prodi] ?? paket.prodi;
        return { id: paket.id, teks: `${prodi}: ${paket.nama} (${paket.sks} SKS)` };
      })
      .sort((a, b) => a.teks.localeCompare(b.teks));

    if (isi.length === 0) continue;

    const grup = document.createElement("optgroup");
    grup.label = jenis;
    for (const { id, teks } of isi) {
      grup.append(new Option(teks, id));
    }
    pilihPaket.append(grup);
  }

  pilihPaket.value = lama;
  if (pilihPaket.selectedIndex === -1) pilihPaket.value = "";
}

function isiPilihanProdiku() {
  const urut = Object.entries(daftarKode)
    .filter(([awalan]) => !["WI", "WF", "KU"].includes(awalan))
    .sort((a, b) => a[1].localeCompare(b[1]));

  for (const [awalan, nama] of urut) {
    pilihProdiku.add(new Option(nama, awalan));
  }

  try {
    pilihProdiku.value = localStorage.getItem("prodiku") ?? "";
  } catch (error) {
    console.warn(error);
  }
}

async function muatPaket() {
  try {
    const respons = await fetch("data/peminatan.json");
    if (!respons.ok) throw new Error(`HTTP ${respons.status}`);

    daftarPaket = await respons.json();
    isiPilihanProdiku();
    isiPilihanPaket();
  } catch (error) {
    console.error(error);
    pilihPaket.disabled = true;
  }
}

function teksCari(mk) {
  return [
    mk.nama,
    mk.kode,
    ...(mk.deskripsi ?? []),
    ...(mk.cpmk ?? []),
    ...(mk.kajian ?? []),
    ...(mk.tips ?? []),
    ...(mk.referensi ?? []),
    ...(mk.prasyarat ?? []),
  ]
    .join(" ")
    .toLowerCase();
}

function peringkat(mk, kataKunci) {
  const judul = `${mk.nama} ${mk.kode}`.toLowerCase();
  if (kataKunci.every((kata) => judul.includes(kata))) return 0;
  if (kataKunci.some((kata) => judul.includes(kata))) return 1;
  return 2;
}

function halamanTersimpan(jumlah) {
  let halaman = 1;
  try {
    halaman = Number(sessionStorage.getItem("halaman")) || 1;
  } catch (error) {
    console.warn(error);
  }
  return Math.min(halaman, Math.max(1, Math.ceil(jumlah / BATAS_TAMPIL)));
}

function saringDaftar() {
 const kataKunci = inputCari.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const paket = daftarPaket.find((p) => p.id === pilihPaket.value);
  const kodePaket = paket ? new Set(paket.matkul) : null;

  const prodi = paket ? "" : pilihProdi.value;
  const jenis = paket ? "" : pilihJenis.value;
  const semester = paket || jenis === "luar" ? 0 : Number(pilihSemester.value);

  pilihProdi.disabled = Boolean(paket);
  pilihJenis.disabled = Boolean(paket);
  pilihSemester.disabled = Boolean(paket) || jenis === "luar";

  const hasil = semuaMatkul.filter((mk) => {
    const wajib = mk.kode in semesterMatkul;
    const teks = teksCari(mk);
    const cocokKata = kataKunci.every((kata) => mk.teks.includes(kata));
    const cocokPaket = !kodePaket || kodePaket.has(mk.kode);
    const cocokProdi = !prodi || awalanKode(mk.kode) === prodi;
    const cocokSemester = !semester || (semesterMatkul[mk.kode] ?? []).includes(semester);
    const cocokJenis = !jenis || (jenis === "wajib") === wajib;
    return cocokKata && cocokPaket && cocokProdi && cocokSemester && cocokJenis;
  });

  hasil.sort((a, b) => peringkat(a, kataKunci) - peringkat(b, kataKunci));
  tampilkanDaftar(hasil, halamanTersimpan(hasil.length));

  if (paket) {
    const ada = new Set(semuaMatkul.map((mk) => mk.kode));
    const hilang = paket.matkul.filter((kode) => !ada.has(kode));
    if (hilang.length > 0) {
      tampilkanPesan(`Belum ada di database: ${hilang.join(", ")}`);
    }
  }
}

async function muatProdi() {
  try {
    const respons = await fetch("data/kode.json");
    if (!respons.ok) throw new Error(`HTTP ${respons.status}`);

    daftarKode = await respons.json();
    const urut = Object.entries(daftarKode).sort((a, b) => a[1].localeCompare(b[1]));
    for (const [awalan, nama] of urut) {
      pilihProdi.add(new Option(`${nama} (${awalan})`, awalan));
    }
  } catch (error) {
    console.error(error);
    pilihProdi.disabled = true;
  }
}

async function muatSemester() {
  try {
    const respons = await fetch("data/semester.json");
    if (!respons.ok) throw new Error(`HTTP ${respons.status}`);

    semesterMatkul = await respons.json();
    for (let i = 1; i <= 8; i++) {
      pilihSemester.add(new Option(`Semester ${i}`, i));
    }
  } catch (error) {
    console.error(error);
    pilihSemester.disabled = true;
  }
}

function simpanPilihan() {
  try {
    sessionStorage.setItem("cari", inputCari.value);
    sessionStorage.setItem("prodi", pilihProdi.value);
    sessionStorage.setItem("semester", pilihSemester.value);
    sessionStorage.setItem("jenis", pilihJenis.value);
    sessionStorage.setItem("paket", pilihPaket.value);
  } catch (error) {
    console.warn(error);
  }
}

function pulihkanPilihan() {
  try {
    inputCari.value = sessionStorage.getItem("cari") ?? "";
    pilihProdi.value = sessionStorage.getItem("prodi") ?? "";
    pilihSemester.value = sessionStorage.getItem("semester") ?? "";
    pilihJenis.value = sessionStorage.getItem("jenis") ?? "";
    pilihPaket.value = sessionStorage.getItem("paket") ?? "";
  } catch (error) {
    console.warn(error);
  }
}

function ubahPilihan() {
  try {
    sessionStorage.removeItem("halaman");
  } catch (error) {
    console.warn(error);
  }
  simpanPilihan();
  saringDaftar();
}

async function muatTambahan(file, kunci) {
  try {
    const respons = await fetch(file);
    if (!respons.ok) throw new Error(`HTTP ${respons.status}`);

    const data = await respons.json();
    for (const mk of semuaMatkul) {
      mk[kunci] = data[mk.kode] ?? [];
      mk.teks = teksCari(mk);
    }
    if (inputCari.value.trim()) saringDaftar();
  } catch (error) {
    console.warn(error);
  }
}

async function mulai() {
  await Promise.all([muatData(), muatProdi(), muatSemester()]);
  await muatPaket();
  if (semuaMatkul.length === 0) return;

  pulihkanPilihan();
  saringDaftar();
  muatTambahan("data/cpmk.json", "cpmk");
  muatTambahan("data/kajian.json", "kajian");
}

inputCari.addEventListener("input", ubahPilihan);
pilihProdi.addEventListener("change", ubahPilihan);
pilihSemester.addEventListener("change", ubahPilihan);
pilihJenis.addEventListener("change", ubahPilihan);
pilihPaket.addEventListener("change", ubahPilihan);
pilihProdiku.addEventListener("change", () => {
  try {
    localStorage.setItem("prodiku", pilihProdiku.value);
  } catch (error) {
    console.warn(error);
  }
  isiPilihanPaket();
  ubahPilihan();
});

window.addEventListener("pageshow", (event) => {
  if (event.persisted) saringDaftar();
});

mulai();