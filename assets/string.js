// Oynanabilir ip: doğru iki halkayı seç, ip öbür ele geçsin. Fare, dokunma ve klavye (oklar + Enter).
function stringGame(cv, o) {
  var c = cv.getContext('2d'), im = {}, W, H, k, el, son = 0, t0 = performance.now();
  var fig = 0, sec = [], hata = 0, kutla = 0, say = 0, fare = null, odak = -1, acik = false, istek = 0;
  // Parmak uçları (el görselinin oranı olarak)
  var P = { i: [.571, .16], y: [.497, .235], s: [.495, .315] };
  // s: ipin parçaları (sol parmak, sağ parmak); ok: doğru noktalar; tz: tuzaklar
  var F = [
    { s: ['is', 'yi', 'si', 'iy'], ok: [[0, 1], [2, 3]], tz: [[0, .82], [2, .18], [3, .5]] },
    { s: ['is', 'si', 'ii', 'ss'], ok: [[0, 1], { j: 2, f: .5 }], tz: [[3, .28], [3, .72], [2, .2]] },
    { s: ['is', 'ys', 'si', 'sy'], ok: [[0, 3], [1, 2]], tz: [[0, .16], [2, .84], [1, .55]] }
  ];
  var yay = [0, 1, 2, 3].map(function () { return { a: 0, v: 0 }; });
  function yukle() {
    ['yellow', 'blue'].forEach(function (n) { im[n] = new Image(); im[n].src = 'assets/hands/' + n + '.webp'; });
  }
  function olcu() {
    var d = Math.min(2, window.devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
    var dar = W < 700, h = dar ? Math.min(H * 1.05, W * .92) : Math.min(H * 1.15, W * .66), w = h / 1.3;
    el = { h: h, w: w, x: Math.max(0, (W - 1250) / 2) - w * (dar ? .27 : .2),
      y: Math.max(18 - h * .09, Math.min(H - h * .97, H * (dar ? .44 : .4) - h * .24)) };
    k = h / 620;
  }
  function sal(s) { return Math.sin(son * 1.3 + s * 2) * 6 * k; }
  function nk(p, s) { var q = P[p], x = el.x + q[0] * el.w; return [s ? W - x : x, el.y + q[1] * el.h + sal(s)]; }
  function parca(j) { var s = F[fig].s[j]; return [nk(s[0], 0), nk(s[1], 1)]; }
  function ara(a, b, f) { return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
  function nokta(j, f) { var p = parca(j), q = ara(p[0], p[1], f); q[1] += (10 * k + yay[j].a) * 4 * f * (1 - f); return q; }
  function kes(i, j) {
    var u = parca(i), v = parca(j), a = u[0], b = u[1], p = v[0], q = v[1];
    var d = (b[0] - a[0]) * (q[1] - p[1]) - (b[1] - a[1]) * (q[0] - p[0]);
    return nokta(i, d ? ((p[0] - a[0]) * (q[1] - p[1]) - (p[1] - a[1]) * (q[0] - p[0])) / d : .5);
  }
  function halka() {
    var f = F[fig];
    return f.ok.map(function (q) { return [q.f ? nokta(q.j, q.f) : kes(q[0], q[1]), 1]; })
      .concat(f.tz.map(function (q) { return [nokta(q[0], q[1]), 0]; }));
  }
  function R() { return Math.max(19, 27 * k); }
  function eli(s) {
    var i = im[say % 2 ? 'blue' : 'yellow']; if (!i || !i.width) return;
    c.save(); if (s) { c.translate(W, 0); c.scale(-1, 1); }
    c.drawImage(i, el.x, el.y + sal(s), el.w, el.h); c.restore();
  }
  function ciz(z) {
    istek = 0; if (!acik) return; istek = requestAnimationFrame(ciz);
    var t = (z - t0) / 1000; son = o.still ? 0 : t; c.clearRect(0, 0, W, H);
    yay.forEach(function (y) { y.v = (y.v - y.a * .16) * .93; y.a += y.v; });
    eli(0); eli(1); c.lineCap = 'round';
    F[fig].s.forEach(function (_, j) {
      var p = parca(j), a = p[0], b = p[1], m = ara(a, b, .5), u = (10 * k + yay[j].a) * 2;
      [['#0d0f26', 13, 5], ['#ff6b7e', 11, 0], ['#ffc2ca', 3, -2.5]].forEach(function (q) {
        c.strokeStyle = q[0]; c.lineWidth = Math.max(q[1] > 5 ? 6 : 1.5, q[1] * k); c.beginPath();
        c.moveTo(a[0], a[1] + q[2] * k); c.quadraticCurveTo(m[0], m[1] + u + q[2] * k, b[0], b[1] + q[2] * k); c.stroke();
      });
    });
    halka().forEach(function (q, i) {
      var s = sec.indexOf(i) >= 0, y = hata > 0 && s, r = R() * (1 + (o.still ? 0 : .07 * Math.sin(t * 4 + i))) * (s ? 1.15 : 1);
      c.beginPath(); c.arc(q[0][0] + (y && !o.still ? Math.sin(t * 60) * 6 : 0), q[0][1], r, 0, 7);
      c.fillStyle = s ? (y ? '#ff2f4455' : '#35e08c66') : '#ffffff2e'; c.fill();
      c.lineWidth = Math.max(4, 6 * k); c.strokeStyle = y ? '#ff2f44' : s ? '#35e08c' : '#ffd54a'; c.stroke();
      if (i === odak) { c.beginPath(); c.arc(q[0][0], q[0][1], r + 9, 0, 7); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke(); }
    });
    if (hata > 0 && --hata === 0) sec = [];
    if (kutla > 0) {
      kutla--; var f = 1 - kutla / 40; c.globalAlpha = 1 - f; c.strokeStyle = '#fff'; c.lineWidth = 10 * (1 - f);
      c.beginPath(); c.arc(W / 2, el.y + el.h * .22, f * W * .3, 0, 7); c.stroke(); c.globalAlpha = 1;
    }
  }
  function sect(n) {
    if (hata) return; var h = halka();
    sec = sec.indexOf(n) >= 0 ? sec.filter(function (x) { return x !== n; }) : sec.concat(n);
    if (sec.length < 2) return;
    if (sec.every(function (i) { return h[i][1]; })) {
      say++; fig = (fig + 1) % F.length; sec = []; odak = odak < 0 ? -1 : 0;
      if (!o.still) { kutla = 40; yay.forEach(function (y, i) { y.v = i % 2 ? 14 : -14; }); }
      o.done(say);
    } else { hata = 34; o.miss(); }
  }
  function yer(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function uzak(p, q) { return Math.hypot(p[0] - q[0], p[1] - q[1]); }
  cv.addEventListener('pointermove', function (e) {
    var q = yer(e);
    if (fare && !o.still) F[fig].s.forEach(function (_, j) {
      var p = parca(j), f = (q[0] - p[0][0]) / (p[1][0] - p[0][0]); if (f < .05 || f > .95) return;
      var y = nokta(j, f)[1]; if ((fare[1] - y) * (q[1] - y) < 0) yay[j].v += Math.max(-9, Math.min(9, (q[1] - fare[1]) * .5));
    });
    fare = q; cv.style.cursor = halka().some(function (h) { return uzak(h[0], q) < R() * 1.4; }) ? 'pointer' : 'default';
  });
  cv.addEventListener('click', function (e) {
    var q = yer(e), en = -1, m = R() * 1.8; odak = -1;
    halka().forEach(function (h, i) { var d = uzak(h[0], q); if (d < m) { m = d; en = i; } });
    if (en >= 0) sect(en);
  });
  cv.addEventListener('keydown', function (e) {
    var yon = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, h = halka();
    if (yon) {
      var s = h.map(function (_, i) { return i; }).sort(function (a, b) { return h[a][0][0] - h[b][0][0]; });
      odak = s[(s.indexOf(odak) + yon + s.length) % s.length]; e.preventDefault();
    } else if ((e.key === 'Enter' || e.key === ' ') && odak >= 0) { sect(odak); e.preventDefault(); }
  });
  cv.addEventListener('blur', function () { odak = -1; });
  cv.rings = halka;
  new ResizeObserver(olcu).observe(cv); olcu();
  new IntersectionObserver(function (x) {
    acik = x[0].isIntersecting; if (acik && !im.blue) yukle(); if (acik && !istek) istek = requestAnimationFrame(ciz);
  }, { rootMargin: '300px' }).observe(cv);
}
