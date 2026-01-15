const tableBody = document.querySelector('#tableKelola tbody');
const form = document.getElementById('formPenduduk');
const pagination = document.createElement('div');
pagination.className = 'pagination';
document.querySelector('.home-section').appendChild(pagination);

let currentRole = '';
let userRt = '';
let pendudukData = [];
let currentPage = 1;
const pageSize = 10; // jumlah data per halaman

firebase.auth().onAuthStateChanged(user => {
  if (!user) return (window.location.href = 'index.html');

  firebase.database().ref('users/' + user.uid).once('value').then(snapshot => {
    const userData = snapshot.val();
    currentRole = userData.role;
    userRt = userData.rt || '-';
    loadPenduduk();
  });
});

function loadPenduduk() {
  firebase.database().ref('penduduk').on('value', snapshot => {
    pendudukData = [];
    snapshot.forEach(child => {
      const data = child.val();
      const key = child.key;
      if (currentRole === 'rt' && data.rt !== userRt) return;
      pendudukData.push({ id: key, ...data });
    });

    renderTable();
    renderPagination();
  });
}

function renderTable() {
  tableBody.innerHTML = '';
  let start = (currentPage - 1) * pageSize;
  let end = start + pageSize;
  let pageData = pendudukData.slice(start, end);

  if (pageData.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:#666;">Tidak ada data</td></tr>`;
    return;
  }

  pageData.forEach((data, index) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${start + index + 1}</td>
      <td>${data.nik}</td>
      <td>${data.nama}</td>
      <td>${data.alamat}</td>
      <td>${data.rt}</td>
      <td>${data.status}</td>
      <td>
        <button class="btn-edit" data-id="${data.id}">Edit</button>
        <button class="btn-delete" data-id="${data.id}">Hapus</button>
      </td>
    `;

    if (currentRole === 'rt' && data.rt !== userRt) {
      row.querySelector('.btn-edit').disabled = true;
      row.querySelector('.btn-delete').disabled = true;
    }

    row.querySelector('.btn-edit').addEventListener('click', () => editPenduduk(data.id));
    row.querySelector('.btn-delete').addEventListener('click', () => hapusPenduduk(data.id, data.rt));

    tableBody.appendChild(row);
  });
}

// Pagination dengan "..."
function renderPagination() {
  pagination.innerHTML = "";
  const totalPages = Math.ceil(pendudukData.length / pageSize);
  if (totalPages <= 1) return;

  function createPageButton(page, label = null) {
    const btn = document.createElement("button");
    btn.textContent = label || page;
    btn.className = (page === currentPage) ? "active" : "";
    btn.addEventListener("click", () => {
      currentPage = page;
      renderTable();
      renderPagination();
    });
    return btn;
  }

  pagination.appendChild(createPageButton(1));
  if (currentPage > 3) pagination.appendChild(document.createTextNode("..."));

  let start = Math.max(2, currentPage - 1);
  let end   = Math.min(totalPages - 1, currentPage + 1);
  for (let i = start; i <= end; i++) {
    pagination.appendChild(createPageButton(i));
  }

  if (currentPage < totalPages - 2) pagination.appendChild(document.createTextNode("..."));
  if (totalPages > 1) pagination.appendChild(createPageButton(totalPages));
}

// Tambah / Update
form.addEventListener('submit', function (e) {
  e.preventDefault();
  const id = document.getElementById('id').value;
  const data = {
    nik: document.getElementById('nik').value.trim(),
    nama: document.getElementById('nama').value.trim(),
    alamat: document.getElementById('alamat').value.trim(),
    rt: document.getElementById('rt').value.trim(),
    status: document.getElementById('status').value
  };

  if (id) {
    firebase.database().ref('penduduk/' + id).update(data).then(() => alert('✅ Data diperbarui'));
  } else {
    firebase.database().ref('penduduk').push(data).then(() => alert('✅ Data ditambahkan'));
  }
  form.reset();
});

// Edit
function editPenduduk(id) {
  firebase.database().ref('penduduk/' + id).once('value').then(snapshot => {
    const data = snapshot.val();
    if (currentRole === 'rt' && data.rt !== userRt) {
      return alert('❌ Tidak bisa edit data di luar RT Anda');
    }
    document.getElementById('id').value = id;
    document.getElementById('nik').value = data.nik;
    document.getElementById('nama').value = data.nama;
    document.getElementById('alamat').value = data.alamat;
    document.getElementById('rt').value = data.rt;
    document.getElementById('status').value = data.status;
  });
}

// Hapus
function hapusPenduduk(id, rt) {
  if (currentRole === 'rt' && rt !== userRt) {
    return alert('❌ Tidak bisa hapus data di luar RT Anda');
  }
  if (confirm('Yakin ingin menghapus data ini?')) {
    firebase.database().ref('penduduk/' + id).remove().then(() => alert('✅ Data dihapus'));
  }
}
