/* Decorative gravity cursor, restricted to the non-interactive hero illustration. */
(function () {
  'use strict';
  var allowed = matchMedia('(hover: hover) and (pointer: fine)');
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  var activeArt = null, frame = 0, lastTime = 0;
  var x = 0, y = 0, targetX = 0, targetY = 0;
  var pointerX = 0, pointerY = 0, anchorX = 0, anchorY = 0;
  var centerX = 0, centerY = 0, radius = 0, lastMotion = 0;
  // Allow small hand tremors. After a short pause, gravity builds for 1.1 seconds.
  var STILL_DELAY = 220, PULL_DURATION = 1100, MOTION_THRESHOLD = 3;
  var cursor = document.createElement('div');
  cursor.className = 'pirx-gravity-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = '<svg width="22" height="28" viewBox="0 0 22 28"><path d="M2 2 L2 23 L7.5 18 L12 26 L16 24 L11.5 16 L20 16 Z" fill="#F2EFE7" stroke="#0E0E0C" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  document.body.appendChild(cursor);

  function stop() {
    if (activeArt) activeArt.classList.remove('pirx-gravity-active');
    activeArt = null;
    cursor.style.display = 'none';
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
  }
  function draw(now) {
    if (!activeArt || !activeArt.isConnected) { stop(); return; }
    var dt = lastTime ? Math.min(now - lastTime, 50) : 16;
    lastTime = now;
    var dx = centerX - pointerX, dy = centerY - pointerY;
    var distance = Math.hypot(dx, dy);
    var proximity = Math.max(0, 1 - Math.pow(distance / radius, 2));
    var movingPull = 0.97 * proximity * proximity;
    var dwell = Math.min(1, Math.max(0, (now - lastMotion - STILL_DELAY) / PULL_DURATION));
    var buildup = dwell * dwell * (3 - 2 * dwell);
    // Full capture in the inner 80%; fade the extra pull at the outer boundary.
    var capture = Math.min(1, Math.max(0, (1 - distance / radius) / 0.2));
    capture = capture * capture * (3 - 2 * capture);
    var strength = movingPull + (1 - movingPull) * buildup * capture;
    targetX = pointerX + dx * strength;
    targetY = pointerY + dy * strength;
    var ease = 1 - Math.exp(-dt / 110);
    x += (targetX - x) * ease;
    y += (targetY - y) * ease;
    cursor.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    if (dwell < 1 || Math.hypot(targetX - x, targetY - y) > 0.1) {
      frame = requestAnimationFrame(draw);
    } else { frame = 0; lastTime = 0; }
  }
  document.addEventListener('pointermove', function (event) {
    if (event.pointerType !== 'mouse' || !allowed.matches || reduced.matches) { stop(); return; }
    var art = event.target.closest('.pirx-hero-art');
    if (!art || event.target.closest('a, button, input, select, textarea, [role="button"]')) { stop(); return; }
    var hole = art.querySelector('[data-gravity-center]');
    if (!hole) { stop(); return; }
    var bounds = hole.getBoundingClientRect();
    centerX = bounds.left + bounds.width / 2;
    centerY = bounds.top + bounds.height / 2;
    pointerX = event.clientX; pointerY = event.clientY;
    var distance = Math.hypot(centerX - pointerX, centerY - pointerY);
    radius = Math.min(280, art.getBoundingClientRect().width * 0.52);
    if (distance >= radius) { stop(); return; }
    if (activeArt !== art || Math.hypot(pointerX - anchorX, pointerY - anchorY) > MOTION_THRESHOLD) {
      lastMotion = performance.now();
      anchorX = pointerX; anchorY = pointerY;
    }
    if (activeArt !== art) {
      stop(); activeArt = art;
      x = event.clientX; y = event.clientY;
      // Draw the replacement before hiding the native cursor.
      cursor.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      cursor.style.display = 'block';
      art.classList.add('pirx-gravity-active');
    }
    if (!frame) frame = requestAnimationFrame(draw);
  }, { passive: true });
  document.addEventListener('pointerout', function (e) {
    if (!e.relatedTarget || (activeArt && !activeArt.contains(e.relatedTarget))) stop();
  });
  window.addEventListener('blur', stop);
  window.addEventListener('scroll', stop, { passive: true });
  window.addEventListener('resize', stop);
  document.addEventListener('visibilitychange', stop);
  document.addEventListener('keydown', stop);
  allowed.addEventListener('change', stop);
  reduced.addEventListener('change', stop);
})();
