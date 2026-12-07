/* Daniela & Mauricio · Casa del Dragón — lógica de la invitación.
   Los datos se leen de window.INVITACION (js/config.js). */
(function () {
  'use strict';
  var C = window.INVITACION;
  var $ = function (id) { return document.getElementById(id); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  /* ---------- utilidades ---------- */
  function get(path) { return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, C); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // Textos simples: <x data-cfg="ruta.en.config">
  document.querySelectorAll('[data-cfg]').forEach(function (n) { var v = get(n.dataset.cfg); if (v != null) n.textContent = v; });
  document.title = C.novios.ella + ' & ' + C.novios.el + ' · Nuestra boda';

  /* ---------- contenido generado desde la configuración ---------- */
  C.historia.forEach(function (h) {
    var li = el('li');
    li.innerHTML = '<h3 class="h-titulo">' + esc(h.titulo) + '</h3><p class="h-texto">' + esc(h.texto) + '</p>';
    $('historiaLista').appendChild(li);
  });

  C.protocolo.forEach(function (p) {
    var li = el('li');
    li.innerHTML = '<div class="p-izq"><span class="p-hora">' + esc(p.hora) + '</span><span class="p-titulo">' + esc(p.titulo) + '</span></div>' +
      '<span class="p-sello" aria-hidden="true"></span><p class="p-texto">' + esc(p.texto) + '</p>';
    $('protocoloLista').appendChild(li);
  });

  C.ubicaciones.forEach(function (u, i) {
    var url = u.mapa || ('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(u.nombre + ', ' + u.direccion));
    var d = el('article', 'lugar ' + (i === 0 ? 'ceremonia' : 'recepcion'));
    d.setAttribute('data-revela', 'arriba');
    d.innerHTML = '<img class="lugar-ilustracion" src="' + esc(u.imagen) + '" alt="' + esc(u.nombre) + '" loading="lazy" decoding="async">' +
      '<div class="lugar-placa"><img src="assets/img/placa-volcanica.webp" alt="" width="1000" height="684" loading="lazy">' +
      '<div class="lugar-info"><span class="lugar-tipo">' + esc(u.tipo) + '</span><h3>' + esc(u.nombre) + '</h3>' +
      '<p class="lugar-dir">' + esc(u.direccion) + '</p><p class="lugar-hora">' + esc(u.hora) + '</p></div></div>' +
      '<a class="btn-bronce" href="' + esc(url) + '" target="_blank" rel="noopener">Ver ubicación</a>' +
      (u.provisional ? '<span class="lugar-prov">Nombre y dirección provisionales</span>' : '');
    $('lugaresLista').appendChild(d);
  });

  C.regalos.opciones.forEach(function (r) {
    var b = el('button', 'btn-cuero');
    b.type = 'button';
    b.innerHTML = '<span class="cuero-txt"><b>' + esc(r.titulo) + '</b><small>' + (r.url ? 'Ver opción' : 'Próximamente') + '</small></span>';
    b.addEventListener('click', function () {
      if (r.url) { window.open(r.url, '_blank', 'noopener'); return; }
      $('avisoTitulo').textContent = r.titulo;
      $('avisoTexto').textContent = r.detalle + (r.provisional ? ' (Información provisional.)' : '');
      var dlg = $('aviso');
      if (dlg.showModal) dlg.showModal(); else alert(r.titulo + ': ' + r.detalle);
    });
    $('regalosLista').appendChild(b);
  });

  /* ---------- hashtag para compartir fotos ---------- */
  $('hashtag').addEventListener('click', function () {
    var t = C.fotosInvitados.hashtag, av = $('hashtagAviso');
    var listo = function () { av.textContent = '¡Copiado!'; setTimeout(function () { av.textContent = 'Toca para copiar'; }, 2200); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(listo, function () { av.textContent = t; });
    else av.textContent = t;
  });

  /* ---------- música: un solo reproductor ---------- */
  var musica = $('musica'), musicaBtn = $('musicaBtn'), aviso = $('musicaAviso');
  var musicaQuiere = true, fadeTimer = null;
  musica.src = C.musica.archivo;
  function pintarMusica() {
    var on = !musica.paused;
    musicaBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    musicaBtn.setAttribute('aria-label', on ? 'Silenciar música' : 'Reanudar música');
  }
  function fundir(dest, ms) {
    clearInterval(fadeTimer);
    var ini = musica.volume, t0 = performance.now();
    fadeTimer = setInterval(function () {
      var k = Math.min(1, (performance.now() - t0) / ms);
      musica.volume = Math.max(0, Math.min(1, ini + (dest - ini) * k));
      if (k >= 1) clearInterval(fadeTimer);
    }, 50);
  }
  function tocarMusica(conFundido) {
    musicaQuiere = true;
    if (conFundido) musica.volume = 0.05; else musica.volume = C.musica.volumen;
    var p = musica.play();
    if (p && p.then) {
      p.then(function () { aviso.hidden = true; if (conFundido) fundir(C.musica.volumen, 2500); })
       .catch(function () { aviso.hidden = false; pintarMusica(); });
    }
  }
  musica.addEventListener('play', pintarMusica);
  musica.addEventListener('pause', pintarMusica);
  musicaBtn.addEventListener('click', function () {
    if (musica.paused) tocarMusica(false); else { musicaQuiere = false; musica.pause(); }
  });
  aviso.addEventListener('click', function () { tocarMusica(false); });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (!musica.paused) { musica.pause(); musica.dataset.auto = '1'; } }
    else if (musica.dataset.auto === '1' && musicaQuiere && document.body.classList.contains('abierta')) { musica.dataset.auto = ''; musica.play().catch(function () {}); }
  });

  /* ---------- sobre inicial ---------- */
  var intro = $('intro'), video = $('introVideo'), invitacion = $('invitacion');
  var abriendo = false, abierta = false, timerAbrir = null;
  var DURACION_SOBRE = 3.9; // segundos de video antes de entrar (el sello se rompe y arde)

  function precargarSecundarios() {
    if (precargarSecundarios.hecho) return; precargarSecundarios.hecho = true;
    musica.preload = 'auto';
    var fv = $('fondoVideo');
    var ahorro = navigator.connection && navigator.connection.saveData;
    if (!reduceMotion && !ahorro) fv.src = 'assets/media/fondo.mp4';
  }
  // Después de que el sobre esté visible, se adelanta la descarga de la música.
  window.addEventListener('load', function () { setTimeout(function () { musica.preload = 'auto'; musica.load(); }, 600); });

  function entrar() {
    if (abierta) return;
    abierta = true; abriendo = false; clearTimeout(timerAbrir);
    document.body.classList.add('abierta');
    document.body.classList.remove('en-intro');
    invitacion.inert = false;
    musicaBtn.hidden = false;
    precargarSecundarios();
    var fv = $('fondoVideo'); if (fv.src) fv.play().catch(function () {});
    setTimeout(function () { video.pause(); }, 1200);
    revisarRevelados();
    brasas.iniciar();
  }

  function abrirSobre() {
    if (abriendo || abierta) return;
    abriendo = true;
    tocarMusica(true); // aprovecha el toque del sello para iniciar el audio
    precargarSecundarios();
    if (reduceMotion) { entrar(); return; }
    video.currentTime = 0;
    video.muted = false;
    video.volume = 0.85;
    var p = video.play();
    var fallo = function () { intro.classList.add('ardiendo'); timerAbrir = setTimeout(entrar, 900); };
    if (p && p.then) {
      p.then(function () {
        intro.classList.add('reproduciendo');
        timerAbrir = setTimeout(function () { intro.classList.add('ardiendo'); }, (DURACION_SOBRE - 0.6) * 1000);
        setTimeout(function () { if (abriendo) entrar(); }, DURACION_SOBRE * 1000);
      }).catch(function () {
        video.muted = true; // segundo intento sin sonido
        video.play().then(function () { intro.classList.add('reproduciendo'); setTimeout(entrar, DURACION_SOBRE * 1000); }).catch(fallo);
      });
    } else fallo();
  }
  $('introSello').addEventListener('click', abrirSobre);
  $('introSaltar').addEventListener('click', function (e) {
    e.stopPropagation();
    if (!abriendo) tocarMusica(true);
    entrar();
  });

  // Regreso al sobre sellado (sin animación de cierre)
  function volverAlSobre() {
    document.body.classList.add('sin-transicion');
    abierta = false; abriendo = false; clearTimeout(timerAbrir);
    musica.pause(); clearInterval(fadeTimer); musica.currentTime = 0; aviso.hidden = true;
    video.pause(); video.currentTime = 0;
    intro.classList.remove('reproduciendo', 'ardiendo');
    document.body.classList.remove('abierta');
    document.body.classList.add('en-intro');
    invitacion.inert = true;
    musicaBtn.hidden = true;
    $('fondoVideo').pause();
    brasas.detener();
    window.scrollTo(0, 0);
    document.querySelectorAll('.visible').forEach(function (n) { n.classList.remove('visible'); });
    requestAnimationFrame(function () { requestAnimationFrame(function () { document.body.classList.remove('sin-transicion'); $('introSello').focus({ preventScroll: true }); }); });
  }
  $('selloFinal').addEventListener('click', volverAlSobre);


  /* ---------- cuenta regresiva ---------- */
  var meta = new Date(C.evento.fechaISO).getTime();
  function dos(n) { return n < 10 ? '0' + n : '' + n; }
  function tic() {
    var d = meta - Date.now();
    if (d <= 0) { $('cuentaFin').hidden = false; ['cdDias', 'cdHoras', 'cdMin', 'cdSeg'].forEach(function (i) { $(i).textContent = '00'; }); return false; }
    var s = Math.floor(d / 1000);
    $('cdDias').textContent = Math.floor(s / 86400);
    $('cdHoras').textContent = dos(Math.floor(s % 86400 / 3600));
    $('cdMin').textContent = dos(Math.floor(s % 3600 / 60));
    $('cdSeg').textContent = dos(s % 60);
    return true;
  }
  if (tic()) { var cd = setInterval(function () { if (!tic()) clearInterval(cd); }, 1000); }

  /* ---------- sellos para raspar (fecha) ---------- */
  var selloImg = new Image(); selloImg.src = 'assets/img/sello.webp';
  C.evento.sellos.forEach(function (v) {
    var cel = el('div', 'raspa-celda');
    cel.innerHTML = '<span class="raspa-valor">' + esc(v) + '</span>';
    var cv = document.createElement('canvas');
    cv.setAttribute('role', 'button'); cv.tabIndex = 0; cv.setAttribute('aria-label', 'Raspa el sello para revelar: ' + v);
    cel.appendChild(cv); $('raspaCeldas').appendChild(cel);
    var ctx = cv.getContext('2d'), listo = false, abajo = false, trazos = 0;
    function pintar() {
      var r = cv.getBoundingClientRect(); if (!r.width) return;
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      var s = Math.min(cv.width, cv.height * selloImg.width / selloImg.height);
      var sh = s * selloImg.height / selloImg.width;
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(selloImg, (cv.width - s) / 2, (cv.height - sh) / 2, s, sh);
      listo = true;
    }
    function revelar() { cel.classList.add('revelada'); cv.setAttribute('aria-hidden', 'true'); cv.tabIndex = -1; }
    function raspar(e) {
      if (!listo || cel.classList.contains('revelada')) return;
      var r = cv.getBoundingClientRect(), k = cv.width / r.width;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath(); ctx.arc((e.clientX - r.left) * k, (e.clientY - r.top) * k, cv.width * 0.17, 0, Math.PI * 2); ctx.fill();
      if (++trazos % 5 === 0) medirRaspado();
    }
    function medirRaspado() {
      if (!listo || cel.classList.contains('revelada')) return;
      var d = ctx.getImageData(0, 0, cv.width, cv.height).data, vac = 0, tot = 0;
      for (var i = 3; i < d.length; i += 64) { tot++; if (d[i] < 20) vac++; }
      if (vac / tot > 0.6) revelar();
    }
    cv.addEventListener('pointerdown', function (e) { abajo = true; cv.setPointerCapture(e.pointerId); raspar(e); });
    cv.addEventListener('pointermove', function (e) { if (abajo) raspar(e); });
    cv.addEventListener('pointerup', function () { abajo = false; medirRaspado(); });
    cv.addEventListener('pointercancel', function () { abajo = false; });
    cv.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); revelar(); } });
    if (selloImg.complete) requestAnimationFrame(pintar); else selloImg.addEventListener('load', pintar);
    new ResizeObserver(function () { if (!cel.classList.contains('revelada')) pintar(); }).observe(cv);
  });

  /* ---------- galería infinita ---------- */
  (function galeria() {
    var fotos = C.galeria, n = fotos.length, pista = $('galPista'), ventana = $('galVentana');
    var idx = 0, ancho = 0, auto = null, visible = false;
    // Diapositivas: [clon última] + fotos + [clon primera]. Los clones usan la misma URL (caché, sin descarga doble).
    var orden = [n - 1].concat(fotos.map(function (_, i) { return i; }), [0]);
    var slides = orden.map(function (i) {
      var s = el('div', 'gal-foto'); var im = document.createElement('img');
      im.alt = 'Fotografía ' + (i + 1) + ' de Daniela y Mauricio'; im.decoding = 'async'; im.draggable = false; im.dataset.i = i;
      im.addEventListener('load', function () { im.classList.add('cargada'); });
      s.appendChild(im); pista.appendChild(s); return im;
    });
    function cargarCerca() {
      slides.forEach(function (im) {
        var i = +im.dataset.i, dist = Math.min(Math.abs(i - idx), n - Math.abs(i - idx));
        if (dist <= 1 && !im.src) im.src = fotos[i].mini;
      });
    }
    function mover(anim, extra) {
      pista.classList.toggle('anima', !!anim);
      pista.style.transform = 'translate3d(' + (-(idx + 1) * ancho + (extra || 0)) + 'px,0,0)';
      $('galContador').textContent = (((idx % n) + n) % n + 1) + ' / ' + n;
    }
    function ir(nuevo) { idx = nuevo; cargarCerca(); mover(true); }
    pista.addEventListener('transitionend', function () {
      if (idx >= n) { idx = 0; mover(false); } else if (idx < 0) { idx = n - 1; mover(false); }
      cargarCerca();
    });
    function medir() { ancho = ventana.clientWidth; mover(false); }
    new ResizeObserver(medir).observe(ventana);
    $('galPrev').addEventListener('click', function () { parar(); ir(idx - 1); });
    $('galNext').addEventListener('click', function () { parar(); ir(idx + 1); });

    // Deslizamiento táctil y con ratón
    var x0 = 0, y0 = 0, dx = 0, t0 = 0, arrastra = false, decidido = false, horizontal = false;
    ventana.addEventListener('pointerdown', function (e) {
      if (idx >= n || idx < 0) return;
      arrastra = true; decidido = false; horizontal = false; x0 = e.clientX; y0 = e.clientY; dx = 0; t0 = Date.now(); parar();
    });
    ventana.addEventListener('pointermove', function (e) {
      if (!arrastra) return;
      var mx = e.clientX - x0, my = e.clientY - y0;
      if (!decidido && (Math.abs(mx) > 8 || Math.abs(my) > 8)) { decidido = true; horizontal = Math.abs(mx) > Math.abs(my); if (horizontal) ventana.setPointerCapture(e.pointerId); }
      if (horizontal) { dx = mx; mover(false, dx); }
    });
    function soltar() {
      if (!arrastra) return; arrastra = false;
      if (horizontal) {
        var rapido = Math.abs(dx) / Math.max(1, Date.now() - t0) > 0.45;
        if (dx < -ancho * 0.18 || (rapido && dx < -20)) ir(idx + 1);
        else if (dx > ancho * 0.18 || (rapido && dx > 20)) ir(idx - 1);
        else mover(true);
      } else if (!decidido) abrirVisor(((idx % n) + n) % n);
    }
    ventana.addEventListener('pointerup', soltar);
    ventana.addEventListener('pointercancel', function () { if (arrastra) { arrastra = false; mover(true); } });
    ventana.addEventListener('keydown', function (e) { if (e.key === 'Enter') abrirVisor(idx); });
    ventana.tabIndex = 0; ventana.setAttribute('role', 'button'); ventana.setAttribute('aria-label', 'Ampliar fotografía');

    function arrancar() { if (reduceMotion || auto) return; auto = setInterval(function () { if (visible && !document.hidden && $('visor').hidden) ir(idx + 1); }, 4500); }
    function parar() { clearInterval(auto); auto = null; setTimeout(arrancar, 9000); }
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) { cargarCerca(); arrancar(); } }, { rootMargin: '300px 0px' }).observe(ventana);

    // Visor ampliado
    var visor = $('visor'), vImg = $('visorImg'), vi = 0, vx = 0;
    function mostrar(i) {
      vi = (i + n) % n; vImg.src = fotos[vi].full; vImg.alt = 'Fotografía ' + (vi + 1) + ' de ' + n;
      $('visorContador').textContent = (vi + 1) + ' / ' + n;
      [1, -1].forEach(function (d) { var p = new Image(); p.src = fotos[(vi + d + n) % n].full; });
    }
    function abrirVisor(i) { mostrar(i); visor.hidden = false; $('visorCerrar').focus(); }
    function cerrarVisor() { visor.hidden = true; ir(vi); }
    $('visorCerrar').addEventListener('click', cerrarVisor);
    $('visorPrev').addEventListener('click', function () { mostrar(vi - 1); });
    $('visorNext').addEventListener('click', function () { mostrar(vi + 1); });
    visor.addEventListener('click', function (e) { if (e.target === visor) cerrarVisor(); });
    visor.addEventListener('pointerdown', function (e) { vx = e.clientX; });
    visor.addEventListener('pointerup', function (e) { var d = e.clientX - vx; if (Math.abs(d) > 50) mostrar(vi + (d < 0 ? 1 : -1)); });
    document.addEventListener('keydown', function (e) {
      if (visor.hidden) return;
      if (e.key === 'Escape') cerrarVisor(); else if (e.key === 'ArrowRight') mostrar(vi + 1); else if (e.key === 'ArrowLeft') mostrar(vi - 1);
    });
  })();

  /* ---------- galería infinita (motor vendor/infinite-gallery.js, se descarga solo al abrir) ---------- */
  (function galeriaInfinita() {
    var shell = $('galeriaInfinita'), motor = $('giMotor'), inst = null, scrollY = 0, cargando = false;
    function cargarMotor(listo) {
      if (window.initInfiniteGallery) return listo();
      if (cargando) return; cargando = true;
      var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'vendor/infinite-gallery.css'; document.head.appendChild(css);
      var js = document.createElement('script'); js.src = 'vendor/infinite-gallery.js';
      js.onload = function () { cargando = false; listo(); };
      js.onerror = function () { cargando = false; };
      document.body.appendChild(js);
    }
    function abrir() {
      scrollY = window.scrollY;
      shell.classList.add('abierta'); shell.setAttribute('aria-hidden', 'false'); document.body.classList.add('modal-abierto');
      cargarMotor(function () {
        if (inst || !shell.classList.contains('abierta')) return;
        inst = window.initInfiniteGallery(motor, {
          seed: 'daniela-mauricio-dragon',
          photos: C.galeria.map(function (f, i) { return { src: f.mini, full: f.full, alt: 'Fotografía ' + (i + 1) + ' de Daniela y Mauricio', scale: 1 }; }),
          background: { src: C.galeriaFondo || C.galeria[0].full, position: '50% 35%', shade: 0.55, color: '#070303' },
          texts: { title: '', hintMouse: 'Arrastra para recorrer. Usa la rueda para acercarte. Toca una foto para verla.',
            hintTouch: 'Desliza para recorrer. Pellizca para acercarte. Toca una foto para verla.',
            close: 'Cerrar', prev: 'Fotografía anterior', next: 'Fotografía siguiente',
            error: 'No se pudieron cargar las fotografías.', region: 'Galería infinita de Daniela y Mauricio' },
          space: { start: { x: 15, y: 15, z: 0 }, grid: [3, 3, 2], minSize: 2.2, maxSize: 5.8, sizeBias: 1.35, fogStart: 28, fogEnd: 72 },
          camera: { inertia: 1.08, smoothing: 12, friction: 2.8 },
          viewer: { enabled: true, scrim: 0.92, maxWidth: 0.92, maxHeight: 0.8, duration: 560 },
          intro: true, maxTextureSize: 1280, maxDPR: 1.6,
        });
      });
      $('giCerrar').focus({ preventScroll: true });
    }
    function cerrar() {
      if (!shell.classList.contains('abierta')) return;
      shell.classList.remove('abierta'); shell.setAttribute('aria-hidden', 'true'); document.body.classList.remove('modal-abierto');
      if (inst && inst.destroy) inst.destroy(); inst = null;
      window.scrollTo(0, scrollY);
    }
    $('abrirGaleriaInfinita').addEventListener('click', abrir);
    $('giCerrar').addEventListener('click', cerrar);
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !shell.classList.contains('abierta')) return;
      var st = inst && inst.debug && inst.debug.state && inst.debug.state();
      if (!st || !st.viewerOpen) cerrar();
    });
  })();

  /* ---------- confirmación con el dragón deslizable ---------- */
  (function rsvp() {
    var cont = $('rsvp'), riel = $('rsvpRiel'), drag = $('rsvpDragon');
    var x = 0, max = 0, inicio = 0, px0 = 0, activo = false, bloqueado = false;
    var CLAVE = 'dym-rsvp';
    function medir() { max = (riel.clientWidth - drag.clientWidth) / 2 - riel.clientWidth * 0.035; }
    function poner(v, anim) {
      x = Math.max(-max, Math.min(max, v));
      drag.classList.toggle('vuelve', !!anim);
      drag.style.setProperty('--x', x + 'px');
      var k = max ? x / max : 0;
      cont.dataset.lado = k > 0.25 ? 'si' : k < -0.25 ? 'no' : '';
      drag.setAttribute('aria-valuenow', k.toFixed(2));
    }
    new ResizeObserver(function () { medir(); poner(bloqueado ? (cont.dataset.eleccion === 'si' ? max : -max) : 0); }).observe(riel);
    drag.addEventListener('pointerdown', function (e) {
      if (bloqueado) return;
      medir(); activo = true; px0 = e.clientX; inicio = x; drag.setPointerCapture(e.pointerId); drag.classList.add('arrastrando');
    });
    drag.addEventListener('pointermove', function (e) { if (activo) poner(inicio + e.clientX - px0); });
    function soltar() {
      if (!activo) return; activo = false; drag.classList.remove('arrastrando');
      if (x >= max * 0.82) elegir('si'); else if (x <= -max * 0.82) elegir('no'); else poner(0, true);
    }
    drag.addEventListener('pointerup', soltar);
    drag.addEventListener('pointercancel', soltar);
    drag.addEventListener('keydown', function (e) {
      if (bloqueado) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); medir(); poner(max, true); elegir('si'); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); medir(); poner(-max, true); elegir('no'); }
    });
    function urlWhats(op) { return 'https://wa.me/' + C.rsvp.telefono + '?text=' + encodeURIComponent(op === 'si' ? C.rsvp.mensajeSi : C.rsvp.mensajeNo); }
    function mostrarResultado(op) {
      bloqueado = true;
      cont.dataset.eleccion = op;
      poner(op === 'si' ? max : -max, true);
      drag.setAttribute('aria-valuetext', op === 'si' ? 'Sí asistiré' : 'No podré asistir');
      $('rsvpEleccion').textContent = op === 'si' ? '✦ Sí, confirmaré mi asistencia ✦' : 'No podré asistir';
      $('rsvpMensaje').textContent = op === 'si' ? C.rsvp.mensajeSi : C.rsvp.mensajeNo;
      $('rsvpWhats').href = urlWhats(op);
      $('rsvpResultado').hidden = false; $('rsvpAyuda').hidden = true;
    }
    function elegir(op) {
      if (bloqueado) return; // evita respuestas duplicadas por doble gesto
      mostrarResultado(op);
      try { localStorage.setItem(CLAVE, op); } catch (e) {}
      var w = window.open(urlWhats(op), '_blank', 'noopener');
      if (w === null) { /* bloqueado: queda el botón «Enviar por WhatsApp» */ }
    }
    $('rsvpCambiar').addEventListener('click', function () {
      bloqueado = false; delete cont.dataset.eleccion; $('rsvpResultado').hidden = true; $('rsvpAyuda').hidden = false;
      try { localStorage.removeItem(CLAVE); } catch (e) {}
      poner(0, true); drag.setAttribute('aria-valuetext', 'Sin respuesta'); drag.focus();
    });
    try { var prev = localStorage.getItem(CLAVE); if (prev === 'si' || prev === 'no') requestAnimationFrame(function () { medir(); mostrarResultado(prev); }); } catch (e) {}
  })();

  /* ---------- aparición al desplazarse (en ambos sentidos) ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!abierta) return;
      if (e.isIntersecting) e.target.classList.add('visible');
      else if (e.boundingClientRect.top > 0) e.target.classList.remove('visible'); // al subir, vuelve a su estado inicial
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }) : null;
  var revelables = document.querySelectorAll('[data-revela], .historia li, .protocolo li');
  revelables.forEach(function (n) { if (io) io.observe(n); else n.classList.add('visible'); });
  function revisarRevelados() {
    if (!io) return;
    revelables.forEach(function (n) { var r = n.getBoundingClientRect(); if (r.top < innerHeight * 0.94 && r.bottom > 0) n.classList.add('visible'); });
  }

  /* ---------- brasas y ceniza (canvas ligero) ---------- */
  var brasas = (function () {
    var cv = $('brasas'), ctx = cv.getContext('2d'), ps = [], raf = 0, w = 0, h = 0, dpr = 1, sprite;
    function hacerSprite() {
      sprite = document.createElement('canvas'); sprite.width = sprite.height = 32;
      var g = sprite.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      gr.addColorStop(0, 'rgba(255,236,190,1)'); gr.addColorStop(.25, 'rgba(255,160,60,.9)'); gr.addColorStop(.6, 'rgba(200,60,10,.25)'); gr.addColorStop(1, 'rgba(120,20,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
    }
    function medir() {
      dpr = Math.min(1.5, window.devicePixelRatio || 1); w = innerWidth; h = innerHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var cuantas = Math.round(Math.min(46, Math.max(18, w / 16)));
      while (ps.length < cuantas) ps.push(nueva(true));
      ps.length = cuantas;
    }
    function nueva(cualquierAltura) {
      var ceniza = Math.random() < 0.3;
      return { x: Math.random() * w, y: cualquierAltura ? Math.random() * h : h + 10, r: ceniza ? 1 + Math.random() * 1.5 : 1.5 + Math.random() * 3,
        vy: -(0.25 + Math.random() * 0.7), vx: (Math.random() - 0.5) * 0.3, f: Math.random() * 6.28, a: 0.35 + Math.random() * 0.55, ceniza: ceniza };
    }
    function paso() {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < ps.length; i++) {
        var p = ps[i]; p.f += 0.02; p.y += p.vy; p.x += p.vx + Math.sin(p.f) * 0.35;
        if (p.y < -12 || p.x < -12 || p.x > w + 12) { ps[i] = nueva(false); continue; }
        var alfa = p.a * Math.min(1, (h - p.y) / 120 + 0.1) * (0.75 + Math.sin(p.f * 3) * 0.25);
        if (p.ceniza) { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(190,170,150,' + (alfa * 0.45) + ')'; ctx.fillRect(p.x, p.y, p.r, p.r); ctx.globalCompositeOperation = 'lighter'; }
        else { ctx.globalAlpha = alfa; var s = p.r * 4; ctx.drawImage(sprite, p.x - s / 2, p.y - s / 2, s, s); ctx.globalAlpha = 1; }
      }
      raf = requestAnimationFrame(paso);
    }
    var api = {
      iniciar: function () { if (reduceMotion || raf) return; if (!sprite) { hacerSprite(); medir(); } raf = requestAnimationFrame(paso); },
      detener: function () { cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, w, h); },
    };
    window.addEventListener('resize', function () { if (sprite) medir(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (abierta) api.iniciar(); });
    return api;
  })();

  // Acceso directo para pruebas: index.html?vista=invitacion
  if (/vista=invitacion/.test(location.search)) { musicaQuiere = false; entrar(); }
})();
