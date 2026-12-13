/* Ditto’s interactive desk and reaction poses. */
(function () {
  'use strict';
  if (matchMedia('(max-width:599px)').matches) {
    document.querySelectorAll('footer .ft-g').forEach(function (group) { group.open = false; });
  }
  var A = '/assets/ditto/';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function replay(el, cls) { if (reduce || !el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  var cache = {};
  function preload(list) {
    list.forEach(function (src) { if (cache[src]) return; var im = new Image(); im.decoding = 'async'; im.src = src; cache[src] = im; });
  }
  var HEAD = '<span class="gy-hop"><span class="gy-breathe">' +
    '<img class="gy-head" src="' + A + 'hero.webp" width="578" height="502" alt="">' +
    '</span></span><img class="gy-fx" src="' + A + 'fx-bulb.webp" alt="" hidden>';

  function mount(gy, opts) {
    opts = opts || {};
    if (!gy.querySelector('.gy-head')) gy.insertAdjacentHTML('afterbegin', HEAD);
    preload(['bang', 'bulb', 'halo', 'heart', 'puff', 'spiral', 'star', 'sweat'].map(function (f) { return A + 'fx-' + f + '.webp'; }));
    var fx = gy.querySelector('.gy-fx'), say = opts.bubble, live = opts.live, lines = opts.lines || [];
    var i = 0, typing = 0, clicks = [];
    function speak(text, fxName) {
      if (live) live.textContent = text;
      if (fxName) { fx.src = A + 'fx-' + fxName + '.webp'; fx.hidden = false; replay(fx, 'pop'); } else fx.hidden = true;
      if (!say) return;
      clearInterval(typing);
      if (reduce) { say.textContent = text; return; }
      replay(say, 'bub-pop');
      var n = 0; say.textContent = '';
      typing = setInterval(function () { n += 1; say.textContent = text.slice(0, n); if (n >= text.length) clearInterval(typing); }, 24);

    }
    function hop() { replay(gy, 'hop'); }
    gy.addEventListener('animationend', function (e) { if (e.animationName === 'gy-hop') gy.classList.remove('hop'); });
    gy.addEventListener('click', function () {
      if (opts.onPoke) opts.onPoke();
      var now = Date.now();
      clicks = clicks.filter(function (t) { return now - t < 2500; }); clicks.push(now);
      hop();
      if (clicks.length >= 5) { clicks = []; speak('Arre! Gudgudi hoti hai!', 'spiral'); return; }
      if (lines.length) { var l = lines[i++ % lines.length]; speak(l[0], l[1]); }
    });
    return { speak: speak, hop: hop, el: gy };
  }

  /* the pose stage: <div class="stage"> with img.pose, img.fx and p.bubble. react({pose:'cheer', fx:'star'|null, line:'...', src: full url}) */
  function stage(el) {
    var pose = el.querySelector('.pose'), fx = el.querySelector('.fx'), bub = el.querySelector('.bubble'), last = '';
    pose.addEventListener('animationend', function () { pose.classList.remove('bump'); });
    return function react(o) {
      var key = (o.src || o.pose) + '|' + o.fx + '|' + o.line;
      if (key === last) return; last = key;
      var src = o.src || A + o.pose + '.webp';
      if (pose.getAttribute('src') !== src) { pose.src = src; replay(pose, 'bump'); }
      if (fx) { if (o.fx) { fx.src = A + 'fx-' + o.fx + '.webp'; fx.hidden = false; replay(fx, 'pop'); } else fx.hidden = true; }
      if (bub && o.line != null) { bub.textContent = o.line; replay(bub, 'pop'); }
    };
  }

  window.Ditto = { mount: mount, stage: stage, preload: preload, reduce: reduce, A: A,
    poses: ['hero', 'think', 'cheer', 'point'].map(function (p) { return A + p + '.webp'; }) };
})();
