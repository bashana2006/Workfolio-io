/* Themed animated hero backgrounds (canvas). One mode per event. */
(function () {
  "use strict";
  var canvas = document.querySelector("canvas.deco");
  if (!canvas) return;
  var mode = document.body.getAttribute("data-deco");
  var cs = getComputedStyle(document.body);
  var C = [cs.getPropertyValue("--c0").trim(), cs.getPropertyValue("--c1").trim(), cs.getPropertyValue("--c2").trim()];
  var ctx = canvas.getContext("2d");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), t = 0, running = true;
  var mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };

  function size() {
    var r = canvas.getBoundingClientRect();
    W = r.width; H = r.height;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    init();
  }
  window.addEventListener("resize", size);
  window.addEventListener("mousemove", function (e) { mouse.tx = e.clientX / innerWidth; mouse.ty = e.clientY / innerHeight; });

  var parts = [], ripples = [];
  function hexA(hex, a) {
    var h = hex.replace("#", "");
    if (h.length === 3) h = h.split("").map(function (c) { return c + c; }).join("");
    var n = parseInt(h, 16);
    return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  }

  function init() {
    parts = [];
    var n;
    if (mode === "embers") { n = Math.round(W / 14); for (var i = 0; i < n; i++) parts.push(ember(true)); }
    if (mode === "track") { n = Math.round(W / 22); for (var j = 0; j < n; j++) parts.push(streak(true)); }
    if (mode === "butterflies") { n = Math.max(10, Math.round(W / 90)); for (var k = 0; k < n; k++) parts.push(fly()); }
  }
  function ember(anywhere) { return { x: rnd(0, W), y: anywhere ? rnd(0, H) : H + 10, r: rnd(0.6, 2.8), v: rnd(0.25, 1.1), sw: rnd(0, 6.28), a: rnd(0.3, 0.95), hue: Math.random() < 0.7 ? C[1] : C[2] }; }
  function streak(anywhere) { return { x: anywhere ? rnd(-200, W) : -rnd(60, 300), y: rnd(0, H), len: rnd(60, 280), v: rnd(9, 26), a: rnd(0.08, 0.4), w: rnd(1, 2.6), c: Math.random() < 0.25 ? C[2] : C[1] }; }
  function fly() { return { x: rnd(0, W), y: rnd(0, H), s: rnd(10, 26), ph: rnd(0, 6.28), sp: rnd(0.05, 0.14), vx: rnd(-0.35, 0.35), vy: rnd(-0.45, -0.1), c: Math.random() < 0.5 ? C[1] : C[2], a: rnd(0.35, 0.8), rot: rnd(-0.6, 0.6) }; }

  /* ---- Ripples: Dampal Seya (water / lamp light). Click or move to disturb the surface ---- */
  function drawRipples() {
    if (Math.random() < 0.025) ripples.push({ x: rnd(W * 0.15, W * 0.85), y: rnd(H * 0.2, H * 0.85), r: 0, a: 0.55 });
    var cx = W / 2, cy = H * 0.52;
    var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(W, H) * 0.5);
    g.addColorStop(0, hexA(C[1], 0.22 + Math.sin(t * 1.6) * 0.04)); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (var i = ripples.length - 1; i >= 0; i--) {
      var r = ripples[i]; r.r += 1.4; r.a -= 0.0042;
      if (r.a <= 0) { ripples.splice(i, 1); continue; }
      for (var k = 0; k < 3; k++) {
        var rr = r.r - k * 14; if (rr <= 0) continue;
        ctx.beginPath(); ctx.ellipse(r.x, r.y, rr, rr * 0.38, 0, 0, 6.283);
        ctx.strokeStyle = hexA(k === 1 ? C[2] : C[1], Math.max(0, r.a - k * 0.12)); ctx.lineWidth = 1.2; ctx.stroke();
      }
    }
  }
  canvas.parentNode.addEventListener("click", function (e) {
    if (mode !== "ripples") return;
    var b = canvas.getBoundingClientRect();
    ripples.push({ x: e.clientX - b.left, y: e.clientY - b.top, r: 0, a: 0.8 });
  });

  /* ---- Track: speed streaks + lane lines (sports meets) ---- */
  function drawTrack() {
    var lanes = 7, top = H * 0.62, bot = H * 1.05;
    ctx.save();
    ctx.strokeStyle = hexA("#ffffff", 0.07); ctx.lineWidth = 2;
    for (var i = 0; i <= lanes; i++) {
      var f = i / lanes, y1 = top + (bot - top) * f * f, xo = (f - 0.5) * W * 1.6;
      ctx.beginPath(); ctx.moveTo(W / 2 + xo * 0.12, H * 0.58); ctx.lineTo(W / 2 + xo, bot); ctx.stroke();
    }
    var off = (t * 80) % 60;
    for (var j = 0; j < 14; j++) {
      var p = ((j * 60 + off) % 840) / 840, y = H * 0.58 + (H * 0.5) * p * p;
      ctx.strokeStyle = hexA(C[1], 0.1 + p * 0.25); ctx.lineWidth = 1 + p * 3;
      ctx.beginPath(); ctx.moveTo(W * 0.5 - W * (0.02 + p * 1.0), y); ctx.lineTo(W * 0.5 + W * (0.02 + p * 1.0), y); ctx.stroke();
    }
    ctx.restore();
    parts.forEach(function (s) {
      s.x += s.v; if (s.x - s.len > W) Object.assign(s, streak(false));
      var g = ctx.createLinearGradient(s.x - s.len, 0, s.x, 0);
      g.addColorStop(0, hexA(s.c, 0)); g.addColorStop(1, hexA(s.c, s.a));
      ctx.strokeStyle = g; ctx.lineWidth = s.w; ctx.beginPath(); ctx.moveTo(s.x - s.len, s.y); ctx.lineTo(s.x, s.y); ctx.stroke();
    });
  }

  /* ---- Rings: Blending Beatz (rotating ornamental gold rings, like a drum skin / mandala) ---- */
  function drawRings() {
    var cx = W / 2 + (mouse.x - 0.5) * -30, cy = H / 2 + (mouse.y - 0.5) * -20;
    var R = Math.min(W, H) * 0.56;
    ctx.save(); ctx.translate(cx, cy);
    var spec = [
      { r: 1.0, n: 120, len: 8, dir: 1, sp: 0.05, w: 1 },
      { r: 0.86, n: 72, len: 14, dir: -1, sp: 0.08, w: 1.4 },
      { r: 0.72, n: 36, len: 22, dir: 1, sp: 0.11, w: 2 },
      { r: 0.58, n: 18, len: 30, dir: -1, sp: 0.14, w: 2.4 }
    ];
    spec.forEach(function (s, idx) {
      var rr = R * s.r;
      ctx.beginPath(); ctx.arc(0, 0, rr, 0, 6.283); ctx.strokeStyle = hexA(C[1], 0.28); ctx.lineWidth = 1; ctx.stroke();
      ctx.save(); ctx.rotate(t * s.sp * s.dir);
      ctx.strokeStyle = hexA(idx % 2 ? C[1] : "#f0d8a0", 0.5); ctx.lineWidth = s.w;
      for (var i = 0; i < s.n; i++) {
        var a = (i / s.n) * 6.283; ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (rr - s.len), Math.sin(a) * (rr - s.len)); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); ctx.stroke();
      }
      ctx.restore();
    });
    var g = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.5);
    g.addColorStop(0, hexA(C[2], 0.5)); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R * 0.5, 0, 6.283); ctx.fill();
    ctx.restore();
  }

  /* ---- Embers: ROAR 26 ---- */
  function drawEmbers() {
    var g = ctx.createLinearGradient(0, H, 0, H * 0.3);
    g.addColorStop(0, hexA(C[2], 0.3)); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    parts.forEach(function (p) {
      p.y -= p.v; p.sw += 0.02; p.x += Math.sin(p.sw) * 0.5 + (mouse.x - 0.5) * 0.6;
      if (p.y < -10) Object.assign(p, ember(false));
      var al = p.a * Math.min(1, p.y / (H * 0.4) + 0.2);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fillStyle = hexA(p.hue, al); ctx.shadowColor = p.hue; ctx.shadowBlur = 10; ctx.fill();
    });
    ctx.shadowBlur = 0;
  }

  /* ---- Butterflies: Samanala Sankalana ---- */
  function drawFlies() {
    parts.forEach(function (b) {
      b.x += b.vx + Math.sin(t * 0.8 + b.ph) * 0.4 + (mouse.x - 0.5) * 0.4; b.y += b.vy;
      if (b.y < -40) { b.y = H + 40; b.x = rnd(0, W); }
      if (b.x < -40) b.x = W + 40; if (b.x > W + 40) b.x = -40;
      var flap = Math.abs(Math.sin(t * 6 * (b.sp * 10) + b.ph));
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot + Math.sin(t + b.ph) * 0.2);
      ctx.fillStyle = hexA(b.c, b.a);
      [-1, 1].forEach(function (side) {
        ctx.save(); ctx.scale(side * (0.25 + flap * 0.75), 1);
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.bezierCurveTo(b.s * 0.9, -b.s * 0.9, b.s * 1.4, -b.s * 0.1, 0, b.s * 0.1);
        ctx.bezierCurveTo(b.s * 1.1, b.s * 0.3, b.s * 0.9, b.s * 1.0, 0, b.s * 0.15); ctx.fill(); ctx.restore();
      });
      ctx.fillStyle = hexA("#ffffff", 0.7); ctx.fillRect(-0.8, -b.s * 0.1, 1.6, b.s * 0.55);
      ctx.restore();
    });
  }

  var draw = { ripples: drawRipples, track: drawTrack, rings: drawRings, embers: drawEmbers, butterflies: drawFlies }[mode] || function () {};

  function frame() {
    if (!running) return;
    mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
    t += 0.016;
    ctx.clearRect(0, 0, W, H);
    draw();
    requestAnimationFrame(frame);
  }

  size();
  if (reduce) { draw(); return; }
  /* Pause when the hero is off-screen to save battery */
  new IntersectionObserver(function (en) {
    var vis = en[0].isIntersecting;
    if (vis && !running) { running = true; requestAnimationFrame(frame); } else if (!vis) running = false;
  }).observe(canvas);
  requestAnimationFrame(frame);
})();
