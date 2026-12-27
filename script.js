const daftar = document.getElementById("daftar-matkul");
const pesan = document.getElementById("pesan");

let semuaMatkul = [];

function tampilkanPesan(teks) {
  pesan.textContent = teks;
  pesan.hidden = teks === "";
}

function tampilkanDaftar(matkul) {
  daftar.replaceChildren();

  for (const mk of matkul) {
    const item = document.createElement("li");
    const nama = document.createElement("h2");
    const info = document.createElement("p");

    const link = document.createElement("a");
    link.href = `detail.html?id=${encodeURIComponent(mk.id)}`;
    link.textContent = mk.nama;
    nama.append(link);
    info.textContent = `${mk.sks} SKS · ${mk.prodi}`;

    item.append(nama, info);
    daftar.append(item);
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

muatData();

const inputCari = document.getElementById("cari");

inputCari.addEventListener("input", () => {
  const kata = inputCari.value.trim().toLowerCase();

  const hasil = semuaMatkul.filter((mk) =>
    `${mk.nama} ${mk.kode}`.toLowerCase().includes(kata)
  );

  tampilkanDaftar(hasil);
  tampilkanPesan(hasil.length === 0 ? "Mata kuliah tidak ditemukan." : "");
});