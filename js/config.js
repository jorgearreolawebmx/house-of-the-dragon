/* =====================================================================
   CONFIGURACIÓN DE LA INVITACIÓN — DANIELA & MAURICIO
   Todos los datos editables están aquí. No hace falta tocar app.js.
   Lo marcado con «provisional: true» o «(provisional)» debe sustituirse.
   ===================================================================== */
window.INVITACION = {
  novios: {
    ella: 'Daniela',
    el: 'Mauricio',
    iniciales: 'D & M',
    lema: 'Dos casas, un solo fuego',
  },

  /* Fecha y hora de la ceremonia, con zona horaria (México centro = -06:00). PROVISIONAL */
  evento: {
    fechaISO: '2027-05-15T17:00:00-06:00',
    fechaTexto: 'Sábado 15 de mayo de 2027',
    provisional: true,
    // Lo que aparece al «romper» los tres sellos
    sellos: ['Sábado 15', 'Mayo', '2027'],
  },

  /* Invitación formal (texto dentro del sobre abierto) */
  invitacionFormal: {
    encabezado: 'Por decreto del corazón',
    texto: 'Con la bendición de Dios y de nuestras familias, te convocamos a la unión de nuestras casas y a celebrar el día en que prometeremos caminar juntos para siempre.',
    firma: 'Daniela & Mauricio',
  },

  /* Nuestra historia — fragmentos breves (texto provisional, inventado). Sin fotografías. */
  historia: [
    { titulo: 'Cómo nos conocimos',
      texto: 'Fue en una tarde de lluvia, en una librería del centro. Los dos buscábamos el mismo libro de leyendas antiguas y solo quedaba un ejemplar.' },
    { titulo: 'La primera conversación',
      texto: 'Mauricio propuso compartirlo: «tú lo lees primero y me cuentas el final». Daniela aceptó, con una condición: contárselo en un café.' },
    { titulo: 'El comienzo',
      texto: 'Aquel café se volvió costumbre, y la costumbre, hogar. Entre risas y largas caminatas descubrimos que queríamos escribir nuestra propia historia.' },
    { titulo: 'Un recuerdo especial',
      texto: 'Junto a un río, entre piedras y bosque, el tiempo se detuvo. Ahí supimos que cualquier camino, si es juntos, es el correcto.' },
    { titulo: 'Para siempre',
      texto: 'Hoy decidimos unir nuestras casas y compartir la vida. Y queremos que tú seas testigo de este juramento.' },
  ],

  /* Protocolo de actividades — horarios PROVISIONALES. Los sellos de cera sirven de puntos de la línea. */
  protocolo: [
    { hora: '17:00', titulo: 'Ceremonia religiosa', texto: 'Juramento sagrado ante el altar.' },
    { hora: '18:30', titulo: 'Recepción de invitados', texto: 'Se abren las puertas del castillo.' },
    { hora: '19:00', titulo: 'Cóctel de bienvenida', texto: 'Vino especiado al caer la tarde.' },
    { hora: '20:00', titulo: 'Entrada de los novios', texto: 'Los nuevos señores llegan al salón.' },
    { hora: '20:20', titulo: 'Brindis', texto: 'Alzamos las copas por dos casas.' },
    { hora: '20:40', titulo: 'Banquete', texto: 'Un festín digno de la realeza.' },
    { hora: '22:00', titulo: 'Primer baile', texto: 'El primer vals como esposos.' },
    { hora: '22:30', titulo: 'Celebración', texto: 'Sorpresas y momentos inolvidables.' },
    { hora: '23:00', titulo: 'Fiesta', texto: 'Que arda la pista hasta el alba.' },
    { hora: '03:00', titulo: 'Despedida', texto: 'Los dragones vuelan a casa.' },
  ],

  /* Ubicaciones — nombres y direcciones FICTICIOS / PROVISIONALES.
     mapa: pega aquí el enlace real de Google Maps. Si se deja vacío, el botón
     abre una búsqueda de la dirección en Google Maps (no es una ubicación verificada). */
  ubicaciones: [
    { tipo: 'Ceremonia religiosa', nombre: 'Catedral de los Siete Altares', direccion: 'Calle del Septo 100, Centro Histórico',
      hora: '17:00 h', imagen: 'assets/img/catedral.webp', mapa: '', provisional: true },
    { tipo: 'Recepción', nombre: 'Castillo Rocadragón', direccion: 'Camino del Acantilado km 7',
      hora: '18:30 h', imagen: 'assets/img/rocadragon.webp', mapa: '', provisional: true },
  ],

  vestimenta: {
    titulo: 'Formal · Estilo medieval',
    texto: 'Asiste con atuendo formal. El color blanco está reservado exclusivamente para la novia.',
  },

  /* Galería: agrega o quita fotos aquí. «mini» se usa en el carrusel y «full» al ampliar. */
  galeria: [
    'img-2302', 'img-2138', 'img-2392', 'img-1912', 'img-2183', 'img-2516', 'img-1877',
    '085a1853', 'img-2467', 'img-1942', 'img-1874', '085a1892', '085a1848-2',
  ].map(function (id) { return { mini: 'assets/fotos/mini/' + id + '.webp', full: 'assets/fotos/' + id + '.webp' }; }),

  /* Fondo de la galería infinita (una de las fotografías) */
  galeriaFondo: 'assets/fotos/img-2392.webp',

  /* Mesa de regalos — enlaces PROVISIONALES (vacíos = muestra aviso «se publicará pronto») */
  regalos: {
    intro: 'Tu presencia es el tesoro más valioso de nuestra boda. Si además deseas honrarnos con un obsequio, aquí te dejamos algunas opciones.',
    opciones: [
      { titulo: 'Amazon', detalle: 'La mesa de regalos en Amazon se publicará próximamente.', url: '', provisional: true },
      { titulo: 'Liverpool', detalle: 'El número de evento de Liverpool se compartirá próximamente.', url: '', provisional: true },
      { titulo: 'Efectivo', detalle: 'Habrá un cofre para sobres el día del evento. Si prefieres transferencia, los datos bancarios se compartirán más adelante.', url: '', provisional: true },
    ],
  },

  /* Confirmación por WhatsApp */
  rsvp: {
    telefono: '529613805924', // +52 961 380 5924 (código de país sin «+»)
    fechaLimite: 'Confirma antes del 15 de abril de 2027 (provisional)',
    mensajeSi: 'Hola, Daniela y Mauricio. ¡Con mucho gusto confirmo mi asistencia a su boda!',
    mensajeNo: 'Hola, Daniela y Mauricio. Muchas gracias por la invitación. Lamentablemente no podré acompañarlos en este día tan especial. Les deseo toda la felicidad del mundo.',
  },

  musica: {
    archivo: 'assets/media/musica-rhaenyra.mp3', // tramo 0:53–2:02 de «Rhaenyra Returns»
    volumen: 0.6,
  },

  /* Sección de la cámara: comparte tus fotos con un hashtag (PROVISIONAL) */
  fotosInvitados: {
    titulo: 'Comparte tus recuerdos',
    texto: 'El día de la boda, publica tus fotos y videos con nuestra etiqueta para reunir todos los momentos de la celebración.',
    hashtag: '#DanielaYMauricio2027',
  },

  cierre: {
    titulo: '¡Gracias!',
    texto: 'Por ser parte de esta historia. Te esperamos para escribir juntos este nuevo capítulo.',
  },
};
