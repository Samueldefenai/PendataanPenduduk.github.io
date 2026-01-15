// Firebase Configuration - Consider moving sensitive data to environment variables in production
const firebaseConfig = {
  apiKey: "AIzaSyAons_ih8OSNlqK2Twqp14r0RPNWZV_r8w",
  authDomain: "pendataanrw01.firebaseapp.com",
  databaseURL: "https://pendataanrw01-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "pendataanrw01",
  storageBucket: "pendataanrw01.firebasestorage.app",
  messagingSenderId: "796866876075",
  appId: "1:796866876075:web:a188c31062937159615dee",
  measurementId: "G-G2X6FTVGNB"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Global error handler
window.addEventListener('error', function(e) {
  console.error('Application error:', e.error);
  showNotification('Terjadi kesalahan sistem. Silakan refresh halaman.', 'error');
});

// Utility function for notifications
function showNotification(message, type = 'info') {
  const alertBox = document.getElementById('alertBox') || document.body;
  const alertDiv = document.createElement('div');
  alertDiv.className = `alert alert-${type === 'error' ? 'danger' : type === 'success' ? 'success' : 'info'} alert-dismissible fade show`;
  alertDiv.innerHTML = `
    ${message}
    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
  `;
  alertBox.appendChild(alertDiv);
  
  // Auto remove after 5 seconds
  setTimeout(() => {
    if (alertDiv.parentNode) {
      alertDiv.remove();
    }
  }, 5000);
}
