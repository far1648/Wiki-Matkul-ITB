const daftar = document.getElementById("daftar-matkul");
const pesan = document.getElementById("pesan");

let semuaMatkul = [];

function tampilkanPesan(teks) {
  pesan.textContent = teks;
  pesan.hidden = teks === "";
}

const BATAS_TAMPIL = 50;

function tampilkanDaftar(matkul) {
  daftar.replaceChildren();

  for (const mk of matkul.slice(0, BATAS_TAMPIL)) {
    const item = document.createElement("li");
    const nama = document.createElement("h2");
    const info = document.createElement("p");

    const link = document.createElement("a");
    link.href = `detail.html?id=${encodeURIComponent(mk.id)}`;
    link.textContent = mk.nama;
    nama.append(link);

    const kelompok = daftarKode[awalanKode(mk.kode)] ?? "";
    const label = mk.kode in semesterMatkul ? "Wajib" : "Di luar kurikulum wajib";
    info.textContent = `${mk.kode} · ${mk.sks} SKS · ${kelompok} · ${label}`;

    item.append(nama, info);
    daftar.append(item);
  }

  if (matkul.length === 0) {
    tampilkanPesan("Mata kuliah tidak ditemukan.");
  } else if (matkul.length > BATAS_TAMPIL) {
    tampilkanPesan(
      `Menampilkan ${BATAS_TAMPIL} dari ${matkul.length} matkul. Ketik nama atau kode untuk mempersempit.`
    );
  } else {
    tampilkanPesan("");
  }
}

async function muatData() {
  try {
    const respons = await fetch("data/matkul.json");
    if (!respons.ok) throw new Error(`HTTP ${respons.status}`);

    semuaMatkul = await respons.json();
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

function saringDaftar() {
  const kata = inputCari.value.trim().toLowerCase();
  const prodi = pilihProdi.value;
  const jenis = pilihJenis.value;

  pilihSemester.disabled = jenis === "luar";
  const semester = jenis === "luar" ? 0 : Number(pilihSemester.value);

  const hasil = semuaMatkul.filter((mk) => {
    const wajib = mk.kode in semesterMatkul;
    const cocokKata = `${mk.nama} ${mk.kode}`.toLowerCase().includes(kata);
    const cocokProdi = !prodi || awalanKode(mk.kode) === prodi;
    const cocokSemester = !semester || (semesterMatkul[mk.kode] ?? []).includes(semester);
    const cocokJenis = !jenis || (jenis === "wajib") === wajib;
    return cocokKata && cocokProdi && cocokSemester && cocokJenis;
  });

  tampilkanDaftar(hasil);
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
  } catch (error) {
    console.warn(error);
  }
}

function ubahPilihan() {
  simpanPilihan();
  saringDaftar();
}

async function mulai() {
  await Promise.all([muatData(), muatProdi(), muatSemester()]);
  if (semuaMatkul.length === 0) return;

  pulihkanPilihan();
  saringDaftar();
}

inputCari.addEventListener("input", ubahPilihan);
pilihProdi.addEventListener("change", ubahPilihan);
pilihSemester.addEventListener("change", ubahPilihan);
pilihJenis.addEventListener("change", ubahPilihan);
mulai();