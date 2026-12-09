// The Splat Cats screenshots: arrows, dots and swipes change the picture,
// and it moves on by itself every few seconds while nobody is using it.
(function () {
  var shot = document.querySelector('.shot');
  if (!shot) return;
  var imgs = shot.querySelectorAll('.shot-frame img');
  var dots = shot.querySelector('.shot-dots');
  var frame = shot.querySelector('.shot-frame');
  var n = imgs.length, at = 0, timer = 0, held = false;
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EVERY = 5000;

  for (var i = 0; i < n; i++) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Screenshot ' + (i + 1) + ' of ' + n);
    b.addEventListener('click', show.bind(null, i, true));
    dots.appendChild(b);
  }

  function show(i, byHand) {
    at = (i + n) % n;
    for (var k = 0; k < n; k++) {
      imgs[k].classList.toggle('on', k === at);
      imgs[k].setAttribute('aria-hidden', k === at ? 'false' : 'true');
      dots.children[k].setAttribute('aria-current', k === at ? 'true' : 'false');
    }
    var next = imgs[(at + 1) % n];   // fetch the next one before it is needed
    if (next.loading === 'lazy') next.loading = 'eager';
    if (byHand) restart();
  }

  function restart() {
    clearTimeout(timer);
    if (still || held || document.hidden) return;
    timer = setTimeout(function () { show(at + 1); restart(); }, EVERY);
  }
  function hold(on) { held = on; restart(); }

  shot.querySelector('.prev').addEventListener('click', function () { show(at - 1, true); });
  shot.querySelector('.next').addEventListener('click', function () { show(at + 1, true); });
  // it waits while a mouse is over it or a key has focused one of its buttons (not after a tap)
  shot.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hold(true); });
  shot.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hold(false); });
  shot.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) hold(true); });
  shot.addEventListener('focusout', function () { hold(false); });
  document.addEventListener('visibilitychange', restart);

  var x0 = null, y0 = 0;   // swipe left or right on a phone
  frame.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  frame.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(at + (dx < 0 ? 1 : -1), true);
  });
  shot.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(at - 1, true);
    if (e.key === 'ArrowRight') show(at + 1, true);
  });

  show(0);
  restart();
})();
