/* Meh OS · més jocs: El restaurant d'en Dolçet, Sudoku, Solitari i Quatre en ratlla (també contra un amic per la xarxa) */
(() => {
  'use strict';
  const { el, pref, desa, so, vibra, toast, dialeg, confirma, registra, obre, notifica } = MehOS;

  /* ================= EL RESTAURANT D'EN DOLÇET =================
     En Dolçet t'ha contractat de cambrer: serveix a cada client les postres que demana abans que se'n cansi. */
  const POSTRES = [['postre-1', 'flam'], ['postre-2', 'magdalena'], ['postre-3', 'pasta'], ['postre-4', 'galeta'], ['postre-5', 'pastís'], ['postre-6', 'xocolata'], ['postre-7', 'caramel'], ['postre-8', 'dònut']];
  const CLIENTS = [['icones/meh.png', 'en Meh'], ['icones/llana.png', 'la Llana'], ['il/meh-corre-1.webp', 'en Meh'], ['il/galeria-buida.webp', 'en Meh fotògraf']];
  registra({
    id: 'restaurant', nom: 'El restaurant d’en Dolçet', icona: 'icones/restaurant.svg', extra: true, cat: 'joc', desc: 'Fes de cambrer per a en Dolçet',
    obre(cos) {
      const taules = el('div', { class: 'rest-taules' }), barra = el('div', { class: 'rest-barra' }), marc = el('div', { class: 'marcador' });
      let clients, punts, vides, temps, interval, jugant, nivell;
      const reinicia = () => { clients = [null, null, null]; punts = 0; vides = 3; nivell = 1; jugant = true; clearInterval(interval); interval = setInterval(tic, 100); pinta(); };
      function nouClient(i) { const [img, nom] = CLIENTS[Math.floor(Math.random() * CLIENTS.length)]; const n = Math.min(3, 1 + Math.floor(punts / 60)); clients[i] = { img, nom, vol: Array.from({ length: n === 1 || Math.random() < .5 ? 1 : n }, () => Math.floor(Math.random() * Math.min(8, 3 + nivell))), paciencia: 100, ritme: 0.5 + nivell * 0.12 }; }
      function tic() {
        if (!jugant) return;
        nivell = 1 + Math.floor(punts / 50);
        clients.forEach((c, i) => {
          if (!c) { if (Math.random() < 0.02 + nivell * 0.004) nouClient(i); return; }
          c.paciencia -= c.ritme;
          if (c.paciencia <= 0) { clients[i] = null; vides--; so(180, .3, 'sawtooth', .05); vibra(150); if (vides <= 0) acaba(); }
        });
        pinta();
      }
      function acaba() { jugant = false; clearInterval(interval); if (punts >= 30) MehOS.guanyaJoc && MehOS.guanyaJoc(); if (punts > (pref.recordRest || 0)) { pref.recordRest = punts; desa(); } pinta(); }
      function serveix(p) {
        if (!jugant) return;
        const i = clients.findIndex(c => c && c.vol.includes(p));
        if (i < 0) { so(220, .1, 'square', .04); toast('Ningú no ha demanat això!'); return; }
        const c = clients[i]; c.vol.splice(c.vol.indexOf(p), 1); so(1100, .06, 'triangle', .05);
        if (!c.vol.length) { punts += 10 + Math.round(c.paciencia / 10); clients[i] = null; so(1500, .12, 'triangle', .05); }
        pinta();
      }
      function pinta() {
        marc.textContent = jugant ? `Punts: ${punts} · ${'❤️'.repeat(Math.max(0, vides))} · Nivell ${nivell}` : `S’ha acabat el torn! Punts: ${punts} · Rècord: ${pref.recordRest || 0}`;
        taules.innerHTML = '';
        clients.forEach(c => {
          const t = el('div', { class: 'rest-taula' });
          if (c) t.append(el('div', { class: 'rest-bafarada' }, ...c.vol.map(p => el('img', { src: `il/${POSTRES[p][0]}.webp`, alt: POSTRES[p][1] }))), el('img', { class: 'rest-client', src: c.img, alt: c.nom }), el('div', { class: 'rest-paciencia' }, el('i', { style: `width:${Math.max(0, c.paciencia)}%;background:${c.paciencia > 50 ? '#73d216' : c.paciencia > 25 ? '#fce94f' : '#ef2929'}` })));
          else t.append(el('span', { class: 'rest-buida', text: 'Taula lliure' }));
          taules.append(t);
        });
        if (!jugant) taules.append(el('button', { type: 'button', class: 'boto verd rest-torna', text: 'Un altre torn', onclick: reinicia }));
      }
      POSTRES.forEach(([f, n], i) => barra.append(el('button', { type: 'button', 'aria-label': 'Serveix ' + n, onclick: () => serveix(i) }, el('img', { src: `il/${f}.webp`, alt: '' }))));
      cos.append(el('div', { class: 'rest' }, el('div', { class: 'rest-cap' }, el('img', { src: 'il/dolcet.webp', alt: 'En Dolçet' }), el('p', { text: 'En Dolçet t’ha contractat de cambrer. Toca les postres que demana cada client abans que se’n cansi!' })), marc, taules, barra));
      reinicia();
      return { tanca() { clearInterval(interval); }, tecla(e) { const n = parseInt(e.key, 10); if (n >= 1 && n <= 8) { serveix(n - 1); return true; } return false; }, menu: [['Torna a començar', 'icones/restaurant.svg', reinicia]] };
    },
  });

  /* ================= SUDOKU ================= */
  function genera(buits) {
    const g = Array(81).fill(0);
    const pot = (g, i, n) => { const r = Math.floor(i / 9), c = i % 9, br = r - r % 3, bc = c - c % 3; for (let k = 0; k < 9; k++) { if (g[r * 9 + k] === n || g[k * 9 + c] === n || g[(br + Math.floor(k / 3)) * 9 + bc + k % 3] === n) return false; } return true; };
    const omple = (g, i = 0) => { if (i === 81) return true; if (g[i]) return omple(g, i + 1); for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - .5)) if (pot(g, i, n)) { g[i] = n; if (omple(g, i + 1)) return true; g[i] = 0; } return false; };
    const solucions = (g, lim = 2) => { let n = 0; const f = (i = 0) => { if (n >= lim) return; while (i < 81 && g[i]) i++; if (i === 81) { n++; return; } for (let v = 1; v <= 9; v++) if (pot(g, i, v)) { g[i] = v; f(i + 1); g[i] = 0; } }; f(); return n; };
    omple(g); const sol = g.slice(); const p = g.slice();
    let tret = 0; for (const i of [...Array(81).keys()].sort(() => Math.random() - .5)) { if (tret >= buits) break; const v = p[i]; p[i] = 0; if (solucions(p.slice()) !== 1) p[i] = v; else tret++; }
    return { p, sol };
  }
  registra({
    id: 'sudoku', nom: 'Sudoku', icona: 'icones/sudoku.svg', extra: true, cat: 'joc', desc: 'El clàssic dels números',
    obre(cos) {
      let joc, valors, sel = -1, errors;
      const graella = el('div', { class: 'sudoku', role: 'grid', 'aria-label': 'Sudoku' }), info = el('div', { class: 'marcador' }), nums = el('div', { class: 'sudoku-nums' });
      const nou = async () => {
        const v = await dialeg({ titol: 'Sudoku nou', icona: 'icones/sudoku.svg', opcions: [['Fàcil', 36], ['Mitjà', 46], ['Difícil', 54]] });
        if (!v) return; info.textContent = 'S’està preparant…';
        setTimeout(() => { joc = genera(+v); valors = joc.p.slice(); errors = 0; sel = valors.indexOf(0); pref.sudoku = { joc, valors }; desa(); pinta(); }, 30);
      };
      function pinta() {
        graella.innerHTML = '';
        valors.forEach((v, i) => {
          const fix = joc.p[i] !== 0, mal = v && !fix && v !== joc.sol[i], r = Math.floor(i / 9), c = i % 9;
          const mateix = sel >= 0 && valors[sel] && v === valors[sel];
          const relacionada = sel >= 0 && (Math.floor(sel / 9) === r || sel % 9 === c || (Math.floor(sel / 27) === Math.floor(i / 27) && Math.floor((sel % 9) / 3) === Math.floor(c / 3)));
          graella.append(el('button', { type: 'button', class: ['sud-c', fix ? 'fix' : '', mal ? 'mal' : '', i === sel ? 'sel' : '', mateix ? 'mateix' : '', relacionada ? 'rel' : '', c % 3 === 2 && c < 8 ? 'dreta' : '', r % 3 === 2 && r < 8 ? 'baix' : ''].filter(Boolean).join(' '), 'aria-label': `Fila ${r + 1}, columna ${c + 1}: ${v || 'buida'}`, text: v || '', onclick: () => { sel = i; pinta(); } }));
        });
        const fet = valors.every((v, i) => v === joc.sol[i]);
        info.textContent = fet ? '🎉 Resolt! En Meh diu: «Míwing!»' : `Errors: ${errors}`;
        if (fet && !pinta.fet) { pinta.fet = true; so(1500, .2, 'triangle', .05); MehOS.guanyaJoc && MehOS.guanyaJoc(); } else if (!fet) pinta.fet = false;
      }
      function posa(n) {
        if (sel < 0 || joc.p[sel]) return;
        valors[sel] = n; if (n && n !== joc.sol[sel]) { errors++; vibra(60); so(200, .1, 'square', .04); } else if (n) so(900, .04, 'triangle', .04);
        pref.sudoku = { joc, valors }; desa(); pinta();
      }
      for (let n = 1; n <= 9; n++) nums.append(el('button', { type: 'button', text: n, onclick: () => posa(n) }));
      nums.append(el('button', { type: 'button', text: '⌫', 'aria-label': 'Esborra', onclick: () => posa(0) }));
      cos.append(el('div', { class: 'joc-simple' }, info, graella, nums));
      if (pref.sudoku && pref.sudoku.joc) { joc = pref.sudoku.joc; valors = pref.sudoku.valors; errors = 0; pinta(); }
      else { joc = genera(36); valors = joc.p.slice(); errors = 0; sel = valors.indexOf(0); pinta(); }
      return {
        tecla(e) {
          if (/^[1-9]$/.test(e.key)) { posa(+e.key); return true; }
          if (e.key === 'Backspace' || e.key === '0' || e.key === 'Delete') { posa(0); return true; }
          const m = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -9, ArrowDown: 9 }[e.key]; if (m != null) { sel = Math.max(0, Math.min(80, (sel < 0 ? 0 : sel) + m)); pinta(); return true; }
          return false;
        },
        menu: [['Sudoku nou', 'icones/sudoku.svg', nou], ['Mostra la solució', 'icones/info.svg', async () => { if (await confirma('Solució', 'Vols veure la solució?', 'Mostra-la')) { valors = joc.sol.slice(); desa(); pinta(); } }]],
      };
    },
  });

  /* ================= SOLITARI ================= */
  const PALS = ['♠', '♥', '♦', '♣'], VALORS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  registra({
    id: 'solitari', nom: 'Solitari', icona: 'icones/solitari.svg', extra: true, cat: 'joc', desc: 'El solitari de cartes de tota la vida',
    obre(cos) {
      let piles, munt, descart, bases, sel, moviments;
      const vermella = c => c.p === 1 || c.p === 2;
      const tauler = el('div', { class: 'sol' }), info = el('div', { class: 'marcador' });
      function reparteix() {
        const b = []; for (let p = 0; p < 4; p++) for (let v = 1; v <= 13; v++) b.push({ p, v, oberta: false });
        b.sort(() => Math.random() - .5);
        piles = Array.from({ length: 7 }, (_, i) => b.splice(0, i + 1)); piles.forEach(p => { p[p.length - 1].oberta = true; });
        munt = b; descart = []; bases = [[], [], [], []]; sel = null; moviments = 0; pinta();
      }
      const carta = (c, extra = {}) => el('button', { type: 'button', class: 'carta-s' + (c.oberta ? (vermella(c) ? ' vermella' : '') : ' girada') + (extra.sel ? ' sel' : ''), 'aria-label': c.oberta ? `${VALORS[c.v - 1]} de ${['piques', 'cors', 'diamants', 'trèvols'][c.p]}` : 'Carta girada', style: extra.style || '', onclick: extra.onclick, ondblclick: extra.ondblclick }, c.oberta ? el('span', { text: VALORS[c.v - 1] + PALS[c.p] }) : null);
      const potBase = (c, b) => (b.length ? b[b.length - 1].p === c.p && b[b.length - 1].v === c.v - 1 : c.v === 1);
      const potPila = (c, pila) => (pila.length ? (() => { const d = pila[pila.length - 1]; return d.oberta && vermella(d) !== vermella(c) && d.v === c.v + 1; })() : c.v === 13);
      function treuSeleccio() { if (!sel) return []; if (sel.de === 'descart') return [descart.pop()]; const p = piles[sel.i]; return p.splice(sel.k); }
      function seleccionades() { if (!sel) return []; return sel.de === 'descart' ? [descart[descart.length - 1]] : piles[sel.i].slice(sel.k); }
      function auto(c, d) {
        // envia una carta a la seva base si pot
        for (let b = 0; b < 4; b++) if (potBase(c, bases[b])) { d(); bases[b].push(c); moviments++; so(1000, .04, 'triangle', .04); destapa(); sel = null; pinta(); return true; }
        return false;
      }
      function destapa() { piles.forEach(p => { if (p.length && !p[p.length - 1].oberta) p[p.length - 1].oberta = true; }); }
      function clicMunt() { sel = null; if (munt.length) { const c = munt.pop(); c.oberta = true; descart.push(c); } else { munt = descart.reverse().map(c => ({ ...c, oberta: false })); descart = []; } so(600, .03, 'square', .03); pinta(); }
      function clicPila(i, k) {
        const p = piles[i];
        if (sel) {
          const cs = seleccionades();
          if (potPila(cs[0], p) && !(sel.de === 'pila' && sel.i === i)) { const m = treuSeleccio(); p.push(...m); moviments++; destapa(); sel = null; so(800, .04, 'triangle', .04); pinta(); return; }
          sel = null;
        }
        if (k != null && p[k] && p[k].oberta) sel = { de: 'pila', i, k };
        pinta();
      }
      function clicBase(b) {
        if (!sel) return; const cs = seleccionades();
        if (cs.length === 1 && potBase(cs[0], bases[b])) { bases[b].push(treuSeleccio()[0]); moviments++; destapa(); sel = null; so(1000, .04, 'triangle', .04); }
        else sel = null;
        pinta();
      }
      function pinta() {
        tauler.innerHTML = '';
        const dalt = el('div', { class: 'sol-dalt' });
        dalt.append(el('button', { type: 'button', class: 'carta-s ' + (munt.length ? 'girada' : 'buida'), 'aria-label': munt.length ? `Munt (${munt.length})` : 'Torna a girar el munt', onclick: clicMunt, text: munt.length ? '' : '↺' }));
        const d = descart[descart.length - 1];
        dalt.append(d ? carta(d, { sel: sel && sel.de === 'descart', onclick: () => { sel = sel && sel.de === 'descart' ? null : { de: 'descart' }; pinta(); }, ondblclick: () => auto(d, () => descart.pop()) }) : el('span', { class: 'carta-s buida' }));
        dalt.append(el('span', { class: 'sol-espai' }));
        bases.forEach((b, i) => dalt.append(b.length ? carta(b[b.length - 1], { onclick: () => clicBase(i) }) : el('button', { type: 'button', class: 'carta-s buida', 'aria-label': 'Base buida', text: PALS[i], onclick: () => clicBase(i) })));
        const baix = el('div', { class: 'sol-piles' });
        piles.forEach((p, i) => {
          const col = el('div', { class: 'sol-pila' });
          if (!p.length) col.append(el('button', { type: 'button', class: 'carta-s buida', 'aria-label': 'Pila buida', onclick: () => clicPila(i, null) }));
          p.forEach((c, k) => col.append(carta(c, { sel: sel && sel.de === 'pila' && sel.i === i && k >= sel.k, style: `top:${k * 22}px`, onclick: () => clicPila(i, k), ondblclick: () => { if (k === p.length - 1) auto(c, () => p.pop()); } })));
          col.style.height = `${Math.max(1, p.length) * 22 + 70}px`;
          baix.append(col);
        });
        tauler.append(dalt, baix);
        const guanyat = bases.every(b => b.length === 13);
        info.textContent = guanyat ? `🎉 Has guanyat en ${moviments} moviments!` : `Moviments: ${moviments} · Toca una carta i després on la vols posar. Doble toc: a la base.`;
        if (guanyat && !pinta.fet) { pinta.fet = true; so(1500, .3, 'triangle', .05); MehOS.guanyaJoc && MehOS.guanyaJoc(); if (!pref.recordSol || moviments < pref.recordSol) { pref.recordSol = moviments; desa(); } }
      }
      cos.append(el('div', { class: 'sol-cont' }, info, tauler));
      reparteix();
      return { menu: [['Partida nova', 'icones/solitari.svg', () => { pinta.fet = false; reparteix(); }]] };
    },
  });

  /* ================= QUATRE EN RATLLA =================
     Contra la màquina o contra un amic amb Meh OS: les jugades viatgen xifrades per la mateixa xarxa que els missatges. */
  const F = 6, C = 7;
  const guanya = (t, j) => { for (let r = 0; r < F; r++) for (let c = 0; c < C; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { let k = 0; while (k < 4 && t[r + dr * k] && t[r + dr * k][c + dc * k] === j) k++; if (k === 4) return true; } return false; };
  const cau = (t, c) => { for (let r = F - 1; r >= 0; r--) if (!t[r][c]) return r; return -1; };
  function maquina(t) {
    const prova = (c, j) => { const r = cau(t, c); if (r < 0) return false; t[r][c] = j; const g = guanya(t, j); t[r][c] = 0; return g; };
    for (let c = 0; c < C; c++) if (prova(c, 2)) return c;
    for (let c = 0; c < C; c++) if (prova(c, 1)) return c;
    const bones = [3, 2, 4, 1, 5, 0, 6].filter(c => cau(t, c) >= 0 && !(() => { const r = cau(t, c); t[r][c] = 2; const r2 = cau(t, c); let dolent = false; if (r2 >= 0) { t[r2][c] = 1; dolent = guanya(t, 1); t[r2][c] = 0; } t[r][c] = 0; return dolent; })());
    const ll = bones.length ? bones : [3, 2, 4, 1, 5, 0, 6].filter(c => cau(t, c) >= 0);
    return Math.random() < .7 ? ll[0] : ll[Math.floor(Math.random() * ll.length)];
  }
  // reptes que arriben quan l'app no està oberta
  let oientJoc = null;
  if (window.MehXarxa) MehXarxa.escolta(ev => {
    if (ev.tipus !== 'joc' || ev.joc !== 'ratlla') return;
    if (oientJoc && oientJoc(ev)) return;
    if (ev.accio === 'repte' && MehOS.instal('ratlla')) { pref.repteRatlla = { de: String(ev.de), id: ev.partida, quan: Date.now() }; desa(); notifica({ titol: 'Quatre en ratlla', text: `${MehOS.nomDe(String(ev.de))} et repta a una partida!`, icona: 'icones/ratlla.svg', app: 'ratlla', args: 'repte' }); }
  });
  registra({
    id: 'ratlla', nom: 'Quatre en ratlla', icona: 'icones/ratlla.svg', extra: true, cat: 'joc', desc: 'Contra la màquina o contra un amic',
    obre(cos, args) {
      let t, torn, jo, rival, partida, fi, modes;
      const tauler = el('div', { class: 'ratlla', role: 'grid', 'aria-label': 'Tauler de quatre en ratlla' }), info = el('div', { class: 'marcador' });
      const enLinia = () => !pref.avio && window.MehXarxa && MehXarxa.estat() === 'connectat';
      const envia = cos_ => window.MehXarxa && MehXarxa.senyal(rival, { tipus: 'joc', joc: 'ratlla', partida, ...cos_ });
      function nova(m, opc = {}) {
        modes = m; t = Array.from({ length: F }, () => Array(C).fill(0)); fi = false;
        if (m === 'maquina') { jo = 1; torn = 1; rival = null; partida = null; }
        else { rival = opc.rival; partida = opc.id; jo = opc.jo; torn = 1; }
        pinta();
      }
      function juga(c, j) {
        const r = cau(t, c); if (r < 0 || fi) return false;
        t[r][c] = j; so(j === 1 ? 700 : 500, .06, 'triangle', .05);
        if (guanya(t, j)) fi = j; else if (t.every(f => f.every(Boolean))) fi = 'empat'; else torn = 3 - j;
        pinta(); return true;
      }
      function toca(c) {
        if (fi || torn !== jo) return;
        if (!juga(c, jo)) return;
        if (modes === 'maquina' && !fi) setTimeout(() => juga(maquina(t), 2), 450);
        if (modes === 'amic') { if (enLinia()) envia({ accio: 'mou', col: c }); else toast('Sense connexió: la jugada no ha arribat.'); }
      }
      function pinta() {
        tauler.innerHTML = '';
        for (let c = 0; c < C; c++) {
          const col = el('button', { type: 'button', class: 'ratlla-col', 'aria-label': `Columna ${c + 1}`, onclick: () => toca(c) });
          for (let r = 0; r < F; r++) col.append(el('span', { class: 'ratlla-forat' + (t[r][c] === 1 ? ' j1' : t[r][c] === 2 ? ' j2' : '') }));
          tauler.append(col);
        }
        const nomR = modes === 'maquina' ? 'la màquina' : MehOS.nomDe(rival);
        info.textContent = fi === 'empat' ? 'Empat!' : fi ? (fi === jo ? '🎉 Has guanyat! «Míwing!»' : `Ha guanyat ${nomR}. «Hòstima!»`) : torn === jo ? `Et toca (fitxes ${jo === 1 ? 'taronja' : 'liles'})` : `Li toca a ${nomR}…`;
        if (fi && fi !== 'empat' && !pinta.sonat) { pinta.sonat = true; if (fi === jo) MehOS.guanyaJoc && MehOS.guanyaJoc(); so(fi === jo ? 1500 : 200, .3, fi === jo ? 'triangle' : 'sawtooth', .05); } else if (!fi) pinta.sonat = false;
      }
      async function repta() {
        if (!enLinia()) return toast('Cal connexió per jugar contra un amic.');
        const ops = (pref.contactes || []).filter(c => c.tel && !c.bot && /^\d{7}$/.test(c.tel.replace(/\D/g, ''))).map(c => [c.nom, c.tel.replace(/\D/g, '')]);
        if (!ops.length) return toast('Primer afegeix el teu amic als contactes de Naan.');
        const k = await dialeg({ titol: 'Repta un amic', icona: 'icones/ratlla.svg', opcions: ops }); if (!k) return;
        rival = k; partida = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        if (!await MehXarxa.senyal(k, { tipus: 'joc', joc: 'ratlla', accio: 'repte', partida })) return toast('No he pogut arribar a aquest telèfon.');
        modes = 'espera'; info.textContent = `Esperant que ${MehOS.nomDe(k)} accepti…`; tauler.innerHTML = '';
      }
      async function respon(r) {
        const si = await confirma('Quatre en ratlla', `${MehOS.nomDe(r.de)} et repta a una partida. Hi jugues?`, 'Juga');
        pref.repteRatlla = null; desa();
        if (!enLinia()) return toast('Cal connexió per jugar.');
        rival = r.de; partida = r.id;
        envia({ accio: si ? 'accepta' : 'rebutja' });
        if (si) nova('amic', { rival: r.de, id: r.id, jo: 2 });
      }
      oientJoc = ev => {
        const de = String(ev.de);
        if (ev.accio === 'repte') { respon({ de, id: ev.partida }); return true; }
        if (ev.partida !== partida || de !== rival) return false;
        if (ev.accio === 'accepta' && modes === 'espera') { nova('amic', { rival: de, id: ev.partida, jo: 1 }); toast(`${MehOS.nomDe(de)} ha acceptat. Comences tu!`); }
        if (ev.accio === 'rebutja' && modes === 'espera') { toast(`${MehOS.nomDe(de)} no vol jugar ara.`); nova('maquina'); }
        if (ev.accio === 'mou' && modes === 'amic' && torn !== jo && Number.isInteger(ev.col) && ev.col >= 0 && ev.col < C) juga(ev.col, 3 - jo);
        if (ev.accio === 'surt' && modes === 'amic' && !fi) { toast(`${MehOS.nomDe(de)} ha sortit de la partida.`); fi = jo; pinta(); }
        return true;
      };
      cos.append(el('div', { class: 'joc-simple' }, info, tauler, el('div', { class: 'fila-botons' }, el('button', { type: 'button', class: 'boto', text: 'Contra la màquina', onclick: () => { if (modes === 'amic' && !fi) envia({ accio: 'surt' }); nova('maquina'); } }), el('button', { type: 'button', class: 'boto verd', text: 'Repta un amic', onclick: repta }))));
      nova('maquina');
      const r = pref.repteRatlla; if (r && Date.now() - r.quan < 10 * 60000) setTimeout(() => respon(r), 300);
      return {
        rep(a) { const r = pref.repteRatlla; if (a === 'repte' && r) respon(r); },
        tanca() { if (modes === 'amic' && !fi) envia({ accio: 'surt' }); oientJoc = null; },
        tecla(e) { const n = parseInt(e.key, 10); if (n >= 1 && n <= 7) { toca(n - 1); return true; } return false; },
      };
    },
  });
})();
