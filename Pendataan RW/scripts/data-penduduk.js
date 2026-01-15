// Simple Data Penduduk Script
document.addEventListener("DOMContentLoaded", function () {
  const showCount = document.getElementById("showCount");
  const searchInput = document.getElementById("searchInput");
  const table = document.getElementById("dataTable");
  const tableBody = table ? table.querySelector("tbody") : null;
  const theadRow = table ? table.querySelector("thead tr") : null;

  let paginationContainer = document.getElementById("pagination");
  if (!paginationContainer) {
    paginationContainer = document.createElement("div");
    paginationContainer.id = "pagination";
    paginationContainer.className = "pagination";
    paginationContainer.style.cssText = 'display: flex; gap: 5px; justify-content: center; margin-top: 20px;';
    if (table && table.parentNode) {
      table.parentNode.appendChild(paginationContainer);
    }
  }

  let pendudukData = []; 
  let userRole = null;
  let userRT = null;
  let currentPage = 1;

  const AES = (window.FirebaseAES && typeof window.FirebaseAES.decryptObject === "function")
    ? window.FirebaseAES
    : { decryptObject: (o) => o || {} };

  function normRT(rt) {
    if (rt === null || rt === undefined) return "-";
    const s = String(rt).trim();
    if (!s) return "-";
    
    // Remove 'RT' prefix if present
    let normalized = s.replace(/^rt\s*/i, '');
    
    // Extract digits and pad with zero if single digit
    const digits = normalized.replace(/\D/g, "");
    return digits ? digits.padStart(2, "0") : s;
  }

  function renderTable(data) {
    if (!tableBody) return;
    
    tableBody.innerHTML = "";
    const perPage = parseInt(showCount?.value, 10) || 10;
    const searchTerm = (searchInput?.value || "").toLowerCase();

    const filtered = data.filter(item => {
      const nama = (item.nama || "").toString().toLowerCase();
      const nik = (item.nik || "").toString().toLowerCase();
      return nama.includes(searchTerm) || nik.includes(searchTerm);
    });

    const totalItems = filtered.length;
    const totalPages = Math.ceil(totalItems / perPage) || 1;

    if (currentPage > totalPages) currentPage = totalPages;

    const startIdx = (currentPage - 1) * perPage;
    const pageItems = filtered.slice(startIdx, startIdx + perPage);

    if (pageItems.length === 0) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td colspan="${theadRow ? theadRow.children.length : 5}" style="text-align:center;padding:40px;color:#666">Tidak ada data</td>`;
      tableBody.appendChild(tr);
    } else {
      pageItems.forEach((item, index) => {
        const tr = document.createElement("tr");
        tr.style.borderBottom = "1px solid #eee";
        tr.innerHTML = `
          <td style="padding: 12px; border: 1px solid #ddd;">${startIdx + index + 1}</td>
          <td style="padding: 12px; border: 1px solid #ddd;">${item.nik || "-"}</td>
          <td style="padding: 12px; border: 1px solid #ddd;">${item.nama || "-"}</td>
          <td style="padding: 12px; border: 1px solid #ddd;">${item.alamat || "-"}</td>
          <td style="padding: 12px; border: 1px solid #ddd;">${normRT(item.rt)}</td>
        `;
        tableBody.appendChild(tr);
      });
    }

    renderPagination(totalItems, perPage);
  }

  function renderPagination(totalItems, perPage) {
    if (!paginationContainer) return;
    
    paginationContainer.innerHTML = "";
    const totalPages = Math.ceil(totalItems / perPage);
    if (totalPages <= 1) return;

    const firstBtn = createNavBtn("<<", currentPage === 1, () => {
      currentPage = 1;
      renderTable(pendudukData);
    });
    paginationContainer.appendChild(firstBtn);

    const prevBtn = createNavBtn("<", currentPage === 1, () => {
      currentPage--;
      renderTable(pendudukData);
    });
    paginationContainer.appendChild(prevBtn);

    let start = Math.max(1, currentPage - 2);
    let end = Math.min(totalPages, currentPage + 2);

    if (start > 1) {
      paginationContainer.appendChild(createPageBtn(1));
      if (start > 2) paginationContainer.appendChild(createDots());
    }

    for (let i = start; i <= end; i++) {
      paginationContainer.appendChild(createPageBtn(i));
    }

    if (end < totalPages) {
      if (end < totalPages - 1) paginationContainer.appendChild(createDots());
      paginationContainer.appendChild(createPageBtn(totalPages));
    }

    const nextBtn = createNavBtn(">", currentPage === totalPages, () => {
      currentPage++;
      renderTable(pendudukData);
    });
    paginationContainer.appendChild(nextBtn);

    const lastBtn = createNavBtn(">>", currentPage === totalPages, () => {
      currentPage = totalPages;
      renderTable(pendudukData);
    });
    paginationContainer.appendChild(lastBtn);
  }

  function createPageBtn(page) {
    const btn = document.createElement("button");
    btn.textContent = page;
    btn.style.cssText = `padding: 8px 12px; margin: 0 2px; border: 1px solid #ddd; background: ${page === currentPage ? '#0d47a1' : 'white'}; color: ${page === currentPage ? 'white' : '#333'}; cursor: pointer; border-radius: 4px;`;
    btn.onclick = () => {
      currentPage = page;
      renderTable(pendudukData);
    };
    return btn;
  }

  function createNavBtn(label, disabled, onClick) {
    const btn = document.createElement("button");
    btn.textContent = label;
    btn.disabled = disabled;
    btn.style.cssText = `padding: 8px 12px; margin: 0 2px; border: 1px solid #ddd; background: ${disabled ? '#f5f5f5' : 'white'}; color: ${disabled ? '#999' : '#333'}; cursor: ${disabled ? 'not-allowed' : 'pointer'}; border-radius: 4px;`;
    if (!disabled) btn.onclick = onClick;
    return btn;
  }

  function createDots() {
    const span = document.createElement("span");
    span.textContent = "...";
    span.style.cssText = "padding: 8px 4px; color: #666;";
    return span;
  }

  // Initialize data loading
  function initData() {
    firebase.auth().onAuthStateChanged(user => {
      if (!user) {
        window.location.href = "index.html";
        return;
      }

      firebase.database().ref("users/" + user.uid).once("value")
        .then(snap => {
          const u = snap.val();
          if (!u) throw new Error("Data pengguna tidak ditemukan.");
          userRole = u.role || "-";
          userRT = u.rt || "-";
          
          // Try to decrypt user RT if it looks encrypted
          if (typeof userRT === 'string' && userRT.length > 10 && window.FirebaseAES) {
            try {
              const decryptedUserRT = window.FirebaseAES.decryptField(userRT);
              if (decryptedUserRT && decryptedUserRT !== userRT) {
                userRT = decryptedUserRT;
              }
            } catch (e) {
              // Use original value if decryption fails
            }
          }

          firebase.database().ref("penduduk").on("value", snapshot => {
            const arr = [];
            if (!snapshot.exists()) {
              pendudukData = [];
              renderTable(pendudukData);
              return;
            }
            
            snapshot.forEach(child => {
              const raw = child.val();
              const dec = AES.decryptObject(raw);
              arr.push({ key: child.key, ...dec });
            });

            // Filter based on role with encryption handling
            let list = arr;
            if (userRole && userRole.toLowerCase() === "rt") {
              list = list.filter(it => {
                let dataRt = it.rt;
                let userRtToCompare = userRT;
                
                // Try to decrypt data RT if it looks encrypted
                if (typeof dataRt === 'string' && dataRt.length > 10 && window.FirebaseAES) {
                  try {
                    const decryptedDataRt = window.FirebaseAES.decryptField(dataRt);
                    if (decryptedDataRt && decryptedDataRt !== dataRt) {
                      dataRt = decryptedDataRt;
                    }
                  } catch (e) {
                    // Use original value if decryption fails
                  }
                }
                
                return normRT(dataRt) === normRT(userRtToCompare);
              });
            }

            pendudukData = list;
            renderTable(pendudukData);
          }, err => {
            console.error("Listener penduduk error:", err);
            alert("Gagal memuat data penduduk.");
          });
        })
        .catch(err => {
          console.error(err);
          alert(err.message || "Gagal memuat data pengguna.");
        });
    });
  }

  // Event listeners
  showCount?.addEventListener("change", () => {
    currentPage = 1;
    renderTable(pendudukData);
  });
  
  searchInput?.addEventListener("input", () => {
    currentPage = 1;
    renderTable(pendudukData);
  });

  // Initialize the application
  initData();
});
