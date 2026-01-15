/**
 * Rekapsulasi Dashboard - Advanced Analytics
 * Modern data visualization and analysis system
 * Author: System Administrator
 * Version: 3.0.0
 */

// Global variables
let chartInstance;
let allData = [];
let currentAnalysis = {};

// Color schemes for different chart types
const colorSchemes = {
  primary: ['#0d47a1', '#1565c0', '#1976d2', '#1e88e5', '#2196f3'],
  gender: ['#28a745', '#dc3545'],
  status: ['#28a745', '#ffc107', '#dc3545', '#6c757d'],
  age: ['#17a2b8', '#28a745', '#ffc107', '#dc3545'],
  wilayah: ['#0d47a1', '#1565c0', '#1976d2', '#1e88e5', '#2196f3', '#42a5f5', '#64b5f6', '#90caf9']
};

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
  console.log('🚀 Rekapsulasi Dashboard initialized');
  
  // Check Firebase connection
  if (typeof firebase === 'undefined') {
    console.error('❌ Firebase not loaded!');
    showError('Firebase tidak terhubung. Periksa koneksi internet.');
    return;
  }
  
  loadInitialData();
  setupEventListeners();
  showChartLoading();
});

// Setup event listeners
function setupEventListeners() {
  document.getElementById('prosesRekap').addEventListener('click', processAnalysis);
  document.getElementById('refreshData').addEventListener('click', refreshData);
  document.getElementById('exportPDF').addEventListener('click', exportToPDF);
  document.getElementById('chartType').addEventListener('change', updateChartType);
  document.getElementById('searchTable').addEventListener('input', searchTable);
  document.getElementById('downloadChart').addEventListener('click', downloadChart);
  document.getElementById('fullscreenChart').addEventListener('click', toggleFullscreen);
  
  // Radio button change listeners
  document.querySelectorAll('input[name="rekap"]').forEach(radio => {
    radio.addEventListener('change', updateChartTitle);
  });
}

// Load initial data and populate statistics
function loadInitialData() {
  showLoading();
  
  firebase.database().ref('penduduk').once('value', snapshot => {
    allData = [];
    let totalPria = 0, totalWanita = 0;
    const rtSet = new Set();
    
    snapshot.forEach(child => {
      const data = { id: child.key, ...child.val() };
      allData.push(data);
      
      // Count gender - periksa berbagai variasi nama field
      const gender = data.jenisKelamin || data.jenis_kelamin || data.gender || '';
      
      if (gender.toLowerCase().includes('laki') || gender.toLowerCase() === 'pria' || gender.toLowerCase() === 'male') {
        totalPria++;
      } else if (gender.toLowerCase().includes('perempuan') || gender.toLowerCase() === 'wanita' || gender.toLowerCase() === 'female') {
        totalWanita++;
      }
      
      // Count RT - periksa berbagai format RT
      const rt = data.rt || data.RT || '';
      if (rt) {
        // Normalize RT format
        const rtNormalized = rt.toString().replace(/^rt\s*/i, '').trim();
        if (rtNormalized) {
          rtSet.add(rtNormalized);
        }
      }
    });
    
    console.log(`📊 Loaded ${allData.length} records - Pria: ${totalPria}, Wanita: ${totalWanita}, RT: ${rtSet.size}`);
    
    // Update statistics cards
    updateStatisticsCards(allData.length, totalPria, totalWanita, rtSet.size);
    hideLoading();
    
    // Auto-load wilayah analysis
    setTimeout(() => {
      if (allData.length > 0) {
        console.log('🔄 Auto-loading wilayah analysis...');
        processAnalysis();
      }
    }, 1000);
    
  }).catch(error => {
    console.error('❌ Error loading data:', error);
    showError('Gagal memuat data. Silakan refresh halaman.');
  });
}

// Update statistics cards with animation
function updateStatisticsCards(total, pria, wanita, totalRT) {
  // Animate numbers with fallback
  try {
    animateNumber('totalPenduduk', total);
    animateNumber('totalPria', pria);
    animateNumber('totalWanita', wanita);
    animateNumber('totalRT', totalRT);
  } catch (error) {
    console.error('Animation error, using direct update:', error);
    // Fallback to direct update
    document.getElementById('totalPenduduk').textContent = total.toLocaleString();
    document.getElementById('totalPria').textContent = pria.toLocaleString();
    document.getElementById('totalWanita').textContent = wanita.toLocaleString();
    document.getElementById('totalRT').textContent = totalRT.toLocaleString();
  }
  
  // Update percentages
  const priaPercent = total > 0 ? ((pria / total) * 100).toFixed(1) : 0;
  const wanitaPercent = total > 0 ? ((wanita / total) * 100).toFixed(1) : 0;
  
  const priaPercentageEl = document.getElementById('priaPercentage');
  const wanitaPercentageEl = document.getElementById('wanitaPercentage');
  const pendudukChangeEl = document.getElementById('pendudukChange');
  const rtChangeEl = document.getElementById('rtChange');
  
  if (priaPercentageEl) priaPercentageEl.textContent = `${priaPercent}%`;
  if (wanitaPercentageEl) wanitaPercentageEl.textContent = `${wanitaPercent}%`;
  if (pendudukChangeEl) pendudukChangeEl.textContent = 'Data terkini';
  if (rtChangeEl) rtChangeEl.textContent = 'Aktif';
}

// Animate number counting
function animateNumber(elementId, targetNumber) {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`Element with id '${elementId}' not found`);
    return;
  }
  
  const startNumber = 0;
  const duration = 1500;
  const startTime = performance.now();
  
  function updateNumber(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const currentNumber = Math.floor(startNumber + (targetNumber - startNumber) * progress);
    
    element.textContent = currentNumber.toLocaleString();
    
    if (progress < 1) {
      requestAnimationFrame(updateNumber);
    } else {
      // Ensure final number is exact
      element.textContent = targetNumber.toLocaleString();
    }
  }
  
  requestAnimationFrame(updateNumber);
}

// Process analysis based on selected type
function processAnalysis() {
  const analysisType = document.querySelector('input[name="rekap"]:checked');
  if (!analysisType) {
    showAlert('Pilih jenis analisis terlebih dahulu!', 'warning');
    return;
  }
  
  showChartLoading();
  
  // Simulate processing delay for better UX
  setTimeout(() => {
    const analysisData = performAnalysis(analysisType.value);
    currentAnalysis = {
      type: analysisType.value,
      data: analysisData
    };
    
    updateTable(analysisData, analysisType.value);
    renderChart(analysisData, analysisType.value);
    generateSummary(analysisData, analysisType.value);
    hideChartLoading();
    
    console.log(`📈 Analysis completed: ${analysisType.value}`);
  }, 800);
}

// Perform data analysis
function performAnalysis(type) {
  const result = {};
  const now = new Date();
  
  console.log(`🔍 Analyzing ${type} data (${allData.length} records)`);
  
  allData.forEach((data, index) => {
    let key;
    
    switch(type) {
      case 'wilayah':
        // Normalize RT format
        let rt = data.rt || data.RT || '';
        if (rt) {
          rt = rt.toString().replace(/^rt\s*/i, '').trim();
          if (rt.length === 1) rt = '0' + rt; // Pad single digit
        }
        key = rt ? `RT ${rt}` : 'RT Tidak Diketahui';
        
        if (!result[key]) result[key] = { pria: 0, wanita: 0, total: 0 };
        
        // Check gender with multiple variations
        const gender = data.jenisKelamin || data.jenis_kelamin || data.gender || '';
        if (gender.toLowerCase().includes('laki') || gender.toLowerCase() === 'pria' || gender.toLowerCase() === 'male') {
          result[key].pria++;
        } else if (gender.toLowerCase().includes('perempuan') || gender.toLowerCase() === 'wanita' || gender.toLowerCase() === 'female') {
          result[key].wanita++;
        }
        result[key].total++;
        break;
        
      case 'status':
        key = data.status || 'Hidup';
        result[key] = (result[key] || 0) + 1;
        break;
        
      case 'gender':
        const genderField = data.jenisKelamin || data.jenis_kelamin || data.gender || 'Tidak Diketahui';
        // Normalize gender names
        if (genderField.toLowerCase().includes('laki') || genderField.toLowerCase() === 'pria' || genderField.toLowerCase() === 'male') {
          key = 'Laki-laki';
        } else if (genderField.toLowerCase().includes('perempuan') || genderField.toLowerCase() === 'wanita' || genderField.toLowerCase() === 'female') {
          key = 'Perempuan';
        } else {
          key = 'Tidak Diketahui';
        }
        result[key] = (result[key] || 0) + 1;
        break;
        
      case 'umur':
        let usia = 0;
        if (data.umur) {
          usia = parseInt(data.umur);
        } else if (data.tanggalLahir) {
          const tgl = new Date(data.tanggalLahir);
          usia = now.getFullYear() - tgl.getFullYear();
        }
        
        if (usia < 18) key = 'Anak-anak (0-17)';
        else if (usia < 60) key = 'Dewasa (18-59)';
        else key = 'Lansia (60+)';
        
        result[key] = (result[key] || 0) + 1;
        break;
    }
  });
  
  console.log(`📈 Analysis completed: ${Object.keys(result).length} categories found`);
  return result;
}

// Update data table
function updateTable(data, type) {
  const tbody = document.querySelector('#tabelRekap tbody');
  tbody.innerHTML = '';
  
  const total = type === 'wilayah' 
    ? Object.values(data).reduce((sum, val) => sum + val.total, 0)
    : Object.values(data).reduce((sum, val) => sum + (typeof val === 'number' ? val : val.total || 0), 0);
  
  let rowIndex = 1;
  
  Object.entries(data).forEach(([key, value]) => {
    const row = document.createElement('tr');
    row.style.animation = `fadeInUp 0.5s ease-out ${rowIndex * 0.1}s both`;
    
    let count, percentage;
    
    if (type === 'wilayah') {
      count = `${value.total} (♂${value.pria} ♀${value.wanita})`;
      percentage = ((value.total / total) * 100).toFixed(1);
    } else {
      count = typeof value === 'number' ? value : value.total || 0;
      percentage = ((count / total) * 100).toFixed(1);
    }
    
    row.innerHTML = `
      <td style="font-weight: 600; color: #0d47a1;">${rowIndex}</td>
      <td style="font-weight: 500;">${key}</td>
      <td style="font-weight: 600; color: #28a745;">${count}</td>
      <td>
        <div style="display: flex; align-items: center; gap: 10px;">
          <div style="flex: 1; background: #e9ecef; height: 8px; border-radius: 4px; overflow: hidden;">
            <div style="width: ${percentage}%; height: 100%; background: linear-gradient(90deg, #0d47a1, #1565c0); transition: width 1s ease;"></div>
          </div>
          <span style="font-weight: 600; color: #0d47a1; min-width: 50px;">${percentage}%</span>
        </div>
      </td>
    `;
    
    tbody.appendChild(row);
    rowIndex++;
  });
}

// Render chart with enhanced styling
function renderChart(data, type) {
  const ctx = document.getElementById('rekapChart').getContext('2d');
  if (chartInstance) chartInstance.destroy();
  
  const chartType = document.getElementById('chartType').value;
  let chartConfig = createChartConfig(data, type, chartType);
  
  chartInstance = new Chart(ctx, chartConfig);
  
  // Update chart title
  updateChartTitle();
}

// Create chart configuration
function createChartConfig(data, analysisType, chartType) {
  const colors = colorSchemes[analysisType] || colorSchemes.primary;
  
  if (analysisType === 'wilayah' && chartType === 'bar') {
    // Special handling for wilayah with gender breakdown
    const labels = Object.keys(data);
    const priaData = Object.values(data).map(val => val.pria);
    const wanitaData = Object.values(data).map(val => val.wanita);
    
    return {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Laki-laki',
            data: priaData,
            backgroundColor: '#28a745',
            borderColor: '#1e7e34',
            borderWidth: 2,
            borderRadius: 6,
            borderSkipped: false,
          },
          {
            label: 'Perempuan',
            data: wanitaData,
            backgroundColor: '#dc3545',
            borderColor: '#c82333',
            borderWidth: 2,
            borderRadius: 6,
            borderSkipped: false,
          }
        ]
      },
      options: getChartOptions('bar', true)
    };
  } else {
    // Standard chart configuration
    const labels = Object.keys(data);
    const values = Object.values(data).map(val => 
      typeof val === 'number' ? val : val.total || 0
    );
    
    return {
      type: chartType,
      data: {
        labels: labels,
        datasets: [{
          label: 'Jumlah',
          data: values,
          backgroundColor: colors.slice(0, labels.length),
          borderColor: colors.slice(0, labels.length).map(color => color + 'CC'),
          borderWidth: 2,
          borderRadius: chartType === 'bar' ? 6 : 0,
          borderSkipped: false,
        }]
      },
      options: getChartOptions(chartType)
    };
  }
}

// Get chart options based on type
function getChartOptions(chartType, hasMultipleDatasets = false) {
  const baseOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {
            size: 12,
            weight: '600'
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0,0,0,0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#0d47a1',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: function(context) {
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = ((context.parsed.y / total) * 100).toFixed(1);
            return `${context.dataset.label}: ${context.parsed.y} (${percentage}%)`;
          }
        }
      }
    },
    animation: {
      duration: 1500,
      easing: 'easeInOutQuart'
    }
  };
  
  if (chartType === 'bar') {
    baseOptions.scales = {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0,0,0,0.1)'
        },
        ticks: {
          font: {
            size: 11
          }
        }
      },
      x: {
        grid: {
          display: false
        },
        ticks: {
          font: {
            size: 11
          }
        }
      }
    };
  }
  
  return baseOptions;
}

// Generate analysis summary
function generateSummary(data, type) {
  const summarySection = document.getElementById('summarySection');
  const summaryContent = document.getElementById('summaryContent');
  
  let summaryHTML = '';
  const total = Object.values(data).reduce((sum, val) => 
    sum + (typeof val === 'number' ? val : val.total || 0), 0
  );
  
  // Find highest and lowest values
  const entries = Object.entries(data);
  const highest = entries.reduce((max, [key, val]) => {
    const count = typeof val === 'number' ? val : val.total || 0;
    return count > (typeof max[1] === 'number' ? max[1] : max[1].total || 0) ? [key, val] : max;
  });
  
  const lowest = entries.reduce((min, [key, val]) => {
    const count = typeof val === 'number' ? val : val.total || 0;
    return count < (typeof min[1] === 'number' ? min[1] : min[1].total || 0) ? [key, val] : min;
  });
  
  summaryHTML += `
    <div class="summary-item" style="--accent-color: #28a745;">
      <h5>📊 Total Data</h5>
      <p>Berhasil menganalisis <strong>${total.toLocaleString()}</strong> data penduduk dengan ${entries.length} kategori berbeda.</p>
    </div>
    
    <div class="summary-item" style="--accent-color: #0d47a1;">
      <h5>🏆 Kategori Tertinggi</h5>
      <p><strong>${highest[0]}</strong> dengan ${typeof highest[1] === 'number' ? highest[1] : highest[1].total} data (${(((typeof highest[1] === 'number' ? highest[1] : highest[1].total) / total) * 100).toFixed(1)}%)</p>
    </div>
    
    <div class="summary-item" style="--accent-color: #ffc107;">
      <h5>📉 Kategori Terendah</h5>
      <p><strong>${lowest[0]}</strong> dengan ${typeof lowest[1] === 'number' ? lowest[1] : lowest[1].total} data (${(((typeof lowest[1] === 'number' ? lowest[1] : lowest[1].total) / total) * 100).toFixed(1)}%)</p>
    </div>
  `;
  
  // Add type-specific insights
  if (type === 'wilayah') {
    const rtCount = entries.length;
    const avgPerRT = (total / rtCount).toFixed(1);
    summaryHTML += `
      <div class="summary-item" style="--accent-color: #17a2b8;">
        <h5>🏘️ Distribusi Wilayah</h5>
        <p>Data tersebar di <strong>${rtCount} RT</strong> dengan rata-rata <strong>${avgPerRT}</strong> penduduk per RT.</p>
      </div>
    `;
  }
  
  summaryContent.innerHTML = summaryHTML;
  summarySection.style.display = 'block';
  summarySection.style.animation = 'fadeInUp 0.6s ease-out';
}

// Update chart title based on selected analysis
function updateChartTitle() {
  const analysisType = document.querySelector('input[name="rekap"]:checked');
  const chartTitle = document.getElementById('chartTitle');
  
  if (analysisType) {
    const titles = {
      'wilayah': 'Distribusi Penduduk per Wilayah (RT)',
      'status': 'Status Penduduk',
      'gender': 'Distribusi Jenis Kelamin',
      'umur': 'Kelompok Umur Penduduk'
    };
    
    chartTitle.textContent = titles[analysisType.value] || 'Grafik Analisis Data';
  }
}

// Update chart type
function updateChartType() {
  if (currentAnalysis.data) {
    renderChart(currentAnalysis.data, currentAnalysis.type);
  }
}

// Search table functionality
function searchTable() {
  const searchTerm = document.getElementById('searchTable').value.toLowerCase();
  const rows = document.querySelectorAll('#tabelRekap tbody tr');
  
  rows.forEach(row => {
    const text = row.textContent.toLowerCase();
    row.style.display = text.includes(searchTerm) ? '' : 'none';
  });
}

// Export to PDF with enhanced formatting
function exportToPDF() {
  if (!currentAnalysis.data) {
    showAlert('Lakukan analisis terlebih dahulu sebelum export!', 'warning');
    return;
  }
  
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(18);
  doc.setFont(undefined, 'bold');
  doc.text('LAPORAN REKAPSULASI DATA PENDUDUK', 20, 20);
  doc.text('RW 01 - SISTEM INFORMASI PENDATAAN WARGA', 20, 30);
  
  // Date
  doc.setFontSize(12);
  doc.setFont(undefined, 'normal');
  doc.text(`Tanggal: ${new Date().toLocaleDateString('id-ID')}`, 20, 45);
  
  // Analysis type
  const analysisTypes = {
    'wilayah': 'Analisis per Wilayah (RT)',
    'status': 'Analisis Status Penduduk',
    'gender': 'Analisis Jenis Kelamin',
    'umur': 'Analisis Kelompok Umur'
  };
  
  doc.text(`Jenis Analisis: ${analysisTypes[currentAnalysis.type]}`, 20, 55);
  
  // Data
  let y = 70;
  doc.setFont(undefined, 'bold');
  doc.text('HASIL ANALISIS:', 20, y);
  y += 15;
  
  doc.setFont(undefined, 'normal');
  Object.entries(currentAnalysis.data).forEach(([key, value]) => {
    let text;
    if (currentAnalysis.type === 'wilayah') {
      text = `${key}: ${value.total} (Laki-laki: ${value.pria}, Perempuan: ${value.wanita})`;
    } else {
      text = `${key}: ${typeof value === 'number' ? value : value.total}`;
    }
    
    doc.text(text, 25, y);
    y += 8;
    
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
  });
  
  // Footer
  doc.setFontSize(10);
  doc.text('Generated by Sistem Informasi Pendataan Warga RW 01', 20, 285);
  
  doc.save(`rekapsulasi-${currentAnalysis.type}-${new Date().toISOString().split('T')[0]}.pdf`);
  
  showAlert('Laporan berhasil diexport!', 'success');
}

// Download chart as image
function downloadChart() {
  if (!chartInstance) {
    showAlert('Tidak ada grafik untuk didownload!', 'warning');
    return;
  }
  
  const link = document.createElement('a');
  link.download = `chart-${currentAnalysis.type}-${Date.now()}.png`;
  link.href = chartInstance.toBase64Image();
  link.click();
  
  showAlert('Grafik berhasil didownload!', 'success');
}

// Toggle fullscreen chart (placeholder)
function toggleFullscreen() {
  showAlert('Fitur fullscreen akan segera tersedia!', 'info');
}

// Refresh data
function refreshData() {
  showAlert('Memuat ulang data...', 'info');
  loadInitialData();
}



// Utility functions
function showLoading() {
  // Add loading state to statistics cards
  ['totalPenduduk', 'totalPria', 'totalWanita', 'totalRT'].forEach(id => {
    document.getElementById(id).innerHTML = '<i class="bx bx-loader-alt bx-spin"></i>';
  });
}

function hideLoading() {
  // Loading will be hidden when numbers are animated
}

function showChartLoading() {
  document.getElementById('chartLoading').style.display = 'block';
}

function hideChartLoading() {
  document.getElementById('chartLoading').style.display = 'none';
}

function showAlert(message, type = 'info') {
  // Create toast notification
  const toast = document.createElement('div');
  toast.className = `alert alert-${type}`;
  toast.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 20px;
    background: ${type === 'success' ? '#d4edda' : type === 'warning' ? '#fff3cd' : type === 'error' ? '#f8d7da' : '#d1ecf1'};
    color: ${type === 'success' ? '#155724' : type === 'warning' ? '#856404' : type === 'error' ? '#721c24' : '#0c5460'};
    border: 1px solid ${type === 'success' ? '#c3e6cb' : type === 'warning' ? '#ffeaa7' : type === 'error' ? '#f5c6cb' : '#bee5eb'};
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    z-index: 9999;
    animation: slideInRight 0.3s ease-out;
  `;
  toast.textContent = message;
  
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'slideOutRight 0.3s ease-out';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function showError(message) {
  showAlert(message, 'error');
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
  @keyframes slideInRight {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  
  @keyframes slideOutRight {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(100%); opacity: 0; }
  }
`;
document.head.appendChild(style);

console.log('✅ Rekapsulasi Dashboard loaded successfully');
