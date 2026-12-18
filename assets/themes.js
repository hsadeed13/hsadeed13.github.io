// Home page section themes: timeline progress, CGPA count-up, and project card tilt.
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Timeline line fills as the section scrolls past
  var tl = document.querySelector('.tl');
  if (tl) {
    if (reduce) { tl.style.setProperty('--tl-progress', 1); }
    else {
      var ticking = false;
      var update = function () {
        ticking = false;
        var r = tl.getBoundingClientRect();
        var start = window.innerHeight * 0.75;
        var p = (start - r.top) / (r.height || 1);
        tl.style.setProperty('--tl-progress', Math.max(0, Math.min(1, p)).toFixed(3));
      };
      window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
      window.addEventListener('resize', update);
      update();
    }
  }

  // Count-up for numbers in the timeline (CGPA)
  var counters = document.querySelectorAll('.tl-count');
  if (counters.length && !reduce && 'IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        co.unobserve(e.target);
        var el = e.target, to = parseFloat(el.dataset.to), dec = (el.dataset.to.split('.')[1] || '').length, t0 = null;
        var step = function (t) {
          if (!t0) t0 = t;
          var k = Math.min(1, (t - t0) / 1400), ease = 1 - Math.pow(1 - k, 3);
          el.textContent = (to * ease).toFixed(dec);
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { co.observe(c); });
  }

  // 3D tilt, glare and screenshot parallax on project cards (mouse only)
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (reduce || !fine) return;
  document.querySelectorAll('.theme-studio .project').forEach(function (card) {
    var img = card.querySelector('.project-shot img');
    var raf = null, last = null;
    var apply = function () {
      raf = null;
      var r = card.getBoundingClientRect();
      var x = (last.clientX - r.left) / r.width - 0.5;
      var y = (last.clientY - r.top) / r.height - 0.5;
      card.style.transform = 'perspective(1200px) rotateY(' + (x * 7).toFixed(2) + 'deg) rotateX(' + (-y * 7).toFixed(2) + 'deg) translateY(-6px)';
      card.style.setProperty('--gx', ((x + 0.5) * 100).toFixed(1) + '%');
      card.style.setProperty('--gy', ((y + 0.5) * 100).toFixed(1) + '%');
      if (img) img.style.transform = 'translate(' + (-x * 18).toFixed(1) + 'px,' + (-y * 12).toFixed(1) + 'px) scale(1.06)';
    };
    card.addEventListener('pointermove', function (e) { last = e; if (!raf) raf = requestAnimationFrame(apply); });
    card.addEventListener('pointerleave', function () {
      if (raf) { cancelAnimationFrame(raf); raf = null; }
      card.style.transform = '';
      if (img) img.style.transform = '';
    });
  });
})();
