/* ============================================================
   UTILITIES
   ============================================================ */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));
const prefersReduced = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

document.documentElement.classList.remove("no-js");
document.documentElement.classList.add("js");

function animateOnView(el, cb, duration = 1200) {
  if (!el) return;
  if (prefersReduced) {
    cb(1);
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        (function tick(now) {
          const t = clamp((now - start) / duration, 0, 1);
          cb(t);
          if (t < 1) requestAnimationFrame(tick);
        })(performance.now());
      });
    },
    { threshold: 0.25 },
  );

  io.observe(el);
}

/* ============================================================
   1. NAVIGATION
   ============================================================ */
(function navigation() {
  const nav = $("#nav");
  const toggle = $("#navToggle");
  const links = $("#navLinks");

  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("nav--open");
    toggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("is-locked", open);
  });

  $$("a", links).forEach((a) => {
    a.addEventListener("click", () => {
      nav.classList.remove("nav--open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("is-locked");
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("nav--open")) {
      nav.classList.remove("nav--open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("is-locked");
    }
  });
})();

/* ============================================================
   2. SCROLL REVEAL
   ============================================================ */
(function reveal() {
  const els = $$(".reveal");
  if (!els.length) return;

  if (prefersReduced) {
    els.forEach((e) => e.classList.add("in"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -50px 0px" },
  );

  els.forEach((el) => io.observe(el));
})();

/* ============================================================
   3. COUNTERS
   ============================================================ */
(function counters() {
  $$("[data-count]").forEach((el) => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const prefix = el.dataset.prefix || "";
    const decimals = parseInt(el.dataset.decimals || "0", 10);

    animateOnView(
      el,
      (t) => {
        const value = target * easeOutExpo(t);
        el.textContent =
          prefix +
          value.toLocaleString("en-US", {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
          }) +
          suffix;
      },
      1700,
    );
  });
})();

/* ============================================================
   4. HERO — 3D ROTATING LINE CHART
   ============================================================ */
(function heroChart() {
  const canvas = $("#heroCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let W = 0,
    H = 0,
    DPR = 1;
  let visible = true;
  let rafId = null;
  let tpx = 0,
    tpy = 0,
    px = 0,
    py = 0;

  const N = 30;
  const DATA = [];
  for (let i = 0; i < N; i++) {
    DATA.push(
      0.32 +
        Math.sin(i * 0.42) * 0.09 +
        Math.sin(i * 0.88 + 1.2) * 0.05 +
        (i / N) * 0.55,
    );
  }

  const CHART_W = 3.0;
  const CHART_H = 1.4;
  const CAM_DIST = 6;

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    W = Math.max(1, rect.width);
    H = Math.max(1, rect.height);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function draw(now) {
    if (!visible) return;
    ctx.clearRect(0, 0, W, H);

    const time = now;

    px += (tpx - px) * 0.06;
    py += (tpy - py) * 0.06;

    const rotY = Math.sin(time * 0.0004) * 0.62 + px * 0.35;

    const cx = W * 0.5;
    const cy = H * 0.54;
    const focal = Math.min(W, H) * 1.55;

    /* Soft glow behind chart */
    const glow = ctx.createRadialGradient(
      cx,
      cy,
      0,
      cx,
      cy,
      Math.min(W, H) * 0.55,
    );
    glow.addColorStop(0, "rgba(232, 194, 90, 0.14)");
    glow.addColorStop(0.5, "rgba(91, 140, 255, 0.06)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    const cosR = Math.cos(rotY),
      sinR = Math.sin(rotY);

    function project(x, y, z) {
      const x1 = x * cosR + z * sinR;
      const z1 = -x * sinR + z * cosR;
      const y1 = y;

      const persp = CAM_DIST / (CAM_DIST - z1);
      return {
        x: cx + (focal * x1 * persp) / CAM_DIST,
        y: cy - (focal * y1 * persp) / CAM_DIST,
        z: z1,
      };
    }

    /* Horizontal grid lines */
    const gridLevels = 5;
    for (let g = 0; g <= gridLevels; g++) {
      const gy = -CHART_H * 0.5 + (g / gridLevels) * CHART_H;
      ctx.beginPath();
      for (let i = 0; i < N; i++) {
        const t = i / (N - 1);
        const x = (t - 0.5) * CHART_W;
        const p = project(x, gy, 0);
        i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.03 + 0.02 * (g / gridLevels)})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    /* Vertical grid lines (every 5 points) */
    for (let i = 0; i < N; i += 5) {
      const t = i / (N - 1);
      const x = (t - 0.5) * CHART_W;
      ctx.beginPath();
      const top = project(x, CHART_H * 0.5, 0);
      const bot = project(x, -CHART_H * 0.5, 0);
      ctx.moveTo(top.x, top.y);
      ctx.lineTo(bot.x, bot.y);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.025)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    /* Compute projected data points */
    const pts = [];
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1);
      const x = (t - 0.5) * CHART_W;
      const y = DATA[i] * CHART_H - CHART_H * 0.5;
      pts.push({ ...project(x, y, 0), data: DATA[i] });
    }

    /* Area fill (from line down to base) */
    ctx.beginPath();
    const baseLine = pts.map((p, i) => {
      const t = i / (N - 1);
      const x = (t - 0.5) * CHART_W;
      return project(x, -CHART_H * 0.5, 0);
    });

    ctx.moveTo(pts[0].x, pts[0].y);
    pts.forEach((p) => ctx.lineTo(p.x, p.y));
    baseLine.reverse().forEach((p) => ctx.lineTo(p.x, p.y));
    ctx.closePath();

    const fillGrad = ctx.createLinearGradient(
      cx - focal * 0.4,
      cy - focal * 0.1,
      cx + focal * 0.4,
      cy + focal * 0.3,
    );
    fillGrad.addColorStop(0, "rgba(232, 194, 90, 0.32)");
    fillGrad.addColorStop(0.6, "rgba(232, 194, 90, 0.08)");
    fillGrad.addColorStop(1, "rgba(232, 194, 90, 0)");
    ctx.fillStyle = fillGrad;
    ctx.fill();

    /* Base line */
    ctx.beginPath();
    baseLine.forEach((p, i) =>
      i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y),
    );
    ctx.strokeStyle = "rgba(232, 194, 90, 0.35)";
    ctx.lineWidth = 1;
    ctx.stroke();

    /* Main line */
    ctx.beginPath();
    pts.forEach((p, i) =>
      i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y),
    );
    ctx.strokeStyle = "#E8C25A";
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.shadowColor = "rgba(232, 194, 90, 0.85)";
    ctx.shadowBlur = 16;
    ctx.stroke();
    ctx.shadowBlur = 0;

    /* Data dots */
    pts.forEach((p, i) => {
      if (i % 3 !== 0) return;
      const isLast = i === N - 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, isLast ? 6 : 3.2, 0, Math.PI * 2);
      ctx.fillStyle = "#E8C25A";
      ctx.shadowColor = "rgba(232, 194, 90, 0.95)";
      ctx.shadowBlur = isLast ? 24 : 10;
      ctx.fill();
      ctx.shadowBlur = 0;

      if (isLast) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 12, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(232, 194, 90, 0.4)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    });

    /* Floating particles */
    for (let i = 0; i < 26; i++) {
      const seed = i * 12.9898;
      const fx = (Math.sin(seed) * 0.5 + 0.5) * W;
      const fy =
        ((Math.cos(seed * 1.7) * 0.5 + 0.5) * H +
          time * 0.008 * (1 + (i % 3))) %
        H;
      const a = 0.06 + (i % 4) * 0.03;
      ctx.fillStyle = `rgba(232, 194, 90, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 0.8 + (i % 2) * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }

    rafId = requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener("resize", () => {
    cancelAnimationFrame(rafId);
    resize();
    rafId = requestAnimationFrame(draw);
  });

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        visible = entry.isIntersecting;
        if (visible) {
          cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(draw);
        } else {
          cancelAnimationFrame(rafId);
        }
      });
    },
    { threshold: 0.02 },
  );
  io.observe(canvas);

  window.addEventListener(
    "pointermove",
    (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = (e.clientX - rect.left) / rect.width;
      const my = (e.clientY - rect.top) / rect.height;
      tpx = (mx - 0.5) * 1.2;
      tpy = (my - 0.5) * 1.2;
    },
    { passive: true },
  );

  rafId = requestAnimationFrame(draw);
})();

/* ============================================================
   5. SIDEBAR (mobile drawer)
   ============================================================ */
(function sidebar() {
  const sidebar = $("#sidebar");
  const scrim = $("#sidebarScrim");
  const toggle = $("#sidebarToggle");
  const close = $("#sidebarClose");
  if (!sidebar || !scrim || !toggle) return;

  function open() {
    sidebar.classList.add("is-open");
    scrim.classList.add("is-active");
    toggle.setAttribute("aria-expanded", "true");
    document.body.classList.add("is-locked");
  }

  function close_() {
    sidebar.classList.remove("is-open");
    scrim.classList.remove("is-active");
    toggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("is-locked");
  }

  toggle.addEventListener("click", () => {
    sidebar.classList.contains("is-open") ? close_() : open();
  });

  if (close) close.addEventListener("click", close_);
  scrim.addEventListener("click", close_);

  $$(".sidebar__item", sidebar).forEach((item) => {
    item.addEventListener("click", () => {
      if (window.matchMedia("(max-width: 999px)").matches) close_();
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && sidebar.classList.contains("is-open")) close_();
  });
})();

/* ============================================================
   6. CANVAS CHART ENGINE
   ============================================================ */
function setupCanvas(canvas) {
  const ctx = canvas.getContext("2d");
  let w = 0,
    h = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  window.addEventListener("resize", () => {
    resize();
    draw(1);
  });

  let draw = () => {};

  return {
    ctx,
    get w() {
      return w;
    },
    get h() {
      return h;
    },
    resize,
    setDraw(fn) {
      draw = fn;
    },
    redraw(p = 1) {
      draw(p);
    },
  };
}

/* ---------- 6a. PORTFOLIO AREA CHART ---------- */
(function portfolioChart() {
  const canvas = $("#portfolioChart");
  if (!canvas) return;

  const c = setupCanvas(canvas);
  const ctx = c.ctx;

  const actual = [58, 64, 61, 72, 78, 74, 82, 88, 84, 92, 98, 104];
  const benchmark = [56, 60, 62, 66, 70, 72, 76, 80, 82, 86, 90, 94];

  function draw(progress = 1) {
    const w = c.w,
      h = c.h;
    const padL = 8,
      padR = 8,
      padT = 14,
      padB = 22;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    ctx.clearRect(0, 0, w, h);

    const max = Math.max(...actual, ...benchmark) * 1.14;
    const X = (i) => padL + (i / (actual.length - 1)) * plotW;
    const Y = (v) => padT + plotH - (v / max) * plotH;

    /* Grid */
    ctx.strokeStyle = "rgba(255,255,255,0.05)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padT + (i / 4) * plotH;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(padL, 0, plotW * progress + 2, h);
    ctx.clip();

    /* Benchmark dashed */
    ctx.beginPath();
    benchmark.forEach((v, i) => {
      const x = X(i),
        y = Y(v);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.strokeStyle = "rgba(91, 140, 255, 0.55)";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);

    /* Actual area fill */
    ctx.beginPath();
    ctx.moveTo(X(0), Y(actual[0]));
    actual.forEach((v, i) => ctx.lineTo(X(i), Y(v)));
    ctx.lineTo(X(actual.length - 1), padT + plotH);
    ctx.lineTo(X(0), padT + plotH);
    ctx.closePath();

    const fill = ctx.createLinearGradient(0, padT, 0, padT + plotH);
    fill.addColorStop(0, "rgba(232, 194, 90, 0.42)");
    fill.addColorStop(0.55, "rgba(232, 194, 90, 0.12)");
    fill.addColorStop(1, "rgba(232, 194, 90, 0)");
    ctx.fillStyle = fill;
    ctx.fill();

    /* Actual stroke */
    ctx.beginPath();
    actual.forEach((v, i) => {
      const x = X(i),
        y = Y(v);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.strokeStyle = "#E8C25A";
    ctx.lineWidth = 2.6;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.shadowColor = "rgba(232, 194, 90, 0.85)";
    ctx.shadowBlur = 14;
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.restore();

    /* End dot */
    if (progress > 0.98) {
      const lx = X(actual.length - 1);
      const ly = Y(actual[actual.length - 1]);
      ctx.beginPath();
      ctx.arc(lx, ly, 10, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(232, 194, 90, 0.18)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(lx, ly, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = "#E8C25A";
      ctx.shadowColor = "#E8C25A";
      ctx.shadowBlur = 18;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    /* X labels */
    ctx.fillStyle = "rgba(136, 148, 168, 0.62)";
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.textAlign = "center";
    ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"].forEach(
      (m, i) => {
        if (i % 2 === 0) ctx.fillText(m, X(i), h - 6);
      },
    );
  }

  c.setDraw(draw);
  draw(0);
  animateOnView(canvas, (t) => draw(easeOutCubic(t)), 1500);
})();

/* ---------- 6b. ALLOCATION DONUT ---------- */
(function allocationChart() {
  const canvas = $("#allocationChart");
  if (!canvas) return;

  const c = setupCanvas(canvas);
  const ctx = c.ctx;

  const segments = [
    { label: "Stocks", value: 58, color: "#E8C25A" },
    { label: "Bonds", value: 22, color: "#5B8CFF" },
    { label: "Cash", value: 12, color: "#3DFFB0" },
    { label: "Crypto", value: 8, color: "#FF5C6C" },
  ];
  const total = segments.reduce((s, x) => s + x.value, 0);

  function draw(progress = 1) {
    const w = c.w,
      h = c.h;
    ctx.clearRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.5;
    const radius = Math.min(w, h) * 0.38;
    const lineWidth = Math.min(w, h) * 0.2;

    /* Track */
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,255,255,0.05)";
    ctx.lineWidth = lineWidth;
    ctx.stroke();

    let start = -Math.PI / 2;

    segments.forEach((seg) => {
      const sweep = (seg.value / total) * Math.PI * 2 * progress;
      const end = start + sweep;

      ctx.beginPath();
      ctx.arc(cx, cy, radius, start, end);
      ctx.strokeStyle = seg.color;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = "butt";
      ctx.shadowColor = seg.color;
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;

      start = end;
    });

    /* Center text */
    ctx.fillStyle = "#EDF2FA";
    ctx.font = '600 17px "Fraunces", serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(Math.round(100 * progress) + "%", cx, cy - 4);

    ctx.fillStyle = "rgba(136, 148, 168, 0.78)";
    ctx.font = '700 9px "JetBrains Mono", monospace';
    ctx.fillText("ALLOCATED", cx, cy + 14);
  }

  c.setDraw(draw);
  draw(0);
  animateOnView(canvas, (t) => draw(easeOutCubic(t)), 1400);
})();

/* ============================================================
   7. TICKER — duplicate content
   ============================================================ */
(function ticker() {
  const track = $("#tickerTrack");
  if (!track) return;
  const original = track.innerHTML;
  track.innerHTML = original + original;
})();

/* ============================================================
   8. CONTACT FORM
   ============================================================ */
(function contactForm() {
  const form = $("#contactForm");
  const email = $("#email");
  const err = $("#emailErr");
  const success = $("#formSuccess");
  if (!form) return;

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function validate() {
    const value = email.value.trim();
    const valid = emailPattern.test(value);
    email.classList.toggle("invalid", !valid && value.length > 0);
    err.classList.toggle("show", !valid && value.length > 0);
    return valid;
  }

  email.addEventListener("input", () => {
    if (email.classList.contains("invalid")) validate();
  });
  email.addEventListener("blur", () => {
    if (email.value.trim().length > 0) validate();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const value = email.value.trim();

    if (!emailPattern.test(value)) {
      email.classList.add("invalid");
      err.classList.add("show");
      email.focus();
      return;
    }

    email.classList.remove("invalid");
    err.classList.remove("show");

    const btn = form.querySelector('button[type="submit"]');
    const original = btn.textContent;

    btn.disabled = true;
    btn.textContent = "Sending…";

    setTimeout(() => {
      btn.disabled = false;
      btn.textContent = original;
      form.reset();
      success.classList.add("show");
      setTimeout(() => success.classList.remove("show"), 6000);
    }, 900);
  });
})();

/* ============================================================
   9. SMOOTH ANCHOR FALLBACK
   ============================================================ */
(function smoothAnchors() {
  if ("scrollBehavior" in document.documentElement.style) return;

  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;

      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: "smooth" });
    });
  });
})();
