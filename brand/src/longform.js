// ArabTides long-form video engine (1920×1080). A page made by brand/longform-build.mjs sets window.SCENES
// (one voice line per scene) and `var DESIGN`; this file builds every scene once and draws frames through
// window.renderAt(seconds), like the Reels. Data: window.LF (brand/video/longform-data.js), map: window.MAP.
(function () {
  window.SIZE = [1920, 1080];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var clamp = function (x) { return Math.max(0, Math.min(1, x)); };
  var out = function (x) { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
  var ease = function (x) { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  var seg = function (p, a, b, f) { return (f || out)((p - a) / (b - a)); };
  var NS = 'http://www.w3.org/2000/svg';
  function S(tag, at, parent) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; }
  function H(html, cls) { var d = document.createElement('div'); if (cls) d.className = cls; d.innerHTML = html || ''; return d; }
  function fadeIn(el, p, a, b, dy) { var q = seg(p, a, b); el.style.opacity = q; el.style.transform = 'translateY(' + ((dy || 30) * (1 - q)) + 'px)'; }
  var LF = window.LF, FISH = '../../public/fish/';
  var m = function (cm) { return (cm / 100).toFixed(2).replace(/\.?0+$/, ''); };
  var hhmm = function (s) { var a = s.split(':'); return +a[0] + a[1] / 60; };
  var stripHarakat = function (s) { return s.replace(/[ً-ِْ]/g, ''); };

  var stage = $('#stage'), SC = window.SCENES, D = DESIGN;
  var built = [];

  // ---------- scene builders: each returns { el, draw(p, t) } ----------
  var B = {};

  B.title = function (s) {
    var el = H('<div class="kick">' + (s.kicker || '') + '</div><div class="d tt">' + s.title + '</div><div class="su">' + (s.sub || '') + '</div>', 'sc title');
    var sv = S('svg', { class: 'wv', viewBox: '0 0 1920 260', preserveAspectRatio: 'none' }, el);
    var w1 = S('path', { fill: 'rgba(45,212,191,.14)' }, sv), w2 = S('path', { fill: 'rgba(45,212,191,.22)' }, sv);
    return { el: el, dark: true, draw: function (p, t) {
      fadeIn($('.kick', el), p, 0, .08); fadeIn($('.tt', el), p, .04, .14, 50); fadeIn($('.su', el), p, .15, .25);
      [[w1, 80, 40, .8], [w2, 140, 30, 1.2]].forEach(function (w) {
        var d = 'M0 ' + w[1]; for (var x = 0; x <= 1920; x += 40) d += ' L' + x + ' ' + (w[1] + Math.sin(x / 160 + t * w[3]) * w[2]).toFixed(1);
        w[0].setAttribute('d', d + ' L1920 260 L0 260 Z');
      });
    } };
  };

  B.chapter = function (s) {
    var el = H('<div class="n">' + String(s.n).padStart(2, '0') + '</div><div class="d t">' + s.title + '</div><div class="ln"></div>', 'sc chapter');
    return { el: el, dark: true, draw: function (p) {
      fadeIn($('.n', el), p, 0, .15); fadeIn($('.t', el), p, .08, .25); $('.ln', el).style.transform = 'scaleX(' + seg(p, .1, .5, ease) + ')';
    } };
  };

  B.statement = function (s) {
    var el = H((s.icon ? '<div class="ic">' + s.icon + '</div>' : '') + '<div class="d tx">' + s.text + '</div>' + (s.small ? '<div class="sm">' + s.small + '</div>' : ''), 'sc statement');
    return { el: el, draw: function (p, t) {
      var ic = $('.ic', el); if (ic) { fadeIn(ic, p, 0, .1); ic.style.transform += ' scale(' + (1 + .03 * Math.sin(t * 2)) + ')'; }
      fadeIn($('.tx', el), p, .04, .16); var sm = $('.sm', el); if (sm) fadeIn(sm, p, .25, .38);
    } };
  };

  B.bullets = function (s) {
    var el = H('<div class="d h">' + s.title + '</div>' + s.items.map(function (it) { return '<div class="it"><i>' + it[0] + '</i><div>' + it[1] + (it[2] ? '<small>' + it[2] + '</small>' : '') + '</div></div>'; }).join(''), 'sc bullets');
    return { el: el, draw: function (p) {
      fadeIn($('.h', el), p, 0, .08);
      var its = el.querySelectorAll('.it'), n = its.length;
      its.forEach(function (e, k) { var a = .1 + k * (.6 / n); fadeIn(e, p, a, a + .08, 40); });
    } };
  };

  // tide curve(s) over one local day; shared height scale so ports compare honestly
  B.curve = function (s) {
    var keys = s.keys, cs = keys.map(function (k) { return LF.curves[k]; });
    var colors = s.colors || ['#0d9488', '#e11d48', '#f59e0b'];
    var el = H('<div class="d h">' + s.title + '</div>' + (s.note ? '<div class="nt">' + s.note + '</div>' : '') +
      '<div class="lg">' + cs.map(function (c, i) { return '<span style="--c:' + colors[i] + '">' + (s.names ? s.names[i] : c.ar) + '</span>'; }).join('') + '</div>', 'sc chart');
    var sv = S('svg', { class: 'cv', viewBox: '0 0 1920 1080' }, el);
    var X0 = 180, X1 = 1740, Y0 = 290, Y1 = 760;
    var all = [].concat.apply([], cs.map(function (c) { return c.pts; }));
    var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
    if (s.minSpan && hi - lo < s.minSpan) { var mid = (hi + lo) / 2; lo = mid - s.minSpan / 2; hi = mid + s.minSpan / 2; }
    var pad = (hi - lo) * .12; lo -= pad; hi += pad;
    var X = function (h) { return X0 + (X1 - X0) * h / 24; }, Y = function (v) { return Y1 - (Y1 - Y0) * (v - lo) / (hi - lo); };
    // night shading from the first curve's sunrise/sunset
    var c0 = cs[0];
    if (c0.sunrise && !s.noSun) { S('rect', { x: X0, y: Y0, width: X(hhmm(c0.sunrise)) - X0, height: Y1 - Y0, fill: 'rgba(15,23,42,.06)' }, sv); S('rect', { x: X(hhmm(c0.sunset)), y: Y0, width: X1 - X(hhmm(c0.sunset)), height: Y1 - Y0, fill: 'rgba(15,23,42,.06)' }, sv); }
    // grid: hours and metres
    for (var h = 0; h <= 24; h += 3) { S('line', { x1: X(h), x2: X(h), y1: Y0, y2: Y1, stroke: '#e2e8f0', 'stroke-width': 2 }, sv); var tx = S('text', { x: X(h), y: Y1 + 44, 'text-anchor': 'middle', 'font-size': 28, fill: '#64748b', 'font-family': 'Inter', 'font-weight': 700 }, sv); tx.textContent = String(h).padStart(2, '0') + ':00'; }
    var step = (hi - lo) > 300 ? 100 : (hi - lo) > 120 ? 50 : (hi - lo) > 40 ? 20 : 5;
    for (var v = Math.ceil(lo / step) * step; v <= hi; v += step) { S('line', { x1: X0, x2: X1, y1: Y(v), y2: Y(v), stroke: v === 0 ? '#94a3b8' : '#eef2f7', 'stroke-width': v === 0 ? 3 : 2 }, sv); var ty = S('text', { x: X0 - 16, y: Y(v) + 10, 'text-anchor': 'end', 'font-size': 26, fill: '#94a3b8', 'font-family': 'Inter', 'font-weight': 700, direction: 'ltr' }, sv); ty.textContent = (v > 0 ? '+' : '') + m(v) + ' m'; }
    var band = null;
    if (s.band) { band = S('g', {}, sv); S('rect', { x: X(s.band[0]), y: Y0, width: X(s.band[1]) - X(s.band[0]), height: Y1 - Y0, fill: 'rgba(250,204,21,.28)' }, band); var bt = S('text', { x: (X(s.band[0]) + X(s.band[1])) / 2, y: Y0 + 46, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 700, fill: '#854d0e' }, band); bt.textContent = s.band[2]; }
    var paths = cs.map(function (c, i) {
      var d = c.pts.map(function (v, j) { return (j ? 'L' : 'M') + X(j / 6).toFixed(1) + ' ' + Y(v).toFixed(1); }).join(' ');
      var pth = S('path', { d: d, fill: 'none', stroke: colors[i], 'stroke-width': 8, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, sv);
      var L = pth.getTotalLength ? 0 : 0; return pth;
    });
    var marks = [];
    if (s.marks !== false) cs.forEach(function (c, i) {
      c.ex.forEach(function (e) {
        var g = S('g', {}, sv), x = X(hhmm(e.t)), y = Y(e.h), up = e.type === 'high';
        S('circle', { cx: x, cy: y, r: 11, fill: colors[i], stroke: '#fff', 'stroke-width': 4 }, g);
        var t1 = S('text', { x: x, y: up ? y - 26 : y + 50, 'text-anchor': 'middle', 'font-size': 28, 'font-weight': 800, 'font-family': 'Inter', fill: '#0f172a', direction: 'ltr' }, g);
        t1.textContent = e.t + '  ' + (e.h > 0 ? '+' : '') + m(e.h) + ' m';
        marks.push([g, hhmm(e.t) / 24]);
      });
    });
    return { el: el, draw: function (p) {
      fadeIn($('.h', el), p, 0, .06); var nt = $('.nt', el); if (nt) fadeIn(nt, p, .03, .1); fadeIn($('.lg', el), p, .05, .12);
      var q = seg(p, .08, .45, ease);
      paths.forEach(function (pth) { var L = pth.getTotalLength(); pth.style.strokeDasharray = L; pth.style.strokeDashoffset = L * (1 - q); });
      marks.forEach(function (mk) { mk[0].style.opacity = q >= mk[1] ? seg(p, .08 + .37 * mk[1], .12 + .37 * mk[1]) : 0; });
      if (band) band.style.opacity = seg(p, .45, .55);
    } };
  };

  B.bars = function (s) {
    var items = s.items;
    if (s.source === 'ports') {
      var ps = LF.ports, top = ps.slice(0, s.top || 5), bot = ps.slice(ps.length - (s.bottom || 3));
      items = top.map(function (p, i) { return [(i + 1) + '. ' + p.ar, p.max, '#0d9488']; }).concat([null]).concat(bot.map(function (p, i) { return [(ps.length - bot.length + i + 1) + '. ' + p.ar, p.max, '#e11d48']; }));
    }
    if (s.source === 'seas') items = LF.seaStats.slice().sort(function (a, b) { return b.median - a.median; }).map(function (x) { return [x.name.replace('بحر العرب وخليج عدن والمحيط الهندي', 'بحر العرب والمحيط الهندي'), x.median, x.color]; });
    var max = Math.max.apply(null, items.filter(Boolean).map(function (x) { return x[1]; }));
    var el = H('<div class="d h">' + s.title + '</div>' + (s.note ? '<div class="nt">' + s.note + '</div>' : '') + '<div class="rows">' + items.map(function (x) {
      return x ? '<div class="r"><div class="lb">' + x[0] + '</div><div class="tr"><div class="bb" style="background:' + x[2] + '"></div><div class="v">' + m(x[1]) + ' m</div></div></div>' : '<div class="gap">• • •</div>';
    }).join('') + '</div>', 'sc chart bars');
    var rows = el.querySelectorAll('.r');
    return { el: el, draw: function (p) {
      fadeIn($('.h', el), p, 0, .06); var nt = $('.nt', el); if (nt) fadeIn(nt, p, .03, .1);
      var vals = items.filter(Boolean);
      rows.forEach(function (r, k) {
        var a = .08 + k * (.4 / rows.length), q = seg(p, a, a + .12, ease), w = Math.max(.004, vals[k][1] / max) * q;
        r.style.opacity = seg(p, a, a + .04);
        $('.bb', r).style.width = (w * 100) + '%';
        var v = $('.v', r); v.style.right = 'calc(' + (w * 100) + '% + 14px)';
      });
    } };
  };

  // map of the Arab ports; camera = [lon, lat, width in degrees]
  B.map = function (s) {
    var M = window.MAP, px = function (lon) { return (lon - M.L0) * M.K * M.C; }, py = function (lat) { return (M.B1 - lat) * M.K; };
    var el = H('<div class="card"' + (s.cardW ? ' style="width:' + s.cardW + 'px"' : '') + '><div class="d h">' + s.title + '</div>' + (s.text ? '<div class="st">' + s.text + '</div>' : '') + '</div>', 'sc map');
    var sv = S('svg', { class: 'mp', preserveAspectRatio: 'xMidYMid slice' }, el); el.insertBefore(sv, el.firstChild);
    S('path', { d: M.other, fill: '#e7e5e4', stroke: '#d6d3d1', 'stroke-width': 1.5 }, sv);
    S('path', { d: M.arab, fill: '#f5f0e6', stroke: '#c8bfae', 'stroke-width': 1.5 }, sv);
    var byId = {}; LF.ports.forEach(function (p) { byId[p.id] = p; });
    var seaCol = {}; LF.seaStats.forEach(function (x) { seaCol[x.id] = x.color; });
    var sel = s.ports === 'all' || !s.ports ? LF.ports : s.ports.map(function (id) { return byId[id]; });
    if (s.sea) sel = LF.ports.filter(function (p) { return p.sea === s.sea; });
    var dots = [], cam = s.cam, zoom = cam[2] * M.K * M.C;
    var unit = zoom / 1920; // map units per screen px
    LF.ports.forEach(function (p) {
      var on = sel.indexOf(p) >= 0, col = s.colorBy === 'range' ? (p.max > 250 ? '#e11d48' : p.max > 100 ? '#f59e0b' : '#0d9488') : seaCol[p.sea];
      var r = (s.colorBy === 'range' ? 8 + Math.sqrt(p.max) * 1.1 : 11) * unit;
      var c = S('circle', { cx: px(p.lon), cy: py(p.lat), r: r, fill: on ? col : '#a8a29e', stroke: '#fff', 'stroke-width': 3 * unit, opacity: on ? .95 : .35 }, sv);
      dots.push([c, on]);
    });
    var labels = (s.labels || []).map(function (id) {
      var p = byId[id], g = S('g', {}, sv), x = px(p.lon), y = py(p.lat);
      var t = S('text', { x: x, y: y - 22 * unit, 'text-anchor': 'middle', 'font-size': 30 * unit, 'font-weight': 700, fill: '#0f172a', stroke: '#fff', 'stroke-width': 7 * unit, 'paint-order': 'stroke' }, g);
      t.textContent = p.ar + (s.showRange ? ' · ' + m(p.max) + ' م' : '');
      return g;
    });
    var cam0 = s.from || cam;
    return { el: el, draw: function (p, t) {
      var q = seg(p, 0, .3, ease), c = [0, 1, 2].map(function (i) { return cam0[i] + (cam[i] - cam0[i]) * q; });
      var w = c[2] * M.K * M.C * (1 - .03 * p), h = w * 1080 / 1920;
      sv.setAttribute('viewBox', (px(c[0]) - w / 2) + ' ' + (py(c[1]) - h / 2) + ' ' + w + ' ' + h);
      fadeIn($('.card', el), p, .05, .15);
      dots.forEach(function (d, k) { d[0].style.opacity = d[1] ? seg(p, .1 + (k % 20) * .01, .2 + (k % 20) * .01) : .35; });
      labels.forEach(function (g, k) { g.style.opacity = seg(p, .25 + k * .05, .32 + k * .05); });
    } };
  };

  // daily tidal range over a lunar month, moon phases marked
  B.rhythm = function (s) {
    var R = LF.rhythm.filter(function (x) { return x.id === s.port; })[0], days = LF.rhythmDays;
    var el = H('<div class="d h">' + s.title + '</div>' + (s.note ? '<div class="nt">' + s.note + '</div>' : ''), 'sc chart');
    var sv = S('svg', { class: 'cv', viewBox: '0 0 1920 1080' }, el);
    var X0 = 180, X1 = 1740, Yb = 760, Ht = 380, max = Math.max.apply(null, R.r), bw = (X1 - X0) / R.r.length;
    var bars = R.r.map(function (v, i) {
      var col = v > max * .8 ? '#0d9488' : v < max * .55 ? '#94a3b8' : '#5eead4';
      var b = S('rect', { x: X0 + i * bw + 5, width: bw - 10, rx: 6, fill: col }, sv);
      if (i % 5 === 0) { var t = S('text', { x: X0 + i * bw + bw / 2, y: Yb + 44, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: '#64748b', 'font-family': 'Inter' }, sv); t.textContent = days[i].d.slice(8) + '/' + days[i].d.slice(5, 7); }
      return [b, v];
    });
    var moons = LF.phases.map(function (ph) {
      var i = days.findIndex(function (d) { return d.d === ph.d; }); if (i < 0) return null;
      var g = S('g', {}, sv), x = X0 + i * bw + bw / 2, y = Yb - Ht - 90;
      S('circle', { cx: x, cy: y, r: 30, fill: '#0f172a' }, g);
      if (ph.t === .5) S('circle', { cx: x, cy: y, r: 26, fill: '#fde68a' }, g);
      if (ph.t === .25 || ph.t === .75) S('path', { d: 'M' + x + ' ' + (y - 26) + ' A26 26 0 0 ' + (ph.t === .25 ? 1 : 0) + ' ' + x + ' ' + (y + 26) + ' Z', fill: '#fde68a' }, g);
      var t = S('text', { x: x, y: y + 66, 'text-anchor': 'middle', 'font-size': 28, 'font-weight': 700, fill: '#0f172a' }, g); t.textContent = ph.name;
      return [g, i];
    }).filter(Boolean);
    return { el: el, draw: function (p) {
      fadeIn($('.h', el), p, 0, .06); var nt = $('.nt', el); if (nt) fadeIn(nt, p, .03, .1);
      bars.forEach(function (b, i) { var q = seg(p, .08 + i * .012, .16 + i * .012, ease), hh = Ht * b[1] / max * q; b[0].setAttribute('y', Yb - hh); b[0].setAttribute('height', Math.max(0, hh)); });
      moons.forEach(function (mn) { mn[0].style.opacity = seg(p, .1 + mn[1] * .012, .16 + mn[1] * .012); });
    } };
  };

  // fish photos (whole fish: contained over a blurred copy) or local photos
  B.photo = function (s) {
    var cards = s.items.map(function (it) {
      var src = it.img || FISH + it.fish + '.webp', cr = it.credit != null ? it.credit : (LF.credits[it.fish] || '');
      return '<div class="pc"><img class="bg" src="' + src + '"><img src="' + src + '"><span class="cr">' + cr + '</span>' + (it.name ? '<div class="nm">' + it.name + '</div>' : '') + '</div>';
    }).join('');
    var el = H((s.title ? '<div class="d h">' + s.title + '</div>' : '') + '<div class="row">' + cards + '</div>' + (s.text ? '<div class="tx">' + s.text + '</div>' : ''), 'sc photo');
    return { el: el, draw: function (p) {
      var h = $('.h', el); if (h) fadeIn(h, p, 0, .06);
      el.querySelectorAll('.pc').forEach(function (c, k) { var q = seg(p, .04 + k * .07, .14 + k * .07); c.style.opacity = q; c.style.transform = 'scale(' + (.92 + .08 * q) + ')'; $('img:not(.bg)', c).style.transform = 'scale(' + (1 + .03 * p) + ')'; });
      var tx = $('.tx', el); if (tx) fadeIn(tx, p, .25, .35);
    } };
  };

  // Earth, its water envelope, the Moon (and the Sun): bulge1, bulge2, rotate, spring, neap
  B.orbit = function (s) {
    var el = H('<div class="d h">' + s.title + '</div>', 'sc chart'), sv = S('svg', { class: 'cv', viewBox: '0 0 1920 1080' }, el);
    var cx = 960, cy = 500, R = 170, mode = s.mode;
    var moonX = mode === 'neap' ? cx : 1560, moonY = mode === 'neap' ? 200 : cy;
    if (mode === 'spring' || mode === 'neap') {
      var sun = S('g', {}, sv); S('circle', { cx: 230, cy: cy, r: 110, fill: '#fbbf24' }, sun); S('circle', { cx: 230, cy: cy, r: 150, fill: 'rgba(251,191,36,.2)' }, sun);
      var st = S('text', { x: 230, y: cy + 200, 'text-anchor': 'middle', 'font-size': 36, 'font-weight': 700 }, sun); st.textContent = 'الشمس';
    }
    var water = S('ellipse', { cx: cx, cy: cy, fill: 'rgba(14,165,233,.35)', stroke: '#0ea5e9', 'stroke-width': 4 }, sv);
    var earth = S('g', {}, sv);
    S('circle', { cx: cx, cy: cy, r: R, fill: '#16a34a' }, earth);
    S('path', { d: 'M' + (cx - 120) + ' ' + (cy - 60) + ' q60 -50 120 -20 q40 30 100 0 l-10 60 q-80 40 -150 10z M' + (cx - 60) + ' ' + (cy + 60) + ' q50 -20 90 10 q20 40 -30 60 q-60 0 -60 -70z', fill: '#65a30d' }, earth);
    var port = S('circle', { r: 16, fill: '#e11d48', stroke: '#fff', 'stroke-width': 5 }, sv);
    var moon = S('g', {}, sv); S('circle', { cx: moonX, cy: moonY, r: 62, fill: '#e5e7eb', stroke: '#9ca3af', 'stroke-width': 4 }, moon);
    var mt = S('text', { x: moonX, y: moonY + (mode === 'neap' ? -90 : 120), 'text-anchor': 'middle', 'font-size': 36, 'font-weight': 700 }, moon); mt.textContent = 'القمر';
    var arrow = S('path', { d: 'M' + (cx + R + 60) + ' ' + cy + ' H' + (moonX - 90), stroke: '#64748b', 'stroke-width': 5, 'stroke-dasharray': '14 12', fill: 'none' }, sv);
    if (mode === 'neap') arrow.setAttribute('d', 'M' + cx + ' ' + (cy - R - 60) + ' V' + (moonY + 80));
    var cap = S('text', { x: cx, y: 850, 'text-anchor': 'middle', 'font-size': 40, 'font-weight': 700, fill: '#0f172a' }, sv); cap.textContent = s.caption || '';
    return { el: el, draw: function (p, t) {
      fadeIn($('.h', el), p, 0, .06);
      var g = seg(p, .1, .45, ease), ax = R + 20, ay = R + 20, ox = 0;
      if (mode === 'bulge1') { ax += 80 * g; ox = 70 * g; }
      else if (mode === 'bulge2' || mode === 'rotate') { ax += 120 * (mode === 'rotate' ? 1 : g); }
      else if (mode === 'spring') { ax += 170 * g; }
      else if (mode === 'neap') { ax += 55 * g; ay += 30 * g; }
      water.setAttribute('rx', ax); water.setAttribute('ry', ay); water.setAttribute('cx', cx + ox);
      if (mode === 'neap') { water.setAttribute('transform', 'rotate(90 ' + cx + ' ' + cy + ')'); }
      // rotate: the Earth spins under the bulges; the red port rises and falls
      var ang = mode === 'rotate' ? -p * Math.PI * 4 : -Math.PI / 2;
      var rx = +water.getAttribute('rx'), ry = +water.getAttribute('ry');
      port.setAttribute('cx', cx + R * Math.cos(ang)); port.setAttribute('cy', cy + R * Math.sin(ang));
      earth.setAttribute('transform', mode === 'rotate' ? 'rotate(' + (ang * 180 / Math.PI + 90) + ' ' + cx + ' ' + cy + ')' : '');
      port.style.opacity = mode === 'rotate' ? 1 : 0;
      cap.style.opacity = seg(p, .35, .45);
      moon.style.opacity = seg(p, 0, .08);
    } };
  };

  // solunar day: 24 h timeline with tide, daylight, periods; highlight one layer or the golden hour
  B.solunar = function (s) {
    var d = LF.solunar[s.key], el = H('<div class="d h">' + s.title + '</div>' + (s.note ? '<div class="nt">' + s.note + '</div>' : ''), 'sc chart');
    var sv = S('svg', { class: 'cv', viewBox: '0 0 1920 1080' }, el);
    var X0 = 180, X1 = 1740, X = function (h) { return X0 + (X1 - X0) * h / 24; };
    var lay = {};
    // daylight row
    lay.sun = S('g', {}, sv);
    S('rect', { x: X0, y: 250, width: X1 - X0, height: 64, rx: 14, fill: '#1e293b' }, lay.sun);
    S('rect', { x: X(hhmm(d.sunrise)), y: 250, width: X(hhmm(d.sunset)) - X(hhmm(d.sunrise)), height: 64, fill: '#fde68a' }, lay.sun);
    var tl = S('text', { x: X1 + 20, y: 346, 'font-size': 30, 'font-weight': 700, 'text-anchor': 'start' }, lay.sun); tl.textContent = '';
    [['شروق ' + d.sunrise, hhmm(d.sunrise)], ['غروب ' + d.sunset, hhmm(d.sunset)]].forEach(function (x) { var t = S('text', { x: X(x[1]), y: 240, 'text-anchor': 'middle', 'font-size': 28, 'font-weight': 700, fill: '#92400e' }, lay.sun); t.textContent = x[0]; });
    // tide row
    lay.tide = S('g', {}, sv);
    var lo = Math.min.apply(null, d.pts), hi = Math.max.apply(null, d.pts), Y = function (v) { return 590 - 190 * (v - lo) / (hi - lo); };
    S('path', { d: d.pts.map(function (v, j) { return (j ? 'L' : 'M') + X(j / 6).toFixed(1) + ' ' + Y(v).toFixed(1); }).join(' ') + ' L' + X1 + ' 610 L' + X0 + ' 610 Z', fill: 'rgba(14,165,233,.25)', stroke: '#0284c7', 'stroke-width': 6 }, lay.tide);
    d.ex.forEach(function (e) { var t = S('text', { x: X(hhmm(e.t)), y: e.type === 'high' ? Y(e.h) - 18 : Y(e.h) + 44, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 800, fill: '#075985' }, lay.tide); t.textContent = (e.type === 'high' ? 'مدّ ' : 'جزر ') + e.t; });
    // periods row
    lay.periods = S('g', {}, sv);
    S('rect', { x: X0, y: 640, width: X1 - X0, height: 70, rx: 14, fill: '#e2e8f0' }, lay.periods);
    d.periods.forEach(function (pp) {
      var a = hhmm(pp.start), b = hhmm(pp.end); if (b < a) b += 24;
      [[a, b], [a - 24, b - 24]].forEach(function (r) {
        var x0 = Math.max(X0, X(r[0])), x1 = Math.min(X1, X(r[1])); if (x1 <= x0) return;
        S('rect', { x: x0, y: 640, width: x1 - x0, height: 70, fill: pp.type === 'major' ? '#0d9488' : '#5eead4' }, lay.periods);
      });
      var mid = ((a + b) / 2) % 24, t = S('text', { x: X(mid), y: 750, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: '#0f766e' }, lay.periods); t.textContent = (pp.type === 'major' ? 'كبرى ' : 'صغرى ') + '⁦' + pp.start + '–' + pp.end + '⁩'; // isolate keeps the range left to right
    });
    for (var h = 0; h <= 24; h += 3) { var tx = S('text', { x: X(h), y: 800, 'text-anchor': 'middle', 'font-size': 26, fill: '#64748b', 'font-family': 'Inter', 'font-weight': 700 }, sv); tx.textContent = String(h).padStart(2, '0') + ':00'; }
    var gold = null;
    if (s.golden) { gold = S('g', {}, sv); s.golden.forEach(function (gg) { S('rect', { x: X(gg[0]), y: 205, width: X(gg[1]) - X(gg[0]), height: 570, rx: 18, fill: 'rgba(250,204,21,.22)', stroke: '#eab308', 'stroke-width': 6 }, gold); }); }
    var order = ['sun', 'tide', 'periods'];
    return { el: el, draw: function (p) {
      fadeIn($('.h', el), p, 0, .06); var nt = $('.nt', el); if (nt) fadeIn(nt, p, .03, .1);
      order.forEach(function (k, i) {
        var o = seg(p, .06 + i * .08, .14 + i * .08);
        if (s.only && s.only.indexOf(k) < 0) o = 0;
        if (s.focus) o *= s.focus === k ? 1 : .18 + .82 * (1 - seg(p, .3, .4));
        lay[k].style.opacity = o;
      });
      if (gold) gold.style.opacity = seg(p, .35, .45);
    } };
  };

  // the Moon in the sky: major (overhead / underfoot) or minor (rise / set)
  B.sky = function (s) {
    var el = H('<div class="d h">' + s.title + '</div>', 'sc chart'), sv = S('svg', { class: 'cv', viewBox: '0 0 1920 1080' }, el);
    var cx = 960, cy = 620, R = 360;
    S('rect', { x: 0, y: cy, width: 1920, height: 300, fill: '#e7e5e4' }, sv);
    S('line', { x1: 200, x2: 1720, y1: cy, y2: cy, stroke: '#78716c', 'stroke-width': 5 }, sv);
    S('path', { d: 'M' + (cx - R) + ' ' + cy + ' A' + R + ' ' + R + ' 0 0 1 ' + (cx + R) + ' ' + cy, fill: 'none', stroke: '#94a3b8', 'stroke-width': 4, 'stroke-dasharray': '12 12' }, sv);
    var man = S('g', {}, sv); S('circle', { cx: cx, cy: cy - 90, r: 18, fill: '#0f172a' }, man); S('path', { d: 'M' + (cx - 16) + ' ' + (cy - 70) + ' h32 l6 70 h-44z', fill: '#0f172a' }, man);
    S('path', { d: 'M' + (cx + 16) + ' ' + (cy - 60) + ' L' + (cx + 150) + ' ' + (cy - 160), stroke: '#0f172a', 'stroke-width': 5 }, man);
    var spots = s.mode === 'major' ? [[90, 'فوق رأسك: فترة كبرى'], [-90, 'تحت قدميك: فترة كبرى']] : [[0, 'غروب القمر: فترة صغرى'], [180, 'شروق القمر: فترة صغرى']];
    var gs = spots.map(function (sp) {
      var a = sp[0] * Math.PI / 180, x = cx + R * Math.cos(a), y = cy - R * Math.sin(a), g = S('g', {}, sv), below = sp[0] < 0;
      S('circle', { cx: x, cy: below ? cy + 160 : y, r: 46, fill: below ? 'rgba(229,231,235,.5)' : '#f1f5f9', stroke: below ? '#cbd5e1' : '#94a3b8', 'stroke-width': 4, 'stroke-dasharray': below ? '8 8' : '0' }, g);
      S('circle', { cx: x, cy: below ? cy + 160 : y, r: 90, fill: 'rgba(13,148,136,.15)' }, g);
      var t = S('text', { x: x + (sp[0] === 0 ? -40 : sp[0] === 180 ? 40 : 0), y: below ? cy + 250 : y - 70, 'text-anchor': sp[0] === 0 ? 'end' : sp[0] === 180 ? 'start' : 'middle', 'font-size': 36, 'font-weight': 700, fill: '#0f766e' }, g);
      t.textContent = sp[1]; return g;
    });
    return { el: el, draw: function (p) { fadeIn($('.h', el), p, 0, .06); gs.forEach(function (g, k) { g.style.opacity = seg(p, .1 + k * .2, .2 + k * .2); }); } };
  };

  B.end = function (s) {
    var el = H('<div class="d tt">' + s.title + '</div><div class="url">' + (s.url || 'arabtides.com') + '</div>' + (s.ask ? '<div class="ask">' + s.ask + '</div>' : ''), 'sc end');
    return { el: el, dark: true, draw: function (p) { fadeIn($('.tt', el), p, 0, .1); fadeIn($('.url', el), p, .1, .2); var a = $('.ask', el); if (a) fadeIn(a, p, .2, .3); } };
  };

  // ---------- chrome ----------
  var bar = H('<div id="chap"></div><div id="logo">Arab<span>Tides</span></div>'); bar.id = 'bar';
  var sub = H(''); sub.id = 'sub';
  var prog = H(''); prog.id = 'prog';
  var chapNow = '';
  SC.forEach(function (s, i) {
    if (s.type === 'chapter') chapNow = '<i>' + String(s.n).padStart(2, '0') + '</i>' + s.title;
    s._chap = chapNow;
    var b = B[s.type](s); stage.appendChild(b.el); built.push(b);
  });
  stage.appendChild(bar); stage.appendChild(sub); stage.appendChild(prog);

  var REAL = DESIGN.slice(), last = -1;
  function draw(i, p, t) {
    built.forEach(function (b, k) { b.el.style.opacity = 0; });
    var b = built[i], s = SC[i];
    b.el.style.opacity = Math.min(seg(p, 0, .04), i === built.length - 1 ? 1 : 1 - seg(p, .97, 1));
    b.draw(p, t);
    if (last !== i) {
      last = i;
      $('#chap').innerHTML = s._chap; sub.textContent = stripHarakat(s.say);
      stage.classList.toggle('dark', !!b.dark);
    }
    sub.style.display = s.type === 'title' || s.type === 'end' ? 'none' : 'block';
    bar.style.opacity = s.type === 'title' ? 0 : 1;
  }
  window.setTimeline = function (real) { REAL = real; window.DURATION = real[real.length - 1]; };
  window.renderAt = function (t) {
    var i = 0;
    while (i < REAL.length - 2 && t >= REAL[i + 1]) i++;
    var p = Math.min(1, (t - REAL[i]) / (REAL[i + 1] - REAL[i]));
    draw(i, p, t);
    prog.style.width = (100 * Math.min(1, t / REAL[REAL.length - 1])) + '%';
  };
  window.DURATION = DESIGN[DESIGN.length - 1];
  var q = new URLSearchParams(location.search);
  if (q.has('s')) window.renderAt(DESIGN[+q.get('s')] + (DESIGN[+q.get('s') + 1] - DESIGN[+q.get('s')]) * (q.has('p') ? +q.get('p') : .7));
  else window.renderAt(q.has('t') ? +q.get('t') : 0);
})();
