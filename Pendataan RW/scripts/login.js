// scripts/login.js

// Form validation rules
const validationRules = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  minPasswordLength: 6
};

// Rate limiting for login attempts
let loginAttempts = 0;
const maxAttempts = 5;
let lockoutTime = null;

function validateLoginForm(email, password) {
  const errors = [];
  
  if (!email || email.trim() === '') {
    errors.push('Email tidak boleh kosong');
  } else if (!validationRules.email.test(email)) {
    errors.push('Format email tidak valid');
  }
  
  if (!password || password.trim() === '') {
    errors.push('Password tidak boleh kosong');
  } else if (password.length < validationRules.minPasswordLength) {
    errors.push(`Password minimal ${validationRules.minPasswordLength} karakter`);
  }
  
  return errors;
}

function showLoginError(message) {
  const alertBox = document.getElementById('alertBox');
  alertBox.innerHTML = `
    <div class="alert alert-danger alert-dismissible fade show" role="alert">
      <i class="bx bx-error-circle"></i> ${message}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>
  `;
}

function showLoginSuccess(message) {
  const alertBox = document.getElementById('alertBox');
  alertBox.innerHTML = `
    <div class="alert alert-success alert-dismissible fade show" role="alert">
      <i class="bx bx-check-circle"></i> ${message}
    </div>
  `;
}

function setLoadingState(isLoading) {
  const loginButton = document.getElementById('loginButton');
  const usernameInput = document.getElementById('username');
  const passwordInput = document.getElementById('password');
  
  if (isLoading) {
    loginButton.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Memuat...';
    loginButton.disabled = true;
    usernameInput.disabled = true;
    passwordInput.disabled = true;
  } else {
    loginButton.innerHTML = 'Masuk';
    loginButton.disabled = false;
    usernameInput.disabled = false;
    passwordInput.disabled = false;
  }
}

function checkRateLimit() {
  if (lockoutTime && Date.now() < lockoutTime) {
    const remainingTime = Math.ceil((lockoutTime - Date.now()) / 1000);
    showLoginError(`Terlalu banyak percobaan login. Coba lagi dalam ${remainingTime} detik.`);
    return false;
  }
  return true;
}

function handleFailedLogin() {
  loginAttempts++;
  if (loginAttempts >= maxAttempts) {
    lockoutTime = Date.now() + (5 * 60 * 1000); // 5 minutes lockout
    showLoginError('Terlalu banyak percobaan login gagal. Akun dikunci selama 5 menit.');
  }
}

function resetLoginAttempts() {
  loginAttempts = 0;
  lockoutTime = null;
}

async function login() {
  try {
    // Check rate limiting
    if (!checkRateLimit()) {
      return;
    }

    const email = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    
    // Validate form
    const errors = validateLoginForm(email, password);
    if (errors.length > 0) {
      showLoginError(errors.join('<br>'));
      return;
    }
    
    // Set loading state
    setLoadingState(true);
    
    // Clear previous alerts
    document.getElementById('alertBox').innerHTML = '';
    
    // Attempt login
    const userCredential = await firebase.auth().signInWithEmailAndPassword(email, password);
    const user = userCredential.user;
    
    // Check user role
    const snapshot = await firebase.database().ref("users/" + user.uid).once("value");
    const userData = snapshot.val();
    
    if (userData && userData.role) {
      // Log successful login
      await firebase.database().ref("audit_logs").push({
        userId: user.uid,
        action: 'login',
        timestamp: firebase.database.ServerValue.TIMESTAMP,
        ip: 'client-side' // In production, get real IP from server
      });
      
      resetLoginAttempts();
      showLoginSuccess('Login berhasil! Mengalihkan ke dashboard...');
      
      // Redirect after short delay
      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 1500);
    } else {
      throw new Error('Role pengguna tidak ditemukan. Hubungi administrator.');
    }
    
  } catch (error) {
    setLoadingState(false);
    handleFailedLogin();
    
    let errorMessage = 'Terjadi kesalahan saat login.';
    
    switch (error.code) {
      case 'auth/user-not-found':
        errorMessage = 'Email tidak terdaftar dalam sistem.';
        break;
      case 'auth/wrong-password':
        errorMessage = 'Password yang Anda masukkan salah.';
        break;
      case 'auth/invalid-email':
        errorMessage = 'Format email tidak valid.';
        break;
      case 'auth/user-disabled':
        errorMessage = 'Akun Anda telah dinonaktifkan. Hubungi administrator.';
        break;
      case 'auth/too-many-requests':
        errorMessage = 'Terlalu banyak percobaan login. Coba lagi nanti.';
        break;
      default:
        errorMessage = error.message || errorMessage;
    }
    
    showLoginError(errorMessage);
    
    // Log failed login attempt
    try {
      await firebase.database().ref("failed_logins").push({
        email: email,
        timestamp: firebase.database.ServerValue.TIMESTAMP,
        error: error.code || 'unknown'
      });
    } catch (logError) {
      console.error('Failed to log login attempt:', logError);
    }
  }
}

// Add Enter key support
document.addEventListener('DOMContentLoaded', function() {
  const passwordInput = document.getElementById('password');
  const usernameInput = document.getElementById('username');
  
  [passwordInput, usernameInput].forEach(input => {
    if (input) {
      input.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
          login();
        }
      });
    }
  });
  
  // Clear alerts when user starts typing
  [passwordInput, usernameInput].forEach(input => {
    if (input) {
      input.addEventListener('input', function() {
        const alertBox = document.getElementById('alertBox');
        if (alertBox.innerHTML.trim() !== '') {
          alertBox.innerHTML = '';
        }
      });
    }
  });
});
  