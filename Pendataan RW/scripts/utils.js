// Utility Functions for the Application

// Form validation utilities
const ValidationUtils = {
  // Email validation
  isValidEmail: (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  // Indonesian phone number validation
  isValidPhone: (phone) => {
    const phoneRegex = /^(\+62|62|0)8[1-9][0-9]{6,9}$/;
    return phoneRegex.test(phone);
  },

  // NIK (Indonesian ID) validation
  isValidNIK: (nik) => {
    const nikRegex = /^\d{16}$/;
    return nikRegex.test(nik);
  },

  // Name validation (Indonesian names)
  isValidName: (name) => {
    const nameRegex = /^[a-zA-Z\s.'-]{2,50}$/;
    return nameRegex.test(name.trim());
  },

  // Required field validation
  isRequired: (value) => {
    return value && value.toString().trim() !== '';
  },

  // Date validation
  isValidDate: (dateString) => {
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
  },

  // Age validation
  isValidAge: (birthDate, minAge = 0, maxAge = 150) => {
    const age = DateUtils.calculateAge(birthDate);
    return age >= minAge && age <= maxAge;
  }
};

// Date utilities
const DateUtils = {
  // Calculate age from birth date
  calculateAge: (birthDate) => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return age;
  },

  // Format date to Indonesian format
  formatDateID: (date) => {
    const options = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      timeZone: 'Asia/Jakarta'
    };
    return new Date(date).toLocaleDateString('id-ID', options);
  },

  // Format date for input fields
  formatDateInput: (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  // Get current timestamp
  getCurrentTimestamp: () => {
    return firebase.database.ServerValue.TIMESTAMP;
  }
};

// UI utilities
const UIUtils = {
  // Show notification
  showNotification: (message, type = 'info', duration = 5000) => {
    const alertBox = document.getElementById('alertBox') || document.body;
    const alertDiv = document.createElement('div');
    
    const alertClass = type === 'error' ? 'danger' : 
                     type === 'success' ? 'success' : 
                     type === 'warning' ? 'warning' : 'info';
    
    const icon = type === 'error' ? 'bx-error-circle' :
                type === 'success' ? 'bx-check-circle' :
                type === 'warning' ? 'bx-error' : 'bx-info-circle';
    
    alertDiv.className = `alert alert-${alertClass} alert-dismissible fade show`;
    alertDiv.innerHTML = `
      <i class='bx ${icon} me-2'></i>${message}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    alertBox.appendChild(alertDiv);
    
    // Auto remove after duration
    setTimeout(() => {
      if (alertDiv.parentNode) {
        alertDiv.remove();
      }
    }, duration);
  },

  // Show loading state
  setLoadingState: (button, isLoading, loadingText = 'Memuat...') => {
    if (isLoading) {
      button.dataset.originalText = button.innerHTML;
      button.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span>${loadingText}`;
      button.disabled = true;
    } else {
      button.innerHTML = button.dataset.originalText || button.innerHTML;
      button.disabled = false;
    }
  },

  // Animate counter
  animateCounter: (element, targetValue, duration = 1000) => {
    const startValue = parseInt(element.textContent) || 0;
    const increment = (targetValue - startValue) / (duration / 16);
    let currentValue = startValue;

    const timer = setInterval(() => {
      currentValue += increment;
      if ((increment > 0 && currentValue >= targetValue) || 
          (increment < 0 && currentValue <= targetValue)) {
        element.textContent = targetValue;
        clearInterval(timer);
      } else {
        element.textContent = Math.floor(currentValue);
      }
    }, 16);
  },

  // Confirm dialog
  confirmAction: (message, callback) => {
    if (confirm(message)) {
      callback();
    }
  },

  // Format number with thousand separators
  formatNumber: (number) => {
    return new Intl.NumberFormat('id-ID').format(number);
  }
};

// Data utilities
const DataUtils = {
  // Sanitize input data
  sanitizeInput: (input) => {
    if (typeof input !== 'string') return input;
    return input.trim().replace(/[<>]/g, '');
  },

  // Generate unique ID
  generateId: () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  },

  // Deep clone object
  deepClone: (obj) => {
    return JSON.parse(JSON.stringify(obj));
  },

  // Check if object is empty
  isEmpty: (obj) => {
    return Object.keys(obj).length === 0;
  },

  // Sort array of objects by property
  sortBy: (array, property, ascending = true) => {
    return array.sort((a, b) => {
      const aVal = a[property];
      const bVal = b[property];
      
      if (ascending) {
        return aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
      } else {
        return aVal < bVal ? 1 : aVal > bVal ? -1 : 0;
      }
    });
  },

  // Filter array by search term
  filterBySearch: (array, searchTerm, searchFields) => {
    const term = searchTerm.toLowerCase();
    return array.filter(item => {
      return searchFields.some(field => {
        const value = item[field];
        return value && value.toString().toLowerCase().includes(term);
      });
    });
  }
};

// Firebase utilities
const FirebaseUtils = {
  // Handle Firebase errors
  handleError: (error) => {
    let message = 'Terjadi kesalahan sistem.';
    
    switch (error.code) {
      case 'auth/user-not-found':
        message = 'Pengguna tidak ditemukan.';
        break;
      case 'auth/wrong-password':
        message = 'Password salah.';
        break;
      case 'auth/email-already-in-use':
        message = 'Email sudah digunakan.';
        break;
      case 'auth/weak-password':
        message = 'Password terlalu lemah.';
        break;
      case 'auth/invalid-email':
        message = 'Format email tidak valid.';
        break;
      case 'permission-denied':
        message = 'Anda tidak memiliki izin untuk melakukan aksi ini.';
        break;
      case 'network-request-failed':
        message = 'Koneksi internet bermasalah.';
        break;
      default:
        message = error.message || message;
    }
    
    return message;
  },

  // Log activity
  logActivity: async (userId, action, details = {}) => {
    try {
      await firebase.database().ref('activity_logs').push({
        userId: userId,
        action: action,
        details: details,
        timestamp: firebase.database.ServerValue.TIMESTAMP,
        ip: 'client-side' // In production, get real IP from server
      });
    } catch (error) {
      console.error('Failed to log activity:', error);
    }
  },

  // Check user permissions
  checkPermission: async (userId, requiredRole) => {
    try {
      const snapshot = await firebase.database().ref(`users/${userId}/role`).once('value');
      const userRole = snapshot.val();
      
      const roleHierarchy = {
        'admin': 3,
        'operator': 2,
        'viewer': 1
      };
      
      return roleHierarchy[userRole] >= roleHierarchy[requiredRole];
    } catch (error) {
      console.error('Permission check failed:', error);
      return false;
    }
  }
};

// Export utilities for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    ValidationUtils,
    DateUtils,
    UIUtils,
    DataUtils,
    FirebaseUtils
  };
}