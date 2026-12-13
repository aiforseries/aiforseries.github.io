(function () {
  'use strict';
  var KEY = 'gyaani-corner-hidden';
  try { if (localStorage.getItem(KEY) === '1') return; } catch (e) {}
  if (document.getElementById('gyc')) return;
  var TIPS = [
    ['Data nahi, sirf headings.', 'Give the AI the column headings. It writes a script that runs on your own computer.', 11],
    ['Rows in = rows out.', 'Count the entries and match the totals before you trust a “difference zero”.', 10],
    ['Source kahan hai?', 'Ask for every section with its source, then read the official text yourself.', 1],
    ['Formula from me, total from Excel.', 'Never take a total from a chat. Get the formula and let the spreadsheet add.', 2],
    ['Originals ko haath nahi.', 'Take a backup, work on copies, and approve the plan before anything is deleted.', 7],
    ['Brief me like a new article.', 'Say which file, what to match, what the output looks like, and what to leave for a person.', 4],
    ['Script finds, you decide.', 'Exceptions are not findings. The judgement stays with you.', 9],
    ['Quiz me, don’t copy me.', 'Studying? Ask the AI to test you and catch your mistakes, not to write your answers.', 8]
  ];
  var style = document.createElement('style');
  style.textContent = `
    #gyc {
      --height:110px;
      position:fixed; right:max(14px,env(safe-area-inset-right)); bottom:0; z-index:40;
      font:15px/1.45 system-ui,sans-serif; text-align:left;
    }
    @media (max-width:640px) { #gyc { --height:84px } }
    @media print { #gyc { display:none } }
    #gyc button { cursor:pointer; background:none; border:0; margin:0; padding:0; color:inherit; font:inherit }
    #gyc .ditto {
      display:block; position:relative; height:var(--height); width:calc(var(--height) * 1.5);
      background:url("/assets/ditto/peek.webp") center bottom / contain no-repeat;
      filter:drop-shadow(0 1px 3px #0003);
    }
    @media (prefers-reduced-motion:no-preference) {
      #gyc .ditto { animation:ditto-blink 7s step-end infinite }
      @keyframes ditto-blink {
        0%,100% { background-image:url("/assets/ditto/peek.webp") }
        98% { background-image:url("/assets/ditto/peek-blink.webp") }
      }
    }
    @media (hover:hover) and (prefers-reduced-motion:no-preference) {
      #gyc .ditto { transition:transform .2s ease }
      #gyc .ditto:hover { transform:translateX(-5px) }
    }
    #gyc-tip {
      position:absolute; right:0; bottom:calc(var(--height) + 4px);
      box-sizing:border-box; width:min(310px,100vw - 28px); padding:14px 16px 12px;
      background:#fafafa; color:#222; border:1px solid #ccc; border-radius:16px;
      box-shadow:0 8px 28px #0003;
    }
    #gyc-tip::after {
      content:""; position:absolute; right:calc(var(--height) * .75 - 8px); bottom:-9px;
      width:16px; height:16px; transform:rotate(45deg); background:inherit;
      border-right:inherit; border-bottom:inherit;
    }
    #gyc-tip b { display:block; font-size:16px; margin:0 22px 3px 0; color:inherit }
    #gyc-tip p { margin:0 0 8px; color:inherit; font:inherit }
    #gyc-tip .actions { display:flex; flex-wrap:wrap; gap:4px 14px; align-items:center }
    #gyc-tip a, #gyc-tip .actions button {
      color:inherit; font:700 13.5px system-ui,sans-serif; padding:4px 0;
      text-decoration:underline; text-underline-offset:2px;
    }
    #gyc-tip .gyc-x { position:absolute; top:6px; right:6px; width:32px; height:32px; font-size:20px }
    #gyc :focus-visible { outline:2px solid #1769cf; outline-offset:1px; box-shadow:0 0 0 4px white }
  `;
  document.head.appendChild(style);
  var box = document.createElement('div');
  box.id = 'gyc';
  box.innerHTML = `
    <button type="button" class="ditto" aria-expanded="false" aria-controls="gyc-tip" aria-label="Ditto, tips"></button>
    <div id="gyc-tip" role="dialog" aria-label="A tip from Ditto" hidden>
      <button type="button" class="gyc-x" aria-label="Close tip">×</button>
      <b></b><p></p>
      <div class="actions">
        <button type="button" class="gyc-n">Another tip</button>
        <a class="gyc-l">The prompt for this</a>
        <button type="button" class="gyc-h">Hide Ditto</button>
      </div>
    </div>`;
  document.body.appendChild(box);
  var btn = box.querySelector('.ditto'), tip = box.querySelector('#gyc-tip');
  var k = Math.floor(Math.random() * TIPS.length);
  function fill() {
    var t = TIPS[k % TIPS.length]; k++;
    tip.querySelector('b').textContent = t[0]; tip.querySelector('p').textContent = t[1];
    tip.querySelector('.gyc-l').href = '/clay/ep' + t[2] + '/';
  }
  function open(o) {
    tip.hidden = !o; btn.setAttribute('aria-expanded', o ? 'true' : 'false');
    if (o) { fill(); tip.querySelector('.gyc-x').focus(); }
  }
  btn.addEventListener('click', function () { open(tip.hidden); });
  tip.querySelector('.gyc-x').addEventListener('click', function () { open(false); btn.focus(); });
  tip.querySelector('.gyc-n').addEventListener('click', fill);
  tip.querySelector('.gyc-h').addEventListener('click', function () {
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
    open(false);
    box.remove();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !tip.hidden) { open(false); btn.focus(); } });
  document.addEventListener('click', function (e) { if (!tip.hidden && !box.contains(e.target)) open(false); });
})();
