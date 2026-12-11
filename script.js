/* ===== Vishwanath Metals – site script ===== */
(function () {
  'use strict';

  // ---- Settings: change these if your number or email changes ----
  var WHATSAPP_NUMBER = '918901398347';            // country code + number, no "+" or spaces
  var ENQUIRY_EMAIL = 'info@vishwanathmetals.com';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var PHONE_RE = /^[0-9+\-\s]{8,15}$/;

  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  // ---- Mobile menu ----
  var toggle = $('#navToggle');
  var nav = $('#mainNav');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  $$('a, button', nav).forEach(function (el) { el.addEventListener('click', function () { setMenu(false); }); });

  // ---- Product filter tabs ----
  var tabs = $$('.tab');
  var cards = $$('.pcard');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var f = tab.dataset.filter;
      tabs.forEach(function (t) { t.classList.toggle('is-active', t === tab); });
      cards.forEach(function (c) { c.hidden = !(f === 'all' || c.dataset.group === f); });
    });
  });

  // ---- Reveal on scroll ----
  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); obs.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    $$('.reveal').forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 70 + 'ms';
      obs.observe(el);
    });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('is-visible'); });
  }




  // ---- Rotating hero headline ----
  var rot = $('#heroRotator');
  if (rot) {
    var lines = $$('.rotator__item', rot);
    var dots = $$('.rotator__dots .rdot');
    var li = 0, rtimer;
    function showLine(n) {
      if (n === li) return;
      var prev = lines[li];
      prev.classList.remove('is-active'); prev.classList.add('is-leaving'); prev.setAttribute('aria-hidden', 'true');
      setTimeout(function () { prev.classList.remove('is-leaving'); }, 800);
      li = n;
      lines[li].classList.add('is-active'); lines[li].removeAttribute('aria-hidden');
      dots.forEach(function (d, i) {
        d.classList.remove('is-active');
        if (i === li) { void d.offsetWidth; d.classList.add('is-active'); }
      });
    }
    function startRot() { clearInterval(rtimer); rtimer = setInterval(function () { showLine((li + 1) % lines.length); }, 4200); }
    dots.forEach(function (d, i) { d.addEventListener('click', function () { showLine(i); startRot(); }); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) clearInterval(rtimer); else startRot(); });
    startRot();
  }


  // ---- Hero background photos: crossfade ----
  var bgs = $$('.hero__bg');
  if (bgs.length > 1 && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    var bi = 0;
    setInterval(function () {
      bgs[bi].classList.remove('is-on');
      bi = (bi + 1) % bgs.length;
      bgs[bi].classList.add('is-on');
    }, 6000);
  }

  // ---- 3D hero photos follow the mouse ----
  var heroEl = $('#home');
  var stage = $('#heroStage');
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (heroEl && stage && fine && !still) {
    var hraf = null;
    heroEl.addEventListener('mousemove', function (e) {
      var r = heroEl.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;   // -0.5 … 0.5
      var y = (e.clientY - r.top) / r.height - 0.5;
      if (hraf) cancelAnimationFrame(hraf);
      hraf = requestAnimationFrame(function () {
        stage.style.transform = 'rotateY(' + (x * 18).toFixed(2) + 'deg) rotateX(' + (-y * 12).toFixed(2) + 'deg) translateX(' + (x * 14).toFixed(1) + 'px)';
      });
    });
    heroEl.addEventListener('mouseleave', function () { stage.style.transform = ''; });
  }

  // ---- 3D tilt on product & service cards (mouse / trackpad only) ----
  var canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (canHover && !reduce) {
    $$('.tilt').forEach(function (card) {
      var raf = null;
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width;
        var y = (e.clientY - r.top) / r.height;
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(function () {
          card.classList.add('is-tilting');
          card.style.transition = 'transform .08s linear, box-shadow .3s ease';
          card.style.transform = 'perspective(900px) rotateX(' + ((0.5 - y) * 12).toFixed(2) + 'deg) rotateY(' + ((x - 0.5) * 14).toFixed(2) + 'deg) translateY(-6px)';
          card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
          card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        });
      });
      card.addEventListener('mouseleave', function () {
        if (raf) cancelAnimationFrame(raf);
        card.classList.remove('is-tilting');
        card.style.transition = 'transform .5s ease, box-shadow .3s ease';
        card.style.transform = '';
      });
    });
  }


  // ---- Core values card: highlight each value in turn ----
  var values = $$('#valuesCard li');
  if (values.length) {
    var vi = 0;
    setInterval(function () {
      values[vi].classList.remove('is-active');
      vi = (vi + 1) % values.length;
      values[vi].classList.add('is-active');
    }, 2200);
  }

  // ---- Enquiry modal ----
  var modal = $('#enquiryModal');
  var form = $('#enquiryForm');
  var errorBox = $('#formError');
  var lastFocus = null;

  function openModal(product, phone) {
    lastFocus = document.activeElement;
    if (product) $('#enqProduct').value = product;
    if (phone) form.elements.phone.value = phone;
    errorBox.textContent = '';
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(function () { form.elements.name.focus(); }, 50);
  }
  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  $$('[data-enquire]').forEach(function (b) {
    b.addEventListener('click', function () { openModal(b.getAttribute('data-enquire') || ''); });
  });
  $('#modalClose').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

  // Hero quick form → opens full enquiry with phone filled
  var quick = $('#quickForm');
  quick.addEventListener('submit', function (e) {
    e.preventDefault();
    var phone = $('#quickPhone').value.trim();
    if (phone && !PHONE_RE.test(phone)) { quick.classList.add('invalid'); return; }
    quick.classList.remove('invalid');
    openModal('', phone);
  });

  // Send via WhatsApp or email (no server needed)
  var via = 'whatsapp';
  $$('.form__actions [type="submit"]').forEach(function (b) {
    b.addEventListener('click', function () { via = b.dataset.via; });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements;
    var name = f.name.value.trim();
    var phone = f.phone.value.trim();
    f.name.classList.toggle('invalid', !name);
    f.phone.classList.toggle('invalid', !PHONE_RE.test(phone));
    if (!name || !PHONE_RE.test(phone)) {
      errorBox.textContent = 'Please enter your name and a valid phone number.';
      return;
    }
    errorBox.textContent = '';
    var text = [
      'New enquiry from website',
      'Name: ' + name,
      f.company.value.trim() && 'Company: ' + f.company.value.trim(),
      'Phone: ' + phone,
      f.email.value.trim() && 'Email: ' + f.email.value.trim(),
      'Product: ' + f.product.value,
      f.requirement.value.trim() && 'Requirement: ' + f.requirement.value.trim()
    ].filter(Boolean).join('\n');
    if (via === 'email') {
      window.location.href = 'mailto:' + ENQUIRY_EMAIL +
        '?subject=' + encodeURIComponent('Enquiry: ' + f.product.value + ' – ' + name) +
        '&body=' + encodeURIComponent(text);
    } else {
      window.open('https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    }
    form.reset();
    $('#quickPhone').value = '';
    closeModal();
  });
})();
