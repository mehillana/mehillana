/* Meh OS · jocs: Meh Kart i Detectiu Meh: a la cerca del kebab */
(() => {
  'use strict';
  const { el, pref, desa, so, vibra, toast, registra } = MehOS;

  /* ================= MEH KART ================= */
  registra({
    id: 'mehkart', nom: 'Meh Kart', icona: 'icones/mehkart.svg',
    obre(cos) {
      const canvas = el('canvas', { 'aria-label': 'Cursa de Meh Kart' }), ctx = canvas.getContext('2d');
      const ui = el('div', { class: 'kart-ui' });
      const tactil = el('div', { class: 'kart-tactil' });
      const caixa = el('div', { class: 'kart' }, canvas, ui, tactil);
      cos.append(caixa);
      // circuit: punts de control d'un circuit tancat (Sant Cugat imaginari)
      const CTRL = [[300, 1100], [300, 500], [520, 260], [900, 300], [1100, 560], [1450, 420], [1750, 520], [1780, 900], [1500, 1080], [1150, 980], [900, 1180], [560, 1260]];
      const AMPLE = 150, VOLTES = 3;
      const cr = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return [0, 1].map(i => .5 * ((2 * p1[i]) + (-p0[i] + p2[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t2 + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t3)); };
      const PUNTS = [];
      for (let i = 0; i < CTRL.length; i++) { const p = k => CTRL[(i + k + CTRL.length) % CTRL.length]; for (let t = 0; t < 1; t += 1 / 40) PUNTS.push(cr(p(-1), p(0), p(1), p(2), t)); }
      const NP = PUNTS.length;
      const TURBOS = [Math.floor(NP * .2), Math.floor(NP * .55), Math.floor(NP * .82)];
      const dist2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
      const mesProper = (pos, desde) => { let millor = desde, d = Infinity; for (let k = -30; k <= 30; k++) { const i = (desde + k + NP) % NP, dd = dist2(pos, PUNTS[i]); if (dd < d) { d = dd; millor = i; } } return [millor, Math.sqrt(d)]; };
      const ang0 = Math.atan2(PUNTS[1][1] - PUNTS[0][1], PUNTS[1][0] - PUNTS[0][0]);
      // en Meh i els seus amics
      const PILOTS = [['Meh', '#f57900', true], ['Llana', '#ad7fa8'], ['Tano', '#a3896b'], ['Rocky', '#555753'], ['Lola', '#f5a3c7'], ['Dolçet', '#73d216']];
      let karts, estat, compte, inici, final, raf, ultim = 0, tecles = {};
      function nova() {
        karts = PILOTS.map(([nom, color, jo], i) => {
          const fila = Math.floor(i / 2), costat = i % 2 ? 1 : -1, idx = (NP - 6 - fila * 8) % NP, p = PUNTS[idx];
          const nx = -Math.sin(ang0), ny = Math.cos(ang0);
          return { nom, color, jo: !!jo, x: p[0] + nx * costat * 35, y: p[1] + ny * costat * 35, a: ang0, v: 0, idx, volta: -1, prog: 0, acabat: 0, vmax: jo ? 0 : 7.2 + Math.random() * 1.2, turbo: 0 };
        });
        karts.forEach(k => { k.idx = mesProper([k.x, k.y], k.idx)[0]; });
        estat = 'compte'; compte = 3; inici = 0; final = null;
        const bip = () => { if (compte > 0) { so(660, .15, 'square', .05); compte--; setTimeout(bip, 800); } else { so(1320, .3, 'square', .05); estat = 'cursa'; inici = performance.now(); } };
        setTimeout(bip, 600); pintaUi();
      }
      const jo = () => karts.find(k => k.jo);
      function fisica(k, dt) {
        const [idx, d] = mesProper([k.x, k.y], k.idx);
        // voltes: es compta quan es passa per la línia de sortida
        if (k.idx > NP * .9 && idx < NP * .1) k.volta++;
        if (k.idx < NP * .1 && idx > NP * .9) k.volta--;
        k.idx = idx; k.prog = k.volta * NP + idx;
        const fora = d > AMPLE / 2;
        if (TURBOS.some(t => Math.abs(t - idx) < 3) && d < AMPLE / 2 && !k.turbo) { k.turbo = 50; if (k.jo) { so(1500, .2, 'sawtooth', .04); vibra(40); } }
        let acc = 0, gir = 0;
        if (k.jo) {
          if (estat !== 'cursa' || k.acabat) acc = -.2;
          else { acc = (tecles.amunt ? .22 : 0) - (tecles.avall ? .3 : 0); gir = (tecles.dreta ? 1 : 0) - (tecles.esquerra ? 1 : 0); }
        } else if (estat === 'cursa') {
          const obj = PUNTS[(idx + 14) % NP]; let da = Math.atan2(obj[1] - k.y, obj[0] - k.x) - k.a;
          while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
          gir = Math.max(-1, Math.min(1, da * 3)); acc = Math.abs(da) > .5 ? .05 : .2;
        }
        const vmax = (k.jo ? 8.4 : k.vmax) * (fora ? .45 : 1) * (k.turbo ? 1.5 : 1);
        k.v += acc * dt; if (k.turbo) { k.turbo -= dt; k.v += .3 * dt; if (k.turbo < 0) k.turbo = 0; }
        k.v *= Math.pow(fora ? .94 : .985, dt); k.v = Math.max(-2.5, Math.min(vmax, k.v));
        k.a += gir * .055 * dt * Math.min(1, Math.abs(k.v) / 3) * Math.sign(k.v || 1);
        k.x += Math.cos(k.a) * k.v * dt; k.y += Math.sin(k.a) * k.v * dt;
        if (!k.acabat && k.volta >= VOLTES) { k.acabat = performance.now(); if (k.jo) acaba(); }
      }
      function xocs() {
        for (let i = 0; i < karts.length; i++) for (let j = i + 1; j < karts.length; j++) {
          const a = karts[i], b = karts[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
          if (d > 0 && d < 34) { const e = (34 - d) / 2, ux = dx / d, uy = dy / d; a.x -= ux * e; a.y -= uy * e; b.x += ux * e; b.y += uy * e; a.v *= .96; b.v *= .96; if (a.jo || b.jo) so(200, .05, 'square', .03); }
        }
      }
      const posicio = k => [...karts].sort((x, y) => (y.acabat ? 1e9 - y.acabat : y.prog) - (x.acabat ? 1e9 - x.acabat : x.prog)).indexOf(k) + 1;
      const fmt = ms => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')},${Math.floor(ms / 100) % 10}`;
      function acaba() {
        estat = 'final'; const k = jo(), t = k.acabat - inici, pos = posicio(k);
        final = { pos, t }; if (!pref.recordKart || t < pref.recordKart) { pref.recordKart = t; desa(); final.record = true; }
        [523, 659, 784, 1047].forEach((f, i) => so(f, .2, 'triangle', .05, i * .15));
        pintaUi();
      }
      function pintaUi() {
        ui.innerHTML = '';
        if (estat === 'final') {
          ui.append(el('div', { class: 'kart-final' }, el('img', { src: 'il/mehkart.webp', alt: 'En Meh al seu kart', class: 'il-kart' }), el('h2', { text: final.pos === 1 ? 'Has guanyat! 🏆' : `Has quedat ${final.pos}a` }), el('p', { text: `Temps: ${fmt(final.t)}${final.record ? ' · rècord nou!' : ''}` }),
            el('button', { type: 'button', class: 'boto verd', text: 'Una altra cursa', onclick: nova })));
          setTimeout(() => { const b = ui.querySelector('button'); if (b) b.focus(); }, 30);
        }
      }
      function dibuixa() {
        const w = canvas.width = canvas.clientWidth * (window.devicePixelRatio > 1 ? 1.5 : 1), h = canvas.height = canvas.clientHeight * (window.devicePixelRatio > 1 ? 1.5 : 1);
        const k = jo(), esc = Math.min(w, h) / 620;
        ctx.save(); ctx.fillStyle = '#4e9a06'; ctx.fillRect(0, 0, w, h);
        ctx.translate(w / 2, h * .68); ctx.scale(esc, esc); ctx.rotate(-k.a - Math.PI / 2); ctx.translate(-k.x, -k.y);
        // gespa amb quadres
        ctx.fillStyle = '#5aa80c'; for (let x = -200; x < 2200; x += 160) for (let y = -200; y < 1600; y += 160) if (((x + y) / 160) % 2 === 0) ctx.fillRect(x, y, 160, 160);
        const camí = () => { ctx.beginPath(); PUNTS.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); };
        ctx.lineJoin = 'round'; camí(); ctx.lineWidth = AMPLE + 22; ctx.strokeStyle = '#eeeeec'; ctx.stroke();
        camí(); ctx.setLineDash([28, 28]); ctx.strokeStyle = '#cc0000'; ctx.stroke(); ctx.setLineDash([]);
        camí(); ctx.lineWidth = AMPLE; ctx.strokeStyle = '#555753'; ctx.stroke();
        camí(); ctx.lineWidth = 3; ctx.setLineDash([30, 40]); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.stroke(); ctx.setLineDash([]);
        // línia de sortida
        const p0 = PUNTS[0], nx = -Math.sin(ang0), ny = Math.cos(ang0);
        for (let i = -5; i < 5; i++) for (let j = 0; j < 2; j++) { ctx.fillStyle = (i + j) % 2 ? '#000' : '#fff'; ctx.save(); ctx.translate(p0[0] + nx * i * 15, p0[1] + ny * i * 15); ctx.rotate(ang0); ctx.fillRect(j * 15 - 15, 0, 15, 15); ctx.restore(); }
        // turbos
        TURBOS.forEach(t => { const p = PUNTS[t], a = Math.atan2(PUNTS[(t + 1) % NP][1] - p[1], PUNTS[(t + 1) % NP][0] - p[0]); ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(a); ctx.fillStyle = '#fce94f'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-30 + i * 22, -25); ctx.lineTo(-10 + i * 22, 0); ctx.lineTo(-30 + i * 22, 25); ctx.lineTo(-20 + i * 22, 25); ctx.lineTo(0 + i * 22, 0); ctx.lineTo(-20 + i * 22, -25); ctx.fill(); } ctx.restore(); });
        // arbres i el campanar
        [[700, 700], [1300, 760], [180, 260], [1900, 1250], [1050, 120], [600, 1450]].forEach(([x, y]) => { ctx.fillStyle = '#2c5d04'; ctx.beginPath(); ctx.arc(x, y, 55, 0, 7); ctx.fill(); ctx.fillStyle = '#4e9a06'; ctx.beginPath(); ctx.arc(x - 12, y - 12, 32, 0, 7); ctx.fill(); });
        ctx.fillStyle = '#c4a000'; ctx.fillRect(950, 640, 120, 120); ctx.fillStyle = '#8f5902'; ctx.fillRect(985, 675, 50, 50);
        // karts
        karts.forEach(c => {
          ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.a);
          ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(-20, -13, 44, 30);
          ctx.fillStyle = '#2e3436'; [[-16, -16], [10, -16], [-16, 11], [10, 11]].forEach(([x, y]) => ctx.fillRect(x, y, 12, 6));
          ctx.fillStyle = c.color; ctx.beginPath(); ctx.roundRect(-20, -12, 42, 24, 7); ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-2, 0, 8, 0, 7); ctx.fill(); ctx.stroke();
          if (c.turbo) { ctx.fillStyle = 'rgba(252,175,62,.9)'; ctx.beginPath(); ctx.moveTo(-22, -7); ctx.lineTo(-42 - Math.random() * 10, 0); ctx.lineTo(-22, 7); ctx.fill(); }
          ctx.restore();
          ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(k.a + Math.PI / 2); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4; ctx.font = 'bold 22px "Helvetica Neue", Helvetica, Arial, "Meh Helvetica", sans-serif'; ctx.textAlign = 'center'; ctx.strokeText(c.nom, 0, -26); ctx.fillText(c.nom, 0, -26); ctx.restore();
        });
        ctx.restore();
        // marcador
        const s = Math.max(1, w / 500);
        ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(8 * s, 8 * s, 150 * s, 62 * s); ctx.fillStyle = '#fff'; ctx.font = `bold ${16 * s}px "Helvetica Neue", Helvetica, Arial, "Meh Helvetica", sans-serif`; ctx.textAlign = 'left';
        ctx.fillText(`Volta ${Math.min(VOLTES, Math.max(1, k.volta + 1))}/${VOLTES}`, 16 * s, 30 * s); ctx.fillText(`Posició ${posicio(k)}/${karts.length}`, 16 * s, 52 * s);
        ctx.textAlign = 'right'; ctx.fillText(estat === 'cursa' ? fmt(performance.now() - inici) : '0:00,0', w - 12 * s, 30 * s);
        ctx.fillText(`${Math.round(Math.abs(k.v) * 14)} km/h`, w - 12 * s, 52 * s);
        if (estat === 'compte') { ctx.textAlign = 'center'; ctx.font = `bold ${90 * s}px "Helvetica Neue", Helvetica, Arial, "Meh Helvetica", sans-serif`; ctx.fillStyle = '#fce94f'; ctx.strokeStyle = '#000'; ctx.lineWidth = 6 * s; const t = compte ? String(compte) : 'JA!'; ctx.strokeText(t, w / 2, h * .4); ctx.fillText(t, w / 2, h * .4); }
      }
      function bucle(t) {
        raf = requestAnimationFrame(bucle);
        const dt = Math.min(3, (t - (ultim || t)) / 16.7); ultim = t;
        karts.forEach(k => fisica(k, dt)); xocs(); dibuixa();
      }
      const MAP = { ArrowUp: 'amunt', w: 'amunt', ArrowDown: 'avall', s: 'avall', ArrowLeft: 'esquerra', a: 'esquerra', ArrowRight: 'dreta', d: 'dreta' };
      const avall = e => { const t = MAP[e.key]; if (t) { tecles[t] = true; e.preventDefault(); } };
      const amunt = e => { const t = MAP[e.key]; if (t) tecles[t] = false; };
      document.addEventListener('keydown', avall); document.addEventListener('keyup', amunt);
      [['esquerra', '◀'], ['dreta', '▶'], ['avall', 'Fre'], ['amunt', 'Accelera']].forEach(([t, txt]) => {
        const b = el('button', { type: 'button', class: 'kart-boto kb-' + t, text: txt, 'aria-label': txt });
        const on = e => { e.preventDefault(); tecles[t] = true; }, off = () => { tecles[t] = false; };
        b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off);
        tactil.append(b);
      });
      nova(); raf = requestAnimationFrame(bucle);
      return {
        tanca() { cancelAnimationFrame(raf); document.removeEventListener('keydown', avall); document.removeEventListener('keyup', amunt); },
        tecla: e => !!MAP[e.key],
        menu: [['Cursa nova', 'icones/mehkart.svg', nova]],
      };
    },
  });

  /* ================= DETECTIU MEH: A LA CERCA DEL KEBAB ================= */
  const PISTES = {
    petjades: 'Petjades petites i mullades al voltant del banc on hi havia el kebab.',
    llana: 'Uns fils de llana blanca al banc.',
    farina: 'Una mica de farina i sucre a terra, al costat del banc.',
    coartada_llana: 'La bibliotecària diu que la Llana era a la biblioteca tota l’estona.',
    coartada_dolcet: 'En Dolçet no ha sortit de la pastisseria: la cua de clients ho confirma.',
    coartada_lola: 'La Lola només menja pastanagues i ha passat el matí al parc.',
    testimoni: 'En Tano va sentir un «xip-xap» molt fort a la font del Monestir.',
    salsa: 'Salsa de iogurt i un tros de pa de pita, ben rentats, dins la font del Monestir.',
  };
  const SOSPITOSOS = { llana: 'La Llana, la cabra', tano: 'En Tano, l’armadillo', rocky: 'En Rocky, l’os rentador', lola: 'La Lola, la conilla', dolcet: 'En Dolçet, l’elf pastisser' };
  registra({
    id: 'detectiu', nom: 'Detectiu Meh', icona: 'icones/detectiu.svg',
    obre(cos) {
      let p = { lloc: 'placa', pistes: [], fet: {} };
      try { p = JSON.parse(JSON.stringify(pref.detectiu || p)); } catch (e) {}
      const desaP = () => { pref.detectiu = p; desa(); };
      const te = k => p.pistes.includes(k);
      const troba = k => { if (te(k)) return; p.pistes.push(k); desaP(); so(1319, .12, 'triangle', .05); so(1568, .18, 'triangle', .05, .12); toast('Pista nova a la llibreta!'); };
      const LLOCS = {
        placa: {
          nom: 'Plaça d’Octavià', escena: '🏛️🪑', fons: 'linear-gradient(#87ceeb, #f3e5ab 70%)',
          text: () => p.fet.inici ? 'La plaça és tranquil·la. El banc on en Meh havia deixat el kebab encara fa olor de xai i comí.' : 'En Meh havia comprat el millor kebab de Sant Cugat i l’havia deixat un moment al banc de la plaça d’Octavià per lligar-se la sabata… i quan s’ha girat, el kebab ja no hi era! «Hòstima!», diu en Meh. «Meh… meh meh!» Tu no l’entens gaire, però està clar que vol trobar el lladre. I tu l’ajudaràs.',
          accions: () => [['Examina el banc', () => { p.fet.inici = true; troba('petjades'); troba('llana'); troba('farina'); return 'Al voltant del banc hi ha petjades petites i mullades, uns quants fils de llana blanca i una mica de farina i sucre. Mmm, quantes pistes!'; }]],
        },
        pastisseria: {
          nom: 'La pastisseria d’en Dolçet', escena: '🧁🍰', fons: 'linear-gradient(#ffd6e7, #c17d11)',
          text: () => 'Fa olor de crema i de xocolata. En Dolçet, l’elf pastisser, va de bòlit amb una cua de clients que arriba fins a la porta.',
          accions: () => [
            ['Pregunta a en Dolçet', () => { troba('coartada_dolcet'); return '«Un kebab? Jo només faig pastissos, Meh! Aquest matí he passat per la plaça a portar ensaïmades, i potser m’ha caigut farina, però fa hores que no surto d’aquí», diu en Dolçet. Els clients de la cua ho confirmen.'; }],
            ['Tasta un pastisset', () => 'Està boníssim, però no és un kebab. En Meh se’l menja en dues mossegades.'],
          ],
        },
        biblio: {
          nom: 'La biblioteca', escena: '📚🐐', fons: 'linear-gradient(#e0d4b4, #8f7a4a)',
          text: () => 'Silenci absolut. Al fons, la Llana llegeix un llibre de punt de mitja.',
          accions: () => [
            ['Parla amb la Llana', () => 'La Llana s’ajusta les ulleres. «Jo? Robar un kebab? Sóc vegetariana, Meh! Aquest matí he fet pònting a les Maldives, com cada dia, i després m’he assegut al banc de la plaça a pensar en el sentit de la vida… i en el dels kebabs. Potser s’hi han quedat fils del meu jersei. Després he vingut aquí.»'],
            ['Pregunta a la bibliotecària', () => { troba('coartada_llana'); return '«La cabra? Fa dues hores que és aquí, i no ha parat de fer xxxt a tothom», diu la bibliotecària.'; }],
          ],
        },
        parc: {
          nom: 'El parc', escena: '🌳🐰', fons: 'linear-gradient(#b5e48c, #4e9a06)',
          text: () => 'La Lola, la conilla, rosega una pastanaga. Sota un arbre, en Tano, l’armadillo, dorm fet una bola.',
          accions: () => [
            ['Parla amb la Lola', () => { troba('coartada_lola'); return '«Jo? Un kebab? Ecs! Jo només menjo pastanagues», diu la Lola. «I no m’he mogut del parc en tot el matí: pregunta-ho al Tano, que ronca com un tren.»'; }],
            ['Desperta en Tano', () => { troba('testimoni'); return 'En Tano es desenrotlla a poc a poc i badalla. «Jo dormia… però fa una estona m’ha despertat un xip-xap fortíssim a la font del Monestir. Com si algú rentés alguna cosa amb moltes ganes!»'; }],
          ],
        },
        font: {
          nom: 'La font del Monestir', escena: '⛲🦝', fons: 'linear-gradient(#9fd3f0, #3465a4)',
          text: () => te('testimoni') ? 'Al costat de la font, en Rocky, l’os rentador, s’eixuga les potes amb molta pressa. Té el morro brut.' : 'La font del Monestir raja tranquil·la. Per què hi hauries de venir? Potser algú t’hi ha de donar una raó…',
          accions: () => te('testimoni') ? [
            ['Mira dins la font', () => { troba('salsa'); return 'Dins l’aigua hi ha taques de salsa de iogurt i un tros de pa de pita, ben rentat. Algú ha rentat un kebab aquí!'; }],
            ['Parla amb en Rocky', () => '«Jo? Kebab? Jo només he vingut a rentar-me les mans», diu en Rocky, amb una mica de ceba enganxada al bigoti.'],
          ] : [],
        },
      };
      if (!LLOCS[p.lloc] || p.v !== 2) p = { v: 2, lloc: 'placa', pistes: [], fet: {} };
      function acusa() {
        if (p.pistes.length < 3) return mostra('Encara tens molt poques pistes. Un bon detectiu no acusa ningú sense proves!');
        cos.innerHTML = '';
        const l = el('div', { class: 'llista' }, el('p', { class: 'separador', text: 'Qui s’ha menjat el kebab?' }));
        Object.entries(SOSPITOSOS).forEach(([k, n]) => l.append(el('button', { type: 'button', class: 'fila', onclick: () => veredicte(k) }, el('span', { class: 'txt' }, el('b', { text: n })))));
        l.append(el('button', { type: 'button', class: 'fila', onclick: () => pinta() }, el('span', { class: 'txt' }, el('b', { text: '← Encara no ho sé' }))));
        cos.append(l); setTimeout(() => l.querySelector('.fila').focus(), 30);
      }
      function veredicte(k) {
        let text, guanya = false;
        if (k !== 'rocky') text = { llana: 'La Llana estava a la biblioteca i és vegetariana. Els fils de llana eren del seu jersei, de quan s’ha assegut al banc a filosofar. Era una pista falsa!', dolcet: 'En Dolçet no ha sortit de la pastisseria: tota la cua de clients ho ha vist. La farina era de les ensaïmades.', lola: 'La Lola només menja pastanagues i no s’ha mogut del parc.', tano: 'En Tano dormia fet una bola al parc. A més, és qui t’ha donat la millor pista!' }[k] + ' Torna-ho a pensar, detectiu.';
        else if (!(te('petjades') && te('testimoni') && te('salsa'))) text = 'Potser tens raó… però et falten proves. Les petjades mullades, el que va sentir en Tano i el que hi ha a la font: necessites totes tres coses.';
        else { guanya = true; text = '«Has estat tu, Rocky!» L’os rentador abaixa el cap. «D’acord, d’acord… feia tan bona olor! El volia rentar abans de menjar-me’l, com faig sempre.» Les petjades mullades del banc, el xip-xap que va sentir en Tano i la salsa de iogurt dins la font. Cas resolt! En Rocky demana perdó i convida en Meh a un kebab nou, i en Dolçet hi posa unes postres. Aquest cop, en Meh se’l menja al moment.'; }
        cos.innerHTML = '';
        cos.append(el('div', { class: 'detectiu' }, el('div', { class: 'escena', style: `background:${guanya ? 'linear-gradient(#fce94f,#f57900)' : 'linear-gradient(#babdb6,#555753)'}` }, el('span', { text: guanya ? '🥙🎉' : '🤔' })),
          el('div', { class: 'text-joc' }, el('h2', { text: guanya ? 'Cas resolt!' : 'No pot ser…' }), el('p', { text })),
          el('div', { class: 'accions-joc' }, guanya ? el('button', { type: 'button', class: 'boto verd', text: 'Juga una altra vegada', onclick: () => { p = { v: 2, lloc: 'placa', pistes: [], fet: {} }; desaP(); pinta(); } }) : el('button', { type: 'button', class: 'boto', text: 'Continua investigant', onclick: () => pinta() }))));
        if (guanya) { [523, 659, 784, 1047, 1319].forEach((f, i) => so(f, .18, 'triangle', .05, i * .14)); pref.detectiuResolt = true; desa(); }
        setTimeout(() => cos.querySelector('.boto').focus(), 30);
      }
      function llibreta() {
        cos.innerHTML = '';
        const l = el('div', { class: 'llista' }, el('p', { class: 'separador', text: 'La llibreta del detectiu' }));
        if (!p.pistes.length) l.append(el('p', { class: 'buit', text: 'Encara no has trobat cap pista.' }));
        p.pistes.forEach(k => l.append(el('div', { class: 'fila' }, el('img', { src: 'icones/notes.svg', alt: '' }), el('span', { class: 'txt' }, el('b', { text: PISTES[k], style: 'white-space:normal' })))));
        l.append(el('button', { type: 'button', class: 'fila', onclick: () => pinta() }, el('span', { class: 'txt' }, el('b', { text: '← Torna' }))));
        cos.append(l); setTimeout(() => l.querySelector('button').focus(), 30);
      }
      function mostra(resultat) { pinta(resultat); }
      function pinta(resultat) {
        const L = LLOCS[p.lloc]; cos.innerHTML = '';
        const acc = el('div', { class: 'accions-joc' });
        L.accions().forEach(([t, f]) => acc.append(el('button', { type: 'button', class: 'boto', text: t, onclick: () => pinta(f()) })));
        const anar = el('div', { class: 'llocs' });
        Object.entries(LLOCS).forEach(([k, l]) => k !== p.lloc && anar.append(el('button', { type: 'button', class: 'boto', text: '→ ' + l.nom, onclick: () => { p.lloc = k; desaP(); so(700, .05); pinta(); } })));
        cos.append(el('div', { class: 'detectiu' },
          el('div', { class: 'escena', style: `background:${L.fons}` }, el('img', { src: 'il/detectiu.webp', alt: 'En Meh detectiu', class: 'il-detectiu' }), el('span', { text: L.escena }), el('b', { text: L.nom })),
          el('div', { class: 'text-joc' }, el('p', { text: L.text() }), resultat ? el('p', { class: 'resultat-joc', text: resultat }) : null),
          acc, el('p', { class: 'separador', text: 'Vés a…' }), anar,
          el('div', { class: 'accions-joc' }, el('button', { type: 'button', class: 'boto', text: `📒 Llibreta (${p.pistes.length})`, onclick: llibreta }), el('button', { type: 'button', class: 'boto vermell', text: '☝ Acusa algú', onclick: acusa }))));
        setTimeout(() => { const b = cos.querySelector('.accions-joc .boto'); if (b) b.focus(); }, 30);
      }
      pinta();
      return { menu: [['Llibreta', 'icones/notes.svg', llibreta], ['Comença de nou', 'icones/detectiu.svg', () => { p = { v: 2, lloc: 'placa', pistes: [], fet: {} }; desaP(); pinta(); }]] };
    },
  });
})();
