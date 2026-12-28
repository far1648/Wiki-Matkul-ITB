const daftar = document.getElementById("daftar-matkul");
const total = document.getElementById("total");

let semuaMatkul = [];

const progres = document.getElementById("progres");

let daftarPaket = [];

function tampilkanProgres(matkul) {
  progres.replaceChildren();

  let prodiku = "";
  try {
    prodiku = localStorage.getItem("prodiku") ?? "";
  } catch (error) {
    console.warn(error);
  }

  const hasil = daftarPaket
    .filter((p) => !prodiku || (p.jenis === "Spesialisasi") === (p.prodi === prodiku))
    .map((p) => {
      const sks = matkul
        .filter((mk) => p.matkul.includes(mk.kode))
        .reduce((jumlah, mk) => jumlah + mk.sks, 0);
      return { ...p, terisi: sks };
    })
    .filter((p) => p.terisi > 0)
    .sort((a, b) => b.terisi / b.sks - a.terisi / a.sks);

  if (hasil.length === 0) return;

  const judul = document.createElement("h2");
  judul.textContent = "Progres paket";
  progres.append(judul);

  for (const p of hasil) {
    const label = document.createElement("p");
    label.textContent = `${p.jenis} ${p.prodi}: ${p.nama} (${p.terisi} / ${p.sks} SKS)`;

    const bar = document.createElement("progress");
    bar.max = p.sks;
    bar.value = Math.min(p.terisi, p.sks);

    progres.append(label, bar);
  }
}

async function muatPaket() {
  try {
    const respons = await fetch("data/peminatan.json");
    if (!respons.ok) throw new Error(`HTTP ${respons.status}`);
    daftarPaket = await respons.json();
  } catch (error) {
    console.error(error);
  }
}

function bacaRencana() {
  try {
    const data = JSON.parse(localStorage.getItem("rencana"));
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.warn(error);
    return [];
  }
}

function hapusDariRencana(kode) {
  const baru = bacaRencana().filter((item) => item !== kode);
  try {
    localStorage.setItem("rencana", JSON.stringify(baru));
  } catch (error) {
    console.warn(error);
  }
  tampilkanRencana();
}

const MINIMUM_SKS = 144;
const MINIMUM_LUAR_PRODI = 6;

const ringkasan = document.createElement("div");
total.after(ringkasan);

let daftarWajib = {};

async function muatWajib() {
  try {
    const respons = await fetch("data/wajib.json");
    if (!respons.ok) throw new Error(`HTTP ${respons.status}`);
    daftarWajib = await respons.json();
  } catch (error) {
    console.error(error);
  }
}

function tampilkanSisaSks(tersimpan) {
  ringkasan.replaceChildren();

  let prodiku = "";
  try {
    prodiku = localStorage.getItem("prodiku") ?? "";
  } catch (error) {
    console.warn(error);
  }
  if (!prodiku) {
    const ajakan = document.createElement("p");
    const link = document.createElement("a");
    link.href = "index.html";
    link.textContent = "Pilih prodi di halaman utama";
    ajakan.append(
      link,
      ` untuk melihat SKS matkul wajib dan sisa SKS menuju minimum ${MINIMUM_SKS} SKS.`
    );
    ringkasan.append(ajakan);
    return;
  }

  const wajib = new Set(daftarWajib[prodiku] ?? []);
  if (wajib.size === 0) {
    const info = document.createElement("p");
    info.textContent = "Data matkul wajib untuk prodi ini belum tersedia.";
    ringkasan.append(info);
    return;
  }
  if (wajib.size === 0) return;

  const jumlahSks = (matkul) => matkul.reduce((jumlah, mk) => jumlah + mk.sks, 0);
  const sksWajib = jumlahSks(semuaMatkul.filter((mk) => wajib.has(mk.kode)));
  const sksPilihan = jumlahSks(tersimpan.filter((mk) => !wajib.has(mk.kode)));
  const terisi = sksWajib + sksPilihan;
  const sisa = Math.max(0, MINIMUM_SKS - terisi);

  const teks = document.createElement("p");
  teks.textContent =
    `${terisi} dari minimum ${MINIMUM_SKS} SKS ` +
    `(${sksWajib} wajib + ${sksPilihan} pilihan). ` +
    (sisa > 0 ? `Sisa ${sisa} SKS lagi.` : "Minimum sudah terpenuhi.");

  const bar = document.createElement("progress");
  bar.max = MINIMUM_SKS;
  bar.value = Math.min(terisi, MINIMUM_SKS);

  const sksLuar = jumlahSks(tersimpan.filter((mk) =>
    !wajib.has(mk.kode) && mk.kode.match(/^[A-Z]+/)?.[0] !== prodiku
  ));
  const kurangLuar = Math.max(0, MINIMUM_LUAR_PRODI - sksLuar);

  const teksLuar = document.createElement("p");
  teksLuar.textContent =
    `Pilihan luar prodi: ${sksLuar} dari minimum ${MINIMUM_LUAR_PRODI} SKS. ` +
    (kurangLuar > 0 ? `Kurang ${kurangLuar} SKS.` : "Sudah terpenuhi.");

  const catatan = document.createElement("small");
  catatan.textContent =
    "Batas luar prodi ini asumsi umum, termasuk KU dan WI. Cek aturan prodimu.";

  ringkasan.append(teks, bar, teksLuar, catatan);
}

function tampilkanRencana() {
  const rencana = bacaRencana();
  const matkul = semuaMatkul.filter((mk) => rencana.includes(mk.kode));
  daftar.replaceChildren();

  for (const mk of matkul) {
    const item = document.createElement("li");
    const nama = document.createElement("h2");
    const link = document.createElement("a");
    const info = document.createElement("p");
    const hapus = document.createElement("button");

    link.href = `detail.html?id=${encodeURIComponent(mk.id)}`;
    link.textContent = mk.nama;
    nama.append(link);
    info.textContent = `${mk.kode} · ${mk.sks} SKS`;

    hapus.type = "button";
    hapus.textContent = "Hapus";
    hapus.addEventListener("click", () => hapusDariRencana(mk.kode));

    item.append(nama, info, hapus);
    daftar.append(item);
  }

  const sks = matkul.reduce((jumlah, mk) => jumlah + mk.sks, 0);
  total.textContent = matkul.length === 0
    ? "Belum ada matkul. Simpan dari halaman detail."
    : `${matkul.length} matkul, total ${sks} SKS`;

  tampilkanSisaSks(matkul);
  tampilkanProgres(matkul);
}

async function mulai() {
  try {
    const respons = await fetch("data/matkul.json");
    if (!respons.ok) throw new Error(`HTTP ${respons.status}`);

    semuaMatkul = await respons.json();
    await muatPaket();
    await muatWajib();
    tampilkanRencana();
    tampilkanRencana();
  } catch (error) {
    console.error(error);
    total.textContent = "Data gagal dimuat.";
  }
}

mulai();