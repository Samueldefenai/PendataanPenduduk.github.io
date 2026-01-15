const form = document.getElementById('formRole');
const tableBody = document.querySelector('#tableRole tbody');

firebase.auth().onAuthStateChanged(user => {
  if (!user) return window.location.href = 'index.html';

  const uid = user.uid;
  firebase.database().ref('users/' + uid).once('value').then(snap => {
    const role = snap.val().role;

    // Hanya Admin yang bisa akses halaman ini
    if (role !== 'admin') {
      alert('Akses ditolak! Halaman ini hanya untuk Admin.');
      return window.location.href = 'dashboard.html';
    }

    // Menampilkan data user
    firebase.database().ref('users').on('value', snapshot => {
      tableBody.innerHTML = '';
      snapshot.forEach(child => {
        const data = child.val();
        const row = document.createElement('tr');
        row.innerHTML = `
          <td>${data.email || '-'}</td>
          <td>${data.role}</td>
          <td>${data.rt || '-'}</td>
          <td>
            <button class="btn-edit" onclick="editRole('${child.key}')">Edit</button>
            <button class="btn-delete" onclick="hapusRole('${child.key}')">Hapus</button>
          </td>
        `;
        tableBody.appendChild(row);
      });
    });
  });
});

// Simpan Role
form.addEventListener('submit', e => {
  e.preventDefault();
  const id = document.getElementById('id').value;
  const email = document.getElementById('email').value;
  const role = document.getElementById('role').value;
  const rt = document.getElementById('rt').value;
  const data = { email, role };
  if (role === 'rt') data.rt = rt;

  const userRef = firebase.database().ref('users');

  if (id) {
    userRef.child(id).update(data);
  } else {
    userRef.orderByChild('email').equalTo(email).once('value', snap => {
      if (snap.exists()) {
        alert('Email pengguna sudah terdaftar.');
      } else {
        userRef.push(data);
      }
    });
  }
  form.reset();
});

// Edit Role
function editRole(id) {
  firebase.database().ref('users/' + id).once('value').then(snap => {
    const data = snap.val();
    document.getElementById('id').value = id;
    document.getElementById('email').value = data.email || '';
    document.getElementById('role').value = data.role || '';
    document.getElementById('rt').value = data.rt || '';
  });
}

// Hapus Role
function hapusRole(id) {
  if (confirm('Yakin ingin menghapus role ini?')) {
    firebase.database().ref('users/' + id).remove();
  }
}
