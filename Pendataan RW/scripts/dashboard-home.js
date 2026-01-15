// Dashboard Home Script with Enhanced Features
document.addEventListener('DOMContentLoaded', function () {
  // DOM Elements
  const cardPenduduk = document.querySelector('#cardPenduduk span');
  const cardKK = document.querySelector('#cardKK span');
  const cardLahir = document.querySelector('#cardLahir span');
  const cardMeninggal = document.querySelector('#cardMeninggal span');
  const loadingElement = document.getElementById('loading');
  const errorElement = document.getElementById('error-message');

  // Initialize
  if (errorElement) errorElement.style.display = 'none';
  
  const db = firebase.database();
  let chartGender, chartKematian, chartKelahiran, chartUsia;
  let dataCache = new Map();
  let lastUpdateTime = null;

  // Utility Functions
  function showError(message, isTemporary = false) {
    if (errorElement) {
      errorElement.innerHTML = `
        <i class='bx bx-error-circle'></i> ${message}
        ${isTemporary ? '<button class="btn btn-sm btn-outline-danger ms-2" onclick="location.reload()">Coba Lagi</button>' : ''}
      `;
      errorElement.style.display = 'block';
    }
    if (loadingElement) loadingElement.style.display = 'none';
    console.error('Dashboard Error:', message);
  }

  function hideLoading() {
    if (loadingElement) {
      loadingElement.style.opacity = '0';
      setTimeout(() => {
        loadingElement.style.display = 'none';
      }, 300);
    }
  }

  function showLoading(message = 'Memuat data dari database...') {
    if (loadingElement) {
      loadingElement.innerHTML = `
        <div class="d-flex align-items-center justify-content-center">
          <div class="spinner-border spinner-border-sm me-2" role="status"></div>
          ${message}
        </div>
      `;
      loadingElement.style.display = 'block';
      loadingElement.style.opacity = '1';
    }
  }

  function animateCounter(element, targetValue, duration = 1000) {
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
  }

  function updateLastRefreshTime() {
    lastUpdateTime = new Date();
    const timeElement = document.getElementById('lastUpdate');
    if (timeElement) {
      timeElement.textContent = `Terakhir diperbarui: ${lastUpdateTime.toLocaleTimeString('id-ID')}`;
    }
  }

  function createChart(canvasId, type, labels, data, backgroundColor, title) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) {
      console.warn(`Canvas ${canvasId} not found`);
      return null;
    }

    const config = {
      type: type,
      data: {
        labels: labels,
        datasets: [{
          label: title,
          data: data,
          backgroundColor: backgroundColor,
          borderColor: type === 'doughnut' || type === 'pie' ? '#fff' : backgroundColor,
          borderWidth: type === 'doughnut' || type === 'pie' ? 3 : 2,
          borderRadius: type === 'bar' ? 8 : 0,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { 
            display: type === 'doughnut' || type === 'pie',
            position: 'bottom',
            labels: {
              padding: 20,
              usePointStyle: true,
              font: {
                size: 12
              }
            }
          },
          title: {
            display: true,
            text: title,
            font: { size: 16, weight: 'bold' },
            color: '#333',
            padding: {
              bottom: 20
            }
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                const percentage = total > 0 ? ((context.parsed / total) * 100).toFixed(1) : 0;
                return `${context.label}: ${context.parsed} (${percentage}%)`;
              }
            }
          }
        },
        animation: {
          duration: 1000,
          easing: 'easeInOutQuart'
        }
      }
    };

    // Add scales only for bar charts
    if (type === 'bar') {
      config.options.scales = {
        y: {
          beginAtZero: true,
          ticks: {
            stepSize: 1,
            color: '#666'
          },
          grid: {
            color: '#f0f0f0'
          }
        },
        x: {
          ticks: {
            color: '#666'
          },
          grid: {
            display: false
          }
        }
      };
    }

    return new Chart(canvas, config);
  }

  function updateChartData(chart, newData) {
    if (chart && chart.data && chart.data.datasets[0]) {
      chart.data.datasets[0].data = newData;
      chart.update('active');
    }
  }

  // Authentication Check
  firebase.auth().onAuthStateChanged(user => {
    if (!user) {
      console.warn("⚠️ User belum login, arahkan ke halaman login");
      showError("Sesi login telah berakhir. Mengalihkan ke halaman login...");
      setTimeout(() => {
        window.location.href = "index.html";
      }, 2000);
      return;
    }

    // Load dashboard data
    loadDashboardData(user);
  });

  function loadDashboardData(user) {
    showLoading();
    
    // Load population data
    db.ref('penduduk').on('value', snapshot => {
      try {
        if (!snapshot.exists()) {
          showError("Data penduduk tidak ditemukan di database. Silakan tambahkan data terlebih dahulu.", true);
          return;
        }

        let total = 0, pria = 0, wanita = 0, hidup = 0, meninggal = 0;
        const ageGroups = { 'Anak-anak (0-17)': 0, 'Dewasa (18-59)': 0, 'Lansia (60+)': 0 };
        let kelahiranBulanIni = 0, kematianBulanIni = 0;
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();

        snapshot.forEach(child => {
          const data = child.val();
          if (!data) return;

          total++;
          
          // Gender count - support multiple field variations
          const gender = data.jenisKelamin || data.jenis_kelamin || data.gender || '';
          if (gender.toLowerCase().includes('laki') || gender.toLowerCase() === 'pria' || gender.toLowerCase() === 'male') {
            pria++;
          } else if (gender.toLowerCase().includes('perempuan') || gender.toLowerCase() === 'wanita' || gender.toLowerCase() === 'female') {
            wanita++;
          }
          
          // Status count
          const status = data.status || 'Hidup';
          if (status === 'Hidup') hidup++;
          if (status === 'Meninggal') meninggal++;

          // Age groups calculation
          let age = 0;
          if (data.umur) {
            age = parseInt(data.umur);
          } else if (data.tanggalLahir) {
            age = calculateAge(data.tanggalLahir);
          }
          
          if (age < 18) ageGroups['Anak-anak (0-17)']++;
          else if (age < 60) ageGroups['Dewasa (18-59)']++;
          else ageGroups['Lansia (60+)']++;

          // Count births and deaths this month
          if (data.tanggalLahir) {
            const birthDate = new Date(data.tanggalLahir);
            if (birthDate.getMonth() === currentMonth && birthDate.getFullYear() === currentYear) {
              kelahiranBulanIni++;
            }
          }
          
          if (data.tanggalMeninggal) {
            const deathDate = new Date(data.tanggalMeninggal);
            if (deathDate.getMonth() === currentMonth && deathDate.getFullYear() === currentYear) {
              kematianBulanIni++;
            }
          }
        });

        // Update cards with animation
        if (cardPenduduk) animateCounter(cardPenduduk, total);
        if (cardLahir) animateCounter(cardLahir, hidup);
        if (cardMeninggal) animateCounter(cardMeninggal, meninggal);

        // Update or create charts
        if (chartGender) {
          updateChartData(chartGender, [pria, wanita]);
        } else {
          chartGender = createChart('chartGender', 'doughnut', 
            ['Laki-Laki', 'Perempuan'], 
            [pria, wanita], 
            ['#3498db', '#f78fb3'], 
            'Distribusi Gender'
          );
        }

        if (chartKematian) {
          updateChartData(chartKematian, [meninggal, hidup]);
        } else {
          chartKematian = createChart('chartKematian', 'bar', 
            ['Meninggal', 'Hidup'], 
            [meninggal, hidup], 
            ['#e84118', '#44bd32'], 
            'Status Penduduk'
          );
        }

        if (chartKelahiran) {
          updateChartData(chartKelahiran, [kelahiranBulanIni, kematianBulanIni]);
        } else {
          chartKelahiran = createChart('chartKelahiran', 'bar', 
            ['Kelahiran Bulan Ini', 'Kematian Bulan Ini'], 
            [kelahiranBulanIni, kematianBulanIni], 
            ['#4CAF50', '#F44336'], 
            'Data Bulan Ini'
          );
        }

        // Chart Usia (Age Groups)
        if (chartUsia) {
          updateChartData(chartUsia, Object.values(ageGroups));
        } else {
          chartUsia = createChart('chartUsia', 'doughnut', 
            Object.keys(ageGroups), 
            Object.values(ageGroups), 
            ['#FF9800', '#2196F3', '#9C27B0'], 
            'Distribusi Usia'
          );
        }

        // Cache data
        dataCache.set('penduduk', { 
          total, pria, wanita, hidup, meninggal, 
          ageGroups, kelahiranBulanIni, kematianBulanIni 
        });
        updateLastRefreshTime();
        hideLoading();

        console.log(`📊 Dashboard loaded: ${total} total, ${pria} pria, ${wanita} wanita`);
        console.log(`👶 Age groups:`, ageGroups);

      } catch (error) {
        showError("Error memproses data penduduk: " + error.message, true);
      }
    }, error => {
      showError("Error membaca data penduduk: " + error.message, true);
    });

    // Load family card data
    db.ref('kk').on('value', snapshot => {
      try {
        const kkCount = snapshot.exists() ? snapshot.numChildren() : 0;
        if (cardKK) animateCounter(cardKK, kkCount);
        dataCache.set('kk', kkCount);
      } catch (error) {
        console.error("Error membaca data KK: ", error);
        if (cardKK) cardKK.textContent = '0';
      }
    });
  }

  function calculateAge(birthDate) {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return age;
  }

  // Auto refresh data every 5 minutes
  setInterval(() => {
    if (firebase.auth().currentUser) {
      console.log('Auto refreshing dashboard data...');
      loadDashboardData(firebase.auth().currentUser);
    }
  }, 5 * 60 * 1000);

  // Add refresh button functionality
  window.refreshDashboard = function() {
    if (firebase.auth().currentUser) {
      loadDashboardData(firebase.auth().currentUser);
    }
  };

  // Handle offline/online status
  window.addEventListener('online', () => {
    showNotification('Koneksi internet tersambung kembali', 'success');
    if (firebase.auth().currentUser) {
      loadDashboardData(firebase.auth().currentUser);
    }
  });

  window.addEventListener('offline', () => {
    showNotification('Koneksi internet terputus. Data mungkin tidak terbaru.', 'warning');
  });
});
