(function () {
  var body = document.body;
  var header = document.querySelector('.header');
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('nav');
  burger.addEventListener('click', function () { nav.classList.toggle('is-open'); });
  nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') nav.classList.remove('is-open'); });
  addEventListener('scroll', function () { header.classList.toggle('is-scrolled', scrollY > 40); }, { passive: true });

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
  filters.forEach(function (b) { b.addEventListener('click', function () { applyFilter(b.dataset.filter); }); });

  var season = document.getElementById('season');
  var heroVideo = document.querySelector('.hero__video');
  function isWinterDate(d) {
    var m = d.getMonth();
    return m === 10 || m === 11 || (m === 0 && d.getDate() <= 15);
  }
  function setSeason(winter) {
    body.classList.toggle('is-winter', winter);
    season.setAttribute('aria-pressed', winter);
    applyFilter('all');
    if (heroVideo) winter ? heroVideo.play().catch(function () {}) : heroVideo.pause();
  }
  season.addEventListener('click', function () {
    var winter = !body.classList.contains('is-winter');
    localStorage.setItem('season', winter ? 'winter' : 'year');
    setSeason(winter);
  });
  var saved = localStorage.getItem('season');
  setSeason(saved ? saved === 'winter' : isWinterDate(new Date()));

  var select = document.getElementById('programSelect');
  document.querySelectorAll('[data-program]').forEach(function (el) {
    el.addEventListener('click', function () { select.value = el.dataset.program; });
  });

  items.forEach(function (card) {
    function flip(e) {
      if (e.target.closest('a')) return;
      card.classList.toggle('is-flipped');
    }
    card.addEventListener('click', flip);
    card.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(e); } });
  });

  var form = document.querySelector('.form');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    form.querySelector('.form__done').hidden = false;
  });

  var track = document.getElementById('storiesTrack');
  document.querySelectorAll('.arrow').forEach(function (a) {
    a.addEventListener('click', function () { track.scrollBy({ left: a.dataset.dir * 524, behavior: 'smooth' }); });
  });

  var stories = Array.prototype.slice.call(document.querySelectorAll('.story'));
  var viewer = document.getElementById('viewer');
  var bars = document.getElementById('viewerBars');
  var media = document.getElementById('viewerMedia');
  var title = document.getElementById('viewerTitle');
  var current = 0, timer = null, start = 0, video = null;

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
