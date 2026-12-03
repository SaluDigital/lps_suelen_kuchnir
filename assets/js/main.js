/* ==========================================================================
   Dra. Suelen Kuchnir — LP Dentista de Urgência
   - Links de WhatsApp / telefone com mensagem padrão
   - Preservação de UTMs e GCLID
   - Rastreamento de conversões via dataLayer (GTM / GA4)
   - Animações e interações
   ========================================================================== */
(function () {
  'use strict';

  /* ---------------- Configuração ---------------- */
  var CONFIG = {
    whatsapp: '5541984341556',       // validar número antes da publicação
    phone: '+5541984341556',
    message: 'Olá! Vim pelo site da Dra. Suelen Kuchnir e gostaria de verificar a disponibilidade de atendimento odontológico.',
    paramKeys: ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id', 'gclid', 'gbraid', 'wbraid', 'fbclid', 'msclkid'],
    storageKey: 'sk_attribution',
    storageDays: 90
  };

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.dataLayer = window.dataLayer || [];

  /* ---------------- UTMs / GCLID ---------------- */
  function readStored() {
    try {
      var raw = localStorage.getItem(CONFIG.storageKey);
      if (!raw) return {};
      var data = JSON.parse(raw);
      if (data.expires && Date.now() > data.expires) { localStorage.removeItem(CONFIG.storageKey); return {}; }
      return data.params || {};
    } catch (e) { return {}; }
  }

  function captureParams() {
    var url = new URLSearchParams(window.location.search);
    var found = {};
    CONFIG.paramKeys.forEach(function (k) { var v = url.get(k); if (v) found[k] = v; });
    var stored = readStored();
    // Novos parâmetros substituem a atribuição anterior (último clique)
    var params = Object.keys(found).length ? found : stored;
    if (Object.keys(found).length) {
      params.landing_page = window.location.pathname;
      params.captured_at = new Date().toISOString();
      try {
        localStorage.setItem(CONFIG.storageKey, JSON.stringify({ params: params, expires: Date.now() + CONFIG.storageDays * 864e5 }));
      } catch (e) { /* storage indisponível */ }
    }
    return params;
  }

  var attribution = captureParams();
  if (Object.keys(attribution).length) {
    window.dataLayer.push(Object.assign({ event: 'attribution_ready' }, attribution));
  }

  // Mantém os parâmetros ao navegar para páginas internas (ex.: política de privacidade)
  function urlParamsOnly() {
    var qs = new URLSearchParams();
    CONFIG.paramKeys.forEach(function (k) { if (attribution[k]) qs.set(k, attribution[k]); });
    return qs;
  }
  document.querySelectorAll('a[data-keep-params]').forEach(function (a) {
    var qs = urlParamsOnly().toString();
    if (!qs) return;
    var href = a.getAttribute('href');
    a.setAttribute('href', href + (href.indexOf('?') > -1 ? '&' : '?') + qs);
  });

  /* ---------------- Links de conversão ---------------- */
  var waHref = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(CONFIG.message);
  var telHref = 'tel:' + CONFIG.phone;

  document.querySelectorAll('[data-wa]').forEach(function (a) {
    a.setAttribute('href', waHref);
    a.setAttribute('target', '_blank');
    a.setAttribute('rel', 'noopener');
    a.dataset.track = 'whatsapp';
  });
  document.querySelectorAll('[data-tel]').forEach(function (a) {
    a.setAttribute('href', telHref);
    a.dataset.track = 'phone';
  });

  /* ---------------- Rastreamento ---------------- */
  var EVENTS = {
    whatsapp: 'whatsapp_click',
    phone: 'phone_click',
    directions: 'directions_click',
    email: 'email_click',
    instagram: 'instagram_click',
    google_reviews: 'google_reviews_click'
  };

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-track]');
    if (!el) return;
    var type = el.dataset.track;
    var payload = Object.assign({
      event: EVENTS[type] || 'cta_click',
      conversion_type: type,
      cta_location: el.dataset.cta || 'indefinido',
      cta_text: (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 100),
      link_url: el.getAttribute('href')
    }, attribution);
    window.dataLayer.push(payload);
  });

  /* ---------------- Header ao rolar + barra mobile ---------------- */
  var header = document.getElementById('header');
  var mobileBar = document.querySelector('.mobile-bar');
  var heroCta = document.querySelector('.hero__cta');
  var ticking = false;

  function onScroll() {
    var y = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 20);
    if (mobileBar && heroCta) {
      var past = heroCta.getBoundingClientRect().bottom < 0;
      mobileBar.classList.toggle('is-visible', past);
    }
    parallax();
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });

  /* ---------------- Parallax sutil ---------------- */
  var parallaxEls = reduceMotion ? [] : Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  function parallax() {
    var vh = window.innerHeight;
    parallaxEls.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var speed = parseFloat(el.dataset.parallax) || 0.05;
      var offset = Math.max(-40, Math.min(40, (r.top + r.height / 2 - vh / 2) * speed * -1));
      el.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0)';
    });
  }

  /* ---------------- Reveal on scroll + contadores ---------------- */
  function countUp(el) {
    var target = parseInt(el.dataset.count, 10);
    if (reduceMotion) { el.textContent = target; return; }
    var start = null, dur = 1600;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var revealEls = document.querySelectorAll('.reveal, .timeline');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add('is-in');
        el.querySelectorAll('[data-count]').forEach(countUp);
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
    document.querySelectorAll('[data-count]').forEach(function (el) { el.textContent = el.dataset.count; });
  }

  /* ---------------- Slider de avaliações ---------------- */
  (function slider() {
    var root = document.getElementById('reviewSlider');
    if (!root) return;
    var track = root.querySelector('.slider__track');
    var items = track.children;
    var dotsWrap = document.querySelector('.slider__dots');
    var index = 0, timer;

    function perView() { return window.innerWidth <= 720 ? 1 : 2; }
    function maxIndex() { return Math.max(0, items.length - perView()); }

    function buildDots() {
      dotsWrap.innerHTML = '';
      for (var i = 0; i <= maxIndex(); i++) dotsWrap.appendChild(document.createElement('span'));
    }
    function go(i) {
      var max = maxIndex();
      index = i > max ? 0 : i < 0 ? max : i;
      var gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 0;
      var w = items[0].getBoundingClientRect().width + gap;
      track.style.transform = 'translateX(' + (-index * w) + 'px)';
      Array.prototype.forEach.call(dotsWrap.children, function (d, n) { d.classList.toggle('is-active', n === index); });
    }
    function auto() {
      clearInterval(timer);
      if (!reduceMotion) timer = setInterval(function () { go(index + 1); }, 6000);
    }

    document.querySelectorAll('.slider__btn').forEach(function (b) {
      b.addEventListener('click', function () { go(index + parseInt(b.dataset.dir, 10)); auto(); });
    });

    // Swipe no mobile
    var x0 = null;
    root.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    root.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) { go(index + (dx < 0 ? 1 : -1)); auto(); }
      x0 = null;
    });
    root.addEventListener('mouseenter', function () { clearInterval(timer); });
    root.addEventListener('mouseleave', auto);

    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { buildDots(); go(Math.min(index, maxIndex())); }, 150); });

    buildDots(); go(0); auto();
  })();

  /* ---------------- Céu estrelado (seção noturna) ---------------- */
  (function stars() {
    var canvas = document.getElementById('stars');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var dots = [], running = false, raf;

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var r = canvas.getBoundingClientRect();
      canvas.width = r.width * dpr; canvas.height = r.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round((r.width * r.height) / 9000);
      dots = [];
      for (var i = 0; i < count; i++) {
        dots.push({ x: Math.random() * r.width, y: Math.random() * r.height, r: Math.random() * 1.3 + .2, p: Math.random() * Math.PI * 2, s: Math.random() * .02 + .005 });
      }
      draw();
    }
    function draw() {
      var r = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, r.width, r.height);
      dots.forEach(function (d) {
        d.p += d.s;
        ctx.globalAlpha = .25 + Math.abs(Math.sin(d.p)) * .65;
        ctx.fillStyle = '#F3E3D2';
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
      });
    }
    function loop() { draw(); if (running) raf = requestAnimationFrame(loop); }

    resize();
    window.addEventListener('resize', resize);
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (entries) {
      running = entries[0].isIntersecting;
      cancelAnimationFrame(raf);
      if (running) loop();
    }).observe(canvas);
  })();

  /* ---------------- Mapa (carregamento sob demanda) ---------------- */
  (function map() {
    var frame = document.getElementById('mapFrame');
    if (!frame) return;
    function load() {
      if (frame.dataset.loaded) return;
      frame.dataset.loaded = '1';
      var iframe = document.createElement('iframe');
      iframe.src = frame.dataset.src;
      iframe.title = 'Mapa: Rua Acyr Guimarães, 436 – Água Verde, Curitiba';
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      iframe.allowFullscreen = true;
      frame.appendChild(iframe);
      var btn = frame.querySelector('.map__load'); if (btn) btn.remove();
    }
    frame.querySelector('.map__load').addEventListener('click', load);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries, obs) {
        if (entries[0].isIntersecting) { load(); obs.disconnect(); }
      }, { rootMargin: '300px' }).observe(frame);
    } else { load(); }
  })();

  /* ---------------- Dica do botão flutuante ---------------- */
  var waFloat = document.querySelector('.wa-float');
  if (waFloat) {
    setTimeout(function () { waFloat.classList.add('show-tip'); }, 6000);
    setTimeout(function () { waFloat.classList.remove('show-tip'); }, 14000);
  }

  /* ---------------- Aviso de cookies ---------------- */
  var cookie = document.getElementById('cookie');
  try {
    if (cookie && !localStorage.getItem('sk_cookie_ok')) {
      cookie.hidden = false;
      document.getElementById('cookieOk').addEventListener('click', function () {
        localStorage.setItem('sk_cookie_ok', '1');
        cookie.hidden = true;
      });
    }
  } catch (e) { /* storage indisponível */ }

  /* ---------------- Ano no rodapé ---------------- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  onScroll();
})();
