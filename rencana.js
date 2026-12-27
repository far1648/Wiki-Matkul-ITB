const daftar = document.getElementById("daftar-matkul");
const total = document.getElementById("total");

let semuaMatkul = [];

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
}

async function mulai() {
  try {
    const respons = await fetch("data/matkul.json");
    if (!respons.ok) throw new Error(`HTTP ${respons.status}`);

    semuaMatkul = await respons.json();
    tampilkanRencana();
  } catch (error) {
    console.error(error);
    total.textContent = "Data gagal dimuat.";
  }
}

mulai();