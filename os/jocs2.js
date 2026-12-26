/* Meh OS · més jocs: Meh Corre, Blocs de sucre, Memòria dolça i La paraula d'en Meh */
(() => {
  'use strict';
  const { el, pref, desa, so, vibra, registra } = MehOS;
  const LLETRA = '"Helvetica Neue", Helvetica, Arial, "Meh Helvetica", sans-serif';
  const imatge = src => { const i = new Image(); i.src = src; return i; };

  /* ================= MEH CORRE =================
     En Meh corre pel bosc de fantasia. Salta les pedres i les branques i menja creps. */
  registra({
    id: 'mehcorre', nom: 'Meh Corre', icona: 'icones/mehcorre.svg',
    obre(cos) {
      const W = 360, H = 220, TERRA = 180;
      const canvas = el('canvas', { width: W, height: H, 'aria-label': 'Meh Corre: toca per saltar' }), ctx = canvas.getContext('2d');
      const corre = [imatge('il/meh-corre-1.webp'), imatge('il/meh-corre-2.webp')], IMG = { pedra: imatge('il/pedra.webp'), branca: imatge('il/branca.webp'), crep: imatge('il/crep.webp') };
      const llest = i => i.complete && i.naturalWidth;
      const marcador = el('div', { class: 'marcador' });
      let y, vy, obstacles, creps, vel, punts, viu, comencat, temps, raf = 0, ultim = 0, frase = '';
      const reinicia = () => { y = TERRA; vy = 0; obstacles = []; creps = []; vel = 3.2; punts = 0; viu = true; comencat = false; temps = 0; frase = ''; };
      const salta = () => {
        if (!viu) { reinicia(); return; }
        comencat = true;
        if (y >= TERRA - 0.5) { vy = -9.2; so(660, 0.06, 'square', 0.04); }
      };
      const pas = dt => {
        if (!viu || !comencat) return;
        temps += dt; vel = 3.2 + temps / 9000; punts += vel * dt / 60;
        vy += 0.5 * dt / 16; y = Math.min(TERRA, y + vy * dt / 16); if (y >= TERRA) vy = 0;
        const ara = performance.now();
        if (!obstacles.length || obstacles[obstacles.length - 1].x < W - 150 - Math.random() * 160) {
          const tipus = Math.random() < 0.6 ? 'pedra' : 'branca';
          obstacles.push({ x: W + 20, w: tipus === 'pedra' ? 24 : 22, h: tipus === 'pedra' ? 22 : 34, tipus });
        }
        if (Math.random() < 0.012) creps.push({ x: W + 10, y: TERRA - 40 - Math.random() * 50 });
        obstacles.forEach(o => { o.x -= vel * dt / 16; }); creps.forEach(c => { c.x -= vel * dt / 16; });
        obstacles = obstacles.filter(o => o.x > -40); creps = creps.filter(c => c.x > -20 && !c.menjat);
        const mx = 40, mw = 34, my = y - 32;
        for (const o of obstacles) if (mx + mw - 8 > o.x && mx + 8 < o.x + o.w && y > TERRA - o.h + 4) {
          viu = false; frase = 'Hòstima!'; vibra(200); so(140, 0.4, 'sawtooth', 0.05);
          const p = Math.floor(punts); if (p > (pref.recordMehCorre || 0)) { pref.recordMehCorre = p; desa(); }
        }
        for (const c of creps) if (Math.abs(c.x - (mx + mw / 2)) < 22 && Math.abs(c.y - (my + 16)) < 26) { c.menjat = true; punts += 15; frase = 'Crep!'; ultim = ara; so(1200, 0.08, 'triangle', 0.05); }
        if (frase && frase !== 'Hòstima!' && ara - ultim > 900) frase = '';
      };
      const dibuixa = () => {
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8fd3ff'); g.addColorStop(1, '#fde8f2'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        // arbres de caramel del fons
        for (let i = 0; i < 6; i++) { const x = ((i * 90 - temps * 0.02) % (W + 90) + W + 90) % (W + 90) - 45; ctx.fillStyle = '#c17d11'; ctx.fillRect(x + 18, 120, 8, 60); ctx.fillStyle = ['#f57900', '#ef2929', '#ad7fa8'][i % 3]; ctx.beginPath(); ctx.arc(x + 22, 110, 24, 0, 7); ctx.fill(); }
        ctx.fillStyle = '#73d216'; ctx.fillRect(0, TERRA, W, H - TERRA); ctx.fillStyle = '#4e9a06'; ctx.fillRect(0, TERRA, W, 4);
        obstacles.forEach(o => { const im = IMG[o.tipus]; if (llest(im)) ctx.drawImage(im, o.x - 3, TERRA - o.h - 3, o.w + 6, o.h + 6); else { ctx.fillStyle = o.tipus === 'pedra' ? '#888a85' : '#8f5902'; ctx.fillRect(o.x, TERRA - o.h, o.w, o.h); } });
        creps.forEach(c => { if (llest(IMG.crep)) ctx.drawImage(IMG.crep, c.x - 16, c.y - 10, 32, 20); else { ctx.fillStyle = '#e9b96e'; ctx.beginPath(); ctx.ellipse(c.x, c.y, 13, 8, 0, 0, 7); ctx.fill(); } });
        const my = y - 34;
        const sp = corre[viu && comencat && y >= TERRA - .5 ? Math.floor(temps / 130) % 2 : 1]; if (llest(sp)) ctx.drawImage(sp, 34, my - 8, 46, 46); else { ctx.fillStyle = '#c17d11'; ctx.fillRect(40, my, 34, 34); }
        if (frase) { ctx.fillStyle = '#fff'; ctx.strokeStyle = '#2e3436'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(70, my - 30, 86, 24, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2e3436'; ctx.font = `bold 14px ${LLETRA}`; ctx.textAlign = 'center'; ctx.fillText(frase, 113, my - 13); }
        ctx.textAlign = 'center'; ctx.fillStyle = '#2e3436';
        if (!comencat && viu) { ctx.font = `bold 18px ${LLETRA}`; ctx.fillText('Toca per saltar', W / 2, 60); ctx.font = `13px ${LLETRA}`; ctx.fillText('Salta les pedres i les branques. Menja creps!', W / 2, 82); }
        if (!viu) { ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(0, 50, W, 70); ctx.fillStyle = '#2e3436'; ctx.font = `bold 22px ${LLETRA}`; ctx.fillText('Fi de la cursa', W / 2, 80); ctx.font = `13px ${LLETRA}`; ctx.fillText('Toca per tornar a córrer', W / 2, 104); }
        marcador.textContent = `Punts: ${Math.floor(punts)} · Rècord: ${pref.recordMehCorre || 0}`;
      };
      let abans = performance.now();
      const bucle = ara => { const dt = Math.min(40, ara - abans); abans = ara; pas(dt); dibuixa(); raf = requestAnimationFrame(bucle); };
      canvas.addEventListener('pointerdown', e => { e.preventDefault(); salta(); });
      canvas.classList.add('pantalla'); cos.append(el('div', { class: 'joc-simple' }, marcador, canvas, el('button', { type: 'button', class: 'boto gran', text: 'Salta', onclick: salta })));
      reinicia(); raf = requestAnimationFrame(bucle);
      return {
        tanca() { cancelAnimationFrame(raf); },
        tecla(e) { if ([' ', 'Enter', 'ArrowUp', '5', '2'].includes(e.key)) { salta(); return true; } return false; },
        menu: [['Torna a començar', 'icones/mehcorre.svg', reinicia]],
      };
    },
  });

  /* ================= BLOCS DE SUCRE =================
     Peces de sucre que cauen: fes línies senceres perquè desapareguin. */
  registra({
    id: 'blocs', nom: 'Blocs de sucre', icona: 'icones/blocs.svg',
    obre(cos) {
      const C = 10, F = 20, M = 16;
      const canvas = el('canvas', { width: C * M, height: F * M, 'aria-label': 'Blocs de sucre' }), ctx = canvas.getContext('2d');
      const seg = el('canvas', { width: 64, height: 64, 'aria-label': 'Peça següent' }), sctx = seg.getContext('2d');
      const info = el('div', { class: 'blocs-info' });
      const PECES = [
        { c: '#ef2929', f: [[1, 1, 1, 1]] }, { c: '#fce94f', f: [[1, 1], [1, 1]] }, { c: '#ad7fa8', f: [[0, 1, 0], [1, 1, 1]] },
        { c: '#73d216', f: [[0, 1, 1], [1, 1, 0]] }, { c: '#f57900', f: [[1, 1, 0], [0, 1, 1]] }, { c: '#729fcf', f: [[1, 0, 0], [1, 1, 1]] }, { c: '#e9b96e', f: [[0, 0, 1], [1, 1, 1]] },
      ];
      let tauler, peca, propera, x, yy, punts, linies, nivell, viu, interval, pausa;
      const nova = () => JSON.parse(JSON.stringify(PECES[Math.floor(Math.random() * PECES.length)]));
      const xoca = (f, px, py) => f.some((r, j) => r.some((v, i) => v && (px + i < 0 || px + i >= C || py + j >= F || (py + j >= 0 && tauler[py + j][px + i]))));
      const gira = f => f[0].map((_, i) => f.map(r => r[i]).reverse());
      const entra = () => { peca = propera || nova(); propera = nova(); x = Math.floor((C - peca.f[0].length) / 2); yy = -1; if (xoca(peca.f, x, yy + 1)) { viu = false; so(150, 0.5, 'sawtooth', 0.05); vibra(200); if (punts > (pref.recordBlocs || 0)) { pref.recordBlocs = punts; desa(); } } };
      const reinicia = () => { tauler = Array.from({ length: F }, () => Array(C).fill(null)); punts = 0; linies = 0; nivell = 1; viu = true; pausa = false; propera = null; entra(); posaVelocitat(); dibuixa(); };
      const fixa = () => {
        peca.f.forEach((r, j) => r.forEach((v, i) => { if (v && yy + j >= 0) tauler[yy + j][x + i] = peca.c; }));
        let fetes = 0; for (let j = F - 1; j >= 0; j--) if (tauler[j].every(Boolean)) { tauler.splice(j, 1); tauler.unshift(Array(C).fill(null)); fetes++; j++; }
        if (fetes) { punts += [0, 40, 100, 300, 1200][fetes] * nivell; linies += fetes; so(900 + fetes * 200, 0.12, 'triangle', 0.05); const n = 1 + Math.floor(linies / 8); if (n !== nivell) { nivell = n; posaVelocitat(); } } else so(300, 0.03, 'square', 0.03);
        entra();
      };
      const baixa = () => { if (!viu || pausa) return; if (!xoca(peca.f, x, yy + 1)) yy++; else fixa(); dibuixa(); };
      const mou = d => { if (viu && !pausa && !xoca(peca.f, x + d, yy)) { x += d; dibuixa(); } };
      const roda = () => { if (!viu || pausa) return; const g = gira(peca.f); for (const d of [0, -1, 1, -2, 2]) if (!xoca(g, x + d, yy)) { peca.f = g; x += d; break; } dibuixa(); };
      const cau = () => { if (!viu || pausa) return; while (!xoca(peca.f, x, yy + 1)) { yy++; punts += 2; } fixa(); dibuixa(); };
      const posaVelocitat = () => { clearInterval(interval); interval = setInterval(baixa, Math.max(90, 650 - (nivell - 1) * 60)); };
      const quadre = (g, px, py, c, m) => { g.fillStyle = c; g.fillRect(px * m, py * m, m, m); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(px * m, py * m, m, 3); g.strokeStyle = 'rgba(0,0,0,.35)'; g.strokeRect(px * m + .5, py * m + .5, m - 1, m - 1); };
      const dibuixa = () => {
        ctx.fillStyle = '#2e3436'; ctx.fillRect(0, 0, C * M, F * M);
        tauler.forEach((r, j) => r.forEach((c, i) => c && quadre(ctx, i, j, c, M)));
        if (viu) peca.f.forEach((r, j) => r.forEach((v, i) => v && yy + j >= 0 && quadre(ctx, x + i, yy + j, peca.c, M)));
        sctx.clearRect(0, 0, 64, 64); propera.f.forEach((r, j) => r.forEach((v, i) => v && quadre(sctx, i + 0.5, j + 0.5, propera.c, 14)));
        if (!viu || pausa) { ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(0, F * M / 2 - 34, C * M, 68); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = `bold 18px ${LLETRA}`; ctx.fillText(pausa ? 'Pausa' : 'Fi del joc', C * M / 2, F * M / 2 - 4); ctx.font = `12px ${LLETRA}`; ctx.fillText(pausa ? 'Toca per continuar' : 'Toca per tornar-hi', C * M / 2, F * M / 2 + 18); }
        info.innerHTML = ''; info.append(el('b', { text: 'Següent' }), seg, el('span', { text: `Punts ${punts}` }), el('span', { text: `Línies ${linies}` }), el('span', { text: `Nivell ${nivell}` }), el('span', { text: `Rècord ${pref.recordBlocs || 0}` }));
      };
      const b = (t, l, f) => el('button', { type: 'button', text: t, 'aria-label': l, onclick: f });
      canvas.addEventListener('pointerdown', () => { if (!viu) reinicia(); else if (pausa) { pausa = false; dibuixa(); } else roda(); });
      cos.append(el('div', { class: 'blocs' }, el('div', { class: 'blocs-joc' }, canvas, info), el('div', { class: 'fletxes blocs-tecles' }, b('◀', 'esquerra', () => mou(-1)), b('⟳', 'gira', roda), b('▶', 'dreta', () => mou(1)), b('▼', 'baixa', baixa), b('⤓', 'deixa caure', cau))));
      reinicia();
      return {
        tanca() { clearInterval(interval); },
        tecla(e) {
          const k = e.key;
          if (k === 'ArrowLeft' || k === '4') mou(-1); else if (k === 'ArrowRight' || k === '6') mou(1); else if (k === 'ArrowUp' || k === '2' || k === '5') roda(); else if (k === 'ArrowDown' || k === '8') baixa(); else if (k === ' ' || k === '0') cau();
          else if (k === 'Enter') { if (!viu) reinicia(); else { pausa = !pausa; dibuixa(); } } else return false;
          return true;
        },
        menu: [['Torna a començar', 'icones/blocs.svg', reinicia], ['Pausa', 'icones/rellotge.svg', () => { pausa = !pausa; dibuixa(); }]],
      };
    },
  });

  /* ================= MEMÒRIA DOLÇA =================
     Gira les cartes i troba les parelles de les postres d'en Dolçet. */
  registra({
    id: 'memoria', nom: 'Memòria dolça', icona: 'icones/memoria.svg',
    obre(cos) {
      const DOLCOS = [['postre-1', 'flam'], ['postre-2', 'magdalena'], ['postre-3', 'pasta'], ['postre-4', 'galeta'], ['postre-5', 'pastís'], ['postre-6', 'xocolata'], ['postre-7', 'caramel'], ['postre-8', 'dònut']];
      const graella = el('div', { class: 'memoria', role: 'grid' });
      const info = el('div', { class: 'marcador' });
      let cartes, girades, parelles, intents, bloc, inici;
      const reinicia = () => {
        cartes = [...DOLCOS, ...DOLCOS].map((d, i) => ({ d, id: i })).sort(() => Math.random() - 0.5);
        girades = []; parelles = 0; intents = 0; bloc = false; inici = Date.now(); pinta();
      };
      const pinta = () => {
        graella.innerHTML = '';
        cartes.forEach((c, i) => {
          const vista = c.feta || girades.includes(i);
          graella.append(el('button', { type: 'button', class: 'carta' + (vista ? ' girada' : '') + (c.feta ? ' feta' : ''), 'aria-label': vista ? c.d[1] : 'carta girada', onclick: () => gira(i) }, vista ? el('img', { src: `il/${c.d[0]}.webp`, alt: '' }) : null));
        });
        const rec = pref.recordMemoria;
        info.textContent = parelles === DOLCOS.length ? `Ho has aconseguit en ${intents} intents!${rec === intents ? ' Nou rècord!' : ''}` : `Parelles: ${parelles}/${DOLCOS.length} · Intents: ${intents}${rec ? ` · Rècord: ${rec}` : ''}`;
      };
      const gira = i => {
        if (bloc || cartes[i].feta || girades.includes(i)) return;
        girades.push(i); so(800, 0.04, 'triangle', 0.04); pinta();
        if (girades.length === 2) {
          intents++;
          const [a, b] = girades;
          if (cartes[a].d[0] === cartes[b].d[0]) { cartes[a].feta = cartes[b].feta = true; girades = []; parelles++; so(1300, 0.1, 'triangle', 0.05);
            if (parelles === DOLCOS.length) MehOS.guanyaJoc && MehOS.guanyaJoc();
            if (parelles === DOLCOS.length && (!pref.recordMemoria || intents < pref.recordMemoria)) { pref.recordMemoria = intents; desa(); }
            pinta();
          } else { bloc = true; pinta(); setTimeout(() => { girades = []; bloc = false; pinta(); }, 800); }
        }
      };
      cos.append(el('div', { class: 'joc-simple' }, el('p', { class: 'text-joc', text: 'En Dolçet ha barrejat les postres. Troba les parelles!' }), info, graella));
      reinicia();
      return { menu: [['Torna a començar', 'icones/memoria.svg', reinicia]] };
    },
  });

  /* ================= LA PARAULA D'EN MEH =================
     Endevina la paraula lletra a lletra. Cada error, en Meh es menja un tros de crep. */
  registra({
    id: 'paraula', nom: 'La paraula d\u2019en Meh', icona: 'icones/paraula.svg',
    obre(cos) {
      const PARAULES = ['CREP', 'XOCOLATA', 'CANYELLA', 'ARMADILLO', 'MUNTANYA', 'BOSC', 'CABRA', 'PASTIS', 'MAGDALENA', 'CARAMEL', 'GALETA', 'LASANYA', 'TOMATA', 'MALDIVES', 'FILOSOFIA', 'ROBOT', 'MAQUINA', 'BOGERIA', 'TUNEL', 'CONILLA', 'PASTISSER', 'ESMORZAR', 'XARAMPIO', 'GERMANOR', 'PAPALLONA', 'MAGRANA', 'FORMATGE', 'TARONJA', 'CIRERA', 'MARACUJA', 'ESQUIROL', 'PREGUNTA', 'GRANOTA', 'CARGOL', 'MONESTIR', 'RIERA', 'BICICLETA', 'VAIXELL', 'ESTRELLA', 'NUVOL'];
      const LLETRES = 'ABCÇDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
      const MAX = 6;
      const dibuix = el('canvas', { width: 160, height: 120, 'aria-label': 'El crep d\u2019en Meh' }), ctx = dibuix.getContext('2d');
      const meh = imatge('il/meh-menja-crep.webp'); meh.onload = () => { if (paraula) pinta(); };
      const paraulaEl = el('div', { class: 'paraula-lletres', 'aria-live': 'polite' });
      const missatge = el('p', { class: 'text-joc' });
      const teclat = el('div', { class: 'paraula-teclat' });
      let paraula, provades, errors, acabat;
      const reinicia = () => { paraula = PARAULES[Math.floor(Math.random() * PARAULES.length)]; provades = new Set(); errors = 0; acabat = false; missatge.textContent = 'Tria una lletra. Cada error, en Meh es menja un tros del crep.'; pinta(); };
      const pinta = () => {
        paraulaEl.innerHTML = '';
        [...paraula].forEach(l => paraulaEl.append(el('span', { text: provades.has(l) || acabat ? l : '' })));
        teclat.innerHTML = '';
        LLETRES.forEach(l => teclat.append(el('button', { type: 'button', text: l, disabled: provades.has(l) || acabat, class: provades.has(l) ? (paraula.includes(l) ? 'be' : 'malament') : '', onclick: () => prova(l) })));
        ctx.clearRect(0, 0, 160, 120);
        // el crep, cada cop més petit
        const queda = 1 - errors / MAX;
        if (queda > 0) { ctx.fillStyle = '#e9b96e'; ctx.beginPath(); ctx.moveTo(110, 60); ctx.arc(110, 60, 38, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * queda); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#8f5902'; ctx.lineWidth = 2; ctx.stroke(); }
        if (meh.complete && meh.naturalWidth) ctx.drawImage(meh, 0, 30, 74, 64);
      };
      const prova = l => {
        if (acabat || provades.has(l)) return;
        provades.add(l);
        if (paraula.includes(l)) { so(1100, 0.06, 'triangle', 0.04); if ([...paraula].every(x => provades.has(x))) { acabat = true; missatge.textContent = 'Molt bé! En Meh diu: «Míwing!»'; MehOS.guanyaJoc && MehOS.guanyaJoc(); pref.paraulesEncertades = (pref.paraulesEncertades || 0) + 1; desa(); so(1500, 0.2, 'triangle', 0.05); } }
        else { errors++; so(220, 0.12, 'sawtooth', 0.04); vibra(60); missatge.textContent = errors < MAX ? `En Meh diu: «${['Crep!', 'Meh.', 'Pa de pessic.', 'Lasanya amb tomata.', 'Llaneta?'][errors % 5]}» (li queden ${MAX - errors} trossos)` : `En Meh s'ha menjat tot el crep. «Hòstima!» La paraula era ${paraula}.`; if (errors >= MAX) acabat = true; }
        pinta();
      };
      const nova = el('button', { type: 'button', class: 'boto', text: 'Paraula nova', onclick: reinicia });
      cos.append(el('div', { class: 'joc-simple paraula' }, dibuix, paraulaEl, missatge, teclat, nova));
      reinicia();
      return {
        tecla(e) { const l = e.key.toUpperCase(); if (LLETRES.includes(l)) { prova(l); return true; } if (e.key === 'Enter' && acabat) { reinicia(); return true; } return false; },
        menu: [['Paraula nova', 'icones/paraula.svg', reinicia]],
      };
    },
  });
})();
