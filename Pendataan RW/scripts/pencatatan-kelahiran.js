document.addEventListener("DOMContentLoaded", () => {
  const tabelBody = document.querySelector('#tabelKelahiran tbody');

  // 🔄 Ambil data realtime dari Firebase
  firebase.database().ref('kelahiran').on('value', snapshot => {
    tabelBody.innerHTML = '';
    let no = 1;

    snapshot.forEach(child => {
      const data = child.val();
      const row = document.createElement('tr');

      // 🚫 Jangan decrypt dulu, tampilkan langsung
      const nama = data.nama || '-';
      const tglLahir = data.tanggalLahir || '-';
      const jk = data.jenisKelamin || '-';
      const keluarga = data.keluarga || '-';

      row.innerHTML = `
        <td>${no++}</td>
        <td>${nama}</td>
        <td>${tglLahir}</td>
        <td>${jk}</td>
        <td>${keluarga}</td>
        <td>
          <button class="btn-edit" data-id="${child.key}">✏️</button>
          <button class="btn-delete" data-id="${child.key}">🗑️</button>
        </td>
      `;

      tabelBody.appendChild(row);
    });

    attachEventListeners();
  });

  // 📌 Event listener tombol edit & hapus
  function attachEventListeners() {
    document.querySelectorAll(".btn-edit").forEach(btn => {
      btn.addEventListener("click", () => {
        window.location.href = `edit-kelahiran.html?id=${btn.dataset.id}`;
      });
    });

    document.querySelectorAll(".btn-delete").forEach(btn => {
      btn.addEventListener("click", () => {
        if (confirm("Yakin ingin menghapus data ini?")) {
          firebase.database().ref("kelahiran/" + btn.dataset.id).remove()
            .then(() => alert("✅ Data berhasil dihapus"))
            .catch(err => alert("❌ Gagal menghapus: " + err.message));
        }
      });
    });
  }

  // ✅ Aktifkan DataTables biar tabel rapi + bisa search/sort
  $(document).ready(function () {
    $('#tabelKelahiran').DataTable();
  });
});
