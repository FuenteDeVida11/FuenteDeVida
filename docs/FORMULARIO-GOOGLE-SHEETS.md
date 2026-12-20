# Formulario de visitas → Google Sheets (+ Turnstile + Looker Studio)

Esta guía conecta el formulario "Planifica tu visita" de la página principal con
una hoja de Google Sheets, agrega protección anti-bots con Cloudflare Turnstile y
arma un tablero en Looker Studio.

```
Formulario del sitio ──► Apps Script ──► Hoja "Visitantes" ──► Looker Studio
 (js/visit-form.js)          │
                             └──► correo de aviso al equipo
```

**Mientras no completes el paso 5, el sitio sigue funcionando igual que antes
(solo EmailJS).** Puedes hacer los pasos con calma.

Archivos involucrados:

| Archivo | Qué es |
| --- | --- |
| [google-apps-script/formulario-visitas.gs](../google-apps-script/formulario-visitas.gs) | Código que se pega en Apps Script. No lo usa el sitio directamente. |
| [js/visit-form.js](../js/visit-form.js) | Formulario. Arriba tiene el bloque `CONFIG` con las 3 opciones. |
| [index.html](../index.html) | CSP ya permite `script.google.com`, `script.googleusercontent.com` y `challenges.cloudflare.com`. |

---

## 1. Cuenta de Google de la iglesia

Usa una cuenta **de la iglesia** (no personal), por ejemplo
`fuentedevida.registros@gmail.com` o, mejor, una cuenta de Google Workspace.
Si la persona que lo configura deja la iglesia, los datos y el formulario no se
pierden.

> Si la iglesia es una 501(c)(3), puede pedir **Google for Nonprofits**
> (Workspace gratis, correos `@fuentedevidawi.com` y más cuota de correos).

## 2. Crear la hoja y el script

1. Con esa cuenta, crea una hoja nueva en <https://sheets.new> y llámala
   **"Registro de visitas – Fuente de Vida"**.
2. Menú **Extensiones → Apps Script**.
3. Borra el contenido de `Código.gs` y pega todo
   [formulario-visitas.gs](../google-apps-script/formulario-visitas.gs).
   Guarda (💾).
4. En la barra de arriba elige la función **`configurar`** y pulsa **▶ Ejecutar**.
   - Google pedirá permisos: **Revisar permisos → elige la cuenta → Configuración
     avanzada → Ir a (proyecto) → Permitir**. Es normal: el script es tuyo.
   - Al terminar, la hoja tendrá una pestaña **Visitantes** con encabezados y la
     columna **Estado** con lista desplegable.

## 3. Propiedades del script (correo de aviso)

En Apps Script: **⚙ Configuración del proyecto → Propiedades del script →
Agregar propiedad**:

| Propiedad | Valor | Obligatoria |
| --- | --- | --- |
| `NOTIFY_EMAIL` | Correo(s) que reciben el aviso, separados por coma | Opcional |
| `TURNSTILE_SECRET` | Clave **secreta** de Turnstile (paso 6) | Agrégala en el paso 6 |

> Las claves secretas van **solo aquí**, nunca en el código del sitio ni en GitHub.

## 4. Publicar como aplicación web

1. **Implementar → Nueva implementación → ⚙ → Aplicación web**.
2. Descripción: `v1`.
3. **Ejecutar como: Yo** (la cuenta de la iglesia).
4. **Quién tiene acceso: Cualquier persona** ⚠️ *No* "Cualquier persona con
   cuenta de Google": con esa opción el formulario falla para casi todos.
5. **Implementar** y copia la **URL de la aplicación web** (termina en `/exec`).

**Prueba 1:** abre esa URL en el navegador. Debe mostrar:

```json
{"ok":true,"service":"formulario-visitas"}
```

**Prueba 2:** envía un registro de prueba (Git Bash o Terminal). Cambia la URL:

```bash
curl -L -H "Content-Type: text/plain;charset=utf-8" \
  -d '{"nombre":"Prueba","invitado":"Equipo web","email":"prueba@example.com","telefono":"","horario":"Mañana 12:00 pm (Bilingüe)","idioma":"es","website":""}' \
  "https://script.google.com/macros/s/XXXXXXXX/exec"
```

Debe responder `{"ok":true}` y aparecer una fila en la hoja (y el correo de aviso
si configuraste `NOTIFY_EMAIL`). Borra la fila de prueba después.

> **Windows:** la terminal puede dañar la "ñ" y la "ü" de `Mañana ... (Bilingüe)`
> y el script responde `invalid`. Si pasa, usa el horario
> `"Tarde 5:30 pm (Espa\u00f1ol)"` escrito así (con `\u00f1`), o prueba
> directamente desde el formulario del sitio.

| Respuesta | Significa |
| --- | --- |
| `{"ok":true}` | Funciona |
| `{"ok":false,"error":"invalid"}` | Algún dato no cumple (p. ej. el horario no coincide exactamente) |
| `{"ok":false,"error":"rate"}` | Ya se usó ese correo hace menos de 10 min: usa otro |
| `{"ok":false,"error":"captcha"}` | `TURNSTILE_SECRET` está configurado; con curl no hay token. Normal. |
| Página HTML de inicio de sesión de Google | El acceso no quedó en "Cualquier persona" |

## 5. Conectar el sitio (modo transición)

En [js/visit-form.js](../js/visit-form.js), bloque `CONFIG`:

```js
var CONFIG = {
  sheetsEndpoint: "https://script.google.com/macros/s/XXXXXXXX/exec",
  turnstileSiteKey: "",   // paso 6
  useEmailJs: true,       // se siguen recibiendo los correos de EmailJS
};
```

Publica el sitio y haz un registro real desde `https://fuentedevidawi.com`.
Debe llegar **a la hoja y por EmailJS**.

Durante la transición:
- Si la hoja falla (sin conexión, error de Google), el registro **igual llega
  por EmailJS**: no se pierden visitantes.
- Si la hoja rechaza por un motivo que la persona puede corregir (datos
  inválidos, correo repetido, verificación fallida), se muestra el error y no se
  envía por EmailJS.

## 6. Cloudflare Turnstile (anti-bots)

No necesita que el dominio esté en Cloudflare.

1. Crea una cuenta gratis en <https://dash.cloudflare.com> con el correo de la
   iglesia.
2. **Turnstile → Add widget**:
   - Nombre: `Formulario de visitas`
   - Hostnames: `fuentedevidawi.com` y `www.fuentedevidawi.com`
     (y `localhost` si vas a probar en tu computadora)
   - Widget mode: **Managed**
3. Copia las dos claves:
   - **Site key** (pública) → `turnstileSiteKey` en `js/visit-form.js`.
   - **Secret key** → propiedad `TURNSTILE_SECRET` del Apps Script (paso 3).
4. Publica el sitio y prueba de nuevo.

El widget es casi siempre **invisible**: solo aparece si Cloudflare necesita que
la persona marque una casilla.

> **Para probar sin las claves reales**, Cloudflare ofrece claves de prueba que
> siempre aprueban: site key `1x00000000000000000000AA` y secret
> `1x0000000000000000000000000000000AA`. No las dejes en producción.

**Orden recomendado:** pon primero la `turnstileSiteKey` en el sitio y publícalo;
**después** agrega `TURNSTILE_SECRET` en Apps Script. Al revés, el script
rechazaría todos los registros con "captcha" mientras el sitio todavía no envía
token, y los visitantes verían un error.

## 7. Terminar la transición

Después de 2–3 semanas, compara los correos de EmailJS con las filas de la hoja.
Si coinciden:

1. En `js/visit-form.js` cambia `useEmailJs: false`.
2. (Opcional) Quita de `index.html` el `<script>` de EmailJS y
   `https://api.emailjs.com` del CSP, y menciona solo Google Sheets en
   `html/privacidad.html`.
3. Desde entonces, el aviso por correo lo manda Apps Script (`NOTIFY_EMAIL`).

## 8. Tablero en Looker Studio

1. Entra a <https://lookerstudio.google.com> con la cuenta de la iglesia →
   **Crear → Informe → Google Sheets** → la hoja → pestaña **Visitantes** →
   **Agregar**.
2. Gráficos sugeridos:
   - **Serie temporal**: dimensión `Fecha` (por semana o mes), métrica `Recuento de registros`.
   - **Circular**: `Horario`.
   - **Tabla**: `Invitado por` + recuento, orden descendente (quién invita más).
   - **Circular**: `Idioma`.
   - **Barras**: `Estado` (seguimiento: Nuevo → Contactado → Regresó → En célula).
   - **Control de período** arriba para filtrar por fechas.
3. **Compartir** con el pastor y líderes como **Lector**.

Opcional: **Agregar datos → Google Analytics** para ver las visitas al sitio en
el mismo tablero.

## Seguridad y privacidad

- Comparte la **hoja** solo con personas específicas que dan seguimiento.
  Nunca "Cualquier persona con el enlace".
- El script tiene `@OnlyCurrentDoc`: solo accede a esta hoja, no a todo Drive.
- Todo lo que escribe el visitante se guarda como texto; fórmulas como
  `=IMPORTXML(...)` no se ejecutan.
- Límites anti-spam: el mismo correo una vez cada 10 minutos y un máximo de 30
  registros por hora (constantes al inicio del script).
- Borra registros viejos cuando ya no se necesiten, como dice
  [html/privacidad.html](../html/privacidad.html).

## Cambiar el script después

Si editas el código en Apps Script, **la URL sigue usando la versión anterior**
hasta que publiques una nueva:

**Implementar → Gestionar implementaciones → ✏️ → Versión: Nueva versión →
Implementar.** Así la URL `/exec` no cambia.

(No uses "Nueva implementación": crea una URL distinta.)

## Solución de problemas

| Síntoma | Causa probable |
| --- | --- |
| El formulario dice "Error al enviar" y en la consola aparece un error de CORS | Acceso del script no es "Cualquier persona", o falta publicar una nueva versión |
| Error "Refused to connect" en la consola | Falta un dominio en el CSP de `index.html` |
| Funciona con curl pero no en el sitio | `sheetsEndpoint` mal copiado o sitio no publicado todavía |
| No llega el correo de aviso | `NOTIFY_EMAIL` vacío, revisa spam, o se acabó la cuota diaria (~100 en Gmail) |
| "captcha" en todos los envíos | `TURNSTILE_SECRET` no corresponde a la `turnstileSiteKey`, o falta el hostname en Cloudflare |
| Google Workspace no permite "Cualquier persona" | El administrador debe permitir aplicaciones web públicas de Apps Script |
| Ver errores del script | Apps Script → **Ejecuciones** (menú izquierdo) |
