# Resumen mensual (Google Analytics + Search Console + formulario)

Un Apps Script junta cada mes **solo números** en una hoja de cálculo aparte.
Esa hoja se comparte (como lector) con la cuenta que usa Claude, para pedirle
el resumen y el análisis del mes.

```
Google Analytics ─┐
Search Console ───┼─► Apps Script (día 3 de cada mes) ─► "Resumen mensual – Fuente de Vida"
Hoja Visitantes ──┘                                       (sin nombres, correos ni teléfonos)
```

| Archivo | Qué es |
| --- | --- |
| [google-apps-script/resumen-mensual.gs](../google-apps-script/resumen-mensual.gs) | Código (va en `Code.gs`) |
| [google-apps-script/resumen-mensual.appsscript.json](../google-apps-script/resumen-mensual.appsscript.json) | Manifiesto con permisos (va en `appsscript.json`) |

> **Copia con Ctrl + C, nunca con Ctrl + X**, para no vaciar los archivos del repositorio.

---

## 1. Hoja nueva (separada de la de visitantes)

En una ventana privada, con **solo** la cuenta `proyeccionfdv@gmail.com`:

1. <https://sheets.new> → nombre: **Resumen mensual – Fuente de Vida**.
2. **Extensions → Apps Script** → nombre del proyecto: **Resumen mensual**.

## 2. Pegar el manifiesto y el código

1. **⚙ Project Settings** → marca **Show "appsscript.json" manifest file in editor**.
2. Vuelve al editor **< >**. Abre **appsscript.json** → Ctrl + A → pega
   `resumen-mensual.appsscript.json` → Ctrl + S.
3. Abre **Code.gs** → Ctrl + A → pega `resumen-mensual.gs` → Ctrl + S.

El manifiesto ya activa el servicio de Google Analytics y fija la zona horaria
`America/Chicago`.

## 3. Propiedades del script

**⚙ Project Settings → Script Properties → Add script property**:

| Propiedad | Dónde se obtiene |
| --- | --- |
| `GA4_PROPERTY_ID` | Google Analytics → **Admin → Property details** → *Property ID* (solo números, p. ej. `412345678`). No es el `G-71PNQ7G8RJ`. |
| `VISITAS_SHEET_ID` | La dirección completa de la hoja **Registro de visitas** (copiada de la barra de direcciones). También acepta solo el ID. |
| `GSC_SITE_URL` (opcional) | Search Console, selector de propiedad arriba a la izquierda: si dice **fuentedevidawi.com** usa `sc-domain:fuentedevidawi.com`; si dice **https://fuentedevidawi.com/** usa eso tal cual. |

## 4. Probar

1. Función **probarConexiones** → **▶ Run** → autoriza (igual que con el
   formulario: *Advanced → Go to … (unsafe)* → **Select all** → *Continue*).
2. El log debe mostrar:

```
✅ Google Analytics: N usuarios en 28 días.
✅ Search Console: N clics en 28 días.
✅ Hoja de visitas: N registros en total.
```

| Si sale | Qué hacer |
| --- | --- |
| `❌ Google Analytics: ... permission` | El `GA4_PROPERTY_ID` no es correcto o la cuenta no tiene acceso a esa propiedad |
| `❌ Search Console: HTTP 403 ... has not been used in project` | Google pide un proyecto de Google Cloud propio. Opción simple: borra `GSC_SITE_URL` y el resumen sigue sin Search Console. |
| `❌ Search Console: HTTP 403 ... sufficient permission` | `GSC_SITE_URL` no coincide exactamente con la propiedad |
| `❌ Hoja de visitas` | `VISITAS_SHEET_ID` mal copiado |

## 5. Llenar el historial y programarlo

1. Función **generarHistorial** → **▶ Run**. Llena los últimos 12 meses
   (tarda 1–2 minutos).
2. Función **instalarDisparador** → **▶ Run**. Desde ahora corre solo el
   **día 3 de cada mes a las 7 a. m.** (Search Console tarda 2–3 días en tener
   los datos completos).

Cualquier función se puede volver a ejecutar: un mes repetido se reemplaza, no
se duplica.

## 6. Compartir con Claude

**Share** → agrega el correo de la cuenta conectada a Google Sheets en
claude.ai (Settings → Connectors) → rol **Viewer** → desmarca *Notify*.

Solo esta hoja. La hoja **Registro de visitas** no se comparte.

Cada mes: *"haz el resumen de enero"*.

## Qué contiene la hoja

| Pestaña | Contenido por mes |
| --- | --- |
| **Mensual** | Usuarios, nuevos, sesiones, vistas, duración, interacción, % celular, registros del formulario (total, 12:00, 5:30, inglés), clics/apariciones/CTR/posición en Google, notas de errores |
| **Páginas** | 10 páginas más vistas |
| **Fuentes** | 10 fuentes de tráfico (Google, Facebook, directo…) |
| **Idioma del navegador** | Idiomas de los visitantes |
| **Búsquedas Google** | 10 búsquedas que más traen gente (Search Console) |
| **Seguimiento visitas** | Registros del mes por *Estado* (Nuevo, Contactado, Regresó…) |

Notas:
- GA4 solo cuenta a quien acepta el aviso de privacidad, así que sus números
  son menores que las visitas reales.
- Si una fuente falla, el mes se guarda igual con lo demás y el error queda en
  la columna **Notas**.
