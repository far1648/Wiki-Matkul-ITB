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

    nama.textContent = mk.nama;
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