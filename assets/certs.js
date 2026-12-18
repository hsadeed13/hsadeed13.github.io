// Certificates: filters, count-up stats, foil tilt, and a full-screen viewer
// that collects every certificate image on the page (education included).
(function () {
  var section = document.getElementById('certificates');
  if (!section) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Filters
  var tabsWrap = section.querySelector('.cg-tabs');
  var groups = section.querySelectorAll('.cert-group');
  if (tabsWrap) {
    tabsWrap.hidden = false;
    var tabs = tabsWrap.querySelectorAll('.cg-tab');
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        tabs.forEach(function (o) { o.setAttribute('aria-pressed', String(o === t)); });
        groups.forEach(function (g) {
          var show = t.dataset.show === 'all' || g.id === t.dataset.show;
          var wasHidden = g.classList.contains('cg-hide');
          g.classList.toggle('cg-hide', !show);
          if (show && (wasHidden || t.dataset.show !== 'all')) {
            g.classList.remove('cg-enter'); void g.offsetWidth; g.classList.add('cg-enter');
          }
        });
      });
    });
  }

  // Count-up stats
  var nums = section.querySelectorAll('.cg-stat b[data-count]');
  if (!reduce && 'IntersectionObserver' in window) {
    nums.forEach(function (n) { n.textContent = '0'; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var el = e.target, to = parseInt(el.dataset.count, 10), t0 = null;
        var step = function (t) {
          if (!t0) t0 = t;
          var k = Math.min(1, (t - t0) / 900);
          el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3))));
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { io.observe(n); });
  }

  // Foil tilt + sheen on certificate previews
  section.querySelectorAll('.cert-shot > a').forEach(function (a) {
    if (a.classList.contains('cg-behind')) return;
    a.classList.add('cg-foil');
    if (reduce || !fine) return;
    var inStack = !!a.closest('.cg-stack');
    var raf = null, last = null;
    var apply = function () {
      raf = null;
      var r = a.getBoundingClientRect();
      var x = (last.clientX - r.left) / r.width, y = (last.clientY - r.top) / r.height;
      a.style.setProperty('--fx', (x * 100).toFixed(1) + '%');
      a.style.setProperty('--fy', (y * 100).toFixed(1) + '%');
      if (!inStack) a.style.transform = 'perspective(900px) rotateY(' + ((x - 0.5) * 16).toFixed(2) + 'deg) rotateX(' + ((0.5 - y) * 16).toFixed(2) + 'deg) scale(1.03)';
    };
    a.addEventListener('pointermove', function (e) { last = e; if (!raf) raf = requestAnimationFrame(apply); });
    a.addEventListener('pointerleave', function () { if (raf) cancelAnimationFrame(raf); raf = null; if (!inStack) a.style.transform = ''; });
  });

  // ---------- Viewer ----------
  var captions = {
    'inventx-2025-silver-award': 'iNVENTX 2025 · Silver award certificate',
    'inventx-2025-participation': 'iNVENTX 2025 · Participation certificate',
    'utem-bcs-degree': 'UTeM · Bachelor of Computer Science degree certificate',
    'utem-supplement-transcript': 'UTeM · Supplement transcript',
    'oracle-java-foundations': 'Oracle Academy · Java Foundations',
    'udemy-angular-11': 'Udemy · Angular 11: Develop your first mobile app',
    'udemy-certificate': 'Udemy · Create your own Uber app with Flutter & Firebase',
    'reference-mashanum-osman-p1': 'Reference letter · Dr. Mashanum Osman · page 1',
    'reference-mashanum-osman-p2': 'Reference letter · Dr. Mashanum Osman · page 2',
    'reference-nor-hafeizah-hassan-p1': 'Reference letter · Dr. Nor Hafeizah Hassan · page 1',
    'reference-nor-hafeizah-hassan-p2': 'Reference letter · Dr. Nor Hafeizah Hassan · page 2'
  };
  var capFor = function (src) {
    for (var k in captions) if (src.indexOf(k) !== -1) return captions[k];
    return 'Certificate';
  };

  // Gather every certificate image link on the page, in page order
  var items = [], bySrc = {};
  var add = function (src, link) {
    if (bySrc[src] !== undefined) return bySrc[src];
    bySrc[src] = items.length;
    items.push({ src: src, cap: capFor(src), link: link || src });
    return bySrc[src];
  };
  var triggers = [];
  // The fanned-out picture behind the award is added last so the award comes first
  var jpgLinks = Array.prototype.slice.call(document.querySelectorAll('main a[href$=".jpg"]'));
  jpgLinks.filter(function (a) { return !a.classList.contains('cg-behind'); })
    .concat(jpgLinks.filter(function (a) { return a.classList.contains('cg-behind'); }))
    .forEach(function (a) { triggers.push([a, add(a.getAttribute('href'))]); });
  // The Udemy preview links to Udemy; its picture opens in the viewer, the button still goes to Udemy
  section.querySelectorAll('.cert-shot > a:not([href$=".jpg"])').forEach(function (a) {
    var img = a.querySelector('img');
    if (img) triggers.push([a, add(img.getAttribute('src'), a.getAttribute('href'))]);
  });
  if (!items.length || !window.HTMLDialogElement) return;

  var dlg = document.createElement('dialog');
  dlg.className = 'cg-viewer';
  dlg.setAttribute('aria-label', 'Certificate viewer');
  dlg.innerHTML =
    '<div class="cg-top"><div><span class="cg-count"></span><span class="cg-cap"></span></div>' +
    '<div class="cg-top-actions"><a class="cg-btn cg-open" target="_blank" rel="noopener">Open original</a>' +
    '<button type="button" class="cg-btn cg-close">Close &#10005;</button></div></div>' +
    '<div class="cg-stage"><img alt=""><button type="button" class="cg-btn cg-nav cg-prev" aria-label="Previous certificate">&#8249;</button>' +
    '<button type="button" class="cg-btn cg-nav cg-next" aria-label="Next certificate">&#8250;</button></div>' +
    '<div class="cg-thumbs"></div>';
  document.body.appendChild(dlg);
  var stage = dlg.querySelector('.cg-stage'), img = stage.querySelector('img');
  var thumbs = dlg.querySelector('.cg-thumbs');
  items.forEach(function (it, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', it.cap);
    b.innerHTML = '<img src="' + it.src + '" alt="" loading="lazy">';
    b.addEventListener('click', function () { show(i, i > cur ? 1 : -1); });
    thumbs.appendChild(b);
  });
  var cur = 0;
  function show(i, dir) {
    cur = (i + items.length) % items.length;
    var it = items[cur];
    stage.classList.remove('cg-zoomed');
    img.src = it.src;
    img.alt = it.cap;
    img.style.setProperty('--from', (dir || 0) * 50 + 'px');
    img.classList.remove('cg-slide'); void img.offsetWidth; img.classList.add('cg-slide');
    dlg.querySelector('.cg-count').textContent = (cur + 1) + ' / ' + items.length;
    dlg.querySelector('.cg-cap').textContent = it.cap;
    var open = dlg.querySelector('.cg-open');
    open.href = it.link;
    open.textContent = it.link === it.src ? 'Open original' : 'Verify on Udemy';
    thumbs.querySelectorAll('button').forEach(function (b, k) {
      b.setAttribute('aria-current', String(k === cur));
      if (k === cur && b.scrollIntoView) b.scrollIntoView({ block: 'nearest', inline: 'center' });
    });
  }
  triggers.forEach(function (t) {
    t[0].addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      dlg.showModal();
      show(t[1], 0);
    });
  });
  dlg.querySelector('.cg-close').addEventListener('click', function () { dlg.close(); });
  dlg.querySelector('.cg-prev').addEventListener('click', function () { show(cur - 1, -1); });
  dlg.querySelector('.cg-next').addEventListener('click', function () { show(cur + 1, 1); });
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { show(cur + 1, 1); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { show(cur - 1, -1); e.preventDefault(); }
  });
  // Click the picture to zoom; move to pan
  // offsetLeft/Width ignore the zoom transform, so the origin tracks the pointer without jitter
  function origin(e) {
    var sr = stage.getBoundingClientRect();
    var x = (e.clientX - sr.left - img.offsetLeft) / img.offsetWidth;
    var y = (e.clientY - sr.top - img.offsetTop) / img.offsetHeight;
    img.style.transformOrigin = (Math.max(0, Math.min(1, x)) * 100).toFixed(1) + '% ' + (Math.max(0, Math.min(1, y)) * 100).toFixed(1) + '%';
  }
  img.addEventListener('click', function (e) { origin(e); stage.classList.toggle('cg-zoomed'); });
  img.addEventListener('pointermove', function (e) { if (stage.classList.contains('cg-zoomed')) origin(e); });
  // Click outside the picture closes
  stage.addEventListener('click', function (e) { if (e.target === stage) dlg.close(); });
  // Swipe on phones
  var sx = null;
  stage.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    if (sx === null || stage.classList.contains('cg-zoomed')) return;
    var dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  });
})();
