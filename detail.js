const judul = document.getElementById("nama");
const wadah = document.getElementById("detail");

function tambahBagian(judulBagian, isi) {
  if (isi.length === 0) return;

  const h2 = document.createElement("h2");
  h2.textContent = judulBagian;

  const ul = document.createElement("ul");
  for (const teks of isi) {
    const li = document.createElement("li");
    li.textContent = teks;
    ul.append(li);
  }

  wadah.append(h2, ul);
}

function tambahPenjelasan(paragraf) {
  if (!paragraf || paragraf.length === 0) return;

  const h2 = document.createElement("h2");
  h2.textContent = "Penjelasan";
  wadah.append(h2);

  for (const teks of paragraf) {
    const p = document.createElement("p");
    p.textContent = teks;
    wadah.append(p);
  }
}

function tampilkanDetail(mk) {
  document.title = mk.nama;
  judul.textContent = mk.nama;

  const info = [`${mk.sks} SKS`, `Prodi: ${mk.prodi}`];
  if (mk.kode) info.push(`Kode: ${mk.kode}`);
  if (mk.semester) info.push(`Semester: ${mk.semester}`);

  tambahBagian("Informasi", info);
  tambahPenjelasan(mk.deskripsi);
  tambahBagian("Prasyarat", mk.prasyarat);
  tambahBagian(
    "Bobot Penilaian",
    Object.entries(mk.bobot).map(([komponen, persen]) => `${komponen}: ${persen}%`)
  );
  tambahBagian("Tips Belajar", mk.tips);
  tambahBagian("Referensi", mk.referensi);
}

async function muatDetail() {
  const id = new URLSearchParams(window.location.search).get("id");

  try {
    const respons = await fetch("data/matkul.json");
    if (!respons.ok) throw new Error(`HTTP ${respons.status}`);

    const semuaMatkul = await respons.json();
    const mk = semuaMatkul.find((item) => item.id === id);

    if (!mk) {
      judul.textContent = "Mata kuliah tidak ditemukan";
      return;
    }

    tampilkanDetail(mk);
  } catch (error) {
    console.error(error);
    judul.textContent = "Data gagal dimuat";
  }
}

muatDetail();