// Shared motion for every page: drifting background, scroll reveal,
// and (on the home page) the interactive skills panel.
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Drifting background
  if (!document.querySelector('.mx-bg')) {
    var bg = document.createElement('div');
    bg.className = 'mx-bg';
    bg.setAttribute('aria-hidden', 'true');
    bg.innerHTML = '<i></i><i></i><i></i>';
    document.body.prepend(bg);
  }

  // Scroll reveal: hide only what is still below the first screen, so nothing visible flickers
  var targets = document.querySelectorAll(
    '.sec-head, .project, .cert, .tl-item, .ref-card, .sk-card, .sk-detail, .contact, .browser, .phone, .col, .spec, .stack, .notes, .tables, .closing, .thesis, .cert-subhead'
  );
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('mx-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px', threshold: 0.04 });
    var vh = window.innerHeight;
    targets.forEach(function (el) {
      if (el.getBoundingClientRect().top < vh * 0.92) return;
      // stagger siblings that sit in the same row
      var sibs = el.parentElement ? Array.prototype.filter.call(el.parentElement.children, function (c) { return c.matches && c.matches('.sk-card, .browser, .phone, .col, .tl-item, .ref-card'); }) : [];
      var i = sibs.indexOf(el);
      if (i > 0) el.style.setProperty('--mx-delay', (Math.min(i, 5) * 0.08) + 's');
      el.classList.add('mx-reveal');
      io.observe(el);
    });
  }

  // Interactive skills (home page)
  var grid = document.querySelector('.sk-grid');
  if (!grid) return;
  var detail = document.querySelector('.sk-detail');
  var tabs = document.querySelectorAll('.sk-tab');
  var cards = grid.querySelectorAll('.sk-card');
  var pills = grid.querySelectorAll('.sk-pill');
  var projects = {
    momentum: ['Momentum', 'projects/momentum/'],
    toppick: ['TopPick Reviews', 'projects/toppick-reviews/']
  };
  var hint = detail.innerHTML;
  document.querySelector('.sk-tabs').hidden = false;
  detail.hidden = false;

  function setFilter(cat) {
    tabs.forEach(function (t) { t.setAttribute('aria-pressed', String(t.dataset.cat === cat)); });
    grid.classList.toggle('sk-filtered', cat !== 'all');
    cards.forEach(function (c) { c.classList.toggle('sk-on', cat !== 'all' && c.dataset.cat === cat); });
  }

  function flash() {
    detail.classList.remove('sk-flash'); void detail.offsetWidth; detail.classList.add('sk-flash');
  }

  tabs.forEach(function (t) {
    t.addEventListener('click', function () { setFilter(t.dataset.cat); });
  });

  pills.forEach(function (p) {
    p.addEventListener('click', function () {
      var on = p.getAttribute('aria-pressed') === 'true';
      pills.forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      if (on) { detail.innerHTML = hint; flash(); return; }
      p.setAttribute('aria-pressed', 'true');
      var card = p.closest('.sk-card');
      var html = '<span class="sk-cat">' + card.querySelector('h3').textContent + '</span><strong>' + p.textContent + '</strong>';
      var used = (p.dataset.used || '').split(' ').filter(Boolean);
      if (used.length) {
        html += '<span class="sk-cat">Used in</span>' + used.map(function (k) {
          return '<a href="' + projects[k][1] + '">' + projects[k][0] + ' &rarr;</a>';
        }).join('');
      }
      detail.innerHTML = html;
      flash();
    });
  });
})();
