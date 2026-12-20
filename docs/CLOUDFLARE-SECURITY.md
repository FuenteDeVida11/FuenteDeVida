# Seguridad con Cloudflare delante de GitHub Pages

Esta configuración no modifica GitHub Pages por sí sola. Debe aplicarse después
de conectar el dominio a una cuenta de Cloudflare que esté bajo control directo
de Fuente de Vida.

## Configuración de respuesta

Crear una regla **Response Header Transform Rule** para todas las solicitudes a
`fuentedevidawi.com` y `www.fuentedevidawi.com`, con estos encabezados:

```http
Content-Security-Policy: default-src 'self'; script-src 'self' https://cdn.jsdelivr.net https://www.googletagmanager.com https://unpkg.com https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com https://fonts.googleapis.com https://unpkg.com; font-src 'self' https://cdnjs.cloudflare.com https://fonts.gstatic.com; img-src 'self' data: https://img.youtube.com https://*.tile.openstreetmap.org https://www.googletagmanager.com; media-src 'self' data: https://fuentedevidawi.com; frame-src https://www.youtube.com https://www.youtube-nocookie.com https://www.google.com https://challenges.cloudflare.com; connect-src 'self' https://biblia-api.qhar.in https://cdn.jsdelivr.net https://api.emailjs.com https://script.google.com https://script.googleusercontent.com https://www.google-analytics.com https://*.google-analytics.com https://analytics.google.com https://stats.g.doubleclick.net; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests
Permissions-Policy: accelerometer=(), ambient-light-sensor=(), camera=(), display-capture=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()
Referrer-Policy: strict-origin-when-cross-origin
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

No habilitar `Cross-Origin-Embedder-Policy` ni
`Cross-Origin-Opener-Policy: same-origin` hasta validar los embeds de YouTube,
Google Maps, Leaflet y EmailJS.

## Orden de despliegue

1. Verificar que `https://fuentedevidawi.com` y el subdominio `www` funcionan.
2. Activar SSL/TLS `Full (strict)`; no usar `Flexible`.
3. Mantener los registros DNS existentes como proxy.
4. Crear la regla de encabezados.
5. Probar todas las páginas, formularios, mapas, videos, transcripciones y
   Analytics desde una ventana privada.
6. Revisar la consola por errores CSP durante 24 horas.
7. Activar HSTS solamente después de confirmar que todos los subdominios
   necesarios ofrecen HTTPS válido.

## Verificaciones obligatorias

- GitHub Pages sigue resolviendo por HTTPS.
- El formulario muestra éxito/error controlado sin revelar datos técnicos.
- YouTube y Google Maps se muestran correctamente.
- Leaflet puede obtener tiles.
- La API bíblica permite consultas.
- El menú, idioma y Analytics funcionan.
- No aparecen bloqueos `Content-Security-Policy` en la consola.

## Monitoreo

Activar alertas de Cloudflare para:

- cambios de DNS;
- cambio de nameservers o titularidad;
- incremento anormal de respuestas 4xx/5xx;
- picos de tráfico o peticiones al formulario;
- firewall/certificado deshabilitado.
