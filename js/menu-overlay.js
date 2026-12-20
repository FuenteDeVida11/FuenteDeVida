// Control compartido del menú overlay desplegable y las barras laterales
document.addEventListener("DOMContentLoaded", function () {
  function addPlanVisitLink() {
    if (!menuOverlay) return;
    if (menuOverlay.querySelector('a[href$="planifica-tu-visita.html"]'))
      return;

    const visitLinks = menuOverlay.querySelector(".menu-col-links");
    if (!visitLinks) return;

    const isInternalPage = window.location.pathname.indexOf("/html/") !== -1;
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = (isInternalPage ? "" : "html/") + "planifica-tu-visita.html";
    link.setAttribute("data-i18n", "menu.planVisit");
    link.innerHTML =
      '<i class="fas fa-route" aria-hidden="true"></i> Planifica tu Visita';
    item.appendChild(link);
    visitLinks.insertBefore(item, visitLinks.firstChild);

    if (window.FDV_I18N && typeof window.FDV_I18N.apply === "function") {
      window.FDV_I18N.apply();
    }
  }

  const menuBtn = document.getElementById("menuBtn");
  const menuCloseBtn = document.getElementById("menuCloseBtn");
  const menuOverlay = document.getElementById("menuOverlay");
  const menuBackdrop = document.getElementById("menuBackdrop");
  let previousFocus = null;
  const sideBars = document.querySelectorAll(".side-bar");

  function setSideBarsHidden(isHidden) {
    sideBars.forEach(function (sideBar) {
      sideBar.inert = isHidden;
      if (isHidden) {
        sideBar.setAttribute("aria-hidden", "true");
      } else {
        sideBar.removeAttribute("aria-hidden");
      }
    });
    document.body.classList.toggle("menu-open", isHidden);
  }

  function setMenuInert(isInert) {
    if (!menuOverlay) return;
    menuOverlay.inert = isInert;
    if (isInert) {
      menuOverlay.setAttribute("inert", "");
    } else {
      menuOverlay.removeAttribute("inert");
    }
  }

  function focusableElements() {
    if (!menuOverlay) return [];
    return Array.from(
      menuOverlay.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter(function (element) {
      return element.getClientRects().length > 0;
    });
  }

  // Sincroniza el estado visual, accesible y de desplazamiento al abrir.
  function openMenu() {
    if (!menuOverlay) return;
    previousFocus = document.activeElement;
    setMenuInert(false);
    menuOverlay.classList.add("active");
    menuOverlay.setAttribute("aria-hidden", "false");
    if (menuBackdrop) {
      menuBackdrop.classList.add("active");
      menuBackdrop.setAttribute("aria-hidden", "false");
    }
    if (menuBtn) {
      menuBtn.classList.add("active");
      menuBtn.setAttribute("aria-expanded", "true");
    }
    setSideBarsHidden(true);
    document.body.style.overflow = "hidden";
    window.setTimeout(function () {
      if (!menuOverlay.classList.contains("active")) return;
      const focusTarget =
        menuCloseBtn ||
        (focusableElements()[0] ? focusableElements()[0] : null);
      if (focusTarget) focusTarget.focus();
    }, 50);
  }

  // Restaura la página y los atributos accesibles al cerrar el menú.
  function closeMenu() {
    if (!menuOverlay) return;
    menuOverlay.classList.remove("active");
    menuOverlay.setAttribute("aria-hidden", "true");
    if (menuBackdrop) {
      menuBackdrop.classList.remove("active");
      menuBackdrop.setAttribute("aria-hidden", "true");
    }
    if (menuBtn) {
      menuBtn.classList.remove("active");
      menuBtn.setAttribute("aria-expanded", "false");
    }
    setSideBarsHidden(false);
    document.body.style.overflow = "";
    setMenuInert(true);
    if (previousFocus && typeof previousFocus.focus === "function") {
      previousFocus.focus();
    } else if (menuBtn) {
      menuBtn.focus();
    }
    previousFocus = null;
  }

  // Alterna entre los estados abierto y cerrado del panel.
  function toggleMenu() {
    if (menuOverlay && menuOverlay.classList.contains("active")) {
      closeMenu();
    } else {
      openMenu();
    }
  }

  if (menuBtn) {
    menuBtn.addEventListener("click", toggleMenu);
  }

  if (menuCloseBtn) {
    menuCloseBtn.addEventListener("click", closeMenu);
  }

  if (menuBackdrop) {
    menuBackdrop.addEventListener("click", closeMenu);
  }

  if (menuOverlay) {
    addPlanVisitLink();
    setMenuInert(true);
    const menuLinks = menuOverlay.querySelectorAll("a");
    menuLinks.forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
  }

  document.addEventListener("keydown", function (event) {
    if (!menuOverlay || !menuOverlay.classList.contains("active")) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu();
      return;
    }

    if (event.key === "Tab") {
      const focusable = focusableElements();
      if (!focusable.length) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  // Botón "Descubre" de la barra lateral derecha: baja a la siguiente sección
  const discoverBtn = document.getElementById("discoverBtn");
  if (discoverBtn) {
    discoverBtn.addEventListener("click", function () {
      window.scrollBy({ top: window.innerHeight, behavior: "smooth" });
    });
  }
});
