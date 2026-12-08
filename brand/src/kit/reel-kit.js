// Reel kit v2 (27 Nov 2026): timeline, word-by-word subtitles, wipe transitions, progress bar, blurred backdrop,
// grain, marine snow and drawing helpers shared by footage Reels (first: video-73-octopus-vanish).
// A page includes kit/reel-kit.css + kit/reel-kit.js and the markup ids #rk-bd, #rk-sub, #rk-wipe, #rk-prog, #rk-grain,
// #rk-credit, then calls ReelKit({...}). It exposes window.renderAt / setTimeline / DURATION like every brand video.
//
// ReelKit({
//   design: [0, 3, ...],                 // scene starts + end (FIT=1 voiceover.mjs rewrites `var DESIGN = [...]`)
//   subs: [['chunk', 'chunk'], ...],     // per voice line: the on-screen chunks, in order (one chunk shows at a time)
//   frames: { base: '../video/<name>/footage/frames/', counts: { clip: N } },
//   dark: function (i) { return i === 2; },
//   scene: function (i, c) { ... },      // draw scene i; c = { t, lt, L, v, V, wait, frame(el, clip, p), backdrop(src) }
//   credit: function (i, c) { return 'Footage: …'; }
// })
(function () {
  var clamp = function (x, a, b) { return Math.max(a === undefined ? 0 : a, Math.min(b === undefined ? 1 : b, x)); };
  var eout = function (t) { t = clamp(t); return 1 - Math.pow(1 - t, 3); };
  var einout = function (t) { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var back = function (t) { t = clamp(t); var c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  var $ = function (s) { return document.querySelector(s); };

  function pop(e, lt, a, dy, extra) {
    var i = eout((lt - a) / 0.4);
    e.style.opacity = lt < a ? 0 : i;
    e.style.transform = (extra || '') + ' translateY(' + ((1 - i) * (dy === undefined ? 40 : dy)).toFixed(1) + 'px) scale(' + (0.9 + 0.1 * back((lt - a) / 0.45)).toFixed(3) + ')';
  }
  function slam(e, lt, a, pre, rot) {
    var p = clamp((lt - a) / 0.28);
    e.style.opacity = lt < a ? 0 : Math.min(1, p * 2);
    e.style.transform = (pre || '') + ' scale(' + (2.3 - 1.3 * back(p)).toFixed(3) + ') rotate(' + (rot || 0) + 'deg)';
  }
  // the panel settles in behind the wipe: a small zoom-out and fade
  function panelIn(e, lt) {
    var p = eout(lt / 0.55);
    e.style.opacity = clamp(lt / 0.15);
    e.style.transform = 'scale(' + (1.06 - 0.06 * p).toFixed(4) + ')';
  }
  // a photo inside a panel: width w, shifted (x, y), zoomed s about (ox, oy), all in panel px
  function place(img, w, x, y, s, ox, oy) {
    img.style.width = w + 'px';
    img.style.transform = 'translate(' + ox + 'px,' + oy + 'px) scale(' + s + ') translate(' + (x - ox) + 'px,' + (y - oy) + 'px)';
  }
  // drawing helpers for the panel overlay svg (strings)
  function ring(cx, cy, rx, ry, p, col, pulse) {
    if (p <= 0) return '';
    var k = 1 + (pulse || 0), c = Math.PI * (rx + ry) * k;
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (rx * k).toFixed(1) + '" ry="' + (ry * k).toFixed(1) + '" fill="none" stroke="' + (col || '#fde047') +
      '" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + (c * clamp(p)).toFixed(1) + ' 9999" style="filter:drop-shadow(0 0 10px rgba(253,224,71,.7))"/>';
  }
  function leader(x1, y1, x2, y2, p, col) {
    if (p <= 0) return '';
    var x = x1 + (x2 - x1) * clamp(p), y = y1 + (y2 - y1) * clamp(p); col = col || '#fff';
    return '<circle cx="' + x1 + '" cy="' + y1 + '" r="' + (12 * eout(p * 3)).toFixed(1) + '" fill="' + col + '" stroke="#0b2540" stroke-width="4"/>' +
      '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="' + col + '" stroke-width="5" stroke-linecap="round" style="filter:drop-shadow(0 2px 4px rgba(0,0,0,.5))"/>';
  }
  // marine snow: fixed-seed specks drifting up through the panel
  var seed = 21, rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  var SNOW = []; for (var k = 0; k < 46; k++) SNOW.push([rnd() * 1032, rnd() * 880, 1.2 + rnd() * 3.2, 12 + rnd() * 30, rnd() * 6.28, .25 + rnd() * .5]);
  function snow(t) {
    return SNOW.map(function (s) {
      var y = ((s[1] - t * s[3]) % 880 + 880) % 880, x = s[0] + 14 * Math.sin(t * .7 + s[4]);
      return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + s[2].toFixed(1) + '" fill="#fff" opacity="' + s[5].toFixed(2) + '"/>';
    }).join('');
  }

  window.ReelKit = function (o) {
    var REAL = o.design.slice(), TL = null, q = new URLSearchParams(location.search);
    var counts = (o.frames && o.frames.counts) || {};
    function frame(el, clip, p) {
      var n = counts[clip], i = 1 + Math.round(clamp(p) * (n - 1));
      var src = o.frames.base + clip + '/f' + String(i).padStart(3, '0') + '.jpg';
      return setSrc(el, src);
    }
    function setSrc(el, src) {
      if (el.getAttribute('src') === src && el.complete) return Promise.resolve(src);
      // never wait forever on one image (a stuck load would freeze the whole render)
      return new Promise(function (res) { var done = function () { res(src); }; el.onload = el.onerror = done; setTimeout(done, 5000); el.setAttribute('src', src); });
    }
    function lead(i) { return TL && TL.lead ? TL.lead[i] : (i === 0 ? 0.15 : 0.35); }
    function vlen(i) { return TL ? TL.voiceLen[i] : (REAL[i + 1] - REAL[i] - 0.8); }

    // word-by-word subtitles: words get time in proportion to their length; the chunk holding the spoken word shows
    function subAt(t, i) {
      var el = $('#rk-sub'), ch = o.subs[i], s0 = REAL[i] + lead(i), dur = vlen(i);
      if (!ch || t < s0 - 0.05 || t > REAL[i + 1] - 0.12) { el.innerHTML = ''; return; }
      var chunks = ch.map(function (c) { return c.split(/\s+/).filter(Boolean); });
      var all = [].concat.apply([], chunks), lens = all.map(function (w) { return w.length + 1; });
      var tot = lens.reduce(function (a, b) { return a + b; }, 0), x = clamp((t - s0) / dur) * tot, acc = 0, cur = 0;
      for (cur = 0; cur < all.length - 1; cur++) { if (x < acc + lens[cur]) break; acc += lens[cur]; }
      if (t > s0 + dur) cur = all.length; // voice done: whole last chunk in the "done" colour
      var idx = 0, ci = 0;
      for (var c = 0; c < chunks.length; c++) { if (Math.min(cur, all.length - 1) < idx + chunks[c].length) { ci = c; break; } idx += chunks[c].length; }
      el.innerHTML = '<div class="line">' + chunks[ci].map(function (w, j) {
        var g = idx + j; return '<span class="w ' + (g < cur ? 'done' : g === cur ? 'now' : 'next') + '">' + w + '</span>';
      }).join(' ') + '</div>';
    }
    function wipeAt(t) {
      var w = $('#rk-wipe'), out = '';
      for (var b = 1; b < REAL.length - 1; b++) {
        var p = (t - (REAL[b] - 0.22)) / 0.5;
        if (p < 0 || p > 1) continue;
        var x = 1180 - einout(p) * 2700;
        out += '<i class="b" style="left:' + x.toFixed(0) + 'px"></i><i class="a" style="left:' + (x + 520).toFixed(0) + 'px"></i>';
      }
      w.innerHTML = out;
    }
    var bdImg = null;
    function backdrop(src) { if (!bdImg) { bdImg = document.createElement('img'); $('#rk-bd').appendChild(bdImg); } return setSrc(bdImg, src); }

    function drawAt(t) {
      var i = 0; while (i < REAL.length - 2 && t >= REAL[i + 1]) i++;
      var lt = t - REAL[i], c = { t: t, lt: lt, L: REAL[i + 1] - REAL[i], v: lt - lead(i), V: vlen(i), wait: [], frame: frame, backdrop: backdrop };
      document.querySelectorAll('.el, .rk-panel, .rk-call').forEach(function (e) { e.style.opacity = 0; });
      var dark = !!(o.dark && o.dark(i));
      document.body.classList.toggle('dark', dark);
      $('#rk-night').style.opacity = dark ? 1 : 0;
      $('#rk-prog').style.width = (100 * t / REAL[REAL.length - 1]).toFixed(2) + '%';
      $('#rk-grain').style.backgroundPosition = Math.floor(Math.random() * 256) + 'px ' + Math.floor(Math.random() * 256) + 'px';
      wipeAt(t);
      o.scene(i, c);
      subAt(t, i);
      $('#rk-credit').textContent = o.credit ? o.credit(i, c) : '';
      return Promise.all(c.wait);
    }
    window.setTimeline = function (real, tl) { REAL = real; TL = tl || null; window.DURATION = real[real.length - 1]; };
    window.DURATION = REAL[REAL.length - 1];
    window.renderAt = function (t) { return drawAt(t); };
    if (q.has('cover')) document.body.classList.add('cover');
    window.addEventListener('load', function () { window.renderAt(q.has('t') ? +q.get('t') : 0); });
  };
  window.RK = { clamp: clamp, eout: eout, einout: einout, back: back, pop: pop, slam: slam, panelIn: panelIn, place: place, ring: ring, leader: leader, snow: snow, $: $ };
})();
