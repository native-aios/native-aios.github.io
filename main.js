(function () {
  var title = document.querySelector('.title'), fit = title && title.querySelector('.fit');
  function fitTitle() {
    if (!fit) return;
    title.style.fontSize = '';
    var cur = parseFloat(getComputedStyle(title).fontSize);
    var w = fit.getBoundingClientRect().width;
    if (w > 0) title.style.fontSize = Math.min(cur * (title.clientWidth - 2) / w, 240) + 'px';
  }
  fitTitle();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitTitle);
  window.addEventListener('resize', fitTitle);
})();

(function () {
  var arch = document.querySelector('.arch');
  if (!arch) return;
  var toggle = document.querySelector('.toggle');
  var tabs = toggle.querySelectorAll('button');
  var stacks = { native: document.getElementById('stack-native'), classic: document.getElementById('stack-classic') };
  var nameEl = document.getElementById('insp-name');
  var lineEl = document.getElementById('insp-line');
  var idxEl = document.getElementById('insp-idx');
  var modeEl = document.getElementById('insp-mode');
  var playBtn = document.getElementById('play');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var mode = 'native', active = 0, timer = null, userPaused = reduce, hovering = false, inView = false;

  function layers() { return stacks[mode].querySelectorAll('.layer'); }

  function setActive(i) {
    var ls = layers();
    active = (i + ls.length) % ls.length;
    stacks[mode].classList.add('has-active');
    ls.forEach(function (l, k) { l.classList.toggle('is-active', k === active); });
    var l = ls[active];
    nameEl.textContent = l.dataset.name;
    lineEl.textContent = l.dataset.line;
    idxEl.textContent = 'L' + (ls.length - active) + ' / ' + ls.length;
  }

  function setMode(m) {
    if (m === mode) return;
    mode = m;
    arch.dataset.mode = m;
    toggle.classList.toggle('is-classic', m === 'classic');
    tabs.forEach(function (t) {
      var on = t.dataset.mode === m;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });
    Object.keys(stacks).forEach(function (k) { stacks[k].hidden = k !== m; stacks[k].classList.toggle('swap', k === m); });
    modeEl.textContent = m === 'native' ? 'AI-native stack' : 'Classic stack';
    setActive(0);
    restart();
  }

  function tick() { if (!hovering) setActive(active + 1); }
  function stop() { clearInterval(timer); timer = null; }
  function restart() {
    stop();
    if (!userPaused && inView) timer = setInterval(tick, 3200);
    playBtn.innerHTML = userPaused ? '&#9654;' : '&#10073;&#10073;';
    playBtn.setAttribute('aria-label', userPaused ? 'Play walkthrough' : 'Pause walkthrough');
  }

  tabs.forEach(function (t) {
    t.addEventListener('click', function () { setMode(t.dataset.mode); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        var next = t.dataset.mode === 'native' ? 'classic' : 'native';
        setMode(next);
        toggle.querySelector('[data-mode="' + next + '"]').focus();
      }
    });
  });

  Object.keys(stacks).forEach(function (k) {
    stacks[k].querySelectorAll('.layer').forEach(function (l) {
      var i = +l.dataset.i;
      l.addEventListener('mouseenter', function () { hovering = true; setActive(i); });
      l.addEventListener('mouseleave', function () { hovering = false; });
      l.addEventListener('focus', function () { setActive(i); });
      l.addEventListener('click', function () { setActive(i); });
    });
  });

  document.getElementById('prev').addEventListener('click', function () { setActive(active - 1); restart(); });
  document.getElementById('next').addEventListener('click', function () { setActive(active + 1); restart(); });
  playBtn.addEventListener('click', function () { userPaused = !userPaused; restart(); });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { inView = es[0].isIntersecting; restart(); }, { threshold: 0.25 }).observe(arch);
  }

  tabs.forEach(function (t) { t.tabIndex = t.dataset.mode === mode ? 0 : -1; });
  setActive(0);
  restart();
})();
