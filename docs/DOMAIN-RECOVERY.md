# Verificación y recuperación del dominio

## Propiedad y control

Antes de realizar cambios, confirmar quién controla:

- registrador y bloqueo del dominio;
- cuenta de Squarespace/DNS;
- cuenta Cloudflare si se usa;
- repositorio que despliega producción;
- organización y usuario con acceso a GitHub Pages;
- cuenta y buzón de EmailJS.

La revisión indicó que la producción pública parece asociada a
`FuenteDeVida11/FuenteDeVida`, mientras este checkout usa otro origen remoto.
No asumir que publicar aquí actualiza el sitio de producción.

## Protección preventiva

### GitHub

1. En la cuenta propietaria, abrir **Settings > Pages > Verified domains**.
2. Agregar `fuentedevidawi.com`.
3. Crear en DNS el registro TXT `_github-pages-challenge-<usuario>` con el valor
   que GitHub genere.
4. Completar la verificación desde GitHub.
5. Confirmar que el dominio personalizado continúa ligado al repositorio
   correcto.
6. Activar MFA o passkeys para todas las cuentas con acceso administrativo.
7. Proteger `main`: revisión obligatoria, bloquear force-push y requerir el
   workflow de validación.
8. Revisar trimestralmente colaboradores, tokens y despliegues.

### Registrador/Squarespace

1. Activar MFA/passkeys en la cuenta propietaria.
2. Habilitar bloqueo de dominio y bloqueo de transferencia.
3. Verificar que el correo de recuperación pertenece a la organización.
4. Guardar dos códigos/llaves de recuperación en ubicaciones separadas.
5. Conservar exportación de zona DNS y capturas de los registros correctos.

### EmailJS

1. Restringir orígenes permitidos a `https://fuentedevidawi.com` y, si hace
   falta, el subdominio `www`.
2. Activar CAPTCHA y rate limiting si están disponibles.
3. Activar MFA para EmailJS y el buzón receptor.
4. Rotar la clave pública si aparece abuso persistente.
5. Revisar periódicamente logs, plantillas y correos entregados.

## Señales de compromiso

Revisar inmediatamente si aparece alguno:

- DNS apunta a servidores o registros no aprobados;
- el certificado HTTPS cambia de forma inesperada;
- GitHub muestra otro repositorio como origen;
- visitantes ven contenido distinto o redirecciones;
- aparece una pantalla de GitHub Pages no publicada;
- EmailJS, Google Analytics o enlaces de donación cambian;
- registros TXT `github-pages-challenge` desaparecen;
- administradores reciben avisos de cambios de correo, contraseña o MFA.

## Respuesta ante posible secuestro

1. No publicar avisos sensibles desde la cuenta posiblemente comprometida.
2. Desde una red/equipo confiable, bloquear la sesión en GitHub, Squarespace,
   Cloudflare y EmailJS.
3. Rotar contraseñas y revocar sesiones, PAT, claves de despliegue y aplicaciones
   OAuth.
4. Confirmar/añadir el registro TXT de verificación de GitHub Pages.
5. Restaurar la zona DNS desde una copia conocida y revisar A/AAAA/CNAME/TXT.
6. Confirmar el repositorio, rama y dominio personalizado en GitHub Pages.
7. Volver a desplegar únicamente desde una rama protegida con cambios revisados.
8. Activar el dominio en modo restringido o retirar temporalmente registros
   inválidos si no se puede recuperar la cuenta.
9. Notificar al registrador/hosting con prueba de titularidad.
10. Revisar cambios de los últimos 30 días y conservar registros/evidencia.
11. Comunicar a visitantes solo después de restaurar HTTPS y verificar el
    contenido de varias páginas.

## Recuperación mínima documentada

Mantener fuera del repositorio:

- exportación actual de DNS;
- lista de propietarios y correos de recuperación;
- cuenta autorizada de GitHub y repositorio de producción;
- códigos de recuperación MFA;
- contactos del registrador, hosting y EmailJS;
- fecha de la última prueba de recuperación.

Nunca guardar códigos MFA, contraseñas, tokens ni exportaciones privadas dentro
del repositorio público.
