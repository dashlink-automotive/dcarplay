/* DashLink CarPlay website. Plain ES5 on purpose: the download page has to work in old head unit browsers. */
(function () {
  'use strict';
  // The GitHub repository whose Releases hold the APK. Change it here and in the links marked data-apk.
  var REPO = 'dashlink-automotive/dcarplay';
  var d = document;
  function all(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function id(n) { return d.getElementById(n); }

  /* menu */
  var nav = d.querySelector('.nav'), menu = d.querySelector('.menu');
  if (menu) {
    var setMenu = function (open) { nav.classList[open ? 'add' : 'remove']('open'); menu.setAttribute('aria-expanded', open); };
    menu.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    all('.nav nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
    });
  }

  /* the CarPlay screens: buttons, arrow keys or a swipe */
  var tabs = all('[role=tab]'), glass = d.querySelector('.glass');
  function show(i, focus) {
    if (i < 0 || i >= tabs.length) return;
    tabs.forEach(function (t, n) {
      var on = n === i;
      t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
      id(t.getAttribute('aria-controls')).classList[on ? 'add' : 'remove']('on');
    });
    if (focus) tabs[i].focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { show(i); });
    t.addEventListener('keydown', function (e) {
      var step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (step) { e.preventDefault(); show((i + step + tabs.length) % tabs.length, true); }
    });
  });
  if (glass) {
    var x0 = null;
    glass.addEventListener('touchstart', function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    glass.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) <= 40) return;
      for (var i = 0; i < tabs.length; i++) if (tabs[i].getAttribute('aria-selected') === 'true') { show(i + (dx < 0 ? 1 : -1)); return; }
    });
  }

  /* scroll motion, home page only. Without it (reduced motion, old browser, no script) everything is simply in place. */
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (d.body.className === 'home' && !calm && window.IntersectionObserver && window.requestAnimationFrame) (function () {
    // 1. Things below the fold rise into place once, one after another. The tall top margin catches whatever a menu jump skips.
    var io = new IntersectionObserver(function (list) {
      var n = 0;
      list.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        io.unobserve(el);
        el.style.transitionDelay = (e.boundingClientRect.bottom < 0 ? 0 : Math.min(n++, 5) * 80) + 'ms';
        el.classList.add('in');
        setTimeout(function () { el.classList.remove('rise'); el.classList.remove('in'); el.style.transitionDelay = ''; }, 1500);
      });
    }, { rootMargin: '99999px 0px -8% 0px' });
    all('.sec .head,.tiles li,.two article,.mini,.cols li,.wide,.specs li,tbody tr,.steps li,.need-w,.qa,.final .wrap,.family .wrap').forEach(function (el) {
      if (el.getBoundingClientRect().top < innerHeight) return;
      el.classList.add('rise'); io.observe(el);
    });

    // 2. The statement lights up word by word.
    var say = d.querySelector('.say p'), words = [], lit = -1;
    say.innerHTML = say.textContent.trim().split(/\s+/).map(function (w) { return '<i>' + w + '</i>'; }).join(' ');
    say.classList.add('words');
    words = all('i', say);

    // 3. Pictures that follow the scroll.
    var intro = d.querySelector('.hero .wrap'), heroBox = d.querySelector('.shot-hero'), hero = heroBox.firstElementChild;
    var stage = d.querySelector('.stage'), unit = d.querySelector('.unit'), dashBox = d.querySelector('.shot-dash'), dash = dashBox.firstElementChild;
    function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    function ease(v) { return 1 - (1 - v) * (1 - v); }
    var queued = false;
    function draw() {
      queued = false;
      var H = innerHeight, y = window.pageYOffset;
      var introEnd = intro.offsetTop + intro.offsetHeight, h = heroBox.getBoundingClientRect(), s = say.getBoundingClientRect(),
        u = stage.getBoundingClientRect(), b = dashBox.getBoundingClientRect();
      if (h.bottom > 0) {
        var p = clamp(y / introEnd);
        intro.style.opacity = 1 - clamp((p - .3) / .55);
        hero.style.transform = 'scale(' + (1 + .07 * p) + ')';
      }
      var n = Math.round(clamp((H * .86 - s.top) / (H * .46)) * words.length);
      if (n !== lit) { words.forEach(function (w, i) { w.className = i < n ? 'on' : ''; }); lit = n; }
      if (u.top < H * 1.1 && u.bottom > 0) {
        var t = ease(clamp((H - u.top) / Math.min(H * .7, u.height)));
        unit.style.transform = t === 1 ? 'none' : 'perspective(1400px) rotateX(' + 16 * (1 - t) + 'deg) scale(' + (.9 + .1 * t) + ')';
      }
      if (b.top < H * 1.1 && b.bottom > 0) {
        var q = ease(clamp((H - b.top) / Math.min(H * .8, b.height)));
        dash.style.opacity = .08 + .92 * q;
        dash.style.transform = q === 1 ? 'none' : 'scale(' + (.88 + .12 * q) + ')';
      }
    }
    function queue() { if (!queued) { queued = true; requestAnimationFrame(draw); } }
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    draw();
  })();

  /* download page */
  var apk = id('apk');
  if (apk) {
    var ua = navigator.userAgent, small = Math.min(screen.width, screen.height) <= 500;
    var iphone = /iPhone|iPod/.test(ua);
    if (iphone || (/Android/.test(ua) && small && innerHeight > innerWidth)) {
      id('onPhone').hidden = false;
      if (iphone) id('onPhoneTitle').textContent = 'You’re on your iPhone. This app goes on the head unit.';
    }
    var share = id('share'), link = location.href.split(/[?#]/)[0];
    share.addEventListener('click', function () {
      if (navigator.share) { navigator.share({ title: d.title, url: link }).catch(function () {}); return; }
      if (navigator.clipboard) navigator.clipboard.writeText(link).then(function () { share.textContent = 'Link copied'; });
    });
    if (!navigator.share && !navigator.clipboard) share.hidden = true;

    // Newest release that carries an .apk, pre-releases included. If GitHub can't be reached the button still opens the Releases page.
    if (window.fetch) fetch('https://api.github.com/repos/' + REPO + '/releases?per_page=10').then(function (r) {
      if (r.status === 404) return [];
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (list) {
      for (var i = 0; i < list.length; i++) for (var j = 0; j < list[i].assets.length; j++) {
        var a = list[i].assets[j];
        if (!/\.apk$/i.test(a.name)) continue;
        apk.href = a.browser_download_url;
        id('ver').textContent = 'Version ' + list[i].tag_name.replace(/^v/i, '');
        id('size').textContent = (a.size / 1e6).toFixed(1) + ' MB';
        id('date').textContent = new Date(list[i].published_at).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
        return;
      }
      apk.parentNode.hidden = true; id('none').hidden = false;
    }).catch(function () {});
  }
})();
