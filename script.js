/* ==========================================================================
   Portfolio CHOFFO Hermann — script.js
   JavaScript natif, aucune dépendance
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Thème sombre / clair ---------- */
  $('#themeToggle').addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'dark' ? '#070b14' : '#f7f5ef');
  });

  /* ---------- Menu mobile ---------- */
  var burger = $('#burger');
  var menu = $('#menu');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', function (e) {
    if (!menu.contains(e.target) && !burger.contains(e.target)) setMenu(false);
  });
  window.matchMedia('(min-width: 960px)').addEventListener('change', function () { setMenu(false); });

  /* ---------- Bouton retour en haut ---------- */
  var toTop = $('#toTop');
  function onScroll() { toTop.classList.toggle('show', (window.scrollY || window.pageYOffset) > 700); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });

  /* ---------- Lien actif selon la section visible ---------- */
  var links = $$('.nav-links a');
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) {
          var on = a.getAttribute('href') === '#' + en.target.id;
          a.classList.toggle('active', on);
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Barres de compétences (une barre par compétence) ---------- */
  $$('.skill-row').forEach(function (row) {
    var v = Math.max(0, Math.min(100, parseInt(row.getAttribute('data-value'), 10) || 0));
    var bar = document.createElement('div');
    bar.className = 'bar';
    bar.setAttribute('role', 'img');
    bar.setAttribute('aria-label', 'Niveau de maîtrise : ' + v + ' %');
    var fill = document.createElement('i');
    fill.style.setProperty('--w', v + '%');
    bar.appendChild(fill);
    row.appendChild(bar);
  });

  /* ---------- Bandeau de technologies : duplication pour boucle continue ---------- */
  var track = $('#marquee');
  if (track) {
    var items = $$('span', track);
    items.forEach(function (n) {
      var c = n.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      track.appendChild(c);
    });
  }

  /* ---------- Halo lumineux qui suit le curseur sur les cartes ---------- */
  if (window.matchMedia('(hover: hover)').matches) {
    $$('.spot').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------- Compteurs animés ---------- */
  function animateCount(el) {
    var end = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(end) || reduceMotion) { el.textContent = end; return; }
    var start = null, dur = 1400;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- Apparition au scroll ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        $$('[data-count]', en.target).forEach(animateCount);
        obs.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Formulaire de contact (envoi via Web3Forms) ---------- */
  var form = $('#contactForm');
  var note = $('#formNote');
  var ACCESS_KEY = '7cd4b90d-f49a-46b5-a295-69bd79cdcc35';

  function showNote(text, type) {
    note.textContent = text;
    note.className = 'form-note' + (type ? ' ' + type : '');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      subject: form.subject.value.trim(),
      message: form.message.value.trim()
    };

    if (!d.name || !d.email || !d.subject || !d.message) {
      showNote('Merci de remplir tous les champs.', 'err');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) {
      showNote('Veuillez saisir une adresse email valide.', 'err');
      form.email.focus();
      return;
    }

    var btn = $('button[type="submit"]', form);
    btn.disabled = true;
    showNote('Envoi en cours…');
    d.access_key = ACCESS_KEY;

    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(d)
    })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.success) throw new Error(res.message);
        showNote('Merci ! Votre message a bien été envoyé.', 'ok');
        form.reset();
      })
      .catch(function () {
        showNote('L’envoi a échoué. Écrivez-moi à hermannchoffo05@gmail.com.', 'err');
      })
      .then(function () { btn.disabled = false; });
  });

  /* ---------- Aperçu en grand des images de projets ----------
     S'applique automatiquement à tout cadre .project-cover qui contient une image. */
  var lb = $('#lightbox');
  if (lb && typeof lb.showModal === 'function') {
    var lbImg = $('#lbImg'), lbCap = $('#lbCap');
    $$('.project-cover').forEach(function (cover) {
      var img = $('.project-img', cover);
      if (!img) return; // pas d'image : visuel de secours, rien à agrandir
      var name = ($('h3', cover.parentNode) || {}).textContent || '';
      cover.setAttribute('tabindex', '0');
      cover.setAttribute('role', 'button');
      cover.setAttribute('aria-label', 'Agrandir l’aperçu du projet ' + name);
      var z = document.createElement('span');
      z.className = 'zoom'; z.setAttribute('aria-hidden', 'true');
      z.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';
      cover.appendChild(z);
      // Image introuvable : le cadre n'est plus cliquable
      img.addEventListener('error', function () {
        cover.removeAttribute('tabindex');
        cover.removeAttribute('role');
        cover.removeAttribute('aria-label');
      });
      function open() {
        if (!img.isConnected) return;
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt;
        lbCap.textContent = name;
        lb.showModal();
      }
      cover.addEventListener('click', open);
      cover.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.closest('.lb-close')) lb.close(); });
  }

  /* ---------- Année du pied de page ---------- */
  var y = $('#year');
  if (y) y.textContent = new Date().getFullYear();
})();