(function () {
  "use strict";

  /*
   * CONFIGURACIÓN DEL FORMULARIO DE VISITAS
   * Guía completa: docs/FORMULARIO-GOOGLE-SHEETS.md
   *
   * Mientras sheetsEndpoint y turnstileSiteKey estén vacíos, el formulario
   * funciona exactamente como antes (solo EmailJS).
   */
  var CONFIG = {
    // URL de la aplicación web de Apps Script (termina en /exec). "" = no usar Google Sheets.
    sheetsEndpoint:
      "https://script.google.com/macros/s/AKfycbyXjgktOgVvWgG7szClv-kVdTqXR2D_yqBwL_TW2rHgg1pQIX8DTKK806kFAXrU8Pvv1Q/exec",
    // Clave de SITIO (pública) de Cloudflare Turnstile. "" = sin verificación anti-bots.
    // La clave SECRETA nunca va aquí: va en las propiedades del Apps Script.
    turnstileSiteKey: "",
    // Enviar también con EmailJS. Dejar en true durante la transición y
    // cambiar a false cuando la hoja reciba todos los registros.
    useEmailJs: true,
  };

  var SHEETS_TIMEOUT_MS = 20000;
  var TURNSTILE_SRC =
    "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=fdvTurnstileReady";

  // Cooldown anti-spam: evita reenvíos en menos de 30s (dura solo la sesión)
  var FORM_COOLDOWN_MS = 30000;
  var FORM_COOLDOWN_KEY = "fdv_registro_last_submit";
  var MAX_LENGTHS = {
    nombre: 120,
    invitado: 120,
    email: 254,
    telefono: 40,
  };
  // Las mismas reglas que valida el Apps Script en el servidor
  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var PHONE_PATTERN = /^[0-9+().\-\sxX]*$/;

  // Errores del servidor que la persona puede corregir (no se reintenta por EmailJS)
  var USER_ERRORS = {
    captcha: [
      "visitas.errCaptcha",
      "No pudimos verificar que no eres un robot. Intenta de nuevo.",
    ],
    rate: [
      "visitas.errRate",
      "Ya recibimos un registro con este correo hace poco. ¡Gracias!",
    ],
    invalid: [
      "visitas.errInvalid",
      "Revisa los datos del formulario e intenta de nuevo.",
    ],
  };

  // Traducción segura: usa el motor i18n si está cargado, o el texto por defecto
  function tr(key, fallback, params) {
    if (typeof window.t === "function") return window.t(key, fallback, params);
    return fallback || key;
  }

  function currentLang() {
    return (window.FDV_I18N && window.FDV_I18N.getLang()) || "es";
  }

  var form = document.getElementById("registroForm");
  if (!form) return;

  // Inicializar EmailJS sin fallar si la librería no está disponible
  if (CONFIG.useEmailJs) {
    try {
      if (window.emailjs && typeof emailjs.init === "function") {
        emailjs.init("kDH7feAla0TaB3Ejz");
      } else {
        console.warn("EmailJS no está disponible en este entorno.");
      }
    } catch (err) {
      console.error("Error inicializando EmailJS:", err);
    }
  }

  /* ---------------- Cloudflare Turnstile (anti-bots) ---------------- */

  var turnstileBox = document.getElementById("turnstileWidget");
  var turnstileEnabled = Boolean(
    CONFIG.sheetsEndpoint && CONFIG.turnstileSiteKey && turnstileBox,
  );
  var turnstile = { id: null, token: "" };

  function renderTurnstile() {
    if (!window.turnstile || !turnstileBox) return;
    if (turnstile.id !== null) {
      try {
        window.turnstile.remove(turnstile.id);
      } catch (err) {
        /* el widget ya no existe */
      }
    }
    turnstile.token = "";
    turnstile.id = window.turnstile.render(turnstileBox, {
      sitekey: CONFIG.turnstileSiteKey,
      action: "registro",
      language: currentLang(),
      size: "flexible",
      // Invisible para casi todos; solo aparece si Cloudflare necesita una interacción
      appearance: "interaction-only",
      callback: function (token) {
        turnstile.token = token;
      },
      "expired-callback": function () {
        turnstile.token = "";
      },
      "error-callback": function () {
        turnstile.token = "";
        return true; // manejado: evita que Turnstile lance una excepción
      },
    });
  }

  function resetTurnstile() {
    turnstile.token = "";
    if (window.turnstile && turnstile.id !== null) {
      try {
        window.turnstile.reset(turnstile.id);
      } catch (err) {
        /* se vuelve a generar en el siguiente render */
      }
    }
  }

  function turnstileToken() {
    if (turnstile.token) return turnstile.token;
    if (window.turnstile && turnstile.id !== null) {
      try {
        return window.turnstile.getResponse(turnstile.id) || "";
      } catch (err) {
        return "";
      }
    }
    return "";
  }

  if (turnstileEnabled) {
    turnstileBox.hidden = false;
    window.fdvTurnstileReady = renderTurnstile;
    var script = document.createElement("script");
    script.src = TURNSTILE_SRC;
    script.async = true;
    script.onerror = function () {
      console.warn("No se pudo cargar Cloudflare Turnstile.");
    };
    document.head.appendChild(script);

    // Mostrar el widget en el idioma elegido
    document.addEventListener("fdv:languagechange", function (e) {
      if (e.detail && e.detail.initial) return;
      if (window.turnstile && turnstile.id !== null) renderTurnstile();
    });
  }

  /* ---------------- Envíos ---------------- */

  // Devuelve { ok: true } o { ok: false, error: "captcha|rate|invalid|server|network" }
  async function sendToSheets(payload) {
    var controller =
      typeof AbortController === "function" ? new AbortController() : null;
    var timer = controller
      ? setTimeout(function () {
          controller.abort();
        }, SHEETS_TIMEOUT_MS)
      : null;

    try {
      // text/plain evita la verificación previa (CORS) que Apps Script no soporta
      var response = await fetch(CONFIG.sheetsEndpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
        redirect: "follow",
        credentials: "omit",
        signal: controller ? controller.signal : undefined,
      });
      if (!response.ok) return { ok: false, error: "server" };
      var data = await response.json();
      if (!data || typeof data.ok !== "boolean") {
        return { ok: false, error: "server" };
      }
      return data;
    } catch (err) {
      console.warn("Google Sheets no respondió:", err);
      return { ok: false, error: "network" };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function sendToEmailJs(datos) {
    try {
      if (!window.emailjs || typeof emailjs.send !== "function") {
        throw new Error("Email service unavailable");
      }
      await emailjs.send("service_svti20s", "template_sr378qp", {
        nombre: datos.nombre,
        invitado: datos.invitado,
        email: datos.email,
        telefono: datos.telefono || "No proporcionado",
        horario: datos.horario,
        fecha: new Date().toLocaleDateString("es-ES"),
        idioma: datos.idioma === "en" ? "English" : "Español",
      });
      return true;
    } catch (err) {
      console.error("EmailJS falló:", err);
      return false;
    }
  }

  /* ---------------- Utilidades ---------------- */

  function readCooldown() {
    try {
      return Number(sessionStorage.getItem(FORM_COOLDOWN_KEY) || 0);
    } catch (err) {
      return 0;
    }
  }

  function writeCooldown() {
    try {
      sessionStorage.setItem(FORM_COOLDOWN_KEY, String(Date.now()));
    } catch (err) {
      console.warn("No se pudo guardar el cooldown del formulario.", err);
    }
  }

  function validLength(value, field) {
    return value.length <= MAX_LENGTHS[field];
  }

  /* ---------------- Envío del formulario ---------------- */

  var enviando = false;

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (enviando) return; // evita dobles envíos mientras hay uno en curso

    var statusDiv = document.getElementById("statusMessage");
    var botonEnvio = form.querySelector('button[type="submit"]');

    function restaurarBoton() {
      enviando = false;
      botonEnvio.disabled = false;
      botonEnvio.textContent = tr("visitas.submit", "Registrarme");
    }

    // Muestra un error y reactiva el botón (el texto se toma del idioma actual)
    function mostrarError(msg, reactivar) {
      statusDiv.textContent = msg;
      statusDiv.className = "form-message form-message--error";
      statusDiv.setAttribute("role", "alert");
      statusDiv.style.display = "block";
      if (reactivar) restaurarBoton();
    }

    // Honeypot: si el campo oculto tiene contenido, es un bot; abortar en silencio
    var honeypot = document.getElementById("website");
    if (honeypot && honeypot.value.trim() !== "") return;

    // Cooldown
    var lastSubmit = readCooldown();
    var now = Date.now();
    if (lastSubmit && now - lastSubmit < FORM_COOLDOWN_MS) {
      var segundos = Math.ceil((FORM_COOLDOWN_MS - (now - lastSubmit)) / 1000);
      mostrarError(
        tr(
          "visitas.cooldown",
          "Ya enviaste el formulario. Espera {seconds} segundos antes de intentar de nuevo.",
          { seconds: segundos },
        ),
        false,
      );
      return;
    }

    var nombre = document.getElementById("nombre").value.trim();
    var horarioElem = document.querySelector('input[name="horario"]:checked');
    var invitado = document.getElementById("invitado").value.trim();
    var email = document.getElementById("email").value.trim();
    var telefono = document.getElementById("telefono").value.trim();

    if (!nombre || !invitado || !email) {
      mostrarError(
        tr(
          "visitas.errRequired",
          "Por favor completa los campos obligatorios.",
        ),
        true,
      );
      return;
    }

    if (!horarioElem) {
      mostrarError(
        tr("visitas.errTime", "Selecciona la hora en la que asistirás."),
        true,
      );
      return;
    }

    if (
      !validLength(nombre, "nombre") ||
      !validLength(invitado, "invitado") ||
      !validLength(email, "email") ||
      !validLength(telefono, "telefono")
    ) {
      mostrarError(
        tr(
          "visitas.errTooLong",
          "Uno de los campos excede el límite permitido.",
        ),
        true,
      );
      return;
    }

    if (!EMAIL_PATTERN.test(email)) {
      mostrarError(
        tr("visitas.errEmail", "Ingresa un correo electrónico válido."),
        true,
      );
      return;
    }

    if (!PHONE_PATTERN.test(telefono)) {
      mostrarError(
        tr(
          "visitas.errPhone",
          "El teléfono solo puede tener números, espacios y los signos + ( ) -",
        ),
        true,
      );
      return;
    }

    if (!navigator.onLine) {
      mostrarError(
        tr("visitas.errOffline", "No estás conectado a internet."),
        true,
      );
      return;
    }

    // Turnstile: sin token no se puede guardar en la hoja
    var token = turnstileEnabled ? turnstileToken() : "";
    var usarSheets = Boolean(CONFIG.sheetsEndpoint) && (!turnstileEnabled || token);
    if (!usarSheets && !CONFIG.useEmailJs) {
      mostrarError(
        tr(
          "visitas.errVerify",
          "Estamos verificando que no eres un robot. Espera unos segundos e intenta de nuevo.",
        ),
        true,
      );
      return;
    }

    enviando = true;
    botonEnvio.disabled = true;
    botonEnvio.textContent = tr("visitas.sending", "Enviando...");
    statusDiv.textContent = tr("visitas.sending", "Enviando...");
    statusDiv.className = "form-message";
    statusDiv.setAttribute("role", "status");
    statusDiv.style.display = "block";

    // El valor del radio permanece en español para que los registros sean consistentes
    var datos = {
      nombre: nombre,
      invitado: invitado,
      email: email,
      telefono: telefono,
      horario: horarioElem.value,
      idioma: currentLang(),
    };

    // 1) Google Sheets
    var hojaOk = false;
    if (usarSheets) {
      var resultado = await sendToSheets({
        nombre: datos.nombre,
        invitado: datos.invitado,
        email: datos.email,
        telefono: datos.telefono,
        horario: datos.horario,
        idioma: datos.idioma,
        website: honeypot ? honeypot.value : "",
        turnstileToken: token,
      });
      if (turnstileEnabled) resetTurnstile(); // cada token sirve una sola vez
      hojaOk = resultado.ok === true;

      var userError = !hojaOk && USER_ERRORS[resultado.error];
      if (userError) {
        mostrarError(tr(userError[0], userError[1]), true);
        return;
      }
    }

    // 2) EmailJS: en la transición, y como respaldo si la hoja no respondió
    var correoOk = CONFIG.useEmailJs ? await sendToEmailJs(datos) : false;

    if (CONFIG.sheetsEndpoint && !hojaOk && correoOk) {
      console.warn("El registro llegó por EmailJS pero no a Google Sheets.");
    }

    if (!hojaOk && !correoOk) {
      mostrarError(
        tr(
          "visitas.error",
          "Error al enviar. Intenta de nuevo o contáctanos directamente.",
        ),
        true,
      );
      return;
    }

    writeCooldown();
    enviando = false; // a partir de aquí el cooldown se encarga de los reenvíos

    statusDiv.textContent = tr(
      "visitas.success",
      "¡Registro enviado correctamente! Te esperamos.",
    );
    statusDiv.className = "form-message form-message--success";
    statusDiv.setAttribute("role", "status");
    statusDiv.style.display = "block";
    form.reset();

    setTimeout(function () {
      statusDiv.style.display = "none";
      restaurarBoton();
    }, 5000);
  });
})();
