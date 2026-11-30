# Revisión de traducciones (ES ↔ EN)

Este documento solo lista **propuestas**. No se ha cambiado ningún texto del sitio.
Los diccionarios están en `js/translations*.js`. Para aplicar una propuesta, edita la clave indicada en el bloque `en` (o `es`) de ese archivo.

Nivel de riesgo: 🔴 confirmar con el pastor · 🟡 decisión editorial · 🟢 mejora menor.

## 1. Navegación

| Riesgo | Clave | Español | Inglés actual | Sugerencia |
|---|---|---|---|---|
| 🟡 | `nav.donate` | Donaciones | Give | Se mantiene **Give** (es lo más usado en iglesias de EE. UU.). Alternativas: "Giving" o "Donate". Si se quiere ser literal, "Donate". |
| 🟡 | `nav.history` | Historia | Our Story | Se mantiene **Our Story** (más cálido que "History"). Alternativa: "Our History". |
| 🟢 | `nav.leadership` | Liderazgo | Leadership | Correcto. Alternativa más cercana: "Our Leaders". |
| 🟢 | `nav.beliefs` | Creencias | Beliefs | Correcto. Alternativa: "What We Believe" (ya se usa en el menú, `menu.beliefs`). Conviene unificar: o "Beliefs" en ambos o "What We Believe" en ambos. |
| 🟡 | `nav.sermons` | Sermones | Sermons | Se mantiene **Sermons**. Alternativa más actual: "Messages". |
| 🟢 | `menu.sermon` | Último Sermón | Latest Sermon | Correcto. |

## 2. Denominación (confirmar con el pastor)

| Riesgo | Clave | Español | Inglés actual | Sugerencia |
|---|---|---|---|---|
| 🔴 | `footer.copyright` | Iglesia Apostólica de la Fe en Cristo Jesús | Apostolic Church of the Faith in Christ Jesus | **Confirmar el nombre oficial en inglés.** Opciones: (a) dejar el nombre en español sin traducir; (b) usar el nombre oficial en inglés de la organización, si existe (por ejemplo, la "Apostolic Assembly of the Faith in Christ Jesus" usa "Assembly", no "Church"); (c) mantener la traducción actual y añadir el nombre en español entre paréntesis. |
| 🔴 | `creencias.intro` | Somos parte de la Iglesia Apostólica de la Fe en Cristo Jesús… movimiento apostólico pentecostal. | We are part of the Apostolic Church of the Faith in Christ Jesus… Apostolic Pentecostal movement. | Mismo nombre que arriba. Cualquiera que sea la decisión, debe quedar igual en `footer.copyright` y `creencias.intro`. "Apostolic Pentecostal movement" es correcto; confirmar si prefieren "Oneness Pentecostal". |

## 3. Textos pastorales largos

| Riesgo | Clave | Español | Inglés actual | Sugerencia |
|---|---|---|---|---|
| 🟡 | `about.text` | Somos un grupo de personas redimidos por el amor de JESUCRISTO, dispuestos a servir con amor y pasión para la gloria de Dios. | We are a family of people redeemed by the love of JESUS CHRIST, ready to serve with love and passion for the glory of God. | Inglés correcto. El español tiene una concordancia ("grupo de personas **redimidos**" → "redimidas") que conviene corregir en HTML y en diccionario. En inglés se puede suavizar: "We are a family of people redeemed by the love of Jesus Christ, eager to serve with love and passion for the glory of God." |
| 🟢 | `about.welcome` | ¡Bienvenidos a Fuente de Vida! | Welcome to Fuente de Vida! | Correcto. Alternativa más cálida: "Welcome home to Fuente de Vida!" |
| 🟡 | `visitas.intro` | Nos alegra que estés interesado en visitarnos… | We’re so glad you’re thinking of visiting us! Register here so we can welcome you and get ready to receive you. | "get ready to receive you" suena algo formal. Sugerencia: "We’re so glad you’re thinking of visiting us! Let us know you’re coming so we can welcome you and have a seat saved for you." |
| 🟢 | `cta.text` | Las puertas están abiertas para ti y tu familia. Ven tal como eres y vive una experiencia con Dios. | The doors are open to you and your family. Come as you are and experience God with us. | Correcto y cálido. |
| 🟡 | `creencias.lead` | …Aquí en Fuente De Vida nos guiamos… | …Here at Fuente De Vida, we are guided… | Escribir "Fuente de Vida" con "de" en minúscula, en ES y EN, como en el resto del sitio. |
| 🔴 | `creencias.salvation.text` | Creemos que la salvación se recibe a través del bautismo en agua en el nombre de Jesucristo… | We believe salvation is received through baptism in water in the name of Jesus Christ… | **Contenido doctrinal.** Que el pastor confirme que la redacción en inglés expresa exactamente la postura de la iglesia. |
| 🔴 | `creencias.baptism.text`, `creencias.spirit.text`, `creencias.god.text` | (bautismo, Espíritu Santo, un solo Dios) | (equivalentes en inglés) | Igual: revisión doctrinal por el pastor. |
| 🟡 | `creencias.mission.text` | …rescatar almas para el reino de Dios. | …rescue souls for the kingdom of God. | Se entiende bien. Alternativa más habitual en inglés: "reach lost souls for the kingdom of God". |

## 4. Mensajes del formulario

| Riesgo | Clave | Español | Inglés actual | Sugerencia |
|---|---|---|---|---|
| 🟢 | `visitas.submit` | Registrarme | Sign Me Up | Alternativa más neutra: "Register". |
| 🟢 | `visitas.errRequired` | Por favor completa los campos obligatorios. | Please fill in the required fields. | Correcto. |
| 🟡 | `visitas.errTime` | Selecciona la hora en la que asistirás. | Please choose the service you’ll attend. | Correcto (en inglés se habla de "servicio"). Mantener. |
| 🟢 | `visitas.errEmail` | Ingresa un correo electrónico válido. | Please enter a valid email address. | Correcto. |
| 🟢 | `visitas.errOffline` | No estás conectado a internet… | You’re not connected to the internet. Please try again when you’re back online. | Correcto. |
| 🟢 | `visitas.success` | ¡Registro enviado correctamente! Te esperamos. | Registration sent! We look forward to seeing you. | Alternativa más cálida: "Thank you for registering! We can’t wait to see you." |
| 🟢 | `visitas.error` | Error al enviar. Intenta de nuevo o contáctanos directamente. | Something went wrong. Please try again or contact us directly. | Correcto. |
| 🟢 | `visitas.cooldown` | Ya enviaste el formulario. Espera {seconds} segundos… | You already submitted the form. Please wait {seconds} seconds before trying again. | Correcto. |
| 🟢 | `visitas.errBlocked` | El servicio de correo bloqueó el envío desde este entorno. | The email service blocked the request from this environment. | Mensaje técnico que solo aparece al abrir el sitio fuera de un servidor web. Sin cambios. |

## 5. Mensajes del buscador bíblico

| Riesgo | Clave | Español | Inglés actual | Sugerencia |
|---|---|---|---|---|
| 🟢 | `biblia.intro` | Lee la Palabra de Dios en diferentes versiones. | Read God’s Word in different versions. | Correcto. |
| 🟡 | `biblia.errInvalidRef` | No pude entender la referencia. Intenta algo como 'Juan 3 16' o 'Juan 3:16'. | We couldn't understand that reference. Try something like 'John 3 16' or 'John 3:16'. | Usa comilla recta `'` y las demás cadenas usan `’`. Unificar a `’`. En inglés conviene un ejemplo con libro en inglés (ya es así). |
| 🟢 | `biblia.errTimeout` | La búsqueda tardó demasiado. Verifica tu conexión e intenta de nuevo. | The search took too long. Please check your connection and try again. | Correcto. |
| 🟢 | `biblia.errFetch` | No se pudo obtener el pasaje. Verifica la escritura o inténtalo más tarde. | We couldn’t retrieve the passage. Please check the spelling or try again later. | Correcto. |

## 6. Terminología de células

| Riesgo | Clave | Español | Inglés actual | Sugerencia |
|---|---|---|---|---|
| 🟡 | `celulas.red.guinda` y claves `liderazgo-page.youth.*` | Red Guinda | **Burgundy Network** | Se eligió "Burgundy" porque el color del sitio (#7B2D3E) es un rojo vino, no un marrón rojizo. Se usa en las páginas de células, el mapa y la página de liderazgo. Alternativa: "Maroon". |
