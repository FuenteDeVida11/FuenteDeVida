/**
 * Resumen mensual de Fuente de Vida → hoja "Resumen mensual – Fuente de Vida".
 *
 * Este archivo NO se publica con el sitio: se pega en el editor de Apps Script
 * de una hoja de cálculo SEPARADA de la de visitantes. Guía paso a paso:
 * docs/RESUMEN-MENSUAL.md
 *
 * Cada mes (día 3, para que Search Console ya tenga los datos completos)
 * guarda SOLO NÚMEROS del mes anterior:
 *   - Google Analytics 4: usuarios, sesiones, páginas, fuentes, idiomas, celular.
 *   - Search Console (opcional): clics, apariciones y búsquedas en Google.
 *   - Formulario de visitas: cuántos registros, horario, idioma y seguimiento.
 *     Nunca copia nombres, correos ni teléfonos.
 *
 * Propiedades del script (⚙ Configuración del proyecto → Propiedades del script):
 *   GA4_PROPERTY_ID   Número de la propiedad de GA4 (Admin → Detalles de la propiedad).
 *   VISITAS_SHEET_ID  Dirección (URL) completa de la hoja "Registro de visitas", o solo su ID.
 *   GSC_SITE_URL      Opcional. "sc-domain:fuentedevidawi.com" o "https://fuentedevidawi.com/".
 *
 * Funciones para ejecutar a mano desde el editor:
 *   probarConexiones()      Revisa que GA4, Search Console y la hoja de visitas respondan.
 *   generarHistorial()      Llena los últimos 12 meses (una sola vez, al inicio).
 *   instalarDisparador()    Programa el resumen automático el día 3 de cada mes.
 *   generarResumenMensual() Genera el mes anterior ahora mismo.
 */

var MESES_HISTORIAL = 12;
var TOP = 10; // cuántas páginas, fuentes y búsquedas guardar por mes

var TABS = {
  mensual: {
    name: "Mensual",
    headers: [
      "Mes",
      "Usuarios",
      "Usuarios nuevos",
      "Sesiones",
      "Vistas de página",
      "Duración media (min)",
      "Tasa de interacción (%)",
      "Celular (%)",
      "Registros formulario",
      "Registros 12:00 pm",
      "Registros 5:30 pm",
      "Registros en inglés",
      "Clics en Google",
      "Apariciones en Google",
      "CTR Google (%)",
      "Posición media Google",
      "Notas",
      "Generado",
    ],
  },
  paginas: {
    name: "Páginas",
    headers: ["Mes", "Página", "Título", "Vistas", "Usuarios"],
  },
  fuentes: {
    name: "Fuentes",
    headers: ["Mes", "Canal", "Fuente", "Sesiones", "Usuarios"],
  },
  idiomas: {
    name: "Idioma del navegador",
    headers: ["Mes", "Idioma", "Usuarios"],
  },
  busquedas: {
    name: "Búsquedas Google",
    headers: ["Mes", "Búsqueda", "Clics", "Apariciones", "CTR (%)", "Posición"],
  },
  seguimiento: {
    name: "Seguimiento visitas",
    headers: ["Mes", "Estado", "Registros"],
  },
};

/* ------------------------------------------------------------------ */
/* Funciones para ejecutar desde el editor                             */
/* ------------------------------------------------------------------ */

/** Genera el resumen del mes anterior. El disparador mensual llama a esta. */
function generarResumenMensual() {
  var now = new Date();
  var year = now.getFullYear();
  var month = now.getMonth(); // 0-11: el mes actual; el anterior es month - 1
  if (month === 0) {
    year -= 1;
    month = 12;
  }
  generarMes_(year, month);
}

/** Llena los últimos MESES_HISTORIAL meses completos. Se puede repetir sin duplicar. */
function generarHistorial() {
  var now = new Date();
  for (var i = MESES_HISTORIAL; i >= 1; i--) {
    var d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    generarMes_(d.getFullYear(), d.getMonth() + 1);
  }
}

/** Programa generarResumenMensual() el día 3 de cada mes a las 7 a. m. */
function instalarDisparador() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === "generarResumenMensual") {
      ScriptApp.deleteTrigger(t);
    }
  });
  ScriptApp.newTrigger("generarResumenMensual")
    .timeBased()
    .onMonthDay(3)
    .atHour(7)
    .create();
  console.log("Listo: el resumen se generará solo el día 3 de cada mes.");
}

/** Diagnóstico: dice qué fuentes de datos funcionan, sin escribir nada. */
function probarConexiones() {
  var cfg = config_();
  var end = fmt_(new Date());
  var start = fmt_(new Date(Date.now() - 28 * 86400000));

  try {
    var rows = ga_(cfg.ga4, start, end, [], ["activeUsers"]);
    console.log("✅ Google Analytics: " + (rows[0] ? rows[0].m[0] : 0) + " usuarios en 28 días.");
  } catch (err) {
    console.error("❌ Google Analytics: " + err.message);
  }

  if (cfg.gsc) {
    try {
      var g = gsc_(cfg.gsc, start, end, [], 1);
      console.log("✅ Search Console: " + (g[0] ? g[0].clicks : 0) + " clics en 28 días.");
    } catch (err) {
      console.error("❌ Search Console: " + err.message);
    }
  } else {
    console.log("ℹ️ Search Console: GSC_SITE_URL no está configurado (opcional).");
  }

  try {
    var v = visitas_(cfg.visitas, new Date(2000, 0, 1), new Date(2100, 0, 1));
    console.log("✅ Hoja de visitas: " + v.total + " registros en total.");
  } catch (err) {
    console.error("❌ Hoja de visitas: " + err.message);
  }
}

/* ------------------------------------------------------------------ */
/* Generación de un mes                                                */
/* ------------------------------------------------------------------ */

function generarMes_(year, month) {
  var cfg = config_();
  var mes = year + "-" + (month < 10 ? "0" : "") + month;
  var first = new Date(year, month - 1, 1);
  var last = new Date(year, month, 0); // último día del mes
  var start = fmt_(first);
  var end = fmt_(last);
  var notas = [];

  var resumen = {
    usuarios: "",
    nuevos: "",
    sesiones: "",
    vistas: "",
    duracion: "",
    interaccion: "",
    celular: "",
    clics: "",
    apariciones: "",
    ctr: "",
    posicion: "",
  };
  var paginas = [];
  var fuentes = [];
  var idiomas = [];
  var busquedas = [];

  // --- Google Analytics 4 ---
  try {
    var t = ga_(cfg.ga4, start, end, [], [
      "activeUsers",
      "newUsers",
      "sessions",
      "screenPageViews",
      "averageSessionDuration",
      "engagementRate",
    ])[0];
    if (t) {
      resumen.usuarios = t.m[0];
      resumen.nuevos = t.m[1];
      resumen.sesiones = t.m[2];
      resumen.vistas = t.m[3];
      resumen.duracion = round_(t.m[4] / 60, 1);
      resumen.interaccion = round_(t.m[5] * 100, 1);
    }

    var dev = ga_(cfg.ga4, start, end, ["deviceCategory"], ["activeUsers"]);
    var totalDev = sum_(dev, 0);
    var mobile = dev.filter(function (r) {
      return r.d[0] === "mobile";
    });
    resumen.celular = totalDev ? round_((sum_(mobile, 0) / totalDev) * 100, 1) : "";

    paginas = ga_(cfg.ga4, start, end, ["pagePath", "pageTitle"], ["screenPageViews", "activeUsers"], {
      orderBy: "screenPageViews",
      limit: TOP,
    }).map(function (r) {
      return [mes, r.d[0], r.d[1], r.m[0], r.m[1]];
    });

    fuentes = ga_(cfg.ga4, start, end, ["sessionDefaultChannelGroup", "sessionSource"], ["sessions", "activeUsers"], {
      orderBy: "sessions",
      limit: TOP,
    }).map(function (r) {
      return [mes, r.d[0], r.d[1], r.m[0], r.m[1]];
    });

    idiomas = ga_(cfg.ga4, start, end, ["language"], ["activeUsers"], {
      orderBy: "activeUsers",
      limit: TOP,
    }).map(function (r) {
      return [mes, r.d[0], r.m[0]];
    });
  } catch (err) {
    notas.push("GA4: " + err.message);
  }

  // --- Search Console (opcional) ---
  if (cfg.gsc) {
    try {
      var g = gsc_(cfg.gsc, start, end, [], 1)[0];
      if (g) {
        resumen.clics = g.clicks;
        resumen.apariciones = g.impressions;
        resumen.ctr = round_(g.ctr * 100, 1);
        resumen.posicion = round_(g.position, 1);
      }
      busquedas = gsc_(cfg.gsc, start, end, ["query"], TOP).map(function (r) {
        return [mes, r.keys[0], r.clicks, r.impressions, round_(r.ctr * 100, 1), round_(r.position, 1)];
      });
    } catch (err) {
      notas.push("Search Console: " + err.message);
    }
  }

  // --- Formulario de visitas (solo totales) ---
  var v = { total: "", manana: "", tarde: "", ingles: "", estados: {} };
  try {
    v = visitas_(cfg.visitas, first, new Date(year, month, 1));
  } catch (err) {
    notas.push("Visitas: " + err.message);
  }
  var seguimiento = Object.keys(v.estados).map(function (estado) {
    return [mes, estado, v.estados[estado]];
  });

  // --- Escribir (reemplaza el mes si ya existía) ---
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  writeMonth_(ss, TABS.mensual, mes, [
    [
      mes,
      resumen.usuarios,
      resumen.nuevos,
      resumen.sesiones,
      resumen.vistas,
      resumen.duracion,
      resumen.interaccion,
      resumen.celular,
      v.total,
      v.manana,
      v.tarde,
      v.ingles,
      resumen.clics,
      resumen.apariciones,
      resumen.ctr,
      resumen.posicion,
      notas.join(" | ").slice(0, 500),
      new Date(),
    ],
  ]);
  writeMonth_(ss, TABS.paginas, mes, paginas);
  writeMonth_(ss, TABS.fuentes, mes, fuentes);
  writeMonth_(ss, TABS.idiomas, mes, idiomas);
  writeMonth_(ss, TABS.busquedas, mes, busquedas);
  writeMonth_(ss, TABS.seguimiento, mes, seguimiento);

  console.log("Resumen " + mes + (notas.length ? " con avisos: " + notas.join(" | ") : " listo."));
}

/* ------------------------------------------------------------------ */
/* Fuentes de datos                                                    */
/* ------------------------------------------------------------------ */

function config_() {
  var p = PropertiesService.getScriptProperties();
  var ga4 = String(p.getProperty("GA4_PROPERTY_ID") || "").replace(/\D/g, "");
  // Acepta el ID o la dirección completa de la hoja (…/d/ID/edit…)
  var visitas = String(p.getProperty("VISITAS_SHEET_ID") || "").trim();
  var match = visitas.match(/\/d\/([a-zA-Z0-9_-]+)/);
  visitas = match ? match[1] : visitas.split(/[/?#]/)[0]; // también "ID/edit?gid=…"
  if (!ga4) throw new Error("Falta la propiedad GA4_PROPERTY_ID.");
  if (!visitas) throw new Error("Falta la propiedad VISITAS_SHEET_ID.");
  return {
    ga4: ga4,
    visitas: visitas,
    gsc: String(p.getProperty("GSC_SITE_URL") || "").trim(),
  };
}

/** Google Analytics Data API (servicio avanzado "AnalyticsData"). */
function ga_(propertyId, start, end, dims, metrics, opts) {
  opts = opts || {};
  var request = {
    dateRanges: [{ startDate: start, endDate: end }],
    dimensions: dims.map(function (n) {
      return { name: n };
    }),
    metrics: metrics.map(function (n) {
      return { name: n };
    }),
  };
  if (opts.orderBy) request.orderBys = [{ metric: { metricName: opts.orderBy }, desc: true }];
  if (opts.limit) request.limit = opts.limit;

  var report = AnalyticsData.Properties.runReport(request, "properties/" + propertyId);
  return (report.rows || []).map(function (row) {
    return {
      d: (row.dimensionValues || []).map(function (x) {
        return x.value;
      }),
      m: (row.metricValues || []).map(function (x) {
        return Number(x.value);
      }),
    };
  });
}

/** Search Console API (por URL; necesita el permiso webmasters.readonly del manifiesto). */
function gsc_(siteUrl, start, end, dims, rowLimit) {
  var url =
    "https://searchconsole.googleapis.com/webmasters/v3/sites/" +
    encodeURIComponent(siteUrl) +
    "/searchAnalytics/query";
  var response = UrlFetchApp.fetch(url, {
    method: "post",
    contentType: "application/json",
    headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken() },
    payload: JSON.stringify({
      startDate: start,
      endDate: end,
      dimensions: dims,
      rowLimit: rowLimit,
    }),
    muteHttpExceptions: true,
  });
  if (response.getResponseCode() !== 200) {
    throw new Error(
      "HTTP " + response.getResponseCode() + " " + response.getContentText().slice(0, 200),
    );
  }
  return JSON.parse(response.getContentText()).rows || [];
}

/**
 * Cuenta registros de la hoja "Visitantes" con fecha en [desde, hasta).
 * Columnas: Fecha, Nombre, Invitado por, Email, Teléfono, Horario, Idioma, Estado, Notas.
 * Solo se leen Fecha, Horario, Idioma y Estado.
 */
function visitas_(sheetId, desde, hasta) {
  var sheet = SpreadsheetApp.openById(sheetId).getSheetByName("Visitantes");
  if (!sheet) throw new Error('No existe la pestaña "Visitantes".');
  var last = sheet.getLastRow();
  var result = { total: 0, manana: 0, tarde: 0, ingles: 0, estados: {} };
  if (last < 2) return result;

  var fechas = sheet.getRange(2, 1, last - 1, 1).getValues();
  var otros = sheet.getRange(2, 6, last - 1, 3).getValues(); // Horario, Idioma, Estado
  for (var i = 0; i < fechas.length; i++) {
    var f = fechas[i][0];
    if (!(f instanceof Date) || f < desde || f >= hasta) continue;
    var horario = String(otros[i][0]);
    var estado = String(otros[i][2] || "Sin estado");
    result.total++;
    if (horario.indexOf("12:00") > -1) result.manana++;
    if (horario.indexOf("5:30") > -1) result.tarde++;
    if (otros[i][1] === "English") result.ingles++;
    result.estados[estado] = (result.estados[estado] || 0) + 1;
  }
  return result;
}

/* ------------------------------------------------------------------ */
/* Escritura en la hoja                                                */
/* ------------------------------------------------------------------ */

function tab_(ss, def) {
  var sheet = ss.getSheetByName(def.name) || ss.insertSheet(def.name);
  var hasRows = sheet.getLastRow() > 0;
  var first = hasRows ? sheet.getRange(1, 1, 1, def.headers.length).getValues()[0] : [];
  if (first.join("|") !== def.headers.join("|")) {
    var firstEmpty = first.every(function (x) {
      return x === "" || x === null;
    });
    if (hasRows && !firstEmpty) sheet.insertRowBefore(1);
    sheet.getRange(1, 1, 1, def.headers.length).setValues([def.headers]).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/** Borra las filas de ese mes y escribe las nuevas: repetir no duplica. */
function writeMonth_(ss, def, mes, rows) {
  var sheet = tab_(ss, def);
  var last = sheet.getLastRow();
  if (last > 1) {
    var meses = sheet.getRange(2, 1, last - 1, 1).getDisplayValues();
    for (var i = meses.length - 1; i >= 0; i--) {
      if (meses[i][0] === mes) sheet.deleteRow(i + 2);
    }
  }
  if (!rows.length) return;
  // "'" para que Sheets guarde "2026-11" como texto y no como fecha
  var safe = rows.map(function (r) {
    return ["'" + r[0]].concat(r.slice(1));
  });
  sheet.getRange(sheet.getLastRow() + 1, 1, safe.length, safe[0].length).setValues(safe);
}

/* ------------------------------------------------------------------ */
/* Utilidades                                                          */
/* ------------------------------------------------------------------ */

function fmt_(date) {
  return Utilities.formatDate(date, Session.getScriptTimeZone(), "yyyy-MM-dd");
}

function round_(n, decimals) {
  var f = Math.pow(10, decimals);
  return Math.round(Number(n) * f) / f;
}

function sum_(rows, metricIndex) {
  return rows.reduce(function (acc, r) {
    return acc + (r.m[metricIndex] || 0);
  }, 0);
}
