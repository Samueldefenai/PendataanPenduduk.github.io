// scripts/role-redirect.js

firebase.auth().onAuthStateChanged(user => {
    if (user) {
      const uid = user.uid;
      firebase.database().ref('users/' + uid).once('value').then(snapshot => {
        const userData = snapshot.val();
        if (!userData) {
          alert("Data user tidak ditemukan. Silakan login ulang.");
          window.location.href = "index.html";
          return;
        }
        
        const role = userData.role ? userData.role.toLowerCase() : '';
        const userRt = userData.rt || null;
        const currentPage = location.pathname.split("/").pop();
  

  
        const accessMap = {
          "kelola-data.html": ["admin", "rw", "rt"],
          "pencatatan-kematian.html": ["admin", "rw", "rt"],
          "pencatatan-kelahiran.html": ["admin", "rw", "rt"],
          "rekapsulasi.html": ["admin", "rw"],
          "kelola-akses.html": ["admin", "rw"]
        };
  
        if (accessMap[currentPage] && !accessMap[currentPage].includes(role)) {
          alert(`Akses ditolak untuk halaman ini. Role Anda: ${userData.role || 'tidak diketahui'}`);
          window.location.href = "dashboard.html";
        }
      }).catch(error => {
        console.error('Error checking user role:', error);
        alert("Gagal memeriksa akses user. Silakan login ulang.");
        window.location.href = "index.html";
      });
    } else {
      window.location.href = "index.html";
    }
  });
  