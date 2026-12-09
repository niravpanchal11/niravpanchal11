// Portfolio interactions: theme, nav, typed role, reveal-on-scroll, contact form
(function () {
  'use strict';

  var root = document.documentElement;
  var CFG = window.PORTFOLIO_CONFIG || { API_BASE: '', API_KEY: '' };
  var API = CFG.API_BASE;

  // Theme toggle ---------------------------------------------------------
  var themeBtn = document.getElementById('themeToggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
    });
  }

  // Nav: border on scroll, mobile menu, active link ---------------------
  var nav = document.getElementById('nav');
  var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var menuBtn = document.getElementById('menuToggle');
  var links = document.getElementById('navLinks');
  if (menuBtn && links) {
    var setMenu = function (open) {
      links.classList.toggle('open', open);
      document.body.classList.toggle('menu-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menuBtn.innerHTML = open ? '<i class="bi bi-x-lg"></i>' : '<i class="bi bi-list"></i>';
    };
    menuBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setMenu(!links.classList.contains('open'));
    });
    links.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    // Close on outside tap, Esc, or when resizing up to desktop
    document.addEventListener('click', function (e) {
      if (links.classList.contains('open') && !e.target.closest('#navLinks')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && links.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
    });
    window.matchMedia('(min-width: 992px)').addEventListener('change', function (mq) { if (mq.matches) setMenu(false); });
  }

  var navAnchors = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));
  if ('IntersectionObserver' in window) {
    var sectionObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navAnchors.forEach(function (a) {
          a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { sectionObs.observe(s); });
  }

  // Typed role -----------------------------------------------------------
  var typed = document.getElementById('typed');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (typed && !reduce) {
    var roles = ['Senior AI/ML & Data Engineer', 'Generative AI & RAG Engineer', 'Databricks & PySpark Engineer', 'MLOps & Cloud Engineer'];
    var r = 0, i = roles[0].length, deleting = true;
    var tick = function () {
      var word = roles[r];
      typed.textContent = word.slice(0, i);
      var delay = deleting ? 45 : 85;
      if (deleting && i === 0) { deleting = false; r = (r + 1) % roles.length; delay = 300; }
      else if (!deleting && i === roles[r].length) { deleting = true; delay = 1800; }
      i += deleting ? -1 : 1;
      setTimeout(tick, delay);
    };
    setTimeout(tick, 1800);
  }

  // Reveal on scroll -----------------------------------------------------
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); revealObs.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { revealObs.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  // Footer year ----------------------------------------------------------
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Contact form ---------------------------------------------------------
  var form = document.getElementById('contactForm');
  if (form) {
    var btn = document.getElementById('submitBtn');
    var alertBox = document.getElementById('submitMessage');
    var show = function (ok, html) {
      alertBox.className = 'form-alert show ' + (ok ? 'ok' : 'err');
      alertBox.innerHTML = html;
    };

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }

      var data = {
        name: form.name.value.trim(),
        email: form.email.value.trim(),
        subject: form.subject.value.trim(),
        message: form.message.value.trim()
      };
      var original = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<i class="bi bi-hourglass-split"></i> Sending…';

      try {
        var res = await fetch(API + '/send-email', {
          method: 'POST',
          headers: CFG.API_KEY
            ? { 'Content-Type': 'application/json', apikey: CFG.API_KEY }
            : { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        var result = await res.json();
        if (!result.success) throw new Error(result.message || 'Send failed');
        show(true, '<i class="bi bi-check-circle"></i> Thanks! Your message has been sent — I\'ll get back to you soon.');
        form.reset();
      } catch (err) {
        show(false, '<i class="bi bi-exclamation-triangle"></i> Couldn\'t send right now. Please email me at <a href="mailto:niravpanchal9980@gmail.com">niravpanchal9980@gmail.com</a>.');
      } finally {
        btn.disabled = false;
        btn.innerHTML = original;
      }
    });
  }
})();
