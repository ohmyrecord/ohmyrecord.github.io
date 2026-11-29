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
      var R = 242 + 13 * hue | 0, G = 176 + 60 * hue | 0, B = 72 + 120 * hue | 0;
      for (var j = 0; j < STR; j++) {
        var k = j / (STR - 1) - .5, ph = tw + k * 1.9, off = k * w * 2 * Math.cos(ph), dep = .5 + .5 * Math.sin(ph);
        var y = c + off + Math.sin(wx * .02 + j) * 1.2;
        var a = (.13 + .62 * dep) * (1 - Math.abs(k) * 1.05);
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
    // 단계 표시: 고리 + 위로 올라간 줄 + 점
    for (var s = 0; s < N; s++) {
      var X = (s + .5) * W, x0 = X - cam; if (x0 < -200 || x0 > W + 200) continue;
      var Y = cy(X, t), act = Math.max(0, 1 - Math.abs(cam - s * W) / (W * .6)), R1 = Math.min(W, H) * (.055 + .02 * act);
      ctx.strokeStyle = "rgba(255,236,190," + (.25 + .55 * act).toFixed(3) + ")"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(x0, Y, R1, 0, 6.283); ctx.stroke();
      ctx.strokeStyle = "rgba(255,236,190," + (.12 + .25 * act).toFixed(3) + ")";
      ctx.beginPath(); ctx.ellipse(x0 + 4, Y + 3, R1 * 1.13, R1 * 1.08, .3 + t * .1, 0, 6.283); ctx.stroke();
      ctx.fillStyle = "rgba(255,240,205," + (.5 + .5 * act).toFixed(3) + ")"; ctx.beginPath(); ctx.arc(x0, Y, 3.2, 0, 6.283); ctx.fill();
      ctx.strokeStyle = "rgba(255,236,190," + (.2 + .5 * act).toFixed(3) + ")"; ctx.beginPath(); ctx.arc(x0, Y, 8, 0, 6.283); ctx.stroke();
      var top = Y - R1 - H * .06; ctx.beginPath(); ctx.moveTo(x0, Y - 8); ctx.lineTo(x0, top); ctx.stroke();
      ctx.fillStyle = "rgba(255,240,205," + (.4 + .6 * act).toFixed(3) + ")"; ctx.beginPath(); ctx.arc(x0, top, 3, 0, 6.283); ctx.fill();
      stops[s].style.setProperty("--y", (top - 18).toFixed(1) + "px"); stops[s].style.setProperty("--act", act.toFixed(3));
      stops[s].classList.toggle("is-on", act > .5);
    }
    idx.forEach(function (li, k) { li.classList.toggle("is-on", k === cur); li.classList.toggle("is-past", k < cur); });
  }
  requestAnimationFrame(frame);
})();
