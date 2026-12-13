(function () {
  var body = document.body;
  var header = document.querySelector('.header');
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('nav');
  burger.addEventListener('click', function () { nav.classList.toggle('is-open'); });
  nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') nav.classList.remove('is-open'); });
  addEventListener('scroll', function () { header.classList.toggle('is-scrolled', scrollY > 10); }, { passive: true });

  var filters = document.querySelectorAll('.filters button');
  var items = document.querySelectorAll('.item');

  function applyFilter(f) {
    filters.forEach(function (b) { b.classList.toggle('is-active', b.dataset.filter === f); });
    var winter = body.classList.contains('is-winter');
    items.forEach(function (item) {
      var cats = item.dataset.cat.split(' ');
      var off = !winter && cats.indexOf('ny') > -1;
      item.classList.toggle('is-hidden', off || (f !== 'all' && cats.indexOf(f) === -1));
    });
  }
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () { applyFilter(btn.dataset.filter); });
  });

  var season = document.getElementById('season');
  function isWinterDate(d) {
    var m = d.getMonth(), day = d.getDate();
    return m === 10 || m === 11 || (m === 0 && day <= 15);
  }
  function setSeason(winter) {
    body.classList.toggle('is-winter', winter);
    season.setAttribute('aria-pressed', winter);
    applyFilter('all');
    winter ? startSnow() : stopSnow();
  }
  season.addEventListener('click', function () {
    var winter = !body.classList.contains('is-winter');
    localStorage.setItem('season', winter ? 'winter' : 'year');
    setSeason(winter);
  });

  var select = document.getElementById('programSelect');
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

  var canvas = document.querySelector('.snow');
  var ctx = canvas.getContext('2d');
  var flakes = [], snowId = null;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }
  function startSnow() {
    if (calm || snowId) return;
    resize();
    flakes = [];
    var n = innerWidth < 720 ? 30 : 60;
    for (var i = 0; i < n; i++) {
      flakes.push({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, r: Math.random() * 1.6 + .5, s: Math.random() * .4 + .2, d: Math.random() * 6 });
    }
    (function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath();
      flakes.forEach(function (f) {
        f.y += f.s;
        f.d += .008;
        f.x += Math.sin(f.d) * .25;
        if (f.y > canvas.height) { f.y = -4; f.x = Math.random() * canvas.width; }
        ctx.moveTo(f.x, f.y);
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      });
      ctx.fill();
      snowId = requestAnimationFrame(draw);
    })();
  }
  function stopSnow() {
    cancelAnimationFrame(snowId);
    snowId = null;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  addEventListener('resize', function () { if (snowId) resize(); });

  var saved = localStorage.getItem('season');
  setSeason(saved ? saved === 'winter' : isWinterDate(new Date()));

  var track = document.getElementById('storiesTrack');
  document.querySelectorAll('.arrow').forEach(function (a) {
    a.addEventListener('click', function () { track.scrollBy({ left: a.dataset.dir * 512, behavior: 'smooth' }); });
  });

  var stories = Array.prototype.slice.call(document.querySelectorAll('.story'));
  var viewer = document.getElementById('viewer');
  var bars = document.getElementById('viewerBars');
  var media = document.getElementById('viewerMedia');
  var title = document.getElementById('viewerTitle');
  var current = 0, timer = null, start = 0, duration = 5000, video = null;

  bars.innerHTML = stories.map(function () { return '<span><i></i></span>'; }).join('');
  var fills = bars.querySelectorAll('i');

  function show(i) {
    if (i < 0) i = 0;
    if (i >= stories.length) return close();
    current = i;
    var s = stories[i];
    title.textContent = s.querySelector('.story__title').textContent;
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
      duration = 5000;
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
      p = Math.min((performance.now() - start) / duration, 1);
      if (p >= 1) return show(current + 1);
    }
    fills[current].style.width = p * 100 + '%';
    timer = requestAnimationFrame(tick);
  }

  function open(i) {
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

  stories.forEach(function (s, i) { s.addEventListener('click', function () { open(i); }); });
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
