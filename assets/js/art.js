/* Generated artwork: every picture on the site is drawn from a bit of maths. */
(function () {
  "use strict";

  var INK = "242,241,236";
  var ACCENT = "255,90,31";
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Seeded random numbers so each tile always looks the same
  function rng(seed) {
    var a = (seed * 2654435761) >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gauss(r) {
    var u = 1 - r(), v = r();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  function c(rgb, a) { return "rgba(" + rgb + "," + a + ")"; }

  function setup(canvas) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx: ctx, w: w, h: h };
  }

  // Faint HUD grid behind every drawing
  function grid(ctx, w, h, step) {
    ctx.strokeStyle = c(INK, 0.05);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (var x = step; x < w; x += step) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, h); }
    for (var y = step; y < h; y += step) { ctx.moveTo(0, y + 0.5); ctx.lineTo(w, y + 0.5); }
    ctx.stroke();
  }
  function line(ctx, pts, color, width) {
    ctx.strokeStyle = color; ctx.lineWidth = width || 1.2;
    ctx.beginPath();
    for (var i = 0; i < pts.length; i++) i ? ctx.lineTo(pts[i][0], pts[i][1]) : ctx.moveTo(pts[i][0], pts[i][1]);
    ctx.stroke();
  }
  function label(ctx, text, x, y, align) {
    ctx.font = "10px 'JetBrains Mono', monospace";
    ctx.fillStyle = c(INK, 0.38);
    ctx.textAlign = align || "left";
    ctx.fillText(text, x, y);
  }
  // Normal CDF (Abramowitz–Stegun)
  function N(x) {
    var t = 1 / (1 + 0.2316419 * Math.abs(x));
    var d = 0.3989423 * Math.exp(-x * x / 2);
    var p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return x > 0 ? 1 - p : p;
  }

  var ART = {
    // Hawkes process: each event bumps the intensity, which then decays
    spikes: function (ctx, w, h, r) {
      grid(ctx, w, h, 40);
      var mu = 0.6, alpha = 0.75, beta = 1.4, T = 40, t = 0, events = [];
      while (t < T) {
        var lamBar = mu; for (var i = 0; i < events.length; i++) lamBar += alpha * Math.exp(-beta * (t - events[i]));
        t += -Math.log(1 - r()) / lamBar;
        var lam = mu; for (i = 0; i < events.length; i++) lam += alpha * Math.exp(-beta * (t - events[i]));
        if (t < T && r() <= lam / lamBar) events.push(t);
      }
      var base = h * 0.64, top = h * 0.14, maxL = 0, pts = [], n = 600;
      var vals = [];
      for (var k = 0; k <= n; k++) {
        var s = (k / n) * T, L = mu;
        for (i = 0; i < events.length && events[i] <= s; i++) L += alpha * Math.exp(-beta * (s - events[i]));
        vals.push(L); if (L > maxL) maxL = L;
      }
      for (k = 0; k <= n; k++) pts.push([(k / n) * w, base - (vals[k] / maxL) * (base - top)]);
      // filled area
      ctx.fillStyle = c(INK, 0.06);
      ctx.beginPath(); ctx.moveTo(0, base);
      pts.forEach(function (p) { ctx.lineTo(p[0], p[1]); });
      ctx.lineTo(w, base); ctx.closePath(); ctx.fill();
      line(ctx, pts, c(INK, 0.85), 1.4);
      // event ticks
      ctx.strokeStyle = c(ACCENT, 0.9); ctx.lineWidth = 1.5; ctx.beginPath();
      events.forEach(function (e) { var x = (e / T) * w; ctx.moveTo(x, base + 8); ctx.lineTo(x, base + 22); });
      ctx.stroke();
      line(ctx, [[0, base + 0.5], [w, base + 0.5]], c(INK, 0.2), 1);
      label(ctx, "λ(t) = μ + Σ α e^{-β(t−tᵢ)}", w - 18, 30, "right");
      label(ctx, "n* = α/β ≈ " + (alpha / beta).toFixed(2), w - 18, 46, "right");
    },

    // Call payoff and Black–Scholes prices for shrinking maturities
    payoff: function (ctx, w, h) {
      grid(ctx, w, h, 32);
      var K = 100, sig = 0.3, Smin = 50, Smax = 150, maxV = 50;
      var X = function (S) { return ((S - Smin) / (Smax - Smin)) * w; };
      var Y = function (V) { return h * 0.72 - (V / maxV) * h * 0.55; };
      [2, 1, 0.5, 0.25, 0.1].forEach(function (T, j) {
        var pts = [];
        for (var S = Smin; S <= Smax; S += 1) {
          var d1 = (Math.log(S / K) + 0.5 * sig * sig * T) / (sig * Math.sqrt(T));
          var V = S * N(d1) - K * N(d1 - sig * Math.sqrt(T));
          pts.push([X(S), Y(V)]);
        }
        line(ctx, pts, c(INK, 0.18 + j * 0.13), 1.2);
      });
      line(ctx, [[X(Smin), Y(0)], [X(K), Y(0)], [X(Smax), Y(Smax - K)]], c(ACCENT, 0.95), 1.6);
      line(ctx, [[X(K), Y(0) + 6], [X(K), Y(0) + 14]], c(INK, 0.4), 1);
      label(ctx, "K", X(K), Y(0) + 26, "center");
      label(ctx, "C = S N(d₁) − K e^{−rT} N(d₂)", w - 18, 30, "right");
    },

    // Ornstein–Uhlenbeck paths pulled back to the mean
    meanrev: function (ctx, w, h, r) {
      grid(ctx, w, h, 32);
      var theta = 2.2, sigma = 0.55, dt = 0.01, steps = 300, mid = h * 0.45, sc = h * 0.18;
      line(ctx, [[0, mid], [w, mid]], c(INK, 0.25), 1);
      for (var p = 0; p < 14; p++) {
        var x = (r() - 0.5) * 4.4, pts = [];
        for (var i = 0; i <= steps; i++) {
          pts.push([(i / steps) * w, mid - x * sc]);
          x += -theta * x * dt + sigma * Math.sqrt(dt) * gauss(r);
        }
        line(ctx, pts, p === 0 ? c(ACCENT, 0.95) : c(INK, 0.22), p === 0 ? 1.6 : 1);
      }
      label(ctx, "dX = θ(μ − X)dt + σ dW", w - 18, 30, "right");
      label(ctx, "μ", 12, mid - 6);
    },

    // Two clouds of transactions and a decision boundary
    scatter: function (ctx, w, h, r) {
      grid(ctx, w, h, 32);
      for (var i = 0; i < 260; i++) {
        var fraud = r() < 0.16;
        var x = fraud ? w * (0.68 + gauss(r) * 0.09) : w * (0.36 + gauss(r) * 0.15);
        var y = fraud ? h * (0.3 + gauss(r) * 0.08) : h * (0.55 + gauss(r) * 0.13);
        ctx.fillStyle = fraud ? c(ACCENT, 0.9) : c(INK, 0.4);
        ctx.beginPath(); ctx.arc(x, y, fraud ? 2.4 : 1.8, 0, 7); ctx.fill();
      }
      ctx.setLineDash([4, 5]);
      line(ctx, [[w * 0.44, 0], [w * 0.66, h * 0.72]], c(INK, 0.6), 1.2);
      ctx.setLineDash([]);
      label(ctx, "flag if P(fraud | x) > c / (c + L)", w - 18, 30, "right");
    },

    // Half-hourly power prices with evening peaks
    bars: function (ctx, w, h, r) {
      grid(ctx, w, h, 32);
      var n = 96, bw = w / n, base = h * 0.8;
      for (var i = 0; i < n; i++) {
        var hr = (i % 48) / 2;
        var shape = 0.35 + 0.25 * Math.exp(-Math.pow((hr - 8) / 2, 2)) + 0.55 * Math.exp(-Math.pow((hr - 18) / 1.6, 2));
        var v = shape * (0.85 + r() * 0.3);
        var spike = r() < 0.03;
        if (spike) v *= 1.6;
        var bh = Math.min(v, 1.25) * h * 0.5;
        ctx.fillStyle = spike ? c(ACCENT, 0.9) : c(INK, 0.16 + shape * 0.35);
        ctx.fillRect(i * bw + 1, base - bh, Math.max(bw - 2, 1), bh);
      }
      label(ctx, "£/MWh · half-hourly", w - 18, 30, "right");
    },

    // 1D heat equation: a hot spike spreading out over time
    heat: function (ctx, w, h) {
      grid(ctx, w, h, 32);
      var base = h * 0.75, amp = h * 0.55;
      [0.004, 0.012, 0.03, 0.07, 0.15].forEach(function (t, j) {
        var pts = [], peak = 1 / Math.sqrt(4 * Math.PI * 0.004);
        for (var i = 0; i <= 300; i++) {
          var x = i / 300 - 0.5, u = 0;
          [-0.18, 0.2].forEach(function (x0, k) {
            u += (k ? 0.7 : 1) * Math.exp(-Math.pow(x - x0, 2) / (4 * t)) / Math.sqrt(4 * Math.PI * t);
          });
          pts.push([(i / 300) * w, base - (u / peak) * amp]);
        }
        line(ctx, pts, j === 0 ? c(ACCENT, 0.95) : c(INK, 0.75 - j * 0.12), j === 0 ? 1.6 : 1.2);
      });
      line(ctx, [[0, base + 0.5], [w, base + 0.5]], c(INK, 0.2), 1);
      label(ctx, "∂u/∂t = α ∂²u/∂x²", w - 18, 30, "right");
    },

    // Rain of mental-maths questions
    digits: function (ctx, w, h, r) {
      ctx.font = "13px 'JetBrains Mono', monospace";
      ctx.textAlign = "left";
      var ops = ["+", "−", "×", "÷"];
      for (var y = 28; y < h; y += 26) {
        for (var x = 14 - r() * 60; x < w; x += 92 + r() * 30) {
          var a = 2 + Math.floor(r() * 98), b = 2 + Math.floor(r() * 12), o = ops[Math.floor(r() * 4)];
          var hot = r() < 0.05;
          ctx.fillStyle = hot ? c(ACCENT, 0.95) : c(INK, 0.06 + r() * 0.22);
          ctx.fillText(a + " " + o + " " + b, x, y);
        }
      }
    },

    // Coupon collector: distinct stickers vs packs bought
    stairs: function (ctx, w, h, r) {
      grid(ctx, w, h, 32);
      var n = 120, maxPacks = 1000, base = h * 0.72, top = h * 0.16;
      var X = function (k) { return (k / maxPacks) * w; };
      var Y = function (d) { return base - (d / n) * (base - top); };
      for (var p = 0; p < 6; p++) {
        var got = {}, d = 0, pts = [[X(0), Y(0)]];
        for (var k = 1; k <= maxPacks; k++) {
          var s = Math.floor(r() * n);
          if (!got[s]) { got[s] = 1; pts.push([X(k), Y(d)]); d++; pts.push([X(k), Y(d)]); }
        }
        pts.push([X(maxPacks), Y(d)]);
        line(ctx, pts, p === 0 ? c(ACCENT, 0.95) : c(INK, 0.28), p === 0 ? 1.5 : 1);
      }
      var H = 0; for (var i = 1; i <= n; i++) H += 1 / i;
      var E = n * H;
      ctx.setLineDash([3, 5]);
      line(ctx, [[X(E), top - 10], [X(E), base]], c(INK, 0.55), 1);
      ctx.setLineDash([]);
      label(ctx, "E[T] = n·Hₙ ≈ " + Math.round(E) + " packs", X(E) - 8, top + 4, "right");
    },

    // Wireframe volatility surface (smile across maturities)
    surface: function (ctx, w, h) {
      var rows = 14, cols = 28, cx = w * 0.5, cy = h * 0.62;
      function P(i, j) {
        var k = j / (cols - 1) - 0.5, T = i / (rows - 1);
        var vol = 0.2 + 0.55 * k * k / (0.25 + T) - 0.12 * k;
        var x = cx + (k * 0.95 - (T - 0.5) * 0.28) * w;
        var y = cy + (T - 0.5) * h * 0.42 - vol * h * 0.9 + 0.1 * h;
        return [x, y];
      }
      for (var i = 0; i < rows; i++) {
        var pts = [];
        for (var j = 0; j < cols; j++) pts.push(P(i, j));
        line(ctx, pts, i === 0 ? c(ACCENT, 0.9) : c(INK, 0.16 + 0.4 * (i / rows)), i === 0 ? 1.4 : 1);
      }
      for (j = 0; j < cols; j += 2) {
        var col = [];
        for (i = 0; i < rows; i++) col.push(P(i, j));
        line(ctx, col, c(INK, 0.14), 1);
      }
      label(ctx, "σ(K, T)", w - 18, 30, "right");
    }
  };

  function drawAll() {
    var els = document.querySelectorAll("canvas.art");
    for (var i = 0; i < els.length; i++) {
      var el = els[i], fn = ART[el.getAttribute("data-art")] || ART.surface;
      var s = setup(el);
      if (s.w && s.h) fn(s.ctx, s.w, s.h, rng(parseInt(el.getAttribute("data-seed"), 10) || 1));
    }
  }

  // ───────── Hero: live heat diffusion on a dot matrix ─────────
  function hero() {
    var canvas = document.querySelector(".hero-canvas");
    if (!canvas) return;
    var hud = document.querySelector("[data-hud-time]");
    var S = 14, ctx, W, H, cols, rowsN, u, v, t = 0, last = 0, nextDrop = 0, r = rng(7);
    var mouse = null;

    function resize() {
      var s = setup(canvas);
      ctx = s.ctx; W = s.w; H = s.h;
      cols = Math.ceil(W / S) + 1; rowsN = Math.ceil(H / S) + 1;
      u = new Float32Array(cols * rowsN); v = new Float32Array(cols * rowsN);
      for (var k = 0; k < Math.max(8, Math.round(cols * rowsN / 450)); k++) drop();
      for (k = 0; k < 40; k++) step(); // let it settle a little
    }
    function drop(x, y, amt) {
      var cx = x != null ? x : Math.floor(r() * cols), cy = y != null ? y : Math.floor(r() * rowsN);
      var a = amt || (1.6 + r() * 1.8), rad = 4;
      for (var dy = -rad; dy <= rad; dy++) for (var dx = -rad; dx <= rad; dx++) {
        var X = cx + dx, Y = cy + dy;
        if (X < 0 || Y < 0 || X >= cols || Y >= rowsN) continue;
        u[Y * cols + X] += a * Math.exp(-(dx * dx + dy * dy) / 5);
      }
    }
    function step() {
      var alpha = 0.12;
      for (var y = 0; y < rowsN; y++) for (var x = 0; x < cols; x++) {
        var i = y * cols + x, c0 = u[i];
        var l = x > 0 ? u[i - 1] : c0, rr = x < cols - 1 ? u[i + 1] : c0;
        var up = y > 0 ? u[i - cols] : c0, dn = y < rowsN - 1 ? u[i + cols] : c0;
        v[i] = (c0 + alpha * (l + rr + up + dn - 4 * c0)) * 0.9985;
      }
      var tmp = u; u = v; v = tmp;
    }
    function render() {
      ctx.clearRect(0, 0, W, H);
      for (var y = 0; y < rowsN; y++) for (var x = 0; x < cols; x++) {
        var val = Math.min(u[y * cols + x], 1.4);
        var px = x * S, py = y * S;
        if (val < 0.03) {
          ctx.fillStyle = "rgba(" + INK + ",0.13)";
          ctx.fillRect(px - 0.5, py - 0.5, 1, 1);
          continue;
        }
        var rad = 0.8 + val * 2.4;
        ctx.fillStyle = val > 0.75 ? "rgba(" + ACCENT + "," + Math.min(0.35 + val * 0.4, 0.95) + ")"
                                    : "rgba(" + INK + "," + (0.18 + val * 0.6) + ")";
        ctx.beginPath(); ctx.arc(px, py, rad, 0, 6.283); ctx.fill();
      }
    }
    function loop(ts) {
      if (!last) last = ts;
      var dtms = Math.min(ts - last, 50); last = ts;
      t += dtms / 1000;
      if (t > nextDrop) { drop(); nextDrop = t + 0.5 + r() * 0.9; }
      if (mouse) drop(mouse[0], mouse[1], 0.12);
      step();
      render();
      if (hud) hud.textContent = "t = " + t.toFixed(2);
      if (visible) requestAnimationFrame(loop); else running = false;
    }

    var visible = true, running = false;
    function start() { if (!running && !reduced) { running = true; last = 0; requestAnimationFrame(loop); } }
    resize(); render();
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting; if (visible) start();
      }).observe(canvas);
    }
    start();
    var panel = canvas.parentElement;
    panel.addEventListener("pointermove", function (e) {
      var b = canvas.getBoundingClientRect();
      mouse = [Math.round((e.clientX - b.left) / S), Math.round((e.clientY - b.top) / S)];
    });
    panel.addEventListener("pointerleave", function () { mouse = null; });
    var rt;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { resize(); render(); }, 150); });
  }

  function init() {
    drawAll();
    hero();
    var rt;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(drawAll, 150); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawAll);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
