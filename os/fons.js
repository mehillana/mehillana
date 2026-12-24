/* Meh OS · fons de pantalla generats per l'ordinador
   Es dibuixen al moment, a la mida exacta de la pantalla. Alguns es mouen (fons animats, com els d'Android 2). */
(() => {
  'use strict';
  const rnd = s => () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  const TIPUS = {
    ones: {
      nom: 'Ones', anima: true,
      dibuixa(c, w, h, t, llavor) {
        const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#02110a'); g.addColorStop(1, '#0b2a12'); c.fillStyle = g; c.fillRect(0, 0, w, h);
        const r = rnd(llavor);
        for (let i = 0; i < 14; i++) {
          const fase = r() * 6.28, amp = h * (0.03 + r() * 0.07), y0 = h * (0.45 + i * 0.035), freq = 1.5 + r() * 2, vel = 0.15 + r() * 0.35;
          c.beginPath();
          for (let x = 0; x <= w; x += 8) c.lineTo(x, y0 + Math.sin(x / w * freq * 6.28 + fase + t * vel) * amp + Math.sin(x / w * 3 + t * vel * .7) * amp * .5);
          c.strokeStyle = `hsla(${88 + i * 3}, 85%, ${45 + i * 2}%, ${0.18 + i * 0.03})`; c.lineWidth = 1.5 + i * 0.25; c.stroke();
        }
      },
    },
    galaxia: {
      nom: 'Galàxia', anima: true,
      dibuixa(c, w, h, t, llavor) {
        c.fillStyle = '#030312'; c.fillRect(0, 0, w, h);
        const r = rnd(llavor), cx = w / 2, cy = h * 0.42, R = Math.max(w, h) * 0.55;
        const neb = c.createRadialGradient(cx, cy, 0, cx, cy, R * 0.5); neb.addColorStop(0, 'rgba(160,110,255,.45)'); neb.addColorStop(.4, 'rgba(60,40,140,.2)'); neb.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = neb; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 900; i++) {
          const braç = i % 3, d = Math.pow(r(), 1.6) * R, a = braç * 2.094 + d / R * 5 + (r() - .5) * .6 + t * 0.03 * (1 - d / R * .5);
          const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.55, mida = r() * 1.6 + 0.3;
          c.fillStyle = `hsla(${200 + r() * 80}, 80%, ${70 + r() * 30}%, ${0.4 + r() * 0.6})`; c.fillRect(x, y, mida, mida);
        }
        for (let i = 0; i < 120; i++) { const x = r() * w, y = r() * h, b = .3 + .7 * Math.abs(Math.sin(t * (0.5 + r()) + i)); c.fillStyle = `rgba(255,255,255,${b})`; c.fillRect(x, y, 1.4, 1.4); }
      },
    },
    poligons: {
      nom: 'Polígons', anima: false,
      dibuixa(c, w, h, t, llavor) {
        const r = rnd(llavor), mida = Math.max(60, Math.min(w, h) / 6), cols = Math.ceil(w / mida) + 2, files = Math.ceil(h / mida) + 2, p = [];
        const to = 90 + r() * 140;
        for (let y = 0; y < files; y++) { p[y] = []; for (let x = 0; x < cols; x++) p[y][x] = [(x - .5 + (r() - .5) * .8) * mida, (y - .5 + (r() - .5) * .8) * mida]; }
        const tri = (a, b, d) => {
          const my = (a[1] + b[1] + d[1]) / 3 / h, mx = (a[0] + b[0] + d[0]) / 3 / w;
          c.fillStyle = `hsl(${to + mx * 40 - my * 30}, ${45 + r() * 20}%, ${10 + (1 - my) * 22 + r() * 8}%)`;
          c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.closePath(); c.fill(); c.strokeStyle = c.fillStyle; c.stroke();
        };
        for (let y = 0; y < files - 1; y++) for (let x = 0; x < cols - 1; x++) { tri(p[y][x], p[y][x + 1], p[y + 1][x]); tri(p[y][x + 1], p[y + 1][x + 1], p[y + 1][x]); }
      },
    },
    aurora: {
      nom: 'Aurora', anima: true,
      dibuixa(c, w, h, t, llavor) {
        c.fillStyle = '#020a14'; c.fillRect(0, 0, w, h);
        const r = rnd(llavor);
        c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 5; i++) {
          const x = w * (0.2 + 0.6 * ((Math.sin(t * 0.13 + i * 1.7 + r() * 6) + 1) / 2)), y = h * (0.25 + 0.3 * ((Math.cos(t * 0.11 + i * 2.3) + 1) / 2)), R = Math.max(w, h) * (0.35 + r() * 0.2);
          const g = c.createRadialGradient(x, y, 0, x, y, R), hue = [140, 170, 280, 200, 110][i];
          g.addColorStop(0, `hsla(${hue}, 90%, 55%, .32)`); g.addColorStop(1, 'hsla(0,0%,0%,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
        }
        c.globalCompositeOperation = 'source-over';
        const terra = c.createLinearGradient(0, h * .8, 0, h); terra.addColorStop(0, 'rgba(0,0,0,0)'); terra.addColorStop(1, '#000'); c.fillStyle = terra; c.fillRect(0, h * .8, w, h * .2);
      },
    },
    quadricula: {
      nom: 'Circuit', anima: true,
      dibuixa(c, w, h, t, llavor) {
        c.fillStyle = '#0a0f0a'; c.fillRect(0, 0, w, h);
        const r = rnd(llavor), pas = 28;
        c.strokeStyle = 'rgba(120,200,40,.10)'; c.lineWidth = 1;
        for (let x = 0; x < w; x += pas) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
        for (let y = 0; y < h; y += pas) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
        for (let i = 0; i < 40; i++) {
          let x = Math.floor(r() * w / pas) * pas, y = Math.floor(r() * h / pas) * pas; const n = 4 + Math.floor(r() * 8), fase = r() * 6.28;
          c.beginPath(); c.moveTo(x, y);
          for (let k = 0; k < n; k++) { r() < .5 ? x += pas * (r() < .5 ? -1 : 1) : y += pas * (r() < .5 ? -1 : 1); c.lineTo(x, y); }
          c.strokeStyle = `rgba(150,230,60,${0.15 + 0.45 * (Math.sin(t * 1.2 + fase) + 1) / 2})`; c.lineWidth = 2; c.stroke();
          c.fillStyle = '#9be35a'; c.fillRect(x - 2, y - 2, 4, 4);
        }
      },
    },
  };

  let canvas = null, ctx = null, actual = null, llavor = 1, raf = null, ultim = 0, pausa = false;
  function mida() {
    if (!canvas) return;
    const d = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(canvas.clientWidth * d); canvas.height = Math.round(canvas.clientHeight * d);
    ctx.setTransform(d, 0, 0, d, 0, 0); dibuixa(performance.now());
  }
  function dibuixa(ara) {
    if (!actual) return;
    TIPUS[actual].dibuixa(ctx, canvas.clientWidth, canvas.clientHeight, ara / 1000, llavor);
  }
  function bucle(ara) {
    raf = requestAnimationFrame(bucle);
    if (pausa || document.hidden || ara - ultim < 33) return;
    ultim = ara; dibuixa(ara);
  }
  window.MehFons = {
    TIPUS,
    posa(id, s) {
      cancelAnimationFrame(raf); raf = null;
      const capa = document.querySelector('.fons');
      if (!TIPUS[id]) { actual = null; if (canvas) { canvas.remove(); canvas = null; } return; }
      if (!canvas) { canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true'); canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; capa.append(canvas); ctx = canvas.getContext('2d'); }
      actual = id; llavor = s || 1; mida();
      if (TIPUS[id].anima && !matchMedia('(prefers-reduced-motion: reduce)').matches) raf = requestAnimationFrame(bucle);
    },
    pausa(v) { pausa = v; },
    miniatura(id, s, w = 120, h = 194) {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      TIPUS[id].dibuixa(c.getContext('2d'), w, h, 3, s || 1); return c.toDataURL();
    },
  };
  window.addEventListener('resize', () => { clearTimeout(window._mehMida); window._mehMida = setTimeout(mida, 150); });
})();
