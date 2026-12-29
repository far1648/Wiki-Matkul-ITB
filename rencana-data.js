// Baca dan simpan daftar "Rencanaku" di localStorage.
function bacaRencana() {
  try {
    const data = JSON.parse(localStorage.getItem("rencana"));
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.warn(error);
    return [];
  }
}

function simpanRencana(daftarKodeMatkul) {
  try {
    localStorage.setItem("rencana", JSON.stringify(daftarKodeMatkul));
  } catch (error) {
    console.warn(error);
  }
}