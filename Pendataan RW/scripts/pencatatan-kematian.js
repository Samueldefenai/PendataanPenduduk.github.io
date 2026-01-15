$(document).ready(function () {
  const table = $('#tabelKematian').DataTable();
  const tbody = $('#tabelKematian tbody');

  firebase.database().ref('penduduk').once('value', snapshot => {
    let no = 1;
    snapshot.forEach(child => {
      const data = child.val();
      if (data.status === 'Meninggal') {
        const row = `
          <tr>
            <td>${no++}</td>
            <td>${data.nama}</td>
            <td>${data.tanggalKematian || '-'}</td>
            <td>${data.penyebabKematian || '-'}</td>
            <td>
              <button class="btn-edit" data-id="${child.key}">✏️</button>
              <button class="btn-delete" data-id="${child.key}">🗑️</button>
            </td>
          </tr>`;
        table.row.add($(row)).draw();
      }
    });
  });

  tbody.on('click', '.btn-delete', function () {
    const id = $(this).data('id');
    if (confirm('Yakin ingin menghapus data ini?')) {
      firebase.database().ref('penduduk/' + id).remove().then(() => location.reload());
    }
  });

  tbody.on('click', '.btn-edit', function () {
    const id = $(this).data('id');
    window.location.href = `edit-kematian.html?id=${id}`;
  });
});
