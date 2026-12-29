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

function tambahTombolUsul(mk) {
  const url = new URL("https://github.com/far1648/Wiki-Matkul-ITB/issues/new");
  url.searchParams.set("template", "feedback.yml");
  url.searchParams.set("title", `Feedback: ${mk.kode} ${mk.nama}`);
  url.searchParams.set("matkul", `${mk.kode} ${mk.nama}`);

  const link = document.createElement("a");
  link.href = url.href;
  link.textContent = "Kirim feedback";
  link.target = "_blank";
  link.rel = "noopener";

  const keterangan = document.createElement("small");
  keterangan.textContent =
    " Info matkul, lapor bug, atau usul fitur. Cukup isi yang diperlukan.";

  const p = document.createElement("p");
  p.append(link, keterangan);
  wadah.append(p);
}

function tambahTabel(judulBagian, judulKolom, baris) {
  const h2 = document.createElement("h2");
  h2.textContent = judulBagian;

   if (baris.length === 0) return;

  const tabel = document.createElement("table");
  const kepala = tabel.createTHead().insertRow();
  for (const teks of judulKolom) {
    const th = document.createElement("th");
    th.textContent = teks;
    kepala.append(th);
  }

  const badan = tabel.createTBody();
  for (const isi of baris) {
    const tr = badan.insertRow();
    for (const teks of isi) {
      tr.insertCell().textContent = teks;
    }
  }

  wadah.append(h2, tabel);
}

function tambahTabelIndeks(indeks) {
  const daftar = Object.entries(indeks ?? {});

  const baris = daftar.map(([huruf, batas], i) =>
    i === 0
      ? [huruf, `NA ≥ ${batas}`]
      : [huruf, `${batas} ≤ NA < ${daftar[i - 1][1]}`]
  );

  if (daftar.length > 0) {
    baris.push(["E", `NA < ${daftar[daftar.length - 1][1]}`]);
  }

  tambahTabel("Batas Indeks", ["Indeks", "Rentang Nilai"], baris);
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

function tambahTombolSimpan(mk) {
  const tombol = document.createElement("button");
  tombol.type = "button";

  function perbaruiTeks() {
    tombol.textContent = bacaRencana().includes(mk.kode)
      ? "✓ Ada di rencanaku (klik untuk hapus)"
      : "+ Simpan ke rencanaku";
  }

  tombol.addEventListener("click", () => {
    const rencana = bacaRencana();
    const baru = rencana.includes(mk.kode)
      ? rencana.filter((kode) => kode !== mk.kode)
      : [...rencana, mk.kode];

    try {
      localStorage.setItem("rencana", JSON.stringify(baru));
    } catch (error) {
      console.warn(error);
    }
    perbaruiTeks();
  });

  perbaruiTeks();
  wadah.append(tombol);
}

function tambahTautanSix(nomor) {
  if (!nomor || nomor.length === 0) return;

  const link = document.createElement("a");
  link.href = `https://six.itb.ac.id/pub/kur2024/matakuliah/${nomor}`;
  link.textContent = "Lihat di SIX";
  link.target = "_blank";
  link.rel = "noopener";

  const p = document.createElement("p");
  p.append(link);
  wadah.append(p);
}

function tambahCatatanKosong(mk) {
  const kosong = [];
  if (Object.keys(mk.bobot ?? {}).length === 0) kosong.push("bobot penilaian");
  if (Object.keys(mk.indeks ?? {}).length === 0) kosong.push("batas indeks");
  if (kosong.length === 0) return;

  const p = document.createElement("p");
  p.textContent = `Data ${kosong.join(" dan ")} belum tersedia. Kalau kamu tahu, kirim lewat "Kirim feedback" di bawah.`;
  wadah.append(p);
}

function tambahInfobox(mk, kelompok) {
  const tabel = document.createElement("table");
  tabel.className = "infobox";
  tabel.createCaption().textContent = mk.nama;

  const baris = [
    ["Kode", mk.kode],
    ["SKS", mk.sks],
    ["Semester", mk.semester],
    ["Kelompok", kelompok],
  ];

  for (const [label, nilai] of baris) {
    if (!nilai) continue;

    const tr = tabel.insertRow();
    const th = document.createElement("th");
    th.textContent = label;
    tr.append(th);
    tr.insertCell().textContent = nilai;
  }

  wadah.append(tabel);
}

function tambahDaftarIsi() {
  const judulBagian = wadah.querySelectorAll("h2");
  if (judulBagian.length < 3) return;

  const kotak = document.createElement("details");
  kotak.className = "daftar-isi";
  kotak.open = true;

  const ringkasan = document.createElement("summary");
  ringkasan.textContent = "Daftar isi";

  const ol = document.createElement("ol");
  judulBagian.forEach((h2, i) => {
    h2.id = `bagian-${i + 1}`;

    const link = document.createElement("a");
    link.href = `#${h2.id}`;
    link.textContent = h2.textContent;

    const li = document.createElement("li");
    li.append(link);
    ol.append(li);
  });

  kotak.append(ringkasan, ol);
  judulBagian[0].before(kotak);
}

function tampilkanDetail(mk, kelompok) {
  document.title = mk.nama;
  judul.textContent = mk.nama;

  tambahInfobox(mk, kelompok);
  tambahTombolSimpan(mk);
  tambahPenjelasan(mk.deskripsi);
  tambahBagian("Bahan Kajian", mk.kajian ?? []);
  tambahBagian("Capaian Pembelajaran Mata Kuliah (CPMK)", mk.cpmk ?? []);
  tambahBagian("Prasyarat", mk.prasyarat);
  tambahTabel(
    "Bobot Penilaian",
    ["Komponen", "Bobot"],
    Object.entries(mk.bobot).map(([komponen, persen]) => [komponen, `${persen}%`])
  );
  tambahTabelIndeks(mk.indeks);
  tambahCatatanKosong(mk);
  tambahBagian("Tips Belajar", mk.tips);
  tambahBagian("Referensi", mk.referensi);
  tambahTautanSix(mk.six);
  tambahTombolUsul(mk);
  tambahDaftarIsi();
}

async function muatPerKode(file, kode) {
  try {
    const respons = await fetch(file);
    if (!respons.ok) throw new Error(`HTTP ${respons.status}`);

    const data = await respons.json();
    return data[kode] ?? [];
  } catch (error) {
    console.warn(error);
    return [];
  }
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

    const daftarKode = await (await fetch("data/kode.json")).json();
    const awalan = mk.kode.match(/^[A-Z]+/)?.[0];
     [mk.cpmk, mk.kajian, mk.six] = await Promise.all([
      muatPerKode("data/cpmk.json", mk.kode),
      muatPerKode("data/kajian.json", mk.kode),
      muatPerKode("data/six.json", mk.kode),
    ]);
    tampilkanDetail(mk, daftarKode[awalan] ?? "Lainnya");

  } catch (error) {
    console.error(error);
    judul.textContent = "Data gagal dimuat";
  }
}

muatDetail();