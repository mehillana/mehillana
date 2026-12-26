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

    bosc: {
      nom: 'Bosc de fantasia', anima: false,
      dibuixa(c, w, h, t, llavor) {
        const r = rnd(llavor), g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffd6e8'); g.addColorStop(.55, '#bfe6ff'); g.addColorStop(1, '#bfe6ff'); c.fillStyle = g; c.fillRect(0, 0, w, h);
        c.fillStyle = '#fff6c2'; c.beginPath(); c.arc(w * .78, h * .16, Math.min(w, h) * .09, 0, 7); c.fill();
        // la muntanya Dolçuda, de xocolata amb neu de sucre
        c.fillStyle = '#7b4a2a'; c.beginPath(); c.moveTo(-10, h * .62); c.lineTo(w * .35, h * .28); c.lineTo(w * .7, h * .62); c.closePath(); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(w * .35, h * .28); c.lineTo(w * .28, h * .36); c.lineTo(w * .32, h * .345); c.lineTo(w * .35, h * .37); c.lineTo(w * .385, h * .345); c.lineTo(w * .42, h * .36); c.closePath(); c.fill();
        c.fillStyle = '#a0603a'; c.beginPath(); c.moveTo(w * .4, h * .62); c.lineTo(w * .8, h * .35); c.lineTo(w + 10, h * .62); c.closePath(); c.fill();
        c.fillStyle = '#8ae234'; c.fillRect(0, h * .6, w, h * .4);
        for (let i = 0; i < 60; i++) { c.fillStyle = ['#ef2929', '#fce94f', '#ad7fa8', '#fff'][i % 4]; c.beginPath(); c.arc(r() * w, h * (.64 + r() * .36), 2 + r() * 2.5, 0, 7); c.fill(); }
        for (let i = 0; i < 7; i++) {
          const x = (i + .3 + r() * .4) / 7 * w, y = h * (.6 + r() * .25), m = Math.min(w, h) * (.05 + r() * .04);
          c.fillStyle = '#fff'; c.fillRect(x - m * .12, y - m * 1.6, m * .24, m * 1.6);
          c.strokeStyle = '#ef2929'; c.lineWidth = m * .08; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(x - m * .12, y - m * (.2 + k * .4)); c.lineTo(x + m * .12, y - m * (.4 + k * .4)); c.stroke(); }
          c.fillStyle = ['#f57900', '#ef2929', '#ad7fa8', '#73d216'][i % 4]; c.beginPath(); c.arc(x, y - m * 1.9, m * .9, 0, 7); c.fill();
          c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(x - m * .3, y - m * 2.2, m * .3, 0, 7); c.fill();
        }
      },
    },
    pluja: {
      nom: 'Pluja', anima: true,
      dibuixa(c, w, h, t, llavor) {
        const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1b2733'); g.addColorStop(1, '#3a4a5a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
        const r = rnd(llavor); c.strokeStyle = 'rgba(190,215,240,.45)'; c.lineWidth = 1.2;
        for (let i = 0; i < 220; i++) { const x = r() * (w + 100) - 50, v = 300 + r() * 400, l = 10 + r() * 14, y = ((r() * h + t * v) % (h + 40)) - 20; c.beginPath(); c.moveTo(x, y); c.lineTo(x - l * .25, y + l); c.stroke(); }
        for (let i = 0; i < 14; i++) { const x = r() * w, f = ((t * .8 + r() * 3) % 1.5) / 1.5; c.strokeStyle = `rgba(200,225,250,${.5 * (1 - f)})`; c.beginPath(); c.ellipse(x, h * (.85 + r() * .13), 3 + f * 18, (3 + f * 18) * .3, 0, 0, 7); c.stroke(); }
      },
    },
    mar: {
      nom: 'Mar', anima: true,
      dibuixa(c, w, h, t, llavor) {
        const g = c.createLinearGradient(0, 0, 0, h * .45); g.addColorStop(0, '#5aa9e6'); g.addColorStop(1, '#cfe9ff'); c.fillStyle = g; c.fillRect(0, 0, w, h);
        c.fillStyle = '#fff8d0'; c.beginPath(); c.arc(w * .25, h * .18, Math.min(w, h) * .07, 0, 7); c.fill();
        for (let i = 0; i < 9; i++) {
          const y0 = h * (.42 + i * .065); c.beginPath(); c.moveTo(0, h);
          for (let x = 0; x <= w; x += 6) c.lineTo(x, y0 + Math.sin(x / (40 + i * 8) + t * (.6 + i * .12) + i) * (3 + i * 1.4));
          c.lineTo(w, h); c.closePath(); c.fillStyle = `hsl(${200 + i * 2}, 70%, ${55 - i * 4.5}%)`; c.fill();
        }
      },
    },
    posta: {
      nom: 'Posta de sol', anima: false,
      dibuixa(c, w, h, t, llavor) {
        const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2b1055'); g.addColorStop(.45, '#d53369'); g.addColorStop(.7, '#ffb347'); g.addColorStop(1, '#2b1055'); c.fillStyle = g; c.fillRect(0, 0, w, h);
        const R = Math.min(w, h) * .22, cy = h * .62; c.fillStyle = '#ffe259'; c.beginPath(); c.arc(w / 2, cy, R, Math.PI, 0); c.fill();
        c.fillStyle = '#2b1055'; for (let i = 0; i < 6; i++) c.fillRect(w / 2 - R, cy - R * .1 - i * R * .17, R * 2, R * (.02 + i * .012));
        c.fillStyle = '#1a0a33'; c.fillRect(0, cy, w, h - cy);
        c.strokeStyle = 'rgba(255,90,180,.55)'; c.lineWidth = 1;
        for (let i = 1; i < 14; i++) { const y = cy + Math.pow(i / 14, 2) * (h - cy); c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
        for (let i = -10; i <= 10; i++) { c.beginPath(); c.moveTo(w / 2 + i * 12, cy); c.lineTo(w / 2 + i * w * .18, h); c.stroke(); }
      },
    },
    bombolles: {
      nom: 'Bombolles', anima: true,
      dibuixa(c, w, h, t, llavor) {
        const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0f3057'); g.addColorStop(1, '#00587a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
        const r = rnd(llavor);
        for (let i = 0; i < 45; i++) {
          const m = 4 + r() * 22, v = 15 + r() * 40, x = r() * w + Math.sin(t * (.5 + r()) + i) * 12, y = h + m - ((r() * h + t * v) % (h + m * 2));
          c.strokeStyle = 'rgba(200,240,255,.5)'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, m, 0, 7); c.stroke();
          c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(x - m * .35, y - m * .35, m * .22, 0, 7); c.fill();
        }
      },
    },
    mosaic: {
      nom: 'Mosaic', anima: false,
      dibuixa(c, w, h, t, llavor) {
        const r = rnd(llavor), m = 34, to = r() * 360; c.fillStyle = `hsl(${to}, 45%, 18%)`; c.fillRect(0, 0, w, h);
        c.lineWidth = 5; c.lineCap = 'round';
        for (let y = 0; y < h + m; y += m) for (let x = 0; x < w + m; x += m) {
          c.strokeStyle = `hsl(${to + r() * 60}, 70%, ${50 + r() * 15}%)`; c.beginPath();
          if (r() < .5) { c.arc(x, y, m / 2, 0, Math.PI / 2); c.moveTo(x + m, y + m / 2); c.arc(x + m, y + m, m / 2, -Math.PI / 2, Math.PI, true); }
          else { c.arc(x + m, y, m / 2, Math.PI / 2, Math.PI); c.moveTo(x + m / 2, y + m); c.arc(x, y + m, m / 2, 0, -Math.PI / 2, true); }
          c.stroke();
        }
      },
    },
    neu: {
      nom: 'Neu', anima: true,
      dibuixa(c, w, h, t, llavor) {
        const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b1d3a'); g.addColorStop(1, '#4a6a94'); c.fillStyle = g; c.fillRect(0, 0, w, h);
        c.fillStyle = '#e8f0fa'; c.beginPath(); c.moveTo(0, h * .86); for (let x = 0; x <= w; x += 20) c.lineTo(x, h * .86 + Math.sin(x / 70) * 10); c.lineTo(w, h); c.lineTo(0, h); c.fill();
        const r = rnd(llavor);
        for (let i = 0; i < 160; i++) { const m = .8 + r() * 2.6, v = 20 + m * 18, x = (r() * w + Math.sin(t * .7 + i) * 20 + w) % w, y = (r() * h + t * v) % h; c.fillStyle = `rgba(255,255,255,${.5 + m / 6})`; c.beginPath(); c.arc(x, y, m, 0, 7); c.fill(); }
      },
    },
    estels: {
      nom: 'Constel·lacions', anima: true,
      dibuixa(c, w, h, t, llavor) {
        c.fillStyle = '#05070f'; c.fillRect(0, 0, w, h);
        const r = rnd(llavor), p = Array.from({ length: 60 }, () => [r() * w, r() * h, r()]);
        c.strokeStyle = 'rgba(140,170,255,.18)'; c.lineWidth = 1;
        p.forEach((a, i) => p.slice(i + 1).forEach(b => { const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d < Math.min(w, h) * .14) { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } }));
        p.forEach((a, i) => { const b = .5 + .5 * Math.sin(t * (1 + a[2]) + i); c.fillStyle = `rgba(220,230,255,${.4 + .6 * b})`; c.beginPath(); c.arc(a[0], a[1], 1 + a[2] * 1.8, 0, 7); c.fill(); });
      },
    },
    ratlles: {
      nom: 'Ratlles retro', anima: false,
      dibuixa(c, w, h, t, llavor) {
        const r = rnd(llavor), pal = [['#f4e4c1', '#e8a33d', '#d9622b', '#8c2f39', '#2e2e3a'], ['#edf6f9', '#83c5be', '#006d77', '#e29578', '#ffddd2'], ['#264653', '#2a9d8f', '#e9c46a', '#f4a261', '#e76f51']][Math.floor(r() * 3)];
        c.fillStyle = pal[0]; c.fillRect(0, 0, w, h);
        c.save(); c.translate(w / 2, h / 2); c.rotate(-.5);
        const m = Math.hypot(w, h) * .08; for (let i = 1; i < 5; i++) { c.fillStyle = pal[i]; c.fillRect(-w * 2, (i - 2.5) * m * 1.05, w * 4, m); }
        c.restore();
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
