(function () {
  var body = document.body;
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('mnav');
  burger.addEventListener('click', function () { nav.classList.toggle('is-open'); });
  nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') nav.classList.remove('is-open'); });

  var filters = document.querySelectorAll('.filters button');
  var items = document.querySelectorAll('.item');
  function applyFilter(f) {
    filters.forEach(function (b) { b.classList.toggle('is-active', b.dataset.filter === f); });
    var winter = body.classList.contains('is-winter');
    items.forEach(function (item) {
      var cats = item.dataset.cat.split(' ');
      var off = !winter && f !== 'ny' && cats.indexOf('ny') > -1;
      item.classList.toggle('is-hidden', off || (f !== 'all' && cats.indexOf(f) === -1));
    });
  }
  filters.forEach(function (b) { b.addEventListener('click', function () { applyFilter(b.dataset.filter); }); });
  document.querySelectorAll('[data-go]').forEach(function (a) {
    a.addEventListener('click', function () { applyFilter(a.dataset.go); });
  });

  var season = document.getElementById('season');
  function isWinterDate(d) {
    var m = d.getMonth();
    return m === 10 || m === 11 || (m === 0 && d.getDate() <= 15);
  }
  function setSeason(winter) {
    body.classList.toggle('is-winter', winter);
    season.setAttribute('aria-pressed', winter);
    applyFilter('all');
  }
  season.addEventListener('click', function () {
    var winter = !body.classList.contains('is-winter');
    localStorage.setItem('season', winter ? 'winter' : 'year');
    setSeason(winter);
  });
  var saved = localStorage.getItem('season');
  setSeason(saved ? saved === 'winter' : isWinterDate(new Date()));

  var select = document.getElementById('programSelect');
  if (select) {
    var preset = new URLSearchParams(location.search).get('p');
    if (preset) select.value = preset;
    document.querySelectorAll('[data-program]').forEach(function (el) {
      el.addEventListener('click', function () {
        select.value = el.dataset.program;
        if (el.tagName === 'BUTTON') document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
      });
    });
    var form = document.querySelector('.form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      form.querySelector('.form__done').hidden = false;
    });
  }

  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window) {
    var reveal = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); reveal.unobserve(e.target); }
      });
    }, { threshold: .2 });
    document.querySelectorAll('.reveal').forEach(function (el) { reveal.observe(el); });

    var play = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (!v.src) v.src = v.dataset.src;
          v.play().catch(function () {});
        } else v.pause();
      });
    }, { rootMargin: '80px' });
    if (!still) document.querySelectorAll('video[data-src]').forEach(function (v) { play.observe(v); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-in'); });
  }

  if (!still && matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.showcard').forEach(function (c) {
      c.addEventListener('mousemove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.classList.add('is-live');
        c.style.setProperty('--ry', (x - .5) * 10 + 'deg');
        c.style.setProperty('--rx', (.5 - y) * 8 + 'deg');
        c.style.setProperty('--mx', x * 100 + '%');
        c.style.setProperty('--my', y * 100 + '%');
      });
      c.addEventListener('mouseleave', function () {
        c.style.setProperty('--rx', '0deg');
        c.style.setProperty('--ry', '0deg');
      });
    });
  }

  document.querySelectorAll('.rt').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://rutube.ru/play/embed/' + b.dataset.rt + '?autoplay=1';
      f.allow = 'autoplay; fullscreen; picture-in-picture; clipboard-write';
      f.allowFullscreen = true;
      f.className = 'rt rt--on';
      b.replaceWith(f);
    });
  });

  var viewer = document.getElementById('viewer');
  if (!viewer) return;
  var bars = document.getElementById('viewerBars');
  var media = document.getElementById('viewerMedia');
  var title = document.getElementById('viewerTitle');
  var list = [], fills = [], current = 0, timer = null, start = 0, video = null;

  function show(i) {
    if (i < 0) i = 0;
    if (i >= list.length) return close();
    current = i;
    var s = list[i];
    var t = s.querySelector('.story__title, .reel__title');
    title.textContent = s.dataset.title || (t ? t.textContent : '');
    fills.forEach(function (f, n) { f.style.width = n < i ? '100%' : '0'; });
    media.innerHTML = '';
    video = null;
    if (s.dataset.src) {
      video = document.createElement('video');
      video.src = s.dataset.src;
      video.poster = s.dataset.img || '';
      video.autoplay = true;
      video.playsInline = true;
      video.addEventListener('ended', function () { show(current + 1); });
      media.appendChild(video);
    } else {
      var img = new Image();
      img.src = s.dataset.img;
      img.alt = '';
      media.appendChild(img);
      start = performance.now();
    }
    cancelAnimationFrame(timer);
    tick();
  }

  function tick() {
    var p;
    if (video) {
      p = video.duration ? video.currentTime / video.duration : 0;
    } else {
      p = Math.min((performance.now() - start) / 5000, 1);
      if (p >= 1) return show(current + 1);
    }
    fills[current].style.width = p * 100 + '%';
    timer = requestAnimationFrame(tick);
  }

  function open(group, i) {
    list = Array.prototype.slice.call(group.querySelectorAll('[data-story]'));
    bars.innerHTML = list.map(function () { return '<span><i></i></span>'; }).join('');
    fills = bars.querySelectorAll('i');
    viewer.hidden = false;
    body.style.overflow = 'hidden';
    show(i);
  }

  function close() {
    cancelAnimationFrame(timer);
    viewer.hidden = true;
    media.innerHTML = '';
    video = null;
    body.style.overflow = '';
  }

  document.querySelectorAll('[data-stories]').forEach(function (group) {
    group.querySelectorAll('[data-story]').forEach(function (s, i) {
      s.addEventListener('click', function () { open(group, i); });
    });
  });
  viewer.querySelector('.viewer__close').addEventListener('click', close);
  viewer.querySelector('.viewer__zone--prev').addEventListener('click', function () { show(current - 1); });
  viewer.querySelector('.viewer__zone--next').addEventListener('click', function () { show(current + 1); });
  viewer.querySelector('.viewer__cta').addEventListener('click', close);
  viewer.addEventListener('click', function (e) { if (e.target === viewer) close(); });
  addEventListener('keydown', function (e) {
    if (viewer.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') show(current + 1);
    if (e.key === 'ArrowLeft') show(current - 1);
  });
})();
