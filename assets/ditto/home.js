/* Ditto’s optional episode audio and five-round review game. */
(function () {
  'use strict';
  var A = '/assets/ditto/';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia && matchMedia('(hover: none)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; }
  function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

  /* ---------- the hero ---------- */
  var gy = $('#gy');
  if (gy) (function () {
    var say = $('#gh-say'), live = $('#gh-live'), hint = $('#gh-hint'), fx = $('.gy-fx', gy);
    var LINES = [
      ['Poora ledger bhejo! Bank statement bhi!', 'bang'],
      ['Section 420-Z. Pakka. Source? …Maine socha tha.', 'sweat'],
      ['Bank reco done! Difference zero!', 'star'],
      ['Total? Lagbhag ek crore. Lagbhag.', 'spiral'],
      ['Jo extra tha, uda diya. Originals bhi!', 'puff'],
      ['Achha… sirf headings do. Script main likhta hoon.', 'bulb'],
      ['Pehle backup, phir copy pe kaam. Samajh gaya!', 'halo'],
      ['Brief achha doge, toh kaam achha milega.', 'heart']
    ];
    var i = 0, clicks = [], typing = 0, touched = false;
    var V = null; try { V = JSON.parse($('#gy-lines').textContent); } catch (e) {}
    var snd = $('#gy-snd'), en = $('#gy-en'), audio = null, vi = 0, armed = false, muted = false;
    try { muted = localStorage.getItem('gyaani-sound') === 'off'; } catch (e) {}
    function showSnd() { if (!snd) return; snd.setAttribute('aria-pressed', String(!muted)); snd.querySelector('span').textContent = muted ? 'Sound off' : 'Sound on'; }
    function stop() { if (audio) { audio.pause(); audio = null; } }
    function play(l) {
      stop();
      if (muted || !l) return;
      audio = new Audio(A + 'voice/' + l.f);
      audio.play().then(function () { armed = true; }).catch(function () {});
    }
    if (snd) {
      showSnd(); snd.hidden = !V;
      snd.addEventListener('click', function () {
        muted = !muted; if (!muted) armed = true; else stop();
        try { localStorage.setItem('gyaani-sound', muted ? 'off' : 'on'); } catch (e) {}
        showSnd();
      });
    }
    window.gyVoice = { game: function (title) { if (V && armed && !muted) play(V.game[title]); } };

    function speak(text, fxName) {
      live.textContent = text;
      clearInterval(typing);
      if (fxName) {
        fx.src = A + 'fx-' + fxName + '.webp'; fx.hidden = false;
        if (!reduce) replay(fx, 'pop');
      } else fx.hidden = true;
      if (reduce) { say.textContent = text; return; }
      replay(say, 'pop');
      var n = 0; say.textContent = '';
      typing = setInterval(function () {
        n += 1; say.textContent = text.slice(0, n);
        if (n >= text.length) clearInterval(typing);
      }, 26);
    }
    function poke() {
      touched = true; if (hint) hint.classList.remove('on');
      var now = Date.now();
      clicks = clicks.filter(function (t) { return now - t < 2500; }); clicks.push(now);
      if (!reduce) replay(gy, 'hop');
      if (clicks.length >= 5) { clicks = []; stop(); speak('Arre! Gudgudi hoti hai!', 'spiral'); return; }
      if (V && V.hero.length) {
        var v = V.hero[vi++ % V.hero.length], fxs = ['bulb', 'star', 'star', 'spiral', 'bang', 'sweat'];
        speak(v.t, fxs[(vi - 1) % fxs.length]);
        if (en) en.textContent = v.en ? '“' + v.en + '”' : '';
        live.textContent = v.t + (v.en ? ' (' + v.en + ')' : '');
        play(v);
        return;
      }
      var l = LINES[i++ % LINES.length]; speak(l[0], l[1]);
    }
    gy.addEventListener('click', poke);
    gy.addEventListener('animationend', function (e) { if (e.animationName === 'gy-hop') gy.classList.remove('hop'); });
    if (hint && !hint.hidden) hint.textContent = coarse ? 'Psst. Tap Ditto.' : 'Psst. Click Ditto.';
    if (hint && !hint.hidden) setTimeout(function () { if (!touched) hint.classList.add('on'); }, 3800);
  })();

  /* ---------- the game ---------- */
  var game = $('#game');
  if (!game) return;
  // Keep the corner tip clear of the answer buttons and the talking host.
  if ('IntersectionObserver' in window) {
    var visible = new Set();
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      });
      var corner = $('#gyc');
      if (corner) corner.hidden = visible.size > 0;
    });
    observer.observe(game);
    if (gy) observer.observe(gy);
  }
  var R = [
    { scene: 'ledger', pose: 'hero', ep: 11, title: 'Poora ledger',
      alt: 'Ditto beside a stack of ledgers.',
      bubble: 'Poora ledger daal do! Bank statement bhi. Main sab sambhal lunga.',
      setup: '<b>Varun</b>, in accounts at Kapoor Industries, is in a hurry. He feeds Ditto the company’s whole ledger and bank statement.',
      q: 'What’s the mistake?',
      opts: ['Company data went straight into a chat. Ditto needed only the column headings.', 'Varun forgot to send last year’s ledger as well.', 'Nothing. The more data the AI gets, the better the answer.'], ok: 0,
      mistake: 'Pasting the company’s ledger and bank statement into an AI chat. That data has now left the building.',
      habit: 'Only the column headings go to the AI. It writes a script, and the script runs on your own laptop.',
      caught: 'Achha… sirf headings. Script aapke laptop pe chalega.', missed: 'Dekha? Sab sambhal liya!' },
    { scene: 'zero', pose: 'cheer', ep: 10, title: 'Difference zero',
      alt: 'Ditto beside a calculator showing zero.',
      bubble: 'Bank reco done! Difference zero!', chips: ['Bank statement: <b>3,000</b> entries', 'In the reco: <b>300</b>'],
      setup: '<b>Kapoor</b>, the MD, is thrilled. The bank reconciliation took two seconds.',
      q: 'What should worry you?',
      opts: ['Nothing. A zero difference means the reco is perfect.', 'Two seconds is too fast. Real recos take a full day.', '3,000 entries went in and 300 came out. The zero proves nothing.'], ok: 2,
      mistake: 'Trusting “difference zero” without counting. Most of the entries never made it into the reco.',
      habit: 'Match the count and the totals first: as many entries in as out, then trust the difference.',
      caught: 'Teen hazaar andar… teen sau bahar. Oops.', missed: 'Party kab hai?' },
    { scene: '420z', pose: 'point', ep: 1, title: 'Section 420-Z',
      alt: 'Ditto beside a tax notice.',
      bubble: 'Reply ready! Under Section 420-Z, the notice is invalid.',
      setup: 'A tax notice came in. Ditto drafted the reply in seconds, and <b>Boss sir</b> calls Ditto partner material.',
      q: 'Before it goes out, what do you check?',
      opts: ['That the reply sounds confident enough.', 'Where Section 420-Z comes from. No source, no reply.', 'Nothing. An AI wouldn’t make up a section.'], ok: 1,
      mistake: 'Trusting a reply that cites a section nobody can find. Confident is not the same as correct.',
      habit: 'Ask for every section with its source, then read the official text yourself.',
      caught: 'Source… maine socha tha.', missed: 'Partner material!' },
    { scene: 'tb', pose: 'think', ep: 2, title: 'Chat se hisaab',
      alt: 'Ditto beside a pair of scales.',
      bubble: 'Debit ek crore! Credit… lagbhag ek crore!',
      setup: '<b>Madam</b>, the CFO, asked for the trial balance total. Ditto worked it out in the chat.',
      q: 'What’s wrong with the answer?',
      opts: ['Totals don’t come from a chat’s head. Ask for the formula, total it in Excel.', 'Ditto should have rounded it to the nearest lakh.', 'Nothing. “Lagbhag” is close enough for a trial balance.'], ok: 0,
      mistake: 'Asking a chat to add up a trial balance. It can sound exact and still be wrong.',
      habit: 'Get the formula from the AI and the total from Excel. Debits equal credits, exactly.',
      caught: 'Theek hai, formula deta hoon. Total Excel karega.', missed: 'Lagbhag sahi hai na?' },
    { scene: 'udado', pose: 'hero', ep: 7, title: 'Saaf kar do',
      alt: 'Ditto beside a bin full of files.',
      bubble: 'Ho gaya! Jo extra tha, sab uda diya. Originals bhi!',
      setup: '<b>Kapoor</b> let an AI agent loose on the shared drive: “Jo extra hai, uda do!” (Delete whatever is extra.)',
      q: 'What went wrong?',
      opts: ['It should have emptied the recycle bin as well.', 'Nothing. A clean drive is a happy drive.', 'The agent got the originals, with no backup and no plan to approve first.'], ok: 2,
      mistake: 'Giving an AI agent the originals and a vague order. “Extra” meant something different to Ditto.',
      habit: 'Never the originals: take a backup, give the agent copies, and approve its plan before it touches anything.',
      caught: 'Agli baar: backup, copies, aur pehle plan.', missed: 'Ekdum saaf!' }
  ];
  var scene = $('.g-scene', game), bg = $('.g-bg', game), gp = $('.g-gy', game), gfx = $('.g-fx', game),
      bub = $('.g-bubble', game), chips = $('.g-chips', game), panel = $('.g-panel', game);
  var n = 0, score = 0, res = [];
  function pre(src) { var im = new Image(); im.src = src; }
  function fxShow(name) { gfx.src = A + 'fx-' + name + '.webp'; gfx.hidden = false; if (!reduce) replay(gfx, 'pop'); }
  function line(t) { bub.textContent = t; if (!reduce) replay(bub, 'pop'); }
  function dots() {
    return '<ol class="g-dots" aria-hidden="true">' + R.map(function (_, k) {
      return '<li class="' + (k < res.length ? (res[k] ? 'ok' : 'no') : k === n ? 'now' : '') + '"></li>';
    }).join('') + '</ol>';
  }
  function show(k) {
    n = k; var r = R[k];
    scene.classList.remove('end');
    bg.src = A + 'scene-' + r.scene + '.webp'; bg.alt = r.alt; bg.loading = 'eager';
    gp.src = A + r.pose + '.webp'; gp.hidden = false; gfx.hidden = true; line(r.bubble);
    chips.innerHTML = (r.chips || []).map(function (c) { return '<li>' + c + '</li>'; }).join('');
    panel.innerHTML = '<div class="g-top"><p class="g-round" tabindex="-1">Round ' + (k + 1) + ' of ' + R.length + '</p>' + dots() + '</div>' +
      '<p class="vh2">Ditto says: ' + esc(r.bubble) + (r.chips ? ' On screen: ' + r.chips.join(', ').replace(/<[^>]+>/g, '') + '.' : '') + '</p>' +
      '<p class="g-setup">' + r.setup + '</p><p class="g-q" id="g-q">' + r.q + '</p>' +
      '<ul class="g-opts" role="list" aria-labelledby="g-q">' + r.opts.map(function (o, j) {
        return '<li><button type="button" data-j="' + j + '"><span class="k" aria-hidden="true">' + 'ABC'[j] + '</span><span>' + o + '</span></button></li>';
      }).join('') + '</ul><div class="g-fbwrap" aria-live="polite"></div>';
    if (R[k + 1]) { pre(A + 'scene-' + R[k + 1].scene + '.webp'); pre(A + R[k + 1].pose + '.webp'); }
    pre(A + 'cheer.webp'); pre(A + 'think.webp');
  }
  function answer(j) {
    var r = R[n], right = j === r.ok;
    if (res.length > n) return;
    res.push(right); if (right) score++;
    panel.querySelectorAll('.g-opts button').forEach(function (b, k) {
      b.disabled = true;
      if (k === r.ok) { b.classList.add('right'); b.insertAdjacentHTML('beforeend', '<span class="vh2"> (the right answer)</span>'); }
      else if (k === j) { b.classList.add('wrong'); b.insertAdjacentHTML('beforeend', '<span class="vh2"> (your answer)</span>'); }
      else b.classList.add('dim');
    });
    $('.g-dots', panel).outerHTML = dots();
    if (right) { gp.src = A + 'think.webp'; fxShow('sweat'); line(r.caught); }
    else { gp.src = A + 'cheer.webp'; fxShow('star'); line(r.missed); }
    if (!reduce) replay(gp, 'bump');
    if (window.gyVoice) window.gyVoice.game(r.title);
    var last = n === R.length - 1;
    $('.g-fbwrap', panel).innerHTML = '<div class="g-fb ' + (right ? 'ok' : 'no') + '"><h3 tabindex="-1">' +
      (right ? 'Caught Ditto.' : 'Ditto got that one past you.') + '</h3>' +
      '<p>' + r.mistake + '</p><p class="g-habit"><span>The habit</span>' + r.habit + '</p>' +
      '<div class="g-act"><button type="button" class="cta g-next">' + (last ? 'See your score' : 'Next round') + ' <span aria-hidden="true">→</span></button>' +
      '<a href="/clay/ep' + r.ep + '/">Get the prompt for this (Episode ' + r.ep + ')</a></div></div>';
    $('.g-fb h3', panel).focus({ preventScroll: true });
  }
  function end() {
    n = R.length; scene.classList.add('end');
    bg.src = A + 'scene-office.webp'; bg.alt = 'Ditto beside an office desk.';
    chips.innerHTML = ''; gfx.hidden = true;
    var pose = score === R.length ? 'hero' : score >= 3 ? 'cheer' : 'think';
    gp.src = A + pose + '.webp';
    line(score === R.length ? 'Aap mere reviewer ban jao!' : score >= 3 ? 'Achha review! Main seekh raha hoon.' : 'Main toh sahi tha! …Na?');
    if (score >= 3) fxShow(score === R.length ? 'star' : 'heart');
    if (!reduce) replay(gp, 'bump');
    var head = score === R.length ? 'All five caught. Senior reviewer material.' : score >= 3 ? 'Sharp eyes. ' + (R.length - score) + ' slipped past.' : 'Ditto is very convincing.';
    panel.innerHTML = '<div class="g-end"><span class="g-score">You caught ' + score + ' of ' + R.length + '</span>' + dots() .replace('g-dots', 'g-dots vh2') +
      '<h3 tabindex="-1">' + head + '</h3><p>Every round is one habit: headings, not data. Count before you trust. A source for every section. Totals from Excel. Copies, never originals. Each one comes with a free prompt you can use at work tomorrow.</p>' +
      '<div class="g-act"><a class="cta" href="/clay/">Get the prompts</a><button type="button" class="cta alt g-card">Make my card</button><a class="cta alt" href="#pick">Find your book</a><button type="button" class="cta alt g-again">Play again</button></div>' +
      '<p style="font:14px var(--sans);color:var(--muted);margin-top:14px">Want more? <a href="https://github.com/aiforseries/ai-prompts-for-audit-and-finance">100 free prompts for audit and finance</a>, each with a check to run before you rely on the result.</p></div>';
    $('.g-end h3', panel).focus({ preventScroll: true });
    cardJs();
  }
  // "Make my card": the share-card maker lives in /lab/card.js (Ditto's Desk); fetched once, when the score screen shows
  function cardJs(cb) {
    if (window.DittoCard) { if (cb) cb(); return; }
    var t = document.getElementById('gy-cardjs');
    if (!t) { t = document.createElement('script'); t.id = 'gy-cardjs'; t.src = '/lab/card.js'; t.async = true; document.head.appendChild(t); }
    if (cb) t.addEventListener('load', cb);
  }
  function card(btn) {
    var all = score === R.length;
    cardJs(function () {
      window.DittoCard.open({ kicker: 'Spot Ditto’s mistake', head: 'I caught Ditto ' + score + '/' + R.length, score: score + '/' + R.length, scoreLabel: 'Caught',
        pose: all ? 'hero' : score >= 3 ? 'cheer' : 'think', fx: all ? 'star' : score >= 3 ? 'heart' : null,
        line: all ? 'Aap mere reviewer ban jao!' : score >= 3 ? 'Achha review! Main seekh raha hoon.' : 'Main toh sahi tha! …Na?',
        habit: 'Headings, not data. Count before you trust. Copies, never originals.', sub: 'Can you catch Ditto?',
        file: 'ditto-caught-' + score + 'of' + R.length, shareText: 'I caught Ditto ' + score + '/' + R.length + ' in Spot Ditto’s mistake.' }, btn);
    });
  }
  panel.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-j')) answer(+b.getAttribute('data-j'));
    else if (b.classList.contains('g-next')) {
      if (n === R.length - 1) end(); else { show(n + 1); $('.g-round', panel).focus({ preventScroll: true }); scene.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); }
    } else if (b.classList.contains('g-card')) card(b);
    else if (b.classList.contains('g-again')) { score = 0; res = []; show(0); $('.g-round', panel).focus({ preventScroll: true }); }
  });
  game.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || n >= R.length || res.length > n) return;
    var j = 'abc'.indexOf((e.key || '').toLowerCase()); if (j < 0) j = '123'.indexOf(e.key);
    if (j >= 0 && /^(BUTTON|DIV|P|SPAN|LI|UL|IMG|H3)$/.test(e.target.tagName)) { e.preventDefault(); answer(j); }
  });
  gp.addEventListener('animationend', function () { gp.classList.remove('bump'); });
  game.setAttribute('data-state', 'on');
  show(0);
})();
