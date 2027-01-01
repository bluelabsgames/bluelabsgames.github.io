(function () {
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); };
  var hepsi = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var sade = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dinle = []; // dil değişince çağrılır
  function metin(tr, en) { return root.lang === 'tr' ? tr : en; }

  /* ---- Dil ---- */
  function videolariKapat() {
    hepsi('[data-video] iframe').forEach(function (f) { f.parentNode.querySelector('a').hidden = false; f.remove(); });
  }
  function dil(l, kaydet) {
    if (root.lang !== l) videolariKapat();
    root.lang = l;
    hepsi('[data-set-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-set-lang') === l)); });
    hepsi('[data-label-tr]').forEach(function (e) { e.setAttribute('aria-label', e.getAttribute('data-label-' + l)); });
    if (kaydet) try { localStorage.setItem('lang', l); } catch (e) {}
    dinle.forEach(function (f) { f(); });
  }
  hepsi('[data-set-lang]').forEach(function (b) { b.addEventListener('click', function () { dil(b.getAttribute('data-set-lang'), true); }); });

  /* ---- Video yalnız tıklanınca yüklenir (JS yoksa bağlantı YouTube'u açar) ---- */
  hepsi('[data-video] a').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      var box = a.parentNode, f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + box.getAttribute('data-video') + '?autoplay=1&playsinline=1&rel=0&hl=' + root.lang;
      f.title = box.getAttribute('data-title');
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      a.hidden = true; box.appendChild(f); f.focus();
    });
  });

  /* ---- Ekran görüntüsünü büyüt ---- */
  var viewer = $('#viewer');
  if (viewer.showModal) {
    hepsi('[data-shot]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        var img = viewer.querySelector('img'); img.src = a.href; img.alt = a.querySelector('img').alt; viewer.showModal();
      });
    });
    viewer.addEventListener('click', function () { viewer.close(); });
  }

  /* ---- Kaydırmalı sahneler ---- */
  function C(x, a, b) { return Math.min(b, Math.max(a, x)); }
  function L(a, b, p) { return a + (b - a) * p; }
  function Y(p, a, b) { p = C((p - a) / (b - a), 0, 1); return p * p * (3 - 2 * p); }
  function kamera(x, y, q) { return [L(x[0], y[0], q), L(x[1], y[1], q), Math.exp(L(Math.log(x[2]), Math.log(y[2]), q))]; }
  // Hedefe dalış: hedef nokta bulunduğu yerden ekranın ortasına kayarak büyür.
  function dalis(x, h, q, W, H, en) {
    var z = Math.exp(L(Math.log(x[2]), Math.log(h[2]), q));
    var x0 = C(x[0], W / 2 / x[2], en - W / 2 / x[2]), y0 = Math.min(x[1], 851 - H / 2 / x[2]), s = (1 - q) * x[2] / z;
    return [h[0] + (x0 - h[0]) * s, h[1] + (y0 - h[1]) * s, z];
  }
  function renk(a, b, p) {
    var h = function (x) { return [1, 3, 5].map(function (i) { return parseInt(x.substr(i, 2), 16); }); }, q = h(a), r = h(b);
    return 'rgb(' + q.map(function (v, i) { return Math.round(L(v, r[i], p)); }) + ')';
  }
  // k = [dünya x, dünya y, büyütme]: bu nokta ekranın ortasına gelir, sokağın dışı görünmez.
  function yerlestir(d, k, W, H, en) {
    var z = k[2], x = C(k[0], W / 2 / z, en - W / 2 / z), y = Math.min(k[1], 851 - H / 2 / z);
    d.style.transform = 'translate(' + (W / 2 - x * z) + 'px,' + (H / 2 - y * z) + 'px) scale(' + z + ')';
  }
  function goster(e, o, dy) {
    e.style.opacity = o; e.style.visibility = o > .02 ? 'visible' : 'hidden'; e.style.transform = 'translateY(' + dy + 'px)';
  }
  function sahne(yol, ciz) {
    var s = yol.querySelector('.manzara'), su = -1, istek = 0;
    function kare() {
      istek = 0;
      var W = s.offsetWidth, H = s.offsetHeight;
      if (sade) { ciz(0, W, H, W < 900); return; }
      var r = yol.getBoundingClientRect(), he = C(-r.top / (r.height - H), 0, 1);
      su = su < 0 ? he : su + (he - su) * .18; if (Math.abs(he - su) < .0005) su = he;
      ciz(su, W, H, W < 900);
      if (su !== he) iste();
    }
    function iste() { if (!istek) istek = requestAnimationFrame(kare); }
    if (!sade) addEventListener('scroll', iste, { passive: true });
    addEventListener('resize', iste); dinle.push(iste); kare();
    return iste;
  }
  if (!sade) root.classList.add('hareket');
  // Sahne sona gelince saydamlaşır: arkasından sonraki bölüm yükselir, arada boş ekran kalmaz.
  var s1 = $('#yol1 .sahne'), s2 = $('#yol2 .sahne');
  function acil(e, p) { var o = 1 - Y(p, .87, .94); e.style.opacity = o; e.style.visibility = o > .01 ? 'visible' : 'hidden'; }

  // 1) Rentville: gündüz → gece, sonra yanan bir pencerenin içine
  var d1 = $('#sokak'), cam = [], i;
  for (i = 0; i < 14; i++) {
    var c = document.createElement('i'), cx = i % 2 ? 1224 : 1042, cy = 160 + 76 * (i >> 1);
    c.className = 'cam'; c.style.cssText = 'left:' + cx + 'px;top:' + cy + 'px;background-position:' + -cx + 'px ' + -cy + 'px';
    d1.appendChild(c); cam.push(c);
  }
  var sira = [9, 2, 12, 5, 0, 7, 11, 4, 13, 1, 8, 3, 10, 6];
  var G = [['#2f8fe8', '#bfe8ff'], ['#4b3a86', '#ff9a62'], ['#0b1033', '#4a3a78']];
  var y0 = $('#giris'), y1 = $('#p-rentville'), gok = $('#gok'), gunes = $('#gunes'), yildiz = $('#yildiz'), gece = $('#gece'), perde1 = $('#perde1');
  sahne($('#yol1'), function (p, W, H, tel) {
    var z0 = Math.max((tel ? .6 : .8) * H / 851, W / 1920), z1 = tel ? H * .00122 : z0 * 1.2, z2 = Math.max(W / 62, H / 42);
    var k0 = [tel ? 1189 : 1000, 851 - H / 2 / z0, z0];
    var k1 = tel ? [1195, 50 - (y1.offsetHeight + 100 - H / 2) / z1, z1] : [1195 - W * .22 / z1, 851 - H / 2 / z1 - 14, z1];
    var k2 = [1066, 402, z2], a = Y(p, .03, .24), b = Y(p, .74, .92);
    yerlestir(d1, b > 0 ? dalis(k1, k2, b, W, H, 1940) : kamera(k0, k1, a), W, H, 1940);
    var s = Y(p, .03, .24), n = Y(p, .34, .56), u = s < 1 ? 0 : 1, v = s < 1 ? s : n;
    gok.style.background = 'linear-gradient(' + renk(G[u][0], G[u + 1][0], v) + ',' + renk(G[u][1], G[u + 1][1], v) + ' 85%)';
    yildiz.style.opacity = n;
    // Güneş soldan sağa bir yay çizer, sağda binaların arasından batar.
    var g = Y(p, .01, .18), gx = tel ? L(.12, .8, g) : L(.47, .875, g);
    gunes.style.transform = 'translate(' + W * gx + 'px,' + H * ((tel ? .29 : .1) - .05 * Math.sin(Math.PI * g) + Y(p, .12, .36)) + 'px)';
    gunes.style.background = renk('#fff3b0', '#ff7a3c', s);
    gece.style.opacity = Y(p, .36, .56);
    sira.forEach(function (j, i) { cam[j].classList.toggle('ac', p > .16 + i * .012 && p < .58); });
    perde1.style.opacity = Y(p, .83, .89);
    if (sade) return;
    acil(s1, p);
    goster(y0, 1 - Y(p, .02, .09), -60 * Y(p, .02, .1));
    goster(y1, Y(p, .14, .23) * (1 - Y(p, .72, .78)), 50 * (1 - Y(p, .14, .24)));
  });

  // 2) String Duel: gece sokağı, sonra vitrinin içine
  var yol2 = $('#yol2'), d2 = $('#sokak2'), y2 = $('#p-duel'), perde2 = $('#perde2');
  sahne(yol2, function (p, W, H, tel) {
    var z0 = Math.max(tel ? H * .00112 : H / 851 * 1.05, W / 1440), z1 = z0 * (tel ? 1.05 : 1.25), z2 = Math.max(W / 225, H / 112);
    var cy = function (z) { return tel ? 485 - (y2.offsetHeight + 110 - H / 2) / z : 851 - H / 2 / z; };
    var k0 = [tel ? 718 : 718 - W * .16 / z0, cy(z0), z0], k1 = [tel ? 718 : 718 - W * .19 / z1, cy(z1), z1];
    var b = Y(p, .58, .9);
    yerlestir(d2, b > 0 ? dalis(k1, [691, 683, z2], b, W, H, 1460) : kamera(k0, k1, Y(p, 0, .5)), W, H, 1460);
    perde2.style.opacity = Y(p, .79, .88);
    if (!sade) { goster(y2, 1 - Y(p, .56, .64), 0); acil(s2, p); }
  });

  /* ---- Görünmeden önce yüklenecek büyük görseller ---- */
  function geceYukle() { root.classList.add('yuk'); }
  if (document.readyState === 'complete') geceYukle(); else addEventListener('load', geceYukle);
  var gor = new IntersectionObserver(function (x) {
    x.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('geldi'); gor.unobserve(e.target); } });
  }, { rootMargin: '1200px' });
  gor.observe(yol2);

  /* ---- Kiracı kartları ---- */
  // [yüz, söz TR, söz EN, huy TR, huy EN, iyi kiracı mı, zemin]
  var K = [
    ['tolga', 'Davulumu da getirdim!', 'I brought my drums!', 'Gürültücü', 'Noisy', 0, '#ffd9b8'],
    ['hatice', 'Üç aylığı peşin veriyorum!', "I'll pay three months up front!", 'Peşin öder', 'Pays up front', 1, '#c9ecff'],
    ['mert', 'Kira mı? Ay sonu bakarız…', "Rent? Let's see at month's end…", 'Geç öder', 'Pays late', 0, '#ffe89a'],
    ['nihan', 'Evde hep kitap okurum.', 'I mostly stay in and read.', 'Sessiz', 'Quiet', 1, '#d8f5d0'],
    ['kaan', 'Arkadaşlar her akşam bizde!', 'Friends come over every night!', 'Partici', 'Party lover', 0, '#e2dcff'],
    ['ayla', 'Çiçeklere iyi bakarım.', "I'll take care of the plants.", 'Titiz', 'Tidy', 1, '#ffd3dc']
  ];
  var deste = $('#deste'), sonuc = $('#sonuc'), daire = $('#apartman'), kasa = 250000, n = 0, sonSoz = null, mesgul = false;
  // Apartmandaki sekiz daire: [sütun, kat]; kabul edilen kiracı sıradaki boş pencereye yerleşir.
  var D = [[0, 1], [1, 0], [1, 3], [0, 2], [1, 1], [0, 0], [0, 3], [1, 2]], KIRA = ['$8,800', '$8,100', '$7,400', '$6,700'], dolu = 0;
  function yerles(yuz) {
    if (dolu === D.length) { [].slice.call(daire.querySelectorAll('.daire')).forEach(function (x) { x.remove(); }); dolu = 0; }
    var q = D[dolu++], e = document.createElement('div'); e.className = 'daire';
    e.style.left = (62 + q[0] * 437) / 9.93 + '%'; e.style.top = (320 + q[1] * 182.4) / 13.06 + '%';
    e.innerHTML = '<span class="icerisi"><img src="assets/faces/' + yuz + '-happy.svg" alt="" width="80" height="80"></span><b>' + KIRA[q[1]] + '</b>';
    daire.appendChild(e); kalp(e, 6);
  }
  function kalp(kap, kac) {
    if (sade) return;
    var k = document.createElement('div'); k.className = 'kalpler';
    for (var i = 0; i < kac; i++) k.innerHTML += '<svg viewBox="0 0 24 22" style="--x:' + Math.round((i * 4 % kac / (kac - 1) - .5) * 520) + '%;--b:' + (.65 + Math.random() * .6).toFixed(2) + ';animation-delay:' + i * 45 + 'ms"><path fill="' + (i % 2 ? '#ff4f6d' : '#e5284b') + '" d="M12 22C4 15 0 11 0 6.300A6.300 6.300 0 0 1 12 3.500 6.300 6.300 0 0 1 24 6.300C24 11 20 15 12 22z"/></svg>';
    kap.appendChild(k); setTimeout(function () { k.remove(); }, 1500);
  }
  function kart() {
    var q = K[n++ % K.length], e = document.createElement('article'); e.className = 'kart';
    function iki(tr, en) { return '<span data-lang-tr>' + tr + '</span><span data-lang-en>' + en + '</span>'; }
    e.innerHTML = '<div class="yuz" style="background:' + q[6] + '"><img src="assets/faces/' + q[0] + '-happy.svg" alt="" width="225" height="225"></div>' +
      '<p class="soz">' + iki(q[1], q[2]) + '</p><p class="huy">' + iki(q[3], q[4]) + '</p>' +
      '<div class="karar"><button type="button">' + iki('Reddet', 'Turn down') + '</button><button type="button">' + iki('Kabul et', 'Accept') + '</button></div>';
    var b = e.querySelectorAll('button');
    function karar(kabul) {
      if (mesgul) return; mesgul = true;
      var odakta = e.contains(document.activeElement);
      e.querySelector('img').src = 'assets/faces/' + q[0] + (kabul ? '-happy.svg' : '-sad.svg');
      if (kabul) {
        kasa += q[5] ? 30600 : -4200;
        yerles(q[0]); kalp(e, 9);
      }
      sonSoz = kabul ? (q[5] ? ['Harika seçim!', 'Great pick!'] : ['Eyvah… Komşular şikâyetçi.', 'Uh-oh… The neighbours are complaining.'])
        : (q[5] ? ['İyi biriydi aslında.', 'That one was a keeper.'] : ['Ucuz atlattın.', 'You dodged that one.']);
      if (kabul && q[0] === 'mert') sonSoz = ['Eyvah… Kira gecikecek.', 'Uh-oh… The rent will be late.'];
      yaz();
      setTimeout(function () { e.classList.add(kabul ? 'sag' : 'sol'); }, sade ? 0 : 380);
      setTimeout(function () {
        e.remove(); deste.insertBefore(kart(), deste.firstChild); ustteki(); mesgul = false;
        if (odakta) deste.lastElementChild.querySelectorAll('button')[kabul].focus({ preventScroll: true });
      }, sade ? 350 : 800);
    }
    b[0].addEventListener('click', function () { karar(0); });
    b[1].addEventListener('click', function () { karar(1); });
    return e;
  }
  function ustteki() { [].forEach.call(deste.children, function (e) { e.inert = e !== deste.lastElementChild; }); }
  function yaz() {
    $('#kasa').textContent = '$' + kasa.toLocaleString('en-US');
    sonuc.textContent = sonSoz ? metin(sonSoz[0], sonSoz[1]) : metin('Karar senin.', 'Your call.');
  }
  for (i = 0; i < 3; i++) deste.insertBefore(kart(), deste.firstChild);
  ustteki(); dinle.push(yaz);

  /* ---- Yüzü değişen kiracılar ---- */
  hepsi('#komsular button').forEach(function (b) {
    b.addEventListener('click', function () {
      var m = b.firstElementChild, mutlu = m.src.indexOf('happy') > 0;
      m.src = m.src.replace(mutlu ? 'happy' : 'sad', mutlu ? 'sad' : 'happy');
      b.classList.remove('zip'); void b.offsetWidth; b.classList.add('zip');
    });
  });

  /* ---- İp oyunu ---- */
  var ipucu = $('#ipucu'), ip = ['Doğru iki halkaya dokun', 'Tap the right two rings'];
  var S = [['İp sende! Sıra öbür oyuncuda.', "You've got it! Next player's turn."], ['Güzel. Bir daha?', 'Nice. Once more?'], ['Parmakların hızlı.', 'Quick fingers.']];
  function ipYaz() { ipucu.textContent = metin(ip[0], ip[1]); }
  dinle.push(ipYaz);
  stringGame($('#ip'), {
    still: sade,
    done: function (k) { ip = S[(k - 1) % 3]; ipYaz(); },
    miss: function () { ip = ['O değil. İplerin kesiştiği yerlere bak.', 'Not that one. Look where the strings cross.']; ipYaz(); }
  });

  $('#year').textContent = new Date().getFullYear();
  dil(root.lang === 'tr' ? 'tr' : 'en');
})();
