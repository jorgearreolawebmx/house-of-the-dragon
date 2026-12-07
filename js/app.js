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
    if (!reduceMotion && !ahorro) fv.src = 'assets/media/fondo.mp4?v=2';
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
      pista.style.transform = 'translate3d(calc(' + (-(idx + 1) * 100) + '% + ' + (extra || 0) + 'px),0,0)';
      $('galContador').textContent = (((idx % n) + n) % n + 1) + ' / ' + n;
    }
    function ir(nuevo) { idx = nuevo; cargarCerca(); mover(true); }
    pista.addEventListener('transitionend', function () {
      if (idx >= n) { idx = 0; mover(false); } else if (idx < 0) { idx = n - 1; mover(false); }
      cargarCerca();
    });
    function medir() { ancho = ventana.getBoundingClientRect().width; mover(false); }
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
    var cont = $('rsvp'), riel = $('rsvpRiel'), drag = $('rsvpDragon'), form = $('rsvpResultado'), nombre = $('rsvpNombre');
    var x = 0, max = 0, inicio = 0, px0 = 0, activo = false, eleccion = '';
    var CLAVE_NOMBRE = 'dym-rsvp-nombre';
    function medir() { max = Math.max(10, (riel.getBoundingClientRect().width - drag.getBoundingClientRect().width) / 2 - riel.getBoundingClientRect().width * 0.035); }
    function poner(v, anim) {
      x = Math.max(-max, Math.min(max, v));
      drag.classList.toggle('vuelve', !!anim);
      drag.style.setProperty('--x', x + 'px');
      var k = max ? x / max : 0;
      cont.dataset.lado = k > 0.25 ? 'si' : k < -0.25 ? 'no' : '';
      drag.setAttribute('aria-valuenow', k.toFixed(2));
    }
    new ResizeObserver(function () { medir(); poner(eleccion === 'si' ? max : eleccion === 'no' ? -max : 0); }).observe(riel);
    // El dragón siempre se puede volver a deslizar (sin bloqueo por respuestas anteriores).
    drag.addEventListener('pointerdown', function (e) {
      medir(); activo = true; px0 = e.clientX; inicio = x; drag.classList.add('arrastrando'); drag.classList.remove('vuelve');
      try { drag.setPointerCapture(e.pointerId); } catch (er) {}
      e.preventDefault();
    });
    drag.addEventListener('pointermove', function (e) { if (activo) { e.preventDefault(); poner(inicio + e.clientX - px0); } });
    function soltar() {
      if (!activo) return; activo = false; drag.classList.remove('arrastrando');
      if (x >= max * 0.7) elegir('si'); else if (x <= -max * 0.7) elegir('no'); else poner(eleccion === 'si' ? max : eleccion === 'no' ? -max : 0, true);
    }
    drag.addEventListener('pointerup', soltar);
    drag.addEventListener('pointercancel', soltar);
    drag.addEventListener('lostpointercapture', soltar);
    // Tocar una etiqueta también elige
    document.querySelector('.rsvp-no').addEventListener('click', function () { medir(); elegir('no'); });
    document.querySelector('.rsvp-si').addEventListener('click', function () { medir(); elegir('si'); });
    drag.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); medir(); elegir('si'); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); medir(); elegir('no'); }
    });
    function mensaje(op) {
      var base = op === 'si' ? C.rsvp.mensajeSi : C.rsvp.mensajeNo, n = nombre.value.trim();
      return n ? base + '\n\n— ' + n : base;
    }
    function urlWhats(op) { return 'https://wa.me/' + C.rsvp.telefono + '?text=' + encodeURIComponent(mensaje(op)); }
    function elegir(op) {
      eleccion = op; cont.dataset.eleccion = op;
      poner(op === 'si' ? max : -max, true);
      drag.setAttribute('aria-valuetext', op === 'si' ? 'Sí asistiré' : 'No podré asistir');
      $('rsvpEleccion').textContent = op === 'si' ? '✦ Sí, confirmaré mi asistencia ✦' : 'No podré asistir';
      $('rsvpMensaje').textContent = mensaje(op);
      $('rsvpError').hidden = true;
      form.hidden = false; $('rsvpAyuda').hidden = true;
      setTimeout(function () { if (!nombre.value) nombre.focus({ preventScroll: true }); form.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 350);
    }
    nombre.addEventListener('input', function () { $('rsvpMensaje').textContent = mensaje(eleccion); if (nombre.value.trim()) $('rsvpError').hidden = true; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!nombre.value.trim()) { $('rsvpError').hidden = false; nombre.focus(); return; }
      try { localStorage.setItem(CLAVE_NOMBRE, nombre.value.trim()); } catch (er) {}
      var url = urlWhats(eleccion), w = window.open(url, '_blank', 'noopener');
      if (!w) location.href = url;
    });
    $('rsvpCambiar').addEventListener('click', function () {
      eleccion = ''; delete cont.dataset.eleccion; form.hidden = true; $('rsvpAyuda').hidden = false;
      poner(0, true); drag.setAttribute('aria-valuetext', 'Sin respuesta'); drag.focus();
    });
    try { localStorage.removeItem('dym-rsvp'); var n0 = localStorage.getItem(CLAVE_NOMBRE); if (n0) nombre.value = n0; } catch (e) {}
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
    // Chispas alargadas (estela orientada a su trayectoria), brillos desenfocados y ceniza.
    var cv = $('brasas'), ctx = cv.getContext('2d'), ps = [], raf = 0, w = 0, h = 0, dpr = 1, sprite, chispas, t0 = 0, tiempo = 0;
    function hacerSprite() {
      sprite = document.createElement('canvas'); sprite.width = sprite.height = 48;
      var g = sprite.getContext('2d'), gr = g.createRadialGradient(24, 24, 0, 24, 24, 24);
      gr.addColorStop(0, 'rgba(255,215,140,.95)'); gr.addColorStop(.3, 'rgba(255,120,30,.45)'); gr.addColorStop(1, 'rgba(160,20,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 48, 48);
      // paletas de chispa: [cabeza, cuerpo, cola]
      chispas = [['255,246,205', '255,176,60', '235,70,12'], ['255,226,150', '255,130,28', '210,42,6'], ['255,205,120', '250,92,18', '170,22,2']];
    }
    function medir() {
      dpr = Math.min(1.5, window.devicePixelRatio || 1); w = innerWidth; h = innerHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      var cuantas = Math.round(Math.min(110, Math.max(55, w / 6)));
      while (ps.length < cuantas) ps.push(nueva(true));
      ps.length = cuantas;
    }
    function nueva(cualquierAltura) {
      var tipo = Math.random(), p = { x: Math.random() * w, y: cualquierAltura ? Math.random() * h : h + 20, f: Math.random() * 6.28 };
      if (tipo < 0.7) { // chispa
        var vel = 70 + Math.random() * 150, ang = -Math.PI / 2 + (Math.random() - 0.35) * 0.9;
        p.t = 'c'; p.vx = Math.cos(ang) * vel; p.vy = Math.sin(ang) * vel; p.vida = p.vidaMax = 2.4 + Math.random() * 3.6;
        p.largo = 22 + Math.random() * 40; p.grosor = 0.9 + Math.random() * 1.5; p.s = chispas[(Math.random() * 3) | 0];
        p.giro = (Math.random() - 0.5) * 1.6; p.a = 0.8 + Math.random() * 0.2;
        if (!cualquierAltura && Math.random() < 0.6) { p.x = Math.random() * w; p.y = h * (0.25 + Math.random() * 0.8); }
      } else if (tipo < 0.82) { // brillo desenfocado (bokeh)
        p.t = 'b'; p.vx = (Math.random() - 0.5) * 12; p.vy = -(10 + Math.random() * 22); p.r = 6 + Math.random() * 18; p.a = 0.18 + Math.random() * 0.3; p.vida = p.vidaMax = 6 + Math.random() * 6;
      } else { // ceniza
        p.t = 'a'; p.vx = (Math.random() - 0.5) * 14; p.vy = -(8 + Math.random() * 20); p.r = 0.8 + Math.random() * 1.6; p.a = 0.25 + Math.random() * 0.3; p.vida = p.vidaMax = 8 + Math.random() * 6;
      }
      return p;
    }
    function paso(ahora) {
      var dt = Math.min(0.05, ((ahora || 0) - (t0 || ahora || 0)) / 1000); t0 = ahora; tiempo += dt;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      var viento = Math.sin(tiempo * 0.35) * 18;
      for (var i = 0; i < ps.length; i++) {
        var p = ps[i]; p.vida -= dt; p.f += dt;
        if (p.vida <= 0 || p.y < -40 || p.x < -40 || p.x > w + 40) { ps[i] = nueva(false); continue; }
        var k = p.vida / p.vidaMax, entra = Math.min(1, (p.vidaMax - p.vida) * 4);
        if (p.t === 'c') {
          // turbulencia: la trayectoria se curva y la chispa pierde fuerza al enfriarse
          var turb = Math.sin(p.f * 2.3 + p.x * 0.01) * 60 + Math.cos(p.f * 1.7 + p.y * 0.013) * 40;
          var c = Math.cos(p.giro * dt), sn = Math.sin(p.giro * dt), vx = p.vx * c - p.vy * sn; p.vy = p.vx * sn + p.vy * c; p.vx = vx;
          p.vx += (turb + viento) * dt; p.vy -= 12 * dt; p.vx *= 0.995; p.vy *= 0.995;
          p.x += p.vx * dt; p.y += p.vy * dt;
          var rapidez = Math.sqrt(p.vx * p.vx + p.vy * p.vy), largo = p.largo * Math.min(1.6, rapidez / 120) * (0.5 + k * 0.5);
          var parpadeo = 0.85 + Math.sin(p.f * 23 + i) * 0.15;
          var al = p.a * entra * Math.min(1, k * 1.8) * parpadeo, ux = p.vx / rapidez, uy = p.vy / rapidez, tx = p.x - ux * largo, ty = p.y - uy * largo, pal = p.s;
          var gr = ctx.createLinearGradient(tx, ty, p.x, p.y);
          gr.addColorStop(0, 'rgba(' + pal[2] + ',0)'); gr.addColorStop(.5, 'rgba(' + pal[2] + ',' + (al * .55) + ')');
          gr.addColorStop(.85, 'rgba(' + pal[1] + ',' + al + ')'); gr.addColorStop(1, 'rgba(' + pal[0] + ',' + al + ')');
          ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1; ctx.strokeStyle = gr; ctx.lineCap = 'round';
          ctx.lineWidth = p.grosor; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(p.x, p.y); ctx.stroke();
          ctx.globalAlpha = al * 0.55; var gs = p.grosor * 6; ctx.drawImage(sprite, p.x - gs / 2, p.y - gs / 2, gs, gs);
        } else if (p.t === 'b') {
          p.x += (p.vx + viento * 0.3) * dt; p.y += p.vy * dt;
          ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = p.a * entra * Math.min(1, k * 2) * (0.7 + Math.sin(p.f * 2) * 0.3);
          ctx.drawImage(sprite, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
        } else {
          p.x += (p.vx + viento * 0.6 + Math.sin(p.f * 1.3) * 10) * dt; p.y += p.vy * dt;
          ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = p.a * entra * Math.min(1, k * 2);
          ctx.fillStyle = '#b9aa98'; ctx.fillRect(p.x, p.y, p.r, p.r * 0.8);
        }
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      raf = requestAnimationFrame(paso);
    }
    var api = {
      iniciar: function () { if (reduceMotion || raf) return; if (!sprite) { hacerSprite(); medir(); } t0 = 0; raf = requestAnimationFrame(paso); },
      detener: function () { cancelAnimationFrame(raf); raf = 0; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); },
    };
    window.addEventListener('resize', function () { if (sprite) medir(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (abierta) api.iniciar(); });
    return api;
  })();

  // Acceso directo para pruebas: index.html?vista=invitacion
  if (/vista=invitacion/.test(location.search)) { musicaQuiere = false; entrar(); }
})();
