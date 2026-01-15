# Sistem Informasi Pendataan Penduduk RW 01

Sistem manajemen data penduduk berbasis web untuk RW 01 dengan fitur role-based access control.

## 🚀 Fitur Utama

- **Dashboard** - Overview data dan statistik
- **Data Penduduk** - Tampilan data penduduk dengan filtering
- **Kelola Data** - CRUD operations untuk data penduduk
- **Pencatatan Kelahiran** - Form pencatatan kelahiran
- **Pencatatan Kematian** - Form pencatatan kematian
- **Rekapsulasi** - Laporan dan statistik
- **Kelola Akses** - Manajemen user dan role
- **Role-based Access** - Admin, RW, RT dengan hak akses berbeda

## 👥 Role & Permissions

### Admin
- Akses penuh ke semua fitur
- Dapat melihat dan mengelola semua data
- Dapat mengelola user dan role

### RW (Rukun Warga)
- Dapat melihat semua data penduduk
- Dapat mengelola data penduduk
- Dapat melihat laporan dan statistik

### RT (Rukun Tetangga)
- Hanya dapat melihat data RT sendiri
- Dapat mengelola data penduduk di RT sendiri
- Akses terbatas sesuai wilayah RT

## 🛠️ Teknologi

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Firebase Realtime Database
- **Authentication**: Firebase Auth
- **UI Framework**: Bootstrap 5
- **Icons**: Boxicons
- **Styling**: Custom CSS dengan responsive design

## 📁 Struktur Project

```
├── index.html              # Login page
├── dashboard.html           # Dashboard utama
├── data-penduduk.html      # Tampilan data penduduk
├── kelola-data.html        # Kelola data penduduk
├── pencatatan-kelahiran.html
├── pencatatan-kematian.html
├── rekapsulasi.html
├── kelola-akses.html
├── about-system.html
├── manifest.json           # PWA manifest
├── scripts/
│   ├── firebase-config.js  # Konfigurasi Firebase
│   ├── firebase-aes.js     # Enkripsi data (opsional)
│   ├── login.js           # Logic login
│   ├── dashboard-home.js  # Logic dashboard
│   ├── data-penduduk.js   # Logic tampilan data
│   ├── kelola-data.js     # Logic CRUD data
│   ├── sidebar.js         # Navigation sidebar
│   └── utils.js           # Utility functions
├── styles/
│   ├── login.css          # Styling login page
│   ├── dashboard.css      # Styling dashboard
│   ├── kelola-data.css    # Styling kelola data
│   └── [other css files]
└── img/
    ├── login-image.png
    └── welcome.png
```

## 🔧 Setup & Installation

1. **Clone repository**
   ```bash
   git clone [repository-url]
   cd sistem-pendataan-rw01
   ```

2. **Setup Firebase**
   - Buat project Firebase baru
   - Enable Authentication dan Realtime Database
   - Copy konfigurasi ke `scripts/firebase-config.js`

3. **Deploy**
   - Upload files ke web server
   - Atau gunakan Firebase Hosting
   - Atau jalankan local server untuk development

## 🔐 Konfigurasi Firebase

Update file `scripts/firebase-config.js`:

```javascript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  databaseURL: "https://your-project.firebaseio.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};
```

## 📊 Database Structure

```
users/
  ├── {uid}/
  │   ├── email: "user@example.com"
  │   ├── role: "rt|rw|admin"
  │   └── rt: "01" (untuk role RT)
  
penduduk/
  ├── {id}/
  │   ├── nik: "1234567890123456"
  │   ├── nama: "Nama Lengkap"
  │   ├── jenisKelamin: "Laki-laki|Perempuan"
  │   ├── alamat: "Alamat lengkap"
  │   ├── rt: "01"
  │   └── status: "Hidup|Meninggal|Pindah"
```

## 🎨 Styling & UI

- **Responsive Design** - Mobile-first approach
- **Modern UI** - Clean dan user-friendly
- **Consistent Colors** - Primary: #0d47a1 (Blue)
- **Icons** - Boxicons untuk konsistensi
- **Animations** - Smooth transitions dan hover effects

## 🔒 Security Features

- **Authentication** - Firebase Auth
- **Role-based Access** - Pembatasan akses berdasarkan role
- **Data Validation** - Client-side dan server-side validation
- **Encryption** - Opsional untuk data sensitif (firebase-aes.js)

## 📱 Progressive Web App (PWA)

- **Manifest** - App-like experience
- **Service Worker** - Offline capability (opsional)
- **Responsive** - Works on all devices
- **Installable** - Can be installed on mobile/desktop

## 🐛 Troubleshooting

### Data tidak muncul untuk RT
- Pastikan user memiliki role 'rt' dan field 'rt' yang benar
- Check console untuk error JavaScript
- Pastikan Firebase rules mengizinkan read access

### Error CryptoJS
- Jika tidak menggunakan enkripsi, hapus import crypto-js
- Atau pastikan crypto-js library ter-load dengan benar

### Service Worker issues
- Disable service worker jika menyebabkan masalah
- Clear browser cache dan reload

## 📝 Development Notes

- **Code Style** - ES6+ dengan JSDoc comments
- **Error Handling** - Comprehensive error handling
- **Logging** - Console logging untuk debugging
- **Performance** - Optimized untuk loading cepat
- **Accessibility** - ARIA labels dan semantic HTML

## 👨‍💻 Author

**Parid Hadiansyah** - 21552011116

## 📄 License

© 2025 Sistem Informasi Pendataan Warga RW 01. All rights reserved.