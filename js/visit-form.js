(function () {
  "use strict";

  // Traducción segura: usa el motor i18n si está cargado, o el texto por defecto
  function tr(key, fallback, params) {
    if (typeof window.t === "function") return window.t(key, fallback, params);
    return fallback || key;
  }

  // Inicializar EmailJS sin fallar si la librería no está disponible
  try {
    if (window.emailjs && typeof emailjs.init === "function") {
      emailjs.init("kDH7feAla0TaB3Ejz");
    } else {
      console.warn("EmailJS no está disponible en este entorno.");
    }
  } catch (err) {
    console.error("Error inicializando EmailJS:", err);
  }

  // Cooldown anti-spam: evita reenvíos en menos de 30s (dura solo la sesión)
  var FORM_COOLDOWN_MS = 30000;
  var FORM_COOLDOWN_KEY = "fdv_registro_last_submit";
  var MAX_LENGTHS = {
    nombre: 120,
    invitado: 120,
    email: 254,
    telefono: 40,
  };

  var form = document.getElementById("registroForm");
  if (!form) return;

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

  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    var statusDiv = document.getElementById("statusMessage");
    var botonEnvio = e.target.querySelector('button[type="submit"]');

    // Muestra un error y reactiva el botón (el texto se toma del idioma actual)
    function mostrarError(msg, restaurarBoton) {
      statusDiv.textContent = msg;
      statusDiv.className = "form-message form-message--error";
      statusDiv.setAttribute("role", "alert");
      statusDiv.style.display = "block";
      if (restaurarBoton) {
        botonEnvio.disabled = false;
        botonEnvio.textContent = tr("visitas.submit", "Registrarme");
      }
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

    botonEnvio.disabled = true;
    botonEnvio.textContent = tr("visitas.sending", "Enviando...");
    statusDiv.textContent = tr("visitas.sending", "Enviando...");
    statusDiv.className = "form-message";
    statusDiv.setAttribute("role", "status");
    statusDiv.style.display = "block";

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

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      mostrarError(
        tr("visitas.errEmail", "Ingresa un correo electrónico válido."),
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

    // El valor del radio permanece en español para que los correos al equipo sean consistentes
    var horario = horarioElem.value;
    var idioma = (window.FDV_I18N && window.FDV_I18N.getLang()) || "es";

    try {
      if (!window.emailjs || typeof emailjs.send !== "function") {
        throw new Error("Email service unavailable");
      }

      await emailjs.send("service_svti20s", "template_sr378qp", {
        nombre: nombre,
        invitado: invitado,
        email: email,
        telefono: telefono || "No proporcionado",
        horario: horario,
        fecha: new Date().toLocaleDateString("es-ES"),
        idioma: idioma === "en" ? "English" : "Español",
      });

      writeCooldown();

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
        botonEnvio.disabled = false;
        botonEnvio.textContent = tr("visitas.submit", "Registrarme");
      }, 5000);
    } catch (error) {
      console.error("Error al enviar:", error);

      var friendly = tr(
        "visitas.error",
        "Error al enviar. Intenta de nuevo o contáctanos directamente.",
      );
      statusDiv.className = "form-message form-message--error";
      statusDiv.setAttribute("role", "alert");
      statusDiv.textContent = friendly;

      statusDiv.style.display = "block";
      botonEnvio.disabled = false;
      botonEnvio.textContent = tr("visitas.submit", "Registrarme");
    }
  });
})();
