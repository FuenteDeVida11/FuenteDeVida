/**
 * @OnlyCurrentDoc
 *
 * Formulario de visitas de Fuente de Vida → Google Sheets.
 *
 * Este archivo NO se publica con el sitio: se copia en el editor de Apps Script
 * de la hoja de cálculo (Extensiones → Apps Script). Ver la guía en
 * docs/FORMULARIO-GOOGLE-SHEETS.md.
 *
 * Qué hace cada envío (doPost):
 *   1. Lee el JSON que manda js/visit-form.js.
 *   2. Descarta en silencio a los bots que llenan el campo trampa ("website").
 *   3. Vuelve a validar todos los campos (el navegador se puede saltar).
 *   4. Verifica Cloudflare Turnstile si TURNSTILE_SECRET está configurado.
 *   5. Limita envíos repetidos (mismo correo y total por hora).
 *   6. Agrega una fila a la hoja "Visitantes" (todo guardado como texto).
 *   7. Manda un correo de aviso si NOTIFY_EMAIL está configurado.
 *
 * Propiedades del script (Configuración del proyecto → Propiedades del script):
 *   NOTIFY_EMAIL      Correo(s) que reciben el aviso, separados por coma. Opcional.
 *   TURNSTILE_SECRET  Clave secreta de Cloudflare Turnstile. Opcional, recomendada.
 *
 * Las claves secretas van SOLO en las propiedades del script, nunca en este archivo.
 */

var SHEET_NAME = "Visitantes";
var HEADERS = [
  "Fecha",
  "Nombre",
  "Invitado por",
  "Email",
  "Teléfono",
  "Horario",
  "Idioma",
  "Estado",
  "Notas",
];
var ESTADOS = ["Nuevo", "Contactado", "Regresó", "En célula", "No interesado"];
var HORARIOS = ["Mañana 12:00 pm (Bilingüe)", "Tarde 5:30 pm (Español)"];
var IDIOMAS = { es: "Español", en: "English" };
var LIMITS = { nombre: 120, invitado: 120, email: 254, telefono: 40 };
var MAX_BODY_CHARS = 5000;
var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Anti-spam: un mismo correo cada 10 minutos y como máximo 30 registros por hora.
var SAME_EMAIL_WINDOW_SECONDS = 600;
var MAX_PER_HOUR = 30;

var TURNSTILE_VERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/* ------------------------------------------------------------------ */
/* Puntos de entrada                                                   */
/* ------------------------------------------------------------------ */

/** Recibe el formulario. Siempre responde JSON { ok, error? }. */
function doPost(e) {
  try {
    var data = parseBody_(e);
    if (!data) return json_({ ok: false, error: "invalid" });

    // Bot: se responde "ok" para no darle pistas, pero no se guarda nada.
    if (clean_(data.website) !== "") return json_({ ok: true });

    var visit = validate_(data);
    if (!visit) return json_({ ok: false, error: "invalid" });

    var props = PropertiesService.getScriptProperties();
    var secret = props.getProperty("TURNSTILE_SECRET");
    if (secret && !verifyTurnstile_(secret, clean_(data.turnstileToken))) {
      return json_({ ok: false, error: "captcha" });
    }

    var lock = LockService.getScriptLock();
    if (!lock.tryLock(15000)) return json_({ ok: false, error: "busy" });
    try {
      if (isRateLimited_(visit.email)) {
        return json_({ ok: false, error: "rate" });
      }
      appendVisit_(visit);
      recordSubmission_(visit.email); // solo cuenta lo que sí se guardó
    } finally {
      lock.releaseLock();
    }

    notify_(props.getProperty("NOTIFY_EMAIL"), visit);
    return json_({ ok: true });
  } catch (err) {
    console.error("doPost falló: " + (err && err.stack ? err.stack : err));
    return json_({ ok: false, error: "server" });
  }
}

/** Prueba rápida: abrir la URL /exec en el navegador debe mostrar {"ok":true,...}. */
function doGet() {
  return json_({ ok: true, service: "formulario-visitas" });
}

/**
 * Ejecutar desde el editor (botón ▶ Ejecutar) para crear la hoja con
 * encabezados, formato y la lista desplegable de "Estado". También pide los
 * permisos de Google la primera vez.
 *
 * Se puede volver a ejecutar sin perder datos: si alguien borró la fila de
 * encabezados, inserta una fila arriba y los restaura.
 */
function configurar() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);

  ensureHeaders_(sheet);

  // Los registros (fila 2 en adelante) sin el estilo de los encabezados
  if (sheet.getMaxRows() > 1) {
    sheet
      .getRange(2, 1, sheet.getMaxRows() - 1, HEADERS.length)
      .setFontWeight("normal")
      .setBackground(null)
      .setFontColor(null);
  }

  var widths = [150, 180, 160, 220, 140, 200, 90, 120, 260];
  widths.forEach(function (w, i) {
    sheet.setColumnWidth(i + 1, w);
  });

  // Fecha como fecha; Teléfono como texto (conserva el "+1" y los ceros).
  sheet.getRange("A2:A").setNumberFormat("yyyy-mm-dd hh:mm");
  sheet.getRange("E2:E").setNumberFormat("@");

  var estadoRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(ESTADOS, true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange("H2:H").setDataValidation(estadoRule);

  // Prueba los permisos de correo para que Google los pida ahora.
  MailApp.getRemainingDailyQuota();

  console.log('Hoja "' + SHEET_NAME + '" lista.');
}

/* ------------------------------------------------------------------ */
/* Lógica                                                              */
/* ------------------------------------------------------------------ */

function parseBody_(e) {
  if (!e || !e.postData || typeof e.postData.contents !== "string") return null;
  var raw = e.postData.contents;
  if (raw.length === 0 || raw.length > MAX_BODY_CHARS) return null;
  try {
    var data = JSON.parse(raw);
    return data && typeof data === "object" && !Array.isArray(data)
      ? data
      : null;
  } catch (_err) {
    return null;
  }
}

function clean_(value) {
  return typeof value === "string" ? value.trim() : "";
}

/** Devuelve el registro validado o null si algo no cumple. */
function validate_(data) {
  var visit = {
    nombre: clean_(data.nombre),
    invitado: clean_(data.invitado),
    email: clean_(data.email).toLowerCase(),
    telefono: clean_(data.telefono),
    horario: clean_(data.horario),
    idioma: IDIOMAS[clean_(data.idioma)] || IDIOMAS.es,
  };

  if (!visit.nombre || !visit.invitado || !visit.email) return null;
  if (HORARIOS.indexOf(visit.horario) === -1) return null;
  if (!EMAIL_PATTERN.test(visit.email)) return null;
  for (var field in LIMITS) {
    if (visit[field].length > LIMITS[field]) return null;
  }
  // Teléfono: solo dígitos, espacios y + ( ) - . x
  if (visit.telefono && !/^[0-9+().\-\sxX]+$/.test(visit.telefono)) return null;

  return visit;
}

function verifyTurnstile_(secret, token) {
  if (!token || token.length > 2048) return false;
  try {
    var response = UrlFetchApp.fetch(TURNSTILE_VERIFY_URL, {
      method: "post",
      payload: { secret: secret, response: token },
      muteHttpExceptions: true,
    });
    if (response.getResponseCode() !== 200) return false;
    var result = JSON.parse(response.getContentText());
    return result.success === true;
  } catch (err) {
    console.error("Turnstile no respondió: " + err);
    return false;
  }
}

function rateKeys_(email) {
  return {
    email: "rl:email:" + hash_(email),
    hour: "rl:hour:" + Math.floor(Date.now() / 3600000),
  };
}

function isRateLimited_(email) {
  var cache = CacheService.getScriptCache();
  var keys = rateKeys_(email);
  if (cache.get(keys.email)) return true;
  return Number(cache.get(keys.hour) || 0) >= MAX_PER_HOUR;
}

function recordSubmission_(email) {
  var cache = CacheService.getScriptCache();
  var keys = rateKeys_(email);
  var count = Number(cache.get(keys.hour) || 0);
  cache.put(keys.email, "1", SAME_EMAIL_WINDOW_SECONDS);
  cache.put(keys.hour, String(count + 1), 3600);
}

function hash_(text) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, text);
  return Utilities.base64EncodeWebSafe(bytes).slice(0, 32);
}

/**
 * Guarda lo que escribió el visitante siempre como texto, con un apóstrofo
 * inicial (Sheets no lo muestra). Así:
 *   - no se ejecutan fórmulas como "=IMPORTXML(...)";
 *   - los teléfonos no se convierten en números (se perderían ceros o se
 *     verían como 6.09E+09) y "1/2" no se convierte en fecha.
 */
function asText_(value) {
  return value ? "'" + value : value;
}

/** Pone los encabezados en la fila 1 sin sobrescribir registros. */
function ensureHeaders_(sheet) {
  var first =
    sheet.getLastRow() > 0
      ? sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0]
      : [];
  if (first.join("|") === HEADERS.join("|")) return;

  var firstRowEmpty = first.every(function (v) {
    return v === "" || v === null;
  });
  if (sheet.getLastRow() > 0 && !firstRowEmpty) sheet.insertRowBefore(1);

  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  sheet
    .getRange(1, 1, 1, HEADERS.length)
    .setFontWeight("bold")
    .setBackground("#1f3a5f")
    .setFontColor("#ffffff");
  sheet.setFrozenRows(1);
}

function appendVisit_(visit) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error('Falta la hoja "' + SHEET_NAME + '": ejecuta configurar().');
  if (sheet.getLastRow() === 0) ensureHeaders_(sheet); // si alguien vació la hoja

  sheet.appendRow([
    new Date(),
    asText_(visit.nombre),
    asText_(visit.invitado),
    asText_(visit.email),
    asText_(visit.telefono),
    visit.horario,
    visit.idioma,
    "Nuevo",
    "",
  ]);
}

/** El aviso nunca hace fallar el registro: la fila ya quedó guardada. */
function notify_(recipients, visit) {
  if (!recipients) return;
  try {
    if (MailApp.getRemainingDailyQuota() < 1) {
      console.warn("Sin cuota de correo hoy; el registro sí se guardó.");
      return;
    }
    var url = SpreadsheetApp.getActiveSpreadsheet().getUrl();
    var body = [
      "Nuevo registro de visita en fuentedevidawi.com",
      "",
      "Nombre:        " + visit.nombre,
      "Invitado por:  " + visit.invitado,
      "Email:         " + visit.email,
      "Teléfono:      " + (visit.telefono || "No proporcionado"),
      "Horario:       " + visit.horario,
      "Idioma:        " + visit.idioma,
      "",
      "Ver todos los registros: " + url,
    ].join("\n");

    MailApp.sendEmail({
      to: recipients,
      subject: "Nueva visita: " + visit.nombre.slice(0, 60),
      body: body, // texto plano: el contenido del visitante no se interpreta como HTML
      replyTo: visit.email,
      name: "Sitio web Fuente de Vida",
    });
  } catch (err) {
    console.error("No se pudo enviar el aviso: " + err);
  }
}

function json_(object) {
  return ContentService.createTextOutput(JSON.stringify(object)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
