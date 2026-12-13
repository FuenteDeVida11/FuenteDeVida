window.GA_MEASUREMENT_ID = "G-71PNQ7G8RJ";
window.GA_CONSENT_KEY = "fdv_analytics_consent";
window.GA_DISABLE_STORAGE_KEY = "fdv_disable_ga";

(function () {
  "use strict";

  const consentKey = window.GA_CONSENT_KEY;
  const measurementId = window.GA_MEASUREMENT_ID;
  const legacyDisableKey = window.GA_DISABLE_STORAGE_KEY;
  let scriptPromise;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    window.dataLayer.push(arguments);
  };

  function getConsent() {
    try {
      if (localStorage.getItem(legacyDisableKey) === "1") return "denied";
      return localStorage.getItem(consentKey);
    } catch (_error) {
      return "denied";
    }
  }

  function saveConsent(value) {
    try {
      localStorage.setItem(consentKey, value);
      if (value === "granted") localStorage.removeItem(legacyDisableKey);
    } catch (_error) {
      return;
    }
  }

  function applyUrlPreference() {
    const preference = new URLSearchParams(location.search).get("noanalytics");
    if (preference === "1") {
      saveConsent("denied");
      try {
        localStorage.setItem(legacyDisableKey, "1");
      } catch (_error) {
        // El consentimiento en memoria sigue deshabilitado por defecto.
      }
    } else if (preference === "0") {
      saveConsent("granted");
    }
  }

  function loadAnalytics() {
    if (scriptPromise) return scriptPromise;

    scriptPromise = new Promise(function (resolve, reject) {
      window["ga-disable-" + measurementId] = false;
      window.gtag("js", new Date());
      window.gtag("config", measurementId, {
        anonymize_ip: true,
      });

      const script = document.createElement("script");
      script.async = true;
      script.src =
        "https://www.googletagmanager.com/gtag/js?id=" + measurementId;
      script.addEventListener("load", resolve);
      script.addEventListener("error", reject);
      document.head.appendChild(script);
    });

    return scriptPromise;
  }

  function setDisabled(disabled) {
    window["ga-disable-" + measurementId] = disabled;
  }

  function currentLanguage() {
    try {
      const saved = localStorage.getItem("fdv_lang");
      if (saved) return saved;
    } catch (_error) {
      // Usa el idioma del navegador si el almacenamiento no está disponible.
    }
    return (navigator.language || "es").toLowerCase().startsWith("en")
      ? "en"
      : "es";
  }

  function removeBanner() {
    const banner = document.getElementById("privacy-consent");
    if (banner) banner.remove();
  }

  function applyChoice(value) {
    saveConsent(value);
    if (value === "granted") {
      loadAnalytics().catch(function () {
        console.error("No se pudo cargar Google Analytics.");
      });
    } else {
      setDisabled(true);
    }
    removeBanner();
  }

  function privacyUrl() {
    return location.pathname.includes("/html/")
      ? "privacidad.html"
      : "html/privacidad.html";
  }

  function createBanner() {
    if (document.getElementById("privacy-consent")) return;

    const english = currentLanguage() === "en";
    const banner = document.createElement("aside");
    banner.id = "privacy-consent";
    banner.className = "privacy-consent";
    banner.setAttribute(
      "aria-label",
      english ? "Privacy preferences" : "Preferencias de privacidad",
    );
    banner.innerHTML =
      '<div class="privacy-consent__content">' +
      (english
        ? "<strong>Your privacy matters</strong><p>Allow optional analytics to help us improve the site?</p>"
        : "<strong>Tu privacidad importa</strong><p>¿Permites analítica opcional para mejorar el sitio?</p>") +
      '</div><div class="privacy-consent__actions">' +
      '<a class="privacy-consent__link" href="' +
      privacyUrl() +
      '">' +
      (english ? "Privacy policy" : "Política de privacidad") +
      "</a>" +
      '<button type="button" class="privacy-consent__button privacy-consent__button--secondary" data-consent="denied">' +
      (english ? "Decline" : "Rechazar") +
      "</button>" +
      '<button type="button" class="privacy-consent__button" data-consent="granted">' +
      (english ? "Accept" : "Aceptar") +
      "</button></div>";

    banner.querySelectorAll("[data-consent]").forEach(function (button) {
      button.addEventListener("click", function () {
        applyChoice(button.dataset.consent);
      });
    });
    document.body.appendChild(banner);
  }

  window.disableAnalyticsTracking = function () {
    saveConsent("denied");
    try {
      localStorage.setItem(legacyDisableKey, "1");
    } catch (_error) {
      return;
    }
    setDisabled(true);
    removeBanner();
  };

  window.enableAnalyticsTracking = function () {
    applyChoice("granted");
  };

  window.openPrivacyPreferences = function () {
    createBanner();
  };

  document.addEventListener("click", function (event) {
    if (event.target.closest("[data-privacy-preferences]")) {
      event.preventDefault();
      createBanner();
    }
  });

  applyUrlPreference();
  setDisabled(true);
  if (getConsent() === "granted") {
    loadAnalytics().catch(function () {
      console.error("No se pudo cargar Google Analytics.");
    });
  } else if (getConsent() !== "denied") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", createBanner);
    } else {
      createBanner();
    }
  }
})();
