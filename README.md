# Daniela & Mauricio · House of the Dragon

Invitación digital de boda inspirada en la Casa Targaryen.

**Ver en línea:** https://jorgearreolawebmx.github.io/house-of-the-dragon/

## Cómo cambiar los datos
Todo lo editable está en **`js/config.js`**: nombres, fecha y hora (con zona horaria),
textos del sobre, historia, protocolo, ubicaciones y enlaces de Google Maps, galería,
mesa de regalos (Amazon, Liverpool, efectivo), WhatsApp y mensajes de confirmación,
hashtag, música y texto final. Los datos marcados como provisionales deben sustituirse.

Después de editar, sube el número `?v=` en `index.html` para que los teléfonos no usen la versión vieja.

## Estructura
- `index.html` — estructura de la página.
- `css/estilos.css` — diseño (acomodo basado en la exportación original de Weddit Studio).
- `js/config.js` — datos de la invitación.
- `js/app.js` — sobre, música, cuenta regresiva, sellos, galería, RSVP, partículas.
- `vendor/` — motor de la galería infinita (se descarga solo al abrirla).
- `assets/img/` — recursos gráficos en WebP · `assets/fotos/` (y `mini/`) — fotografías · `assets/media/` — sobre, fondo y música.

## Pruebas rápidas
- `index.html?vista=invitacion` entra directo a la invitación (sin sobre).

## Agregar fotos
Coloca `nombre.webp` en `assets/fotos/` (máx. 1600 px) y una copia de ~820 px en `assets/fotos/mini/`,
y añade `'nombre'` a la lista `galeria` de `js/config.js`.

## Tipografía «Cassiodore Fraktura»
El título «¡Gracias!» usa *Cassiodore Fraktura* de Charles Boisart (DaFont, licencia **Donationware**),
convertida a WOFF2 en `assets/fuentes/`. La fuente no trae dibujado el «¡», así que se compone girando su «!».
Por ser donationware, el autor pide una donación voluntaria; para uso comercial conviene contactarlo:
https://www.dafont.com/cassiodore-fraktura.font
