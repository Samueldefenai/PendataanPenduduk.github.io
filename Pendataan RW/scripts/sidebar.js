document.addEventListener("DOMContentLoaded", function () {
    const sidebar = document.querySelector(".sidebar");
    const toggleBtn = document.querySelector("#btn");
  
    // Sidebar toggle open/close
    toggleBtn.addEventListener("click", () => {
      sidebar.classList.toggle("open");
      if (sidebar.classList.contains("open")) {
        toggleBtn.classList.replace("bx-menu", "bx-menu-alt-right");
      } else {
        toggleBtn.classList.replace("bx-menu-alt-right", "bx-menu");
      }
    });
  
    // Dropdown submenus
    const submenuToggles = document.querySelectorAll(".submenu-toggle");
  
    submenuToggles.forEach((toggle) => {
      const submenu = toggle.querySelector(".submenu");
      const dropdownIcon = toggle.querySelector(".dropdown-icon");
  
      toggle.querySelector("a").addEventListener("click", function (e) {
        // Cegah link hanya jika klik terjadi di parent toggle
        e.preventDefault();
  
        submenu.classList.toggle("active");
        dropdownIcon.classList.toggle("bx-chevron-down");
        dropdownIcon.classList.toggle("bx-chevron-up");
      });
    });
  });
  