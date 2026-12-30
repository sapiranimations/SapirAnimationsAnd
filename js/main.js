/* ==========================================================
   main.js — the one shared script
   1 Click-to-load video (showreel) · 2 Sketch drawing helpers
   3 Sketched frames · 4 Story pages (arrows + reveal) · 5 Project board
   (pick a project, it grows, the rest slide away) · 6 Lightbox
   7 Footer year · 8 Reduced motion
   ========================================================== */

var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var NS = 'http://www.w3.org/2000/svg';

/* ---------- 1. CLICK-TO-LOAD VIDEO ----------
   The showreel is a button with data-embed="https://player.vimeo.com/video/ID".
   The heavy iframe is only created when the visitor clicks play. */
function loadVideo(button) {
  var url = button.dataset.embed;
  if (!url || url.indexOf('[') !== -1) { return; } // still a placeholder like [REEL URL]
  var iframe = document.createElement('iframe');
  iframe.src = url + (url.indexOf('?') === -1 ? '?' : '&') + 'autoplay=1';
  iframe.title = button.dataset.title || 'Video';
  iframe.allow = 'autoplay; fullscreen; picture-in-picture';
  iframe.allowFullscreen = true;
  button.replaceWith(iframe);

  // When a Vimeo video ends, put the thumbnail button back in its place
  if (url.indexOf('vimeo.com') !== -1) {
    loadVimeoApi(function () {
      var player = new Vimeo.Player(iframe);
      player.on('ended', function () { iframe.replaceWith(button); });
    });
  }
}
var vimeoApiCallbacks = [];
function loadVimeoApi(callback) {
  if (window.Vimeo) { callback(); return; }
  vimeoApiCallbacks.push(callback);
  if (vimeoApiCallbacks.length > 1) { return; }
  var script = document.createElement('script');
  script.src = 'https://player.vimeo.com/api/player.js';
  script.onload = function () {
    vimeoApiCallbacks.forEach(function (cb) { cb(); });
    vimeoApiCallbacks = [];
  };
  document.head.appendChild(script);
}
document.querySelectorAll('.video-play').forEach(function (button) {
  button.addEventListener('click', function () { loadVideo(button); });
});

/* ---------- 2. SKETCH DRAWING HELPERS ----------
   Lines are drawn as thin filled "ribbons" whose width changes along the stroke
   (light at the ends, pressure in the middle), like a real pen. Not one even line. */
function rng(seed) {                       // tiny seeded random number generator
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function smoothNoise(rand, n) {            // smooth wobbling number between 0 and 1 along t = 0..1
  var v = [], i;
  for (i = 0; i < n; i++) { v.push(rand()); }
  return function (t) {
    var x = t * (n - 1), k = Math.min(Math.floor(x), n - 2), f = x - k, s = f * f * (3 - 2 * f);
    return v[k] * (1 - s) + v[k + 1] * s;
  };
}
/* Turns an SVG path "d" into a filled ribbon shape with a changing width. */
function ribbon(svg, d, width, rand, startFull) {
  var p = document.createElementNS(NS, 'path');
  p.setAttribute('d', d);
  svg.appendChild(p);
  var len = p.getTotalLength();
  var n = Math.max(6, Math.ceil(len / 4)), pts = [], i;
  for (i = 0; i <= n; i++) { var q = p.getPointAtLength(len * i / n); pts.push([q.x, q.y]); }
  svg.removeChild(p);
  var nz = smoothNoise(rand, Math.max(4, Math.round(len / 90)));
  var left = [], right = [];
  for (i = 0; i <= n; i++) {
    var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)];
    var tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.sqrt(tx * tx + ty * ty) || 1;
    var nx = -ty / tl, ny = tx / tl, t = i / n;
    var taper = Math.pow(Math.min(1, startFull ? 1 : t / 0.08, (1 - t) / 0.12), 0.8);
    var w = width * (0.35 + 1.0 * nz(t)) * (0.2 + 0.8 * taper) / 2;
    left.push([pts[i][0] + nx * w, pts[i][1] + ny * w]);
    right.push([pts[i][0] - nx * w, pts[i][1] - ny * w]);
  }
  var out = 'M' + left[0][0].toFixed(1) + ' ' + left[0][1].toFixed(1);
  for (i = 1; i <= n; i++) { out += 'L' + left[i][0].toFixed(1) + ' ' + left[i][1].toFixed(1); }
  for (i = n; i >= 0; i--) { out += 'L' + right[i][0].toFixed(1) + ' ' + right[i][1].toFixed(1); }
  return out + 'Z';
}
function addShape(svg, d, cls) {
  var s = document.createElementNS(NS, 'path');
  s.setAttribute('d', d);
  if (cls) { s.setAttribute('class', cls); }
  svg.appendChild(s);
  return s;
}
/* Turns a list of points into a smooth path (each point bends the line a little). */
function smoothPath(pts) {
  function f(n) { return n.toFixed(1); }
  var d = 'M' + f(pts[0][0]) + ' ' + f(pts[0][1]);
  for (var i = 1; i < pts.length - 1; i++) {
    d += ' Q' + f(pts[i][0]) + ' ' + f(pts[i][1]) + ' ' + f((pts[i][0] + pts[i + 1][0]) / 2) + ' ' + f((pts[i][1] + pts[i + 1][1]) / 2);
  }
  return d + ' L' + f(pts[pts.length - 1][0]) + ' ' + f(pts[pts.length - 1][1]);
}
/* A hand-drawn rectangle, made the way a hand rests on the paper and draws it.
   Every rectangle rolls its own dice, so no two are alike:
   - at each corner the pen either turns the corner in one go (rounded) or is lifted;
   - where it is lifted, the next stroke starts a random distance short of the line it should meet
     (a GAP) or a random distance past it (a CROSS);
   - the sides bow a little, the corners are not quite square, and the roundness differs;
   - sometimes a side is gone over again in a separate stroke (a bit offset and different),
     and sometimes it is gone over again without lifting the pen. */
function sketchRect(w, h, M, rand) {
  var sc = Math.min(1, Math.min(w, h) / 160);               // small shapes (buttons) get smaller wobble
  var j = function (k) { return (rand() - 0.5) * 2 * k * (0.35 + 0.65 * sc); };
  var wob = 2 + rand() * 5;                                   // how crooked this rectangle's corners are
  var P = [[M + j(wob), M + j(wob)], [M + w + j(wob), M + j(wob)], [M + w + j(wob), M + h + j(wob)], [M + j(wob), M + h + j(wob)]];
  var bowSize = (4 + rand() * 9) * sc, round = (8 + rand() * 24) * (0.4 + 0.6 * sc);       // how curved the sides are / how round the corners are
  var bows = [j(bowSize), j(bowSize), j(bowSize), j(bowSize)];
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  function sideLen(s) { var A = P[s], B = P[(s + 1) % 4]; return Math.hypot(B[0] - A[0], B[1] - A[1]); }
  /* points along side s from t0 to t1 (t = 0 start, 1 end; beyond that the line carries straight on) */
  function along(s, t0, t1, bow, off) {
    var A = P[s], B = P[(s + 1) % 4], dx = B[0] - A[0], dy = B[1] - A[1];
    var len = Math.sqrt(dx * dx + dy * dy), nx = dy / len, ny = -dx / len, out = [];
    var n = Math.max(3, Math.ceil(Math.abs(t1 - t0) * len / 60));
    for (var i = 0; i <= n; i++) {
      var t = t0 + (t1 - t0) * i / n, q = lerp(A, B, t);
      var o = off + bow * Math.sin(Math.PI * Math.min(1, Math.max(0, t))) + j(0.9);
      out.push([q[0] + nx * o, q[1] + ny * o]);
    }
    return out;
  }
  var strokes = [], widths = [], s, c;
  var wd = function () { return 3.2 + rand() * 1.8; };
  // decide at which corners the pen is lifted (at least one)
  var lift = [rand() < 0.5, rand() < 0.5, rand() < 0.5, rand() < 0.5];
  if (!(lift[0] || lift[1] || lift[2] || lift[3])) { lift[Math.floor(rand() * 4)] = true; }
  var firstLift = lift.indexOf(true), startSide = (firstLift + 1) % 4;
  // gap (negative end) or cross (positive end) in px, with a different random amount each time
  var gapOrCross = function () { return (rand() < 0.5 ? -(4 + rand() * 20) : (3 + rand() * 18)) * (0.35 + 0.65 * sc); };
  var pts = null;
  for (var k = 0; k < 4; k++) {
    s = (startSide + k) % 4;
    var len = sideLen(s), nxt = (s + 1) % 4, r = round * (0.6 + rand() * 0.8);
    if (!pts) {                                               // pen lands: a gap after the corner, or a cross before it
      var land = -(gapOrCross()) / len;                       // positive = gap, negative = starts before the corner
      pts = along(s, land, lift[s] ? 1 + gapOrCross() / len : 1 - r / len, bows[s], 0);
    } else {
      pts = pts.concat(along(s, r / len, lift[s] ? 1 + gapOrCross() / len : 1 - r / len, bows[s], 0));
    }
    if (lift[s]) { strokes.push(smoothPath(pts)); widths.push(wd()); pts = null; }
    else { pts.push([P[nxt][0] + j(2.5), P[nxt][1] + j(2.5)]); }   // the rounded corner
  }
  // some rectangles get second passes, others none
  var redoChance = rand() < 0.3 ? 0 : 0.12 + rand() * 0.25;
  for (s = 0; s < 4; s++) {
    var roll = rand();
    if (roll < redoChance) {                                  // too thin: back again, a bit off, in a different shape
      var off = (rand() < 0.5 ? -1 : 1) * (1 + rand() * 3);
      var a0 = -0.04 + rand() * 0.25, a1 = 0.78 + rand() * 0.3;
      strokes.push(smoothPath(along(s, rand() < 0.5 ? a0 : a1, rand() < 0.5 ? a1 : a0, j(6), off)));
      widths.push(2 + rand() * 1.4);
    } else if (roll < redoChance + 0.1) {                     // gone over again without lifting the pen
      var fwd = along(s, rand() * 0.1, 0.9 + rand() * 0.15, bows[s], 0);
      var back = along(s, 0.95 - rand() * 0.6, rand() * 0.2, j(5), (rand() < 0.5 ? -1 : 1) * (1 + rand() * 2.5));
      var again = along(s, 0.05 + rand() * 0.2, 0.9 + rand() * 0.15, j(5), (rand() < 0.5 ? -1 : 1) * (0.5 + rand() * 2.5));
      strokes.push(smoothPath(fwd.concat(back, again))); widths.push(2.4 + rand() * 1.4);
    }
  }
  return { strokes: strokes, widths: widths };
}
/* A loose arrow from A to B: one curved stroke plus two short strokes for the head.
   "rects" are the cards on the page: the arrow bends around them (a slightly rounder turn, only
   as much as needed) so it never runs behind a card. */
function sketchArrow(svg, ax, ay, bx, by, rand, rects, gapY) {
  var dx = bx - ax, dy = by - ay, len = Math.sqrt(dx * dx + dy * dy) || 1;
  var sign = rand() < 0.5 ? -1 : 1, base = Math.min(60, len * (0.15 + rand() * 0.2));
  function ctrl(bend) { return [(ax + bx) / 2 - dy / len * bend, (ay + by) / 2 + dx / len * bend]; }
  function hits(c) {                          // how many sample points of the curve are inside a card (plus its sketch frame)
    var n = 0, m = 16;
    for (var t = 0.1; t <= 0.9; t += 0.05) {
      var x = (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * c[0] + t * t * bx;
      var y = (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * c[1] + t * t * by;
      for (var i = 0; i < (rects || []).length; i++) {
        var r = rects[i];
        if (x > r.x - m && x < r.x + r.w + m && y > r.y - m && y < r.y + r.h + m) { n++; break; }
      }
    }
    return n;
  }
  var bends = [sign * base, -sign * base], mags = [0.25, 0.4];
  mags.forEach(function (k) { bends.push(sign * len * k, -sign * len * k); });
  var best = bends[0], bestHits = 1e9, c = ctrl(best);
  for (var i = 0; i < bends.length; i++) {
    var cc = ctrl(bends[i]), h = hits(cc);
    if (h < bestHits) { best = bends[i]; bestHits = h; c = cc; }
    if (h === 0) { break; }
  }
  var cx = c[0], cy = c[1], d;
  if (bestHits > 0 && gapY !== undefined) {
    /* still blocked: take the channel between the two rows of cards, turning round the corners */
    var j2 = function (k) { return (rand() - 0.5) * 2 * k; };
    var pts = [[ax, ay], [ax + j2(4), gapY + j2(3)], [(ax + bx) / 2 + j2(10), gapY + j2(4)], [bx + j2(4), gapY + j2(3)], [bx, by]];
    d = smoothPath(pts);
    cx = pts[3][0]; cy = pts[3][1];
  } else {
    d = 'M' + ax.toFixed(1) + ' ' + ay.toFixed(1) + ' Q' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + bx.toFixed(1) + ' ' + by.toFixed(1);
  }
  addShape(svg, ribbon(svg, d, 3, rand));
  /* The head points the way the line is really travelling at its end (not just towards the last
     control point), so the line arrives at the tip from between the two wings. */
  var hl = 14 + rand() * 5;
  var tmp = document.createElementNS(NS, 'path');
  tmp.setAttribute('d', d);
  svg.appendChild(tmp);
  var tlen = tmp.getTotalLength(), back = tmp.getPointAtLength(Math.max(0, tlen - hl * 1.3));
  svg.removeChild(tmp);
  var tx = bx - back.x, ty = by - back.y, tl = Math.sqrt(tx * tx + ty * ty) || 1; tx /= tl; ty /= tl;
  [0.52, -0.52].forEach(function (ang) {
    var cs = Math.cos(ang), sn = Math.sin(ang), w = hl * (0.9 + rand() * 0.2);
    var hx = bx - (tx * cs - ty * sn) * w, hy = by - (tx * sn + ty * cs) * w;
    addShape(svg, ribbon(svg, 'M' + bx.toFixed(1) + ' ' + by.toFixed(1) + ' L' + hx.toFixed(1) + ' ' + hy.toFixed(1), 2.6, rand, true));   // full width at the tip, tapering outwards
  });
}

/* ---------- 3. SKETCHED FRAMES ----------
   Every .panel gets a loose hand-drawn frame (a strong pass and a faint second pass).
   The seed is the panel's number, so a panel always gets the same sketch. */
var M = 14; /* the drawing sticks out this many px around the panel */
function addFrame(el, seed, m) {
  m = m || M;
  if (el.querySelector(':scope > .sketch-frame')) { return; }
  var svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'sketch-frame');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.style.cssText = 'left:-' + m + 'px;top:-' + m + 'px;width:calc(100% + ' + 2 * m + 'px);height:calc(100% + ' + 2 * m + 'px)';
  el.appendChild(svg);
  var last = '';
  function redraw() {
    var w = el.offsetWidth, h = el.offsetHeight;
    if (!w || w + 'x' + h === last) { return; }
    last = w + 'x' + h;
    var rand = rng(seed);
    svg.setAttribute('viewBox', '0 0 ' + (w + 2 * m) + ' ' + (h + 2 * m));
    while (svg.firstChild) { svg.removeChild(svg.firstChild); }
    var rect = sketchRect(w, h, m, rand);
    rect.strokes.forEach(function (d, i) { addShape(svg, ribbon(svg, d, rect.widths[i], rand)); });
  }
  redraw();
  if (window.ResizeObserver) { new ResizeObserver(redraw).observe(el); }
}
var frameCount = 0;
function addFramesIn(root) {
  root.querySelectorAll('.panel').forEach(function (el) { addFrame(el, 101 + 37 * (frameCount++)); });
}
addFramesIn(document);
document.querySelectorAll('.profile-links a').forEach(function (el) { addFrame(el, 400 + (frameCount++) * 29, 8); });
document.documentElement.classList.add('sketchy');

/* ---------- 3b. DRAWN UNDERLINES ----------
   Links get a hand-drawn line underneath instead of the browser's straight underline.
   Nav links only show it on hover / keyboard focus / current page; the others always show it. */
function addUnderline(el, seed) {
  if (el.querySelector(':scope > .sketch-underline')) { return; }
  var svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'sketch-underline');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  el.appendChild(svg);
  el.classList.add('has-line');
  var last = 0;
  function redraw() {
    var w = el.offsetWidth;
    if (!w || w === last) { return; }
    last = w;
    var rand = rng(seed), j = function (k) { return (rand() - 0.5) * 2 * k; };
    svg.setAttribute('viewBox', '0 0 ' + (w + 8) + ' 12');
    while (svg.firstChild) { svg.removeChild(svg.firstChild); }
    var d = 'M' + (1 + rand() * 3).toFixed(1) + ' ' + (6 + j(1.5)).toFixed(1) +
            ' Q' + (w * (0.3 + rand() * 0.2)).toFixed(1) + ' ' + (6 + j(4)).toFixed(1) +
            ' ' + (w * (0.6 + rand() * 0.2)).toFixed(1) + ' ' + (6 + j(2)).toFixed(1) +
            ' T' + (w + 4 + j(2)).toFixed(1) + ' ' + (6 + j(2.5)).toFixed(1);
    addShape(svg, ribbon(svg, d, 2.8, rand));
    if (rand() < 0.35) {                      // sometimes the pen goes over it again, a bit lower
      var d2 = 'M' + (w * (0.05 + rand() * 0.2)).toFixed(1) + ' ' + (8 + j(1)).toFixed(1) +
               ' Q' + (w * 0.5).toFixed(1) + ' ' + (8 + j(3)).toFixed(1) + ' ' + (w * (0.7 + rand() * 0.25)).toFixed(1) + ' ' + (8 + j(1.5)).toFixed(1);
      addShape(svg, ribbon(svg, d2, 1.8, rand));
    }
  }
  redraw();
  if (window.ResizeObserver) { new ResizeObserver(redraw).observe(el); }
}
document.querySelectorAll('.site-nav a, .email-link, .site-footer a, .next-project a').forEach(function (el, i) {
  addUnderline(el, 600 + i * 41);
});

/* ---------- 4. STORY LAYOUT (arrows between items + reveal as you scroll) ----------
   A .story list shows a project's pictures and videos like a comic: items zig-zag down
   the page with hand-drawn arrows between them, and each appears as you scroll to it. */
function drawFlow(container, items, seed) {
  var svg = container.querySelector(':scope > .flow-arrows');
  if (!svg) {
    svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'flow-arrows');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    container.insertBefore(svg, container.firstChild);
  }
  var W = container.offsetWidth, H = container.offsetHeight;
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
  while (svg.firstChild) { svg.removeChild(svg.firstChild); }
  var rand = rng(seed);
  var rects = items.map(function (it) {
    var d = parseFloat(getComputedStyle(it).getPropertyValue('--drop')) || 0;
    return { x: it.offsetLeft, y: it.offsetTop + d, w: it.offsetWidth, h: it.offsetHeight };
  });
  for (var i = 0; i < items.length - 1; i++) {
    var ar = rects[i], br = rects[i + 1];
    var group = document.createElementNS(NS, 'g');
    group.setAttribute('class', 'flow-arrow');
    group.dataset.after = i;
    svg.appendChild(group);
    var sameRow = Math.abs(ar.y - br.y) < ar.h * 0.6;
    var space = sameRow ? br.x - (ar.x + ar.w) : br.y - (ar.y + ar.h);
    var G = Math.max(9, Math.min(22, space * 0.27));   // arrows start and end this far from a card's frame
    if (sameRow) {                              // side by side: arrow across the gap
      sketchArrow(group, ar.x + ar.w + G, ar.y + ar.h * 0.45, br.x - G, br.y + br.h * 0.45, rand, rects);
    } else {                                    // next row: arrow from underneath to the top of the next
      var rowBottom = 0, nextTop = 1e9;           // the empty channel between this row of cards and the next
      rects.forEach(function (r) {
        if (Math.abs(r.y - ar.y) < 70) { rowBottom = Math.max(rowBottom, r.y + r.h); }
        if (Math.abs(r.y - br.y) < 70) { nextTop = Math.min(nextTop, r.y); }
      });
      sketchArrow(group, ar.x + ar.w / 2, ar.y + ar.h + G, br.x + br.w / 2, br.y - G, rand, rects, (rowBottom + nextTop) / 2);
    }
  }
}
function initStory(list, seed) {
  var items = Array.prototype.slice.call(list.children).filter(function (el) { return el.tagName === 'LI'; });
  function flow() { drawFlow(list, items, seed); }
  flow();
  if (window.ResizeObserver) { new ResizeObserver(flow).observe(list); }
  // reveal each item (and the arrow leading to it) as it scrolls into view
  function show(i) {
    items[i].classList.add('in-view');
    var arrow = list.querySelector('.flow-arrow[data-after="' + (i - 1) + '"]');
    if (arrow) { arrow.classList.add('shown'); }
  }
  if (reducedMotion || !('IntersectionObserver' in window)) {
    items.forEach(function (it, i) { show(i); });
    list.classList.add('all-shown');
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { show(items.indexOf(e.target)); io.unobserve(e.target); }
    });
  }, { threshold: 0.2 });
  items.forEach(function (it) { io.observe(it); });
}
document.querySelectorAll('.story').forEach(function (list, i) { initStory(list, 900 + i); });

/* ---------- 5. PROJECT BOARD ----------
   On the home page the project cards sit on a flowing board with arrows between them.
   Picking one: the others slide out of the page, the picked one grows into the first item of
   its story, and the rest of its pictures and videos follow below.
   If anything goes wrong (for example the page is opened from a file), the card just
   links to the normal project page. */
(function () {
  var board = document.querySelector('.board');
  if (!board) { return; }
  var cards = Array.prototype.slice.call(board.children).filter(function (el) { return el.tagName === 'LI'; });
  var section = board.closest('.projects');
  var view = null, chosen = null, openSlug = null, pushedByUs = false;

  function flowBoard() { drawFlow(board, cards, 700); }
  flowBoard();
  if (window.ResizeObserver) { new ResizeObserver(flowBoard).observe(board); }

  function slugOf(li) { return li.querySelector('a').getAttribute('href').replace(/^.*\//, '').replace(/\.html$/, ''); }
  function fixPaths(root) {                // project pages live in /projects/, so "../assets/x" becomes "assets/x" here
    root.querySelectorAll('[src], [data-full], [data-src]').forEach(function (el) {
      ['src', 'data-full', 'data-src'].forEach(function (a) {
        var v = el.getAttribute(a);
        if (v && v.indexOf('../') === 0) { el.setAttribute(a, v.slice(3)); }
      });
    });
  }
  function build(doc) {
    var wrap = document.createElement('section');
    wrap.className = 'story-view container';
    wrap.setAttribute('aria-live', 'polite');
    var back = document.createElement('button');
    back.type = 'button'; back.className = 'back-btn'; back.textContent = '← All work';
    back.addEventListener('click', function () {
      if (pushedByUs) { history.back(); } else { close(true); }
    });
    wrap.appendChild(back);
    var header = doc.querySelector('.project-header');
    var story = doc.querySelector('.story');
    var note = doc.querySelector('.project-note');
    [header, story, note].forEach(function (part) {
      if (part) { var c = document.importNode(part, true); fixPaths(c); wrap.appendChild(c); }
    });
    var h1 = wrap.querySelector('h1');
    if (h1) { h1.tabIndex = -1; }
    return wrap;
  }

  function open(li, push, instant) {
    if (openSlug) { return; }
    var href = li.querySelector('a').getAttribute('href');
    var slug = slugOf(li);
    openSlug = slug;
    chosen = li;
    var startRect = li.getBoundingClientRect();
    var i = cards.indexOf(li);
    var animate = !instant && !reducedMotion;
    if (animate) {
      board.classList.add('is-open');
      cards.forEach(function (c, k) {
        if (k < i) { c.classList.add('away-left'); } else if (k > i) { c.classList.add('away-right'); }
      });
    }
    fetch(href).then(function (r) { if (!r.ok) { throw new Error('bad'); } return r.text(); }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      view = build(doc);
      document.title = (doc.querySelector('h1') ? doc.querySelector('h1').textContent : slug) + ' — Sapir Grinberg';
      var wait = animate ? 550 : 0;
      setTimeout(function () {
        board.hidden = true;
        section.appendChild(view);
        addFramesIn(view);
        var list = view.querySelector('.story');
        var first = list && list.firstElementChild;
        if (list) { initStory(list, 900 + cards.indexOf(li)); }
        if (push) { history.pushState({ project: slug }, '', '#' + slug); pushedByUs = true; }
        view.scrollIntoView({ behavior: 'auto', block: 'start' });
        if (first && animate) {            // the picked card "grows" into the first item of the story
          var endRect = first.getBoundingClientRect();
          var s = startRect.width / endRect.width;
          first.classList.add('in-view');
          first.style.transformOrigin = 'top left';
          first.style.transition = 'none';
          first.style.transform = 'translate(' + (startRect.left - endRect.left) + 'px,' + (startRect.top - endRect.top) + 'px) scale(' + s + ')';
          first.getBoundingClientRect();    // force the browser to apply it
          first.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1)';
          first.style.transform = '';
          setTimeout(function () { first.style.transition = ''; first.style.transformOrigin = ''; }, 700);
        }
        var h1 = view.querySelector('h1');
        if (h1) { h1.focus({ preventScroll: true }); }
      }, wait);
    }).catch(function () {
      openSlug = null; chosen = null;
      location.href = href;                // fall back to the normal page
    });
  }

  function close(push) {
    if (!openSlug) { return; }
    openSlug = null;
    pushedByUs = false;
    if (view) { view.remove(); view = null; }
    document.title = 'Sapir Grinberg — Animator, Rigger, Designer & Storyboard Creator';
    board.hidden = false;
    flowBoard();
    if (push) { history.pushState(null, '', '#work'); }
    // let the cards slide back in
    void board.offsetHeight;
    requestAnimationFrame(function () {
      board.classList.remove('is-open');
      cards.forEach(function (c) { c.classList.remove('away-left', 'away-right'); });
    });
    section.scrollIntoView({ behavior: 'auto', block: 'start' });
    var a = chosen && chosen.querySelector('a');
    if (a) { a.focus({ preventScroll: true }); }
    chosen = null;
  }

  cards.forEach(function (li) {
    li.querySelector('a').addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) { return; } // let "open in new tab" work
      e.preventDefault();
      open(li, true, false);
    });
  });
  window.addEventListener('popstate', function (e) {
    var slug = e.state && e.state.project;
    if (slug) {
      var li = cards.filter(function (c) { return slugOf(c) === slug; })[0];
      if (li && !openSlug) { open(li, false, true); }
    } else { close(false); }
  });
  // a link like index.html#flight-ng315 opens that project straight away
  var wanted = location.hash.slice(1);
  var match = cards.filter(function (c) { return slugOf(c) === wanted; })[0];
  if (match) { history.replaceState({ project: wanted }, '', '#' + wanted); open(match, false, true); }
})();

/* ---------- 6. LIGHTBOX ----------
   Every picture or video in a story is a button with class "shot-open". Clicking one opens it
   large in a full-screen overlay. Close: X button, Escape, or click the dark background.
   Left/right arrows (keys or on-screen) step between items of the same story.
   Keyboard focus moves into the overlay and returns to the item when it closes. */
(function () {
  var overlay, stage, captionEl, closeBtn, prevBtn, nextBtn;
  var shots = [], current = -1, lastFocus = null;

  function build() {
    overlay = document.createElement('div');
    overlay.className = 'lightbox';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Viewer');
    overlay.hidden = true;
    overlay.innerHTML =
      '<button class="lb-btn lb-close" type="button" aria-label="Close viewer">&times;</button>' +
      '<button class="lb-btn lb-prev" type="button" aria-label="Previous">&#8592;</button>' +
      '<div class="lb-stage"></div>' +
      '<button class="lb-btn lb-next" type="button" aria-label="Next">&#8594;</button>' +
      '<p class="lb-caption" aria-live="polite"></p>';
    document.body.appendChild(overlay);
    stage = overlay.querySelector('.lb-stage');
    captionEl = overlay.querySelector('.lb-caption');
    closeBtn = overlay.querySelector('.lb-close');
    prevBtn = overlay.querySelector('.lb-prev');
    nextBtn = overlay.querySelector('.lb-next');
    closeBtn.addEventListener('click', close);
    prevBtn.addEventListener('click', function () { step(-1); });
    nextBtn.addEventListener('click', function () { step(1); });
    overlay.addEventListener('click', function (e) { if (e.target === overlay || e.target === stage) { close(); } });
    document.addEventListener('keydown', onKey);
  }
  function show(i) {
    current = (i + shots.length) % shots.length;
    var shot = shots[current], kind = shot.dataset.kind, thumb = shot.querySelector('img'), media;
    stage.innerHTML = '';
    if (kind === 'video' && shot.dataset.embed && shot.dataset.embed.indexOf('[') === -1) {
      var url = shot.dataset.embed;
      media = document.createElement('iframe');
      media.src = url + (url.indexOf('?') === -1 ? '?' : '&') + 'autoplay=1';
      media.title = shot.dataset.title || 'Video';
      media.allow = 'autoplay; fullscreen; picture-in-picture';
      media.allowFullscreen = true;
      media.className = 'lb-video';
    } else if (kind === 'loop' && shot.dataset.src) {
      media = document.createElement('video');
      media.src = shot.dataset.src;
      media.controls = true; media.loop = true; media.muted = true; media.playsInline = true;
      media.autoplay = !reducedMotion;
      media.className = 'lb-video';
    } else {                                 // still image (or a video that is still a placeholder)
      media = document.createElement('img');
      media.src = shot.dataset.full || thumb.getAttribute('src');
      media.alt = thumb.getAttribute('alt') || '';
      media.className = 'lb-image';
    }
    stage.appendChild(media);
    var cap = shot.querySelector('.shot-caption');
    captionEl.textContent = cap ? cap.textContent : '';
    prevBtn.hidden = nextBtn.hidden = shots.length < 2;
  }
  function open(list, i) {
    if (!overlay) { build(); }
    shots = list;
    lastFocus = document.activeElement;
    overlay.hidden = false;
    document.body.classList.add('lightbox-open');
    show(i);
    closeBtn.focus();
  }
  function close() {
    stage.innerHTML = '';                    // stops video
    overlay.hidden = true;
    document.body.classList.remove('lightbox-open');
    if (lastFocus) { lastFocus.focus(); }
  }
  function step(d) { show(current + d); }
  function onKey(e) {
    if (!overlay || overlay.hidden) { return; }
    if (e.key === 'Escape') { close(); }
    else if (e.key === 'ArrowLeft' && shots.length > 1) { step(-1); }
    else if (e.key === 'ArrowRight' && shots.length > 1) { step(1); }
    else if (e.key === 'Tab') {              // keep keyboard focus inside the overlay
      var items = [closeBtn, prevBtn, nextBtn].filter(function (b) { return !b.hidden; });
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (items.indexOf(document.activeElement) === -1) { e.preventDefault(); first.focus(); }
    }
  }
  // one listener for every story, including ones added to the page later
  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.shot-open') : null;
    if (!btn) { return; }
    var list = Array.prototype.slice.call(btn.closest('.story').querySelectorAll('.shot-open'));
    open(list, list.indexOf(btn));
  });
})();

/* ---------- 7. FOOTER YEAR ---------- */
document.querySelectorAll('.js-year').forEach(function (el) {
  el.textContent = new Date().getFullYear();
});

/* ---------- 8. REDUCED MOTION ----------
   Pause looping clips for visitors who asked for less motion. */
if (reducedMotion) {
  // animated pictures (GIFs) become a still picture; the full version still opens in the viewer
  document.querySelectorAll('img[data-still]').forEach(function (img) { img.src = img.dataset.still; });
  document.querySelectorAll('video[loop]').forEach(function (v) {
    v.removeAttribute('autoplay');
    v.pause();
  });
}
