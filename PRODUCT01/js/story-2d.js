/* =========================================================
   v9 개인 사이트 — 글자 대신 움직이는 그림
   1) 왜: 노점 앞에 몰린 사람(점) → 스크롤하면 약도 선을 따라 골목의 빈 테이블로
   2) 연결도: 빛 한 점이 입력 → AI 판단 → 물리적 반응으로 흐름
   ========================================================= */
(function () {
  "use strict";
  var doc = document, reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s) { return doc.querySelector(s); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function eio(t) { t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  /* ---------- v9.1 teamcafeteria 방식: 말이 단어씩 나타나고, 핵심 낱말이 화면을 채움 ---------- */
  function words(el, text) {   // 문장을 단어 조각으로 (나타나기 전엔 희미하게)
    el.innerHTML = ""; var list = [];
    text.split(/(\s+)/).forEach(function (w) { if (!w.trim()) { el.appendChild(doc.createTextNode(w)); return; } var sp = doc.createElement("span"); sp.textContent = w; el.appendChild(sp); list.push(sp); });
    return list;
  }
  function secP(sec) { var r = sec.getBoundingClientRect(); return { p: clamp(-r.top / Math.max(1, sec.offsetHeight - innerHeight), 0, 1), on: r.bottom > 0 && r.top < innerHeight }; }

  // 1) 첫 화면: 영상 위로 한 줄씩
  var op = $(".pp-open"), opLines = op ? Array.prototype.slice.call(op.querySelectorAll(".pp-open-lines li")) : [], opT = op && op.querySelector(".pp-open-t"), opChap = op ? op.querySelectorAll(".pp-chap li") : [];
  // 2) 목소리
  var VOICES = [
    { who: "관광객 · 26 · 오사카", line: "꼬치는 샀는데, 먹을 데가 없어서 그냥 걸으면서 먹었어요.", key: "서성임", bg: "./assets/images/scene-crowd.webp" },
    { who: "노점 사장님 · 58 · 명동길", line: "손님이 길을 물어보면 장사를 멈춰야 해요. 하루에도 수십 번이요.", key: "멈춤", bg: "../assets/images/world-street.webp" },
    { who: "환경미화원 · 61 · 중구", line: "다 먹은 꼬치는 결국 제일 가까운 노점 앞에 쌓여요.", key: "쌓임", bg: "./assets/images/scene-night.webp" },
    { who: "골목 카페 직원 · 31 · 명동 골목", line: "한 골목만 들어오면 자리가 비어 있는데, 아무도 몰라요.", key: "1분", bg: "./assets/images/scene-alley.webp" }
  ];
  var vs = $("#why"), vLine = $("#ppVLine"), vKey = $("#ppVKey"), vWho = $("#ppVWho"), vTime = $("#ppVTime"), vBg = vs && vs.querySelector(".pp-v-bg"), vChap = $("#ppVChap");
  var vCur = -1, vWords = [];
  // 3) 영상 자막: 단어씩 + <em> 낱말이 크게
  var caps = Array.prototype.slice.call(doc.querySelectorAll("#ppCaps li")), film = $(".pp-film"), fKey = null;
  if (film && caps.length) {
    fKey = doc.createElement("div"); fKey.className = "pp-film-key"; fKey.setAttribute("aria-hidden", "true"); (film.querySelector(".pp-film-pin") || film).appendChild(fKey);
    caps.forEach(function (li) {
      var sm = li.querySelector("small"), em = li.querySelector("em"), body = doc.createElement("span"); body.className = "w";
      li.dataset.key = em ? em.textContent.replace(/[,.]/g, "").trim() : "";
      var txt = li.textContent.replace(sm ? sm.textContent : "", "").trim();
      Array.prototype.slice.call(li.childNodes).forEach(function (n) { if (n !== sm) li.removeChild(n); });
      li.appendChild(body); li._w = words(body, txt);
    });
  }
  (function loop(now) {
    requestAnimationFrame(loop);
    if (op) {
      var o = secP(op);
      if (o.on) {
        var n = opLines.length, f = o.p * (n + .6) - .45;
        if (opT) { var tk = clamp(1 - f * 1.4, 0, 1); opT.style.opacity = (.12 + .88 * tk).toFixed(3); opT.style.transform = "translateY(" + ((1 - tk) * -6).toFixed(1) + "vh) scale(" + (.9 + .1 * tk).toFixed(3) + ")"; }
        opLines.forEach(function (li, i) { var last = i === n - 1; li.classList.toggle("is-on", f >= i && (f < i + 1 || last)); li.classList.toggle("is-past", f >= i + 1 && !last); });
        Array.prototype.forEach.call(opChap, function (c, i) { c.classList.toggle("is-on", i === 0); });
      }
    }
    if (vs && vLine) {
      var v = secP(vs);
      if (v.on) {
        var N = VOICES.length, g = v.p * N, i = Math.min(N - 1, Math.floor(g)), c = g - i;
        if (i !== vCur) {
          vCur = i; var V = VOICES[i]; vWho.textContent = V.who; vWords = words(vLine, V.line); vKey.textContent = V.key;
          if (vBg) vBg.style.backgroundImage = "url(" + V.bg + ")";
          Array.prototype.forEach.call(vChap.children, function (li, j) { li.classList.toggle("is-on", j === i); li.classList.toggle("is-past", j < i); });
        }
        // 0~.12 들어옴 · .12~.58 단어씩 · .62~.9 큰 낱말 · .9~1 다음으로
        var shown = Math.round(clamp((c - .1) / .45, 0, 1) * vWords.length);
        vWords.forEach(function (w, j) { w.classList.toggle("on", j < shown); w.classList.toggle("now", j === shown - 1); });
        var kk = clamp((c - .6) / .08, 0, 1) * (1 - clamp((c - .93) / .07, 0, 1));
        vs.style.setProperty("--key", kk.toFixed(3)); vs.classList.toggle("is-key", kk > .5);
        vs.style.setProperty("--fade", (clamp(c / .08, 0, 1) * (1 - clamp((c - .95) / .05, 0, 1))).toFixed(3));
        var secs = Math.floor(c * 9); vTime.textContent = "00:00:0" + secs;
      }
    }
    if (fKey && caps.length && window.PP_FILM_P != null) {
      var fp = window.PP_FILM_P, keyOn = 0, keyTxt = "";
      caps.forEach(function (li) {
        var a = +li.getAttribute("data-a"), b = +li.getAttribute("data-b"), k = clamp((fp - a) / Math.max(.001, b - a), 0, 1), on = fp >= a && fp < b;
        var shown = on ? Math.round(clamp((k - .05) / .5, 0, 1) * li._w.length) : (fp >= b ? li._w.length : 0);
        li._w.forEach(function (w, j) { w.classList.toggle("on", j < shown); });
        if (on && li.dataset.key) { var kv = clamp((k - .58) / .08, 0, 1) * (1 - clamp((k - .9) / .08, 0, 1)); if (kv > keyOn) { keyOn = kv; keyTxt = li.dataset.key; } }
      });
      if (keyTxt && fKey.textContent !== keyTxt) fKey.textContent = keyTxt;
      fKey.style.opacity = keyOn.toFixed(3); fKey.style.transform = "translate(-50%,-50%) scale(" + (1.08 - .08 * keyOn).toFixed(3) + ")";
      film.classList.toggle("is-key", keyOn > .5);
    }
  })(0);

  /* (v9.4: 예전 연결도는 아래 '빛의 물결' 로 바뀜) */
})();

/* v9.2 저위험 최적화: 첫 화면 배경 영상은 화면 밖에 있을 때 잠시 멈추고, 다시 보이면 이어서 재생 (보이는 동안의 모습은 그대로) */
(function () {
  var v = document.querySelector("video.pp-open-bg");
  if (!v || !("IntersectionObserver" in window)) return;
  new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else if (!v.paused) v.pause();
    });
  }, { rootMargin: "200px 0px" }).observe(v);
})();


/* v9.4 작동 구조 — 빛 입자로 된 물결(호박빛) 위를 스크롤로 걸어가며 입력 → AI 판단 → 물리적 반응을 하나씩 보여 줌 */
(function () {
  var sec = document.getElementById("system"), cv = document.getElementById("ppFlowCv"), track = document.getElementById("ppFlowTrack");
  if (!sec || !cv || !track || !cv.getContext) return;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  var ctx = cv.getContext("2d"), stops = track.querySelectorAll(".pp-flow-stop"), idx = document.querySelectorAll("#ppFlowIdx li");
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0, H = 0, DPR = 1, N = stops.length, camS = 0, t0 = performance.now(), dust = [], bokeh = [];
  function size() {
    DPR = Math.min(window.devicePixelRatio || 1, 1.5); W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    dust = []; for (var i = 0; i < 140; i++) dust.push({ x: Math.random() * W * (N + 1), y: Math.random() * H, r: Math.random() * 1.4 + .3, a: Math.random() * .5 + .15, s: Math.random() * .6 + .2 });
    bokeh = []; for (var j = 0; j < 9; j++) bokeh.push({ x: Math.random() * W * (N + .5), y: Math.random() * H, r: (Math.random() * .12 + .05) * Math.max(W, H), a: Math.random() * .05 + .025, par: Math.random() * .4 + .25 });
  }
  size(); addEventListener("resize", size);
  // 물결 가운데 선 (월드 x → 화면 y)
  function cy(x, t) { var u = x / W; return H * .56 + H * .085 * Math.sin(u * 3.1 + t * .22) + H * .05 * Math.sin(u * 7.3 - t * .31 + 1.2) + H * .025 * Math.sin(u * 13.0 + t * .5); }
  function wid(x, t) { var u = x / W; return H * (.065 + .06 * (.5 + .5 * Math.sin(u * 4.4 - t * .18 + .7))); }
  var STR = 54;
  /* ===== v9.7 드론쇼 점 그래픽: 점 하나하나가 3D 로 움직여 단계마다 모양이 됨 =====
     0 툭·댐: 주먹이 패드를 툭 → 물결처럼 퍼지는 빛 + 스티커가 툭 튀어나옴
     (0→1 사이) 사람 발자국이 물결을 따라 걸어감
     1 빈자리·가는 길: 점 구체(AI)가 훑어보고, 아래 지도 격자에 가는 길이 그려짐
     2 인쇄·펼침·기울임: 벽의 판이 내려와 테이블이 되고, 손이 다시 올려 정리함            */
  var NP = 1500, SH = [], DLY = [], ACT = [-9, -9, -9], hoverStop = -1;
  function rr(a, b) { return a + Math.random() * (b - a); }
  function ell(o, cx, cy0, cz, rx, ry, rz, part) { var u = rr(-1, 1), a = rr(0, 6.2832), s = Math.sqrt(1 - u * u); o.push({ x: cx + rx * s * Math.cos(a), y: cy0 + ry * u, z: cz + rz * s * Math.sin(a), p: part }); }
  function cap(o, ax, ay, az, bx, by, bz, r, part) { var k = Math.random(), u = rr(-1, 1), a = rr(0, 6.2832), s = Math.sqrt(1 - u * u); o.push({ x: ax + (bx - ax) * k + r * s * Math.cos(a), y: ay + (by - ay) * k + r * u, z: az + (bz - az) * k + r * s * Math.sin(a), p: part }); }
  function build(list) {   // list: [weight, fn]
    var o = [], tw = 0; list.forEach(function (l) { tw += l[0]; });
    list.forEach(function (l) { var n = Math.round(NP * l[0] / tw); for (var i = 0; i < n; i++) l[1](o, i, n); });
    while (o.length < NP) list[0][1](o, 0, 1); o.length = NP;
    for (var i = o.length - 1; i > 0; i--) { var j = (Math.random() * (i + 1)) | 0, q = o[i]; o[i] = o[j]; o[j] = q; }   // 섞어야 모양이 바뀔 때 점들이 흩어졌다 모임
    return o;
  }
  /* v10 FOLD MARK 실제 치수 (도면 14-1, mm): 길이 168 · 폭 110 · 뒤 높이 50 · 앞 끝 30
     차콜 뚜껑은 윗면 0~58 / 바닥 0~10 의 비스듬한 이음선, 스티커 틈은 x=66 (폭 60), 스티커는 50° 로 앞쪽 위로,
     주먹 홈 82×66 (가운데 x≈100), 호박색 띠는 높이 15 에서 둥근 코를 따라 옆면까지 */
  var FMH = [[0, 50], [58, 50], [68, 48.6], [80, 45.2], [95, 40.6], [110, 36.6], [130, 32.2], [146, 30.2], [158, 29.8], [164, 28.4], [167, 25], [168, 20]];
  function fmTop(x) { for (var i = 1; i < FMH.length; i++) if (x <= FMH[i][0]) { var a = FMH[i - 1], b = FMH[i], u = (x - a[0]) / (b[0] - a[0]); u = u * u * (3 - 2 * u); return a[1] + (b[1] - a[1]) * u; } return 20; }
  function fmHW(x) { if (x < 6) return 49 + Math.sqrt(Math.max(0, 36 - (6 - x) * (6 - x))); if (x < 58) return 55; if (x < 143) return 55 - (x - 58) / 85 * 10; return 45 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 143) / 25, 2))); }
  function FU(x, y, z) { return { x: (x - 84) / 84, y: y / 84 - .42, z: z / 84 }; }
  var SDX = Math.cos(50 * Math.PI / 180), SDY = Math.sin(50 * Math.PI / 180);
  function kidney(th) { return 1 - .22 * Math.exp(-Math.pow(th - 4.0, 2) / .22); }
  function fmLines() {   // 고정된 선들 (몸체 · 뚜껑 · 틈 · 홈 · 빛 띠) — mm 좌표 배열
    var L = { body: [], lid: [], slot: [], pad: [], band: [] }, xs = [], i;
    for (i = 0; i <= 40; i++) xs.push(Math.pow(i / 40, 1.15) * 168);
    var top = [], bot = [];
    xs.forEach(function (x) { top.push([x, fmTop(x), fmHW(x)]); bot.push([x, 1, fmHW(x)]); });
    for (i = xs.length - 1; i >= 0; i--) { top.push([xs[i], fmTop(xs[i]), -fmHW(xs[i])]); bot.push([xs[i], 1, -fmHW(xs[i])]); }
    top.push(top[0]); bot.push(bot[0]);
    L.body.push(top, bot, [[1, 1, 54], [1, 49, 54]], [[1, 1, -54], [1, 49, -54]], [[168, 1, 0], [168, 20, 0]]);
    var mid = []; for (i = 0; i <= 30; i++) { var x = 58 + i / 30 * 110; mid.push([x, fmTop(x), 0]); } L.body.push(mid);
    [1, -1].forEach(function (sd) { L.lid.push([[58, 50, sd * 55], [10, 1, sd * 55]]); });
    L.lid.push([[58, 50, 55], [58, 50, -55]]);
    L.slot.push([[66, 50.4, 30], [66, 50.4, -30]]);
    var rim = []; for (i = 0; i <= 48; i++) { var th = i / 48 * 6.2832, r = kidney(th), px = 100 + 41 * r * Math.cos(th), pz = 33 * r * Math.sin(th); rim.push([px, fmTop(px) + .6, pz]); } L.pad.push(rim);
    var band = []; for (i = 0; i <= 40; i++) { var ph = -1.5708 + i / 40 * 3.1416, bx = 140 + 27.6 * Math.cos(ph), bz = 47 * Math.sin(ph) * 1.03; band.push([bx, 15, bz]); } L.band.push(band);
    return L;
  }
  var FML = fmLines();
  function shapes() {
    NP = W < 700 ? 900 : 1500;
    var boxEdge = function (o, x0, x1, y0, y1, z0, z1, part, fill) {   // 상자 모서리(드론쇼 윤곽) + 조금의 면
      if (Math.random() < (fill || .25)) { var f = Math.random() * 3 | 0; o.push({ x: f === 0 ? (Math.random() < .5 ? x0 : x1) : rr(x0, x1), y: f === 1 ? y1 : rr(y0, y1), z: f === 2 ? (Math.random() < .5 ? z0 : z1) : rr(z0, z1), p: part }); return; }
      var e = Math.random() * 12 | 0, u = Math.random(), X = [x0, x1], Y = [y0, y1], Z = [z0, z1];
      if (e < 4) o.push({ x: x0 + (x1 - x0) * u, y: Y[e & 1], z: Z[e >> 1], p: part });
      else if (e < 8) o.push({ x: X[e & 1], y: y0 + (y1 - y0) * u, z: Z[(e >> 1) & 1], p: part });
      else o.push({ x: X[e & 1], y: Y[(e >> 1) & 1], z: z0 + (z1 - z0) * u, p: part });
    };
    // 0 툭·댐 — FOLD MARK 실제 모양: 점은 윤곽선 위에만 (선과 함께 또렷하게), 주먹이 홈을 툭 → 띠에 빛 → 스티커가 50° 로 올라옴
    var onLines = function (list, part, o) { var ln = list[(Math.random() * list.length) | 0], j = (Math.random() * (ln.length - 1)) | 0, u = Math.random(), A = ln[j], B = ln[j + 1], q = FU(A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, A[2] + (B[2] - A[2]) * u); q.p = part; o.push(q); };
    SH[0] = build([
      [40, function (o) { onLines(FML.body, "D", o); }],
      [8, function (o) { onLines(FML.lid, "LD", o); }],
      [12, function (o) { onLines(FML.pad, "P", o); }],
      [12, function (o) { onLines(FML.band, "L", o); }],
      [14, function (o) { o.push({ x: 0, y: 0, z: 0, p: "S", u: Math.random(), w: rr(-29, 29) }); }],
      [6, function (o) { o.push({ x: 0, y: 0, z: 0, p: "T", u: rr(-1, 1), v: rr(-1, 1), w: rr(-1, 1) }); }],
      [8, function (o) { o.push({ x: 0, y: 0, z: 0, p: "R", a: rr(0, 6.2832), r: Math.random() }); }]
    ]);
    // 1 빈자리·가는 길 — 점으로 된 작은 골목 지도: 노점에서 훑어보는 빛이 퍼지고, 빈 테이블을 찾아 길이 그려짐
    SH[1] = build([
      [16, function (o) { o.push({ x: rr(-1.3, 1.3), y: -.5, z: rr(-1.0, 1.0), p: "G" }); }],
      [30, function (o) { var bk = BLD[(Math.random() * BLD.length) | 0]; boxEdge(o, bk[0], bk[1], -.5, -.5 + bk[4], bk[2], bk[3], "K", .15); }],
      [18, function (o, i) { var k = i % TBL.length, tb = TBL[k], e = Math.random() * 4 | 0, u = rr(-.09, .09); o.push({ x: tb[0] + (e < 2 ? u : (e === 2 ? -.09 : .09)), y: -.42, z: tb[1] + (e < 2 ? (e === 0 ? -.09 : .09) : u), p: "TB", k: k }); }],
      [10, function (o, i) { var k = i % TBL.length, tb = TBL[k]; cap(o, tb[0] + .12, -.42, tb[1], tb[0] + .12, -.18, tb[1], .035, "PP"); o[o.length - 1].k = k; }],
      [20, function (o) { o.push({ x: 0, y: -.46, z: 0, p: "PA", s: Math.random() }); }],
      [6, function (o) { boxEdge(o, -1.28, -.96, -.5, -.22, .55, .85, "ST", .4); }]
    ]);
    var edgeOrFill = function (x0, x1, y0, y1, ef) { if (Math.random() < ef) { var k = Math.random() * 4 | 0, u = Math.random(); return k === 0 ? [x0 + (x1 - x0) * u, y0] : k === 1 ? [x0 + (x1 - x0) * u, y1] : k === 2 ? [x0, y0 + (y1 - y0) * u] : [x1, y0 + (y1 - y0) * u]; } return [rr(x0, x1), rr(y0, y1)]; };
    SH[2] = build([
      [22, function (o) { var q = edgeOrFill(-.15, 1.0, -.95, 1.0, .55); o.push({ x: q[0], y: q[1], z: -.32, p: "W" }); }],
      [26, function (o) { var q = edgeOrFill(0, 1, 0, 1, .5); o.push({ x: 0, y: 0, z: 0, p: "B", u: q[0], v: q[1] }); }],
      [24, function (o) { ell(o, -.78, -.02, .5, .36, .4, .1, "H"); }],
      [26, function (o) { var k = (Math.random() * 4) | 0, bx = -.78 + (k - 1.5) * .17; cap(o, bx, .3, .5, bx + (k - 1.5) * .07, .92 - Math.abs(k - 1.5) * .1, .53, .07, "H"); }],
      [7, function (o) { cap(o, -1.1, -.12, .5, -1.36, .26, .55, .075, "H"); }],
      [6, function (o) { cap(o, -.78, -.42, .5, -.78, -.9, .42, .19, "H"); }]
    ]);
    DLY = []; for (var i = 0; i < NP; i++) DLY.push(Math.random() * .42);
  }
  // v10 툭·댐 한 번의 흐름: 0~.35 주먹이 50° 로 내려와 홈을 툭 → 홈 번쩍 · 물결 → 띠 켜짐 → .5~1.1 스티커가 같은 50° 로 올라옴 → 머무름 → 뽑혀 나감
  function st0(t, a) {
    var cyc = a < 3.2 ? a : ((t * .32) % 3.2), hit = .35, R = { cyc: cyc, flash: 0, band: .15, L: 0, bo: 0, sOn: 1, fist: null, rip: 0 };
    var c = [100, fmTop(100) + 2];
    if (cyc < hit + .35) { var d = cyc < hit ? 1 - cyc / hit : Math.min(1, (cyc - hit) / .35) * .55, e = d * d * (3 - 2 * d) * 70; R.fist = [c[0] + SDX * e + 12, c[1] + SDY * e + 9]; }
    var ag = cyc - hit;
    if (ag > 0) { R.flash = Math.max(0, 1 - ag / .5); R.rip = ag / .9; R.band = ag < 2.4 ? Math.min(1, ag / .15) : Math.max(.15, 1 - (ag - 2.4) / .4); }
    var sa = cyc - hit - .15;
    if (sa > 0) { var gr = Math.min(1, sa / .6); R.L = 48 * gr * (2 - gr); if (sa > 2.1) { var pull = Math.min(1, (sa - 2.1) / .5); R.sOn = 1 - pull; R.bo = pull * 34; } }
    return R;
  }
  // v10 빈자리·가는 길: 누르면 1초 안에 훑기 → 길 → 도착 표시까지 한 번에 (원래 단위 jp: 훑기 0~1.3, 길 1.2~2.6)
  function st1(t, a) { if (a < 6) return Math.min(3.4, a * 3.0); return Math.min(3.4, ((t * .55) % 4.2) * 1.6); }
  // 인쇄·펼침: 판이 내려와 펼쳐짐(0~.8) → 머무름 → 손이 다가가 받쳐 올림(1.9~3.6)
  function st2(t, a) {
    var cy2 = a < 4 ? a : (t * .25 % 1) * 4, ang;
    if (cy2 < .8) ang = cy2 / .8; else if (cy2 < 2.2) ang = 1; else if (cy2 < 3.3) ang = 1 - (cy2 - 2.2) / 1.1; else ang = 0;
    ang = ang * ang * (3 - 2 * ang); var th = ang * 1.5708;
    var reach = cy2 > 1.9 && cy2 < 3.6 ? Math.min(1, (cy2 - 1.9) / .3) * (cy2 > 3.3 ? 1 - (cy2 - 3.3) / .3 : 1) : 0;
    var ex = .48, ey = -.1 + .75 * Math.cos(th) - .22, ez = -.29 + .75 * Math.sin(th) + .02;
    return { ang: ang, off: [(ex + .62) * reach, (ey - .05) * reach, (ez - .5) * reach] };
  }
  // 단계별 움직임 (시간 t, 누른 뒤 지난 시간 a)
  function animPoint(k, q, t, a, out) {
    var x = q.x, y = q.y, z = q.z, b = 0;
    if (k === 0) {
      var S0 = st0(t, a);
      if (q.p === "P") b = S0.flash * .9 + .05;
      if (q.p === "L") b = S0.band * .9 - .1;
      if (q.p === "LD") b = -.15;
      if (q.p === "S") { if (S0.L <= .5) b = -1; else { var Ls = S0.bo + q.u * S0.L, sp = FU(66 + SDX * Ls, 50.5 + SDY * Ls, q.w); x = sp.x; y = sp.y; z = sp.z; b = .55 * S0.sOn; } }
      if (q.p === "T") { var tp = S0.fist; if (!tp) b = -1; else { var fp = FU(tp[0] + q.u * 9, tp[1] + q.v * 9, q.w * 11); x = fp.x; y = fp.y; z = fp.z; b = .5; } }
      if (q.p === "R") { if (S0.rip <= 0 || S0.rip >= 1) b = -1; else { var rr2 = 12 + S0.rip * 60 * (.85 + .15 * q.r), rx = 100 + rr2 * Math.cos(q.a), rz = rr2 * Math.sin(q.a) * .8; if (rx < 60 || rx > 166 || Math.abs(rz) > fmHW(rx) - 2) b = -1; else { var rp = FU(rx, fmTop(rx) + .8, rz); x = rp.x; y = rp.y; z = rp.z; b = (1 - S0.rip) * .7; } } }
    } else if (k === 1) {
      var jp = st1(t, a), tgt = TBL[GOAL1], sx = -1.12, sz = .7;
      if (q.p === "G" || q.p === "K") { var dd = Math.hypot(x - sx, z - sz), rad = Math.min(1, jp / 1.1) * 2.6; b = jp < 1.3 ? Math.max(0, 1 - Math.abs(dd - rad) / .12) * .8 : 0; if (q.p === "K") b = b * .6 + .22; }
      if (q.p === "TB") { b = q.k === GOAL1 ? (jp > 1.1 ? .55 + .45 * Math.sin(t * 7) : .25) : .22; if (q.k === GOAL1 && jp > 1.1) y += .02 * Math.sin(t * 7); }
      if (q.p === "PP") { if (q.k === GOAL1) b = -1; else b = .3; }
      if (q.p === "PA") { var pt = pathAt(q.s), shown = (jp - 1.2) / 1.4; x = pt[0]; z = pt[1]; b = q.s < shown ? .85 : -1; }
      if (q.p === "ST") b = .35 + .3 * Math.sin(t * 3);
    } else {
      var A2 = st2(t, a), th = A2.ang * 1.5708;
      if (q.p === "B") { var len = q.v * .75; x = .05 + q.u * .85; y = -.1 + len * Math.cos(th); z = -.29 + len * Math.sin(th); b = .15 + A2.ang * .4; }
      if (q.p === "H") { x += A2.off[0]; y += A2.off[1]; z += A2.off[2]; }
    }
    out.x = x; out.y = y; out.z = z; out.b = b;
  }
  // 골목 지도: 건물 블록 [x0,x1,z0,z1,높이], 테이블 [x,z]
  var BLD = [[-1.3, -.55, -1.0, -.3, .55], [-.25, .5, -1.0, -.45, .75], [.8, 1.3, -1.0, -.2, .45], [-.55, .25, .35, 1.0, .4], [.55, 1.3, .3, 1.0, .65]];
  var TBL = [[-.4, .05], [.05, .05], [.45, .05], [.9, .05], [.35, .95 - .62], [1.15, .05]], GOAL1 = 3;
  var PATH = [];
  function newPath() {
    var g = GOAL1; while (g === GOAL1) g = (Math.random() * TBL.length) | 0; GOAL1 = g;
    var tb = TBL[GOAL1]; PATH = [[-1.12, .7], [-1.12, .1], [tb[0] - .14, .1], [tb[0] - .14, tb[1] + .0]];
  }
  function pathAt(u) {
    var L = 0, seg = []; for (var i = 1; i < PATH.length; i++) { var l = Math.hypot(PATH[i][0] - PATH[i - 1][0], PATH[i][1] - PATH[i - 1][1]); seg.push(l); L += l; }
    var d = u * L; for (var j = 0; j < seg.length; j++) { if (d <= seg[j] || j === seg.length - 1) { var f = Math.min(1, d / seg[j]); return [PATH[j][0] + (PATH[j + 1][0] - PATH[j][0]) * f, PATH[j][1] + (PATH[j + 1][1] - PATH[j][1]) * f]; } d -= seg[j]; }
  }
  newPath();
  var P3 = { x: 0, y: 0, z: 0, b: 0 }, MX = 0, MY = 0;
  function proj(k, q, t, a, cx0, cy0, R, yaw, outArr, i) {
    animPoint(k, q, t, a, P3);
    if (k === 0) { yaw = yaw * .45 - .78; R *= 1.12; } else if (k === 2) yaw = yaw * .3 + .12;   // v10: FOLD MARK 은 앞-왼쪽 3/4 에서 (스티커 면이 보이게)
    if (k === 1) { yaw = yaw * .18 - .06; R *= 1.18; }   // v9.8: 지도는 거의 위에서 내려다보고 덜 돌려서 '골목 지도'로 읽히게
    var c = Math.cos(yaw), s = Math.sin(yaw), x = P3.x * c - P3.z * s, z = P3.x * s + P3.z * c, y = P3.y;
    var PIT = k === 1 ? -1.08 : k === 0 ? -.45 : -.32, cp = Math.cos(PIT + MY * .15), sp = Math.sin(PIT + MY * .15), y2 = y * cp - z * sp, z2 = y * sp + z * cp;
    var f = 3.4 / (3.4 + z2);
    outArr[i * 4] = cx0 + x * R * f; outArr[i * 4 + 1] = cy0 - y2 * R * f; outArr[i * 4 + 2] = f; outArr[i * 4 + 3] = P3.b;
  }
  var PA = new Float32Array(1600 * 4), PB = new Float32Array(1600 * 4);
  function projP(k, X, Y, Z, cx0, cy0, R, yaw, o) {
    if (k === 0) { yaw = yaw * .45 - .78; R *= 1.12; } else if (k === 2) yaw = yaw * .3 + .12;
    if (k === 1) { yaw = yaw * .18 - .06; R *= 1.18; }
    var c = Math.cos(yaw), s2 = Math.sin(yaw), x = X * c - Z * s2, z = X * s2 + Z * c;
    var PIT = k === 1 ? -1.08 : k === 0 ? -.45 : -.32, cp = Math.cos(PIT + MY * .15), sp = Math.sin(PIT + MY * .15), y2 = Y * cp - z * sp, z2 = Y * sp + z * cp, f = 3.4 / (3.4 + z2);
    o[0] = cx0 + x * R * f; o[1] = cy0 - y2 * R * f; return o;
  }
  /* v10 선 그리기: 점 사이를 이어 주는 빛의 선(넓고 옅은 번짐 + 가는 심) → 점 개수를 늘리지 않고 모양이 또렷하게 */
  var _pp = [0, 0];
  function stroke(k, pts, mm, cx0, cy0, R, yaw, col, lw, al, fill) {
    if (al <= .01 || pts.length < 2) return;
    ctx.beginPath();
    for (var i = 0; i < pts.length; i++) { var q = pts[i], u = mm ? FU(q[0], q[1], q[2]) : { x: q[0], y: q[1], z: q[2] }; projP(k, u.x, u.y, u.z, cx0, cy0, R, yaw, _pp); if (i) ctx.lineTo(_pp[0], _pp[1]); else ctx.moveTo(_pp[0], _pp[1]); }
    if (fill) { ctx.fillStyle = "rgba(" + col + "," + (al * fill).toFixed(3) + ")"; ctx.fill(); }
    ctx.strokeStyle = "rgba(" + col + "," + (al * .16).toFixed(3) + ")"; ctx.lineWidth = lw * 4.5; ctx.stroke();
    ctx.strokeStyle = "rgba(" + col + "," + Math.min(1, al).toFixed(3) + ")"; ctx.lineWidth = lw; ctx.stroke();
  }
  var WARM = "255,214,140", WHITE = "255,246,222", AMBER = "255,181,71", COOL = "214,206,186";
  function drawLines(k, t, a, cx0, cy0, R, yaw, al) {
    if (al <= .01) return;
    var lw = Math.max(1, R / 120);
    ctx.lineJoin = ctx.lineCap = "round";
    if (k === 0) {
      var S0 = st0(t, a);
      // 차콜 뚜껑: 옆 삼각형 · 윗면을 옅게 채워 몸체와 구분
      [55, -55].forEach(function (z) { stroke(0, [[0, 1, z], [10, 1, z], [58, 50, z], [0, 50, z], [0, 1, z]], 1, cx0, cy0, R, yaw, COOL, lw * .6, al * .4, .38); });
      stroke(0, [[0, 50, 55], [58, 50, 55], [58, 50, -55], [0, 50, -55], [0, 50, 55]], 1, cx0, cy0, R, yaw, COOL, lw * .6, al * .4, .38);
      FML.body.forEach(function (ln, i) { stroke(0, ln, 1, cx0, cy0, R, yaw, WARM, lw * (i === 5 ? .6 : 1), al * (i === 5 ? .35 : .75)); });
      FML.lid.forEach(function (ln) { stroke(0, ln, 1, cx0, cy0, R, yaw, COOL, lw, al * .8); });
      stroke(0, FML.slot[0], 1, cx0, cy0, R, yaw, WHITE, lw * 1.6, al);
      stroke(0, FML.pad[0], 1, cx0, cy0, R, yaw, WHITE, lw * (1 + S0.flash), al * (.55 + .45 * S0.flash), .05 + S0.flash * .25);
      stroke(0, FML.band[0], 1, cx0, cy0, R, yaw, AMBER, lw * (1.6 + S0.band * 1.6), al * (.3 + .7 * S0.band));
      if (S0.L > .5) {   // 스티커: 폭 58 의 띠가 틈에서 50° 로
        var b0 = S0.bo, b1 = S0.bo + S0.L, p = function (L, z) { return [66 + SDX * L, 50.5 + SDY * L, z]; };
        stroke(0, [p(b0, 29), p(b1, 29), p(b1, -29), p(b0, -29), p(b0, 29)], 1, cx0, cy0, R, yaw, WHITE, lw * 1.2, al * S0.sOn, .28);
        stroke(0, [p(b1 - 14, -20), p(b1 - 14, -6)], 1, cx0, cy0, R, yaw, "40,30,10", lw * 2.4, al * S0.sOn * .9);   // 번호 자리
      }
      if (S0.fist) { var f0 = S0.fist; stroke(0, [[f0[0] + SDX * 40, f0[1] + SDY * 40, 0], [f0[0], f0[1], 0]], 1, cx0, cy0, R, yaw, WARM, lw * 1.2, al * .5); }
    } else if (k === 1) {
      var jp = st1(t, a), base = -.5;
      BLD.forEach(function (bk) { var h = base + bk[4]; stroke(1, [[bk[0], h, bk[2]], [bk[1], h, bk[2]], [bk[1], h, bk[3]], [bk[0], h, bk[3]], [bk[0], h, bk[2]]], 0, cx0, cy0, R, yaw, WARM, lw, al * .6, .05); });
      TBL.forEach(function (tb, i) { var g = i === GOAL1 && jp > 1.1, y = -.42, d = .09; stroke(1, [[tb[0] - d, y, tb[1] - d], [tb[0] + d, y, tb[1] - d], [tb[0] + d, y, tb[1] + d], [tb[0] - d, y, tb[1] + d], [tb[0] - d, y, tb[1] - d]], 0, cx0, cy0, R, yaw, g ? WHITE : WARM, lw * (g ? 1.6 : 1), al * (g ? 1 : .55), g ? .25 : 0); });
      stroke(1, [[-1.28, -.22, .55], [-.96, -.22, .55], [-.96, -.22, .85], [-1.28, -.22, .85], [-1.28, -.22, .55]], 0, cx0, cy0, R, yaw, AMBER, lw * 1.4, al * (.7 + .3 * Math.sin(t * 3)), .2);
      if (jp < 1.3) { var rad = Math.min(1, jp / 1.1) * 2.6, ring = []; for (var i = 0; i <= 48; i++) { var th = i / 48 * 6.2832; ring.push([-1.12 + rad * Math.cos(th), -.5, .7 + rad * Math.sin(th)]); } stroke(1, ring, 0, cx0, cy0, R, yaw, WARM, lw, al * .5 * (1 - jp / 1.3)); }
      var shown = clamp((jp - 1.2) / 1.4, 0, 1);
      if (shown > 0) { var pts = []; for (var j = 0; j <= 40; j++) { var u = j / 40 * shown, pt = pathAt(u); pts.push([pt[0], -.46, pt[1]]); } stroke(1, pts, 0, cx0, cy0, R, yaw, WHITE, lw * 2.6, al); }
      if (shown >= 1) { var tg = TBL[GOAL1], pr = .13 + .05 * Math.sin(t * 6), rg = []; for (var i2 = 0; i2 <= 36; i2++) { var t2 = i2 / 36 * 6.2832; rg.push([tg[0] + pr * Math.cos(t2), -.42, tg[1] + pr * Math.sin(t2)]); } stroke(1, rg, 0, cx0, cy0, R, yaw, AMBER, lw * 1.8, al); }
    } else {
      var A2 = st2(t, a), th = A2.ang * 1.5708;
      stroke(2, [[-.15, -.95, -.32], [1.0, -.95, -.32], [1.0, 1.0, -.32], [-.15, 1.0, -.32], [-.15, -.95, -.32]], 0, cx0, cy0, R, yaw, COOL, lw, al * .55, .05);
      var bc = function (u, v) { var len = v * .75; return [.05 + u * .85, -.1 + len * Math.cos(th), -.29 + len * Math.sin(th)]; };
      stroke(2, [bc(0, 0), bc(1, 0), bc(1, 1), bc(0, 1), bc(0, 0)], 0, cx0, cy0, R, yaw, WHITE, lw * 1.5, al, .22 + A2.ang * .15);
      // 손: 손가락 · 엄지 · 손바닥 · 손목을 굵은 빛 선으로
      var o = A2.off, hp = function (x, y, z) { return [x + o[0], y + o[1], z + o[2]]; }, fw = lw * 5.5;
      for (var f = 0; f < 4; f++) { var bx = -.78 + (f - 1.5) * .17; stroke(2, [hp(bx, .26, .5), hp(bx + (f - 1.5) * .07, .92 - Math.abs(f - 1.5) * .1, .53)], 0, cx0, cy0, R, yaw, WARM, fw, al * .42); }
      stroke(2, [hp(-1.08, -.1, .5), hp(-1.36, .26, .55)], 0, cx0, cy0, R, yaw, WARM, fw, al * .42);
      var palm = []; for (var pi = 0; pi <= 40; pi++) { var pa = pi / 40 * 6.2832, ca = Math.cos(pa), sa = Math.sin(pa); palm.push(hp(-.78 + .33 * (ca < 0 ? -1 : 1) * Math.pow(Math.abs(ca), .55), -.04 + .36 * (sa < 0 ? -1 : 1) * Math.pow(Math.abs(sa), .55), .5)); } stroke(2, palm, 0, cx0, cy0, R, yaw, WARM, lw * 1.2, al * .75, .12);
      stroke(2, [hp(-.97, -.38, .5), hp(-.97, -.9, .45)], 0, cx0, cy0, R, yaw, WARM, lw * 1.2, al * .6);
      stroke(2, [hp(-.59, -.38, .5), hp(-.59, -.9, .45)], 0, cx0, cy0, R, yaw, WARM, lw * 1.2, al * .6);
    }
  }

  // 발자국 (신발 밑창 모양의 점 묶음)
  var SOLE = []; for (var si = 0; si < 40; si++) { var aa = rr(0, 6.2832), rrr = Math.sqrt(Math.random()); var heel = si < 14; SOLE.push(heel ? [Math.cos(aa) * .42 * rrr - .62, Math.sin(aa) * .36 * rrr] : [Math.cos(aa) * .6 * rrr + .25, Math.sin(aa) * .48 * rrr]); }
  function drawFoot(x, y, ang, sz, al, left) {
    var c = Math.cos(ang), s = Math.sin(ang);
    for (var i = 0; i < SOLE.length; i++) { var px = SOLE[i][0] * sz, py = SOLE[i][1] * sz * (left ? 1 : -1); ctx.fillStyle = "rgba(255,244,214," + (al * (.75 + .25 * (i % 3) / 2)).toFixed(3) + ")"; ctx.fillRect(x + px * c - py * s - 1.5, y + px * s + py * c - 1.5, 3, 3); }
    var g = ctx.createRadialGradient(x, y, 0, x, y, sz * 1.1); g.addColorStop(0, "rgba(255,226,160," + (al * .28).toFixed(3) + ")"); g.addColorStop(1, "rgba(255,226,160,0)"); ctx.fillStyle = g; ctx.fillRect(x - sz * 1.1, y - sz * 1.1, sz * 2.2, sz * 2.2);
  }
  shapes(); addEventListener("resize", shapes);
  function stopAt(clientX, clientY) {
    var b = cv.getBoundingClientRect(), x = clientX - b.left, y = clientY - b.top, s = Math.round(camS / W), X = (s + .5) * W - camS;
    var Rz = Math.min(W * .27, H * .15); return Math.hypot(x - X, y - Math.max(Math.min(H * .66, 250 + Rz * 2.05), cy((s + .5) * W, (performance.now() - t0) / 1000) - Rz * .35)) < Rz * 1.7 ? s : -1;
  }
  cv.addEventListener("pointermove", function (e) { var b = cv.getBoundingClientRect(); MX = ((e.clientX - b.left) / W - .5); MY = ((e.clientY - b.top) / H - .5); hoverStop = stopAt(e.clientX, e.clientY); cv.style.cursor = hoverStop >= 0 ? "pointer" : ""; });
  cv.addEventListener("pointerleave", function () { MX = MY = 0; hoverStop = -1; });
  cv.addEventListener("click", function (e) { var s = stopAt(e.clientX, e.clientY); if (s < 0) return; ACT[s] = (performance.now() - t0) / 1000; if (s === 1) newPath(); });
  var HINT = ["눌러서 툭 쳐 보기", "눌러서 다른 빈자리 찾기", "눌러서 판 펼치기"];
  function frame(now) {
    requestAnimationFrame(frame);
    var r = sec.getBoundingClientRect(); if (r.bottom < -50 || r.top > innerHeight + 50) return;
    var travel = Math.max(1, sec.offsetHeight - innerHeight), p = Math.min(1, Math.max(0, -r.top / travel));
    // 0~.08 머무름 → 단계 사이를 부드럽게 넘김 (각 단계에서 잠깐 멈춤)
    var raw = p * (N - 1), i0 = Math.floor(raw), f = raw - i0; if (i0 >= N - 1) { i0 = N - 1; f = 0; }
    var ease = f < .22 ? 0 : f > .78 ? 1 : (function (x) { return x * x * (3 - 2 * x); })((f - .22) / .56);
    var target = (i0 + ease) * W; camS += (target - camS) * (reduced ? 1 : .12);
    var cam = camS, t = reduced ? 0 : (now - t0) / 1000;
    track.style.transform = "translate3d(" + (-cam).toFixed(1) + "px,0,0)";
    var cur = Math.round(cam / W);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
    // 배경 번짐 원 (느린 시차)
    bokeh.forEach(function (b) { var x = b.x - cam * b.par; x = ((x % (W * 1.6)) + W * 1.6) % (W * 1.6) - W * .3; var g = ctx.createRadialGradient(x, b.y, 0, x, b.y, b.r); g.addColorStop(0, "rgba(242,184,72," + b.a + ")"); g.addColorStop(1, "rgba(242,184,72,0)"); ctx.fillStyle = g; ctx.fillRect(x - b.r, b.y - b.r, b.r * 2, b.r * 2); });
    ctx.globalCompositeOperation = "lighter";
    // 먼지 입자
    dust.forEach(function (d) { var x = d.x - cam * .6 + Math.sin(t * d.s + d.y) * 6; x = ((x % (W * 1.2)) + W * 1.2) % (W * 1.2) - W * .1; ctx.fillStyle = "rgba(255,226,160," + (d.a * (.6 + .4 * Math.sin(t * 1.3 + d.x))).toFixed(3) + ")"; ctx.fillRect(x, d.y, d.r, d.r); });
    // 빛 입자 물결: 여러 가닥이 비틀리며 흐름
    var step = W < 700 ? 7 : 5;
    for (var sx = -20; sx < W + 20; sx += step) {
      var wx = sx + cam, c = cy(wx, t), w = wid(wx, t), tw = wx / W * 5.2 + t * .45, hue = Math.min(1, Math.max(0, (wx / W) / (N - .2)));
      var hd = (((sx + cam) % W) + W) % W - W * .5, holeK = 1 - .72 * Math.exp(-(hd * hd) / (W * W * .028));
      var R = 242 + 13 * hue | 0, G = 176 + 60 * hue | 0, B = 72 + 120 * hue | 0;
      for (var j = 0; j < STR; j++) {
        var k = j / (STR - 1) - .5, ph = tw + k * 1.9, off = k * w * 2 * Math.cos(ph), dep = .5 + .5 * Math.sin(ph);
        var y = c + off + Math.sin(wx * .02 + j) * 1.2;
        var a = (.13 + .62 * dep) * (1 - Math.abs(k) * 1.05);
        a *= holeK;   // v9.8: 그래픽이 있는 자리에서는 물결을 옅게 → 그래픽이 가려지지 않게
        if (a <= .02) continue;
        ctx.fillStyle = "rgba(" + R + "," + G + "," + B + "," + a.toFixed(3) + ")";
        var sz = .7 + dep * 1.1; ctx.fillRect(sx + (j % 3) * 1.3, y, sz, sz);
      }
    }
    // 물결 위에 떠 있는 작은 빛 방울들
    for (var bi = Math.floor((cam - W * .2) / (W * .13)); bi * W * .13 < cam + W * 1.2; bi++) {
      var bx = bi * W * .13 + (Math.sin(bi * 12.9) * .5 + .5) * W * .08, bw = wid(bx, t), byy = cy(bx, t) + Math.sin(bi * 7.7 + t * .4) * bw * 1.4;
      var br = 3 + (Math.sin(bi * 3.3) * .5 + .5) * 5, gb = ctx.createRadialGradient(bx - cam, byy, 0, bx - cam, byy, br * 2.4);
      gb.addColorStop(0, "rgba(255,236,190,.55)"); gb.addColorStop(.4, "rgba(255,226,160,.25)"); gb.addColorStop(1, "rgba(255,226,160,0)");
      ctx.fillStyle = gb; ctx.beginPath(); ctx.arc(bx - cam, byy, br * 2.4, 0, 6.283); ctx.fill();
    }
    // 신호: 물결을 따라 흐르는 빛 한 점 (현재 단계까지)
    var head = Math.min(cam + W * .5 + 0, (N - .5) * W);
    for (var q = 0; q < 40; q++) { var hx = head - q * 7, hy = cy(hx, t), al = (1 - q / 40) * .5; ctx.fillStyle = "rgba(255,230,170," + al.toFixed(3) + ")"; ctx.beginPath(); ctx.arc(hx - cam, hy, 2.4 - q * .04, 0, 6.283); ctx.fill(); }
    ctx.globalCompositeOperation = "source-over";
    // v9.7 단계 그래픽: 점 무리(드론쇼) — 머무를 땐 그 단계 모양, 넘어갈 땐 점들이 흩어져 날아가 다음 모양으로
    var Rz = Math.min(W * .27, H * .15), sF = cam / W, i0 = Math.max(0, Math.min(N - 1, Math.floor(sF + 1e-4))), mF = Math.min(1, Math.max(0, sF - i0));
    if (i0 >= N - 1) { i0 = N - 1; mF = 0; }
    var YMIN = Math.min(H * .66, 250 + Rz * 2.05), XA = (i0 + .5) * W, YA = Math.max(YMIN, cy(XA, t) - Rz * .35), XB = (i0 + 1.5) * W, YB = Math.max(YMIN, cy(XB, t) - Rz * .35), yaw = -.38 + .3 * Math.sin(t * .32) + MX * .9;
    var aA = t - ACT[i0], aB = i0 + 1 < N ? t - ACT[i0 + 1] : 9;
    for (var pi2 = 0; pi2 < NP; pi2++) proj(i0, SH[i0][pi2], t, aA, XA - cam, YA, Rz, yaw, PA, pi2);
    var morph = mF > .001 && i0 + 1 < N;
    if (morph) for (var pj = 0; pj < NP; pj++) proj(i0 + 1, SH[i0 + 1][pj], t, aB, XB - cam, YB, Rz, yaw, PB, pj);
    ctx.globalCompositeOperation = "lighter";
    for (var k2 = 0; k2 < NP; k2++) {
      var o = k2 * 4, x = PA[o], y = PA[o + 1], f = PA[o + 2], br = PA[o + 3], fl = 0;
      if (morph) {
        var e = Math.min(1, Math.max(0, (mF * 1.45 - DLY[k2]) / .9)); e = e * e * (3 - 2 * e);
        x += (PB[o] - x) * e; y += (PB[o + 1] - y) * e - Math.sin(e * 3.1416) * Rz * (.5 + DLY[k2]); f += (PB[o + 2] - f) * e; br += (PB[o + 3] - br) * e; fl = Math.sin(e * 3.1416);
      }
      if (br < -.5) continue;
      if (x < -20 || x > W + 20) continue;
      var near = Math.min(1, Math.max(0, (f - .78) / .45)), al = (.28 + .6 * near) * (1 + br * 1.6) * (morph ? 1 - .55 * fl : 1), sz = (.9 + 1.6 * near) * (W < 700 ? .85 : 1) + br * 1.4;
      ctx.fillStyle = br > .35 ? "rgba(255,246,222," + Math.min(1, al).toFixed(3) + ")" : "rgba(255,214,140," + Math.min(1, al).toFixed(3) + ")";
      ctx.fillRect(x - sz / 2, y - sz / 2, sz, sz);
    }
    // v10 윤곽 빛선: 머무를 때 또렷하게, 넘어가는 동안엔 점만 날아가도록 선은 잠깐 사라짐
    var lA = 1 - Math.min(1, mF / .3), lB = Math.max(0, (mF - .7) / .3);
    drawLines(i0, t, aA, XA - cam, YA, Rz, yaw, lA * lA * (3 - 2 * lA));
    if (morph) drawLines(i0 + 1, t, aB, XB - cam, YB, Rz, yaw, lB * lB * (3 - 2 * lB));
    // 0 → 1 사이: 사람 발자국이 물결을 따라 한 걸음씩
    if (i0 === 0 && mF > .01 && mF < .99) {
      var STEPS = 9;
      for (var fs = 0; fs < STEPS; fs++) {
        var at = (fs + 1) / (STEPS + 1), shown = (mF - at * .92) / .12; if (shown <= 0) continue;
        var fx = XA + (XB - XA) * at, fy = cy(fx, t), dx2 = 6, ang2 = Math.atan2(cy(fx + dx2, t) - fy, dx2), side = fs % 2 ? 1 : -1;
        var fade = Math.max(0, 1 - (mF - at * .92) / .6), lift = Math.max(0, 1 - shown) * 8;
        drawFoot(fx - cam - Math.sin(ang2) * side * Rz * .11, fy + Math.cos(ang2) * side * Rz * .11 - lift, ang2, Rz * .28, Math.min(1, shown) * fade, side > 0);
      }
    }
    ctx.globalCompositeOperation = "source-over";
    // 안내 + 카드 위치
    for (var s = 0; s < N; s++) {
      var X = (s + .5) * W, x0 = X - cam, act = Math.max(0, 1 - Math.abs(cam - s * W) / (W * .6));
      var Yc = Math.max(YMIN, cy(X, t) - Rz * .35), top = Yc - Rz * 2.05;
      stops[s].style.setProperty("--y", (top - 6).toFixed(1) + "px"); stops[s].style.setProperty("--act", act.toFixed(3));
      stops[s].classList.toggle("is-on", act > .5);
      if (act > .85 && x0 > 0 && x0 < W) {
        ctx.font = "600 12px Pretendard, sans-serif"; ctx.textAlign = "center";
        var ha = (hoverStop === s ? .95 : .5) * (.75 + .25 * Math.sin(t * 3));
        ctx.fillStyle = "rgba(255,226,160," + ha.toFixed(3) + ")"; ctx.fillText("● " + HINT[s], x0, top + 26);
      }
    }
    idx.forEach(function (li, k) { li.classList.toggle("is-on", k === cur); li.classList.toggle("is-past", k < cur); });
  }
  requestAnimationFrame(frame);
})();

/* v9.7 장면 이음: 섹션 사이에 여백(그라데이션)을 넣고, 각 섹션의 위·아래 끝은 자기 바탕색으로 녹아들게 → 뚝 끊기지 않게 */
(function () {
  var doc = document;
  function col(el) {
    var o = el.getAttribute("data-seam"); if (o) return o;
    var c = getComputedStyle(el).backgroundColor;
    if (!c || c === "transparent" || /rgba\(.*,\s*0\)$/.test(c)) c = getComputedStyle(doc.body).backgroundColor;
    return c;
  }
  function edge(sec, pos, c) {
    var d = doc.createElement("div"); d.className = "seam-" + pos; d.setAttribute("aria-hidden", "true"); d.style.setProperty("--c", c);
    sec.appendChild(d); return d;
  }
  function run() {
    var secs = Array.prototype.slice.call(doc.querySelectorAll("main > section"));
    secs.forEach(function (s, i) {
      var c = col(s), top = s.getAttribute("data-seam-top") || c, bot = s.getAttribute("data-seam-bot") || c;
      if (getComputedStyle(s).position === "static") s.style.position = "relative";
      if (i > 0) s._st = edge(s, "t", top);
      var nx = secs[i + 1]; if (!nx) return;
      s._sb = edge(s, "b", bot);
      var g = doc.createElement("div"); g.className = "seam-gap"; g.setAttribute("aria-hidden", "true");
      g.style.background = "linear-gradient(180deg," + bot + "," + (nx.getAttribute("data-seam-top") || col(nx)) + ")";
      nx.parentNode.insertBefore(g, nx); s._gap = g;
    });
    window.__SEAMS = secs;
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", run); else run();
})();
