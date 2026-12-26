/* Meh OS · Organitzador d'arxius, Terminal, MOIME i Xarxa digital */
(() => {
  'use strict';
  const { el, pref, desa, db, so, vibra, toast, dialeg, confirma, registra, obre, titol, notifica } = MehOS;
  const fila = ({ icona, titol: t, sub, onclick, context }) => {
    const b = el('button', { type: 'button', class: 'fila', onclick }, icona ? el('img', { src: icona, alt: '' }) : null,
      el('span', { class: 'txt' }, el('b', { text: t }), sub ? el('small', { text: sub }) : null));
    if (context) b.addEventListener('contextmenu', e => { e.preventDefault(); context(); });
    return b;
  };
  const dataCurta = t => new Date(t).toLocaleString('ca', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const midaText = n => n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} kB` : `${(n / 1048576).toFixed(1)} MB`;
  function redueix(src, max = 1024) {
    return new Promise((ok, ko) => {
      const img = new Image(); img.onload = () => {
        const e = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * e); c.height = Math.round(img.height * e); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        ok(c.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = ko; img.src = src instanceof Blob ? URL.createObjectURL(src) : src;
    });
  }
  const llegeixFitxer = (f, com) => new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = ko; com === 'text' ? r.readAsText(f) : r.readAsDataURL(f); });
  const descarrega = (nom, url) => { const a = el('a', { href: url, download: nom }); document.body.append(a); a.click(); a.remove(); };

  /* ================= SISTEMA D'ARXIUS =================
     /Documents és teu (carpetes, textos i imatges). Fotos, Gravacions i Notes surten de les altres apps.
     Il·lustracions només es pot mirar. */
  const ARREL = [['Documents', 'icones/carpeta.svg'], ['Fotos', 'icones/galeria.svg'], ['Gravacions', 'icones/gravadora.svg'], ['Notes', 'icones/notes.svg'], ['Il·lustracions', 'icones/galeria.svg']];
  const IL = Array.from({ length: 12 }, (_, i) => `../ilustracio${i + 1}.webp`);
  const fs = () => {
    if (!pref.arxius) pref.arxius = { carpetes: ['/Documents', '/Documents/Imatges'], fitxers: { '/Documents/Llegeix-me.txt': { text: 'Benvingut a l’Organitzador d’arxius de Meh OS!\n\nAquí pots guardar textos, imatges i carpetes. Tot es queda dins d’aquest telèfon.\n\nTambé ho pots fer tot des de l’app Terminal: escriu «ajuda».\n\n— Meh: «Míwing!»', quan: Date.now() } } };
    return pref.arxius;
  };
  const neteja = p => { const parts = []; p.split('/').forEach(x => { if (!x || x === '.') return; if (x === '..') parts.pop(); else parts.push(x); }); return '/' + parts.join('/'); };
  const resol = (cwd, p) => { if (!p) return cwd; if (p === '~' || p.startsWith('~/')) p = '/Documents' + p.slice(1); return neteja(p.startsWith('/') ? p : cwd + '/' + p); };
  const pare = p => p.slice(0, p.lastIndexOf('/')) || '/';
  const nomDe = p => p.slice(p.lastIndexOf('/') + 1);
  const esMeu = p => p === '/Documents' || p.startsWith('/Documents/');
  const tipusNom = n => /\.(png|jpe?g|webp|gif)$/i.test(n) ? 'imatge' : /\.(webm|ogg|mp3|m4a|wav)$/i.test(n) ? 'so' : 'text';
  const nomValid = n => n && !/[\/\\]/.test(n) && n !== '.' && n !== '..' && n.length <= 80;
  const Arxius = {
    resol, pare, nomDe, esMeu, tipusNom,
    async que(p) {
      if (p === '/') return 'carpeta';
      if (ARREL.some(([n]) => p === '/' + n)) return 'carpeta';
      if (esMeu(p)) return fs().carpetes.includes(p) ? 'carpeta' : fs().fitxers[p] ? 'fitxer' : null;
      const pa = pare(p); if (pa === '/' ) return null;
      return (await this.llista(pa)).some(e => e.nom === nomDe(p)) ? 'fitxer' : null;
    },
    async llista(p) {
      if (p === '/') return ARREL.map(([nom, icona]) => ({ nom, carpeta: true, icona, ro: nom !== 'Documents' }));
      if (esMeu(p)) {
        const f = fs(), fills = [];
        f.carpetes.filter(c => pare(c) === p).forEach(c => fills.push({ nom: nomDe(c), carpeta: true }));
        Object.entries(f.fitxers).filter(([k]) => pare(k) === p).forEach(([k, v]) => fills.push({ nom: nomDe(k), tipus: tipusNom(k), mida: v.mida || (v.text || '').length, quan: v.quan }));
        return fills.sort((a, b) => (b.carpeta || 0) - (a.carpeta || 0) || a.nom.localeCompare(b.nom, 'ca'));
      }
      if (p === '/Fotos') { let ll = []; try { ll = await db.tots('fotos'); } catch (e) {} return ll.map(x => ({ nom: `foto-${x.id}.jpg`, tipus: 'imatge', quan: x.quan, mida: Math.round((x.data || '').length * .75), id: x.id })); }
      if (p === '/Gravacions') { let ll = []; try { ll = await db.tots('veus'); } catch (e) {} return ll.map(x => ({ nom: `gravacio-${x.id}.webm`, tipus: 'so', quan: x.quan, mida: x.blob ? x.blob.size : 0, id: x.id })); }
      if (p === '/Notes') { const ns = Array.isArray(pref.notes) ? pref.notes : []; return ns.map(n => ({ nom: `nota-${n.id}.txt`, tipus: 'text', quan: n.quan, mida: (n.text || '').length, id: n.id })); }
      if (p === '/Il·lustracions') return IL.map((u, i) => ({ nom: `il·lustracio-${i + 1}.webp`, tipus: 'imatge', ro: true }));
      return null;
    },
    async llegeix(p) {
      if (esMeu(p)) { const v = fs().fitxers[p]; if (!v) return null; if (v.imatge) { const a = await db.agafa('adjunts', 'arx:' + p).catch(() => null); return { tipus: 'imatge', data: a ? a.data : '' }; } return { tipus: 'text', text: v.text || '' }; }
      const n = nomDe(p), d = pare(p), id = Number((n.match(/-(\d+)\./) || [])[1]);
      if (d === '/Fotos') { const ll = await db.tots('fotos').catch(() => []); const x = ll.find(f => f.id === id); return x ? { tipus: 'imatge', data: x.data } : null; }
      if (d === '/Gravacions') { const ll = await db.tots('veus').catch(() => []); const x = ll.find(f => f.id === id); return x ? { tipus: 'so', blob: x.blob } : null; }
      if (d === '/Notes') { const x = (pref.notes || []).find(f => f.id === id); return x ? { tipus: 'text', text: x.text } : null; }
      if (d === '/Il·lustracions') { const i = Number((n.match(/-(\d+)\./) || [])[1]); return IL[i - 1] ? { tipus: 'imatge', data: IL[i - 1] } : null; }
      return null;
    },
    escriu(p, text) {
      if (!esMeu(p)) { if (pare(p) === '/Notes') { const id = Number((nomDe(p).match(/-(\d+)\./) || [])[1]); const x = (pref.notes || []).find(f => f.id === id); if (x) { x.text = text; desa(); return true; } } throw new Error('Aquí no s’hi pot escriure. Fes-ho dins de Documents.'); }
      if (!fs().carpetes.includes(pare(p))) throw new Error('Aquesta carpeta no existeix.');
      if (fs().carpetes.includes(p)) throw new Error('Ja hi ha una carpeta amb aquest nom.');
      const v = fs().fitxers[p]; if (v && v.imatge) throw new Error('Això és una imatge, no un text.');
      fs().fitxers[p] = { text, quan: Date.now() }; desa(); return true;
    },
    async desaImatge(p, data) {
      if (!esMeu(p) || !fs().carpetes.includes(pare(p))) throw new Error('Les imatges es desen dins de Documents.');
      await db.posa('adjunts', { id: 'arx:' + p, data }); fs().fitxers[p] = { imatge: true, mida: Math.round(data.length * .75), quan: Date.now() }; desa();
    },
    creaCarpeta(p) {
      if (!esMeu(p)) throw new Error('Les carpetes noves van dins de Documents.');
      if (!fs().carpetes.includes(pare(p))) throw new Error('La carpeta de dins no existeix.');
      if (fs().carpetes.includes(p) || fs().fitxers[p]) throw new Error('Ja existeix.');
      fs().carpetes.push(p); desa();
    },
    async esborra(p) {
      if (p === '/Documents' || p === '/') throw new Error('Aquesta carpeta no es pot esborrar.');
      if (esMeu(p)) {
        const f = fs();
        if (f.carpetes.includes(p)) {
          for (const k of Object.keys(f.fitxers)) if (k.startsWith(p + '/')) { if (f.fitxers[k].imatge) await db.esborra('adjunts', 'arx:' + k).catch(() => {}); delete f.fitxers[k]; }
          f.carpetes = f.carpetes.filter(c => c !== p && !c.startsWith(p + '/'));
        } else if (f.fitxers[p]) { if (f.fitxers[p].imatge) await db.esborra('adjunts', 'arx:' + p).catch(() => {}); delete f.fitxers[p]; } else throw new Error('No existeix.');
        desa(); return;
      }
      const d = pare(p), id = Number((nomDe(p).match(/-(\d+)\./) || [])[1]);
      if (d === '/Fotos' && id) return db.esborra('fotos', id);
      if (d === '/Gravacions' && id) return db.esborra('veus', id);
      if (d === '/Notes' && id) { pref.notes = (pref.notes || []).filter(n => n.id !== id); desa(); return; }
      throw new Error('Això no es pot esborrar.');
    },
    async mou(a, b) {
      if (!esMeu(a) || !esMeu(b)) throw new Error('Només es pot moure i reanomenar dins de Documents.');
      if (a === '/Documents') throw new Error('Documents no es pot moure.');
      const f = fs(); if (f.carpetes.includes(b)) b = b + '/' + nomDe(a);
      if (f.carpetes.includes(b) || f.fitxers[b]) throw new Error('Ja hi ha alguna cosa amb aquest nom.');
      if (!f.carpetes.includes(pare(b))) throw new Error('La carpeta de destí no existeix.');
      if (f.carpetes.includes(a)) {
        if (b.startsWith(a + '/')) throw new Error('Una carpeta no pot anar dins d’ella mateixa.');
        f.carpetes = f.carpetes.map(c => c === a || c.startsWith(a + '/') ? b + c.slice(a.length) : c);
        for (const k of Object.keys(f.fitxers)) if (k.startsWith(a + '/')) await canviaClau(k, b + k.slice(a.length));
      } else if (f.fitxers[a]) await canviaClau(a, b); else throw new Error('No existeix.');
      desa();
      async function canviaClau(x, y) { const v = f.fitxers[x]; delete f.fitxers[x]; f.fitxers[y] = v; if (v.imatge) { const d = await db.agafa('adjunts', 'arx:' + x).catch(() => null); if (d) { await db.posa('adjunts', { id: 'arx:' + y, data: d.data }); await db.esborra('adjunts', 'arx:' + x).catch(() => {}); } } }
    },
  };
  MehOS.arxius = Arxius;
  const iconaEntrada = e => e.icona || (e.carpeta ? 'icones/carpeta.svg' : e.tipus === 'imatge' ? 'icones/galeria.svg' : e.tipus === 'so' ? 'icones/so.svg' : 'icones/notes.svg');

  /* ================= ORGANITZADOR D'ARXIUS ================= */
  registra({
    id: 'arxius', nom: 'Organitzador d’arxius', icona: 'icones/arxius.svg', desc: 'Les teves carpetes i fitxers',
    obre(cos, args) {
      let cami = (args && args.cami) || '/', vista = null, audio = null;
      async function pinta() {
        vista = null; cos.innerHTML = ''; titol(cami === '/' ? 'Organitzador d’arxius' : nomDe(cami));
        const ruta = el('div', { class: 'arx-ruta' });
        const parts = cami === '/' ? [] : cami.slice(1).split('/');
        ruta.append(el('button', { type: 'button', text: 'Telèfon', onclick: () => va('/') }));
        parts.forEach((p, i) => { ruta.append(el('span', { text: '›' }), el('button', { type: 'button', text: p, onclick: () => va('/' + parts.slice(0, i + 1).join('/')) })); });
        const l = el('div', { class: 'llista' });
        const ents = await Arxius.llista(cami);
        if (!ents) { cami = '/'; return pinta(); }
        if (!ents.length) l.append(el('img', { src: 'il/arxius-buit.webp', alt: '', class: 'il-buit' }), el('p', { class: 'buit', text: esMeu(cami) ? 'Aquesta carpeta és buida. Obre el menú per crear-hi coses.' : 'Aquí encara no hi ha res.' }));
        ents.forEach(e => {
          const p = (cami === '/' ? '' : cami) + '/' + e.nom;
          const sub = e.carpeta ? (cami === '/' ? (e.ro ? 'De les apps' : 'Els teus fitxers') : 'Carpeta') : [e.mida != null ? midaText(e.mida) : null, e.quan ? dataCurta(e.quan) : null].filter(Boolean).join(' · ');
          l.append(fila({ icona: iconaEntrada(e), titol: e.nom, sub, onclick: () => e.carpeta ? va(p) : obreFitxer(p), context: () => opcions(p, e) }));
        });
        cos.append(el('div', { class: 'ple' }, ruta, el('div', { class: 'desplaca' }, l)));
        setTimeout(() => { const f = l.querySelector('.fila'); if (f) f.focus(); }, 30);
      }
      const va = p => { cami = p; pinta(); };
      async function obreFitxer(p) {
        const d = await Arxius.llegeix(p); if (!d) return toast('No s’ha pogut obrir.');
        vista = p; cos.innerHTML = ''; titol(nomDe(p));
        if (d.tipus === 'text') {
          const t = el('textarea', { class: 'arx-editor', spellcheck: 'true', 'aria-label': 'Contingut de ' + nomDe(p) }); t.value = d.text;
          const ro = !esMeu(p) && pare(p) !== '/Notes'; t.readOnly = ro;
          cos.append(el('div', { class: 'ple' }, t, el('div', { class: 'barra-baix' },
            ro ? el('span', { style: 'flex:1;align-self:center;color:#aaa', text: 'Només lectura' }) : el('button', { type: 'button', class: 'boto verd', text: 'Desa', onclick: () => { try { Arxius.escriu(p, t.value); toast('Desat.'); } catch (e) { toast(e.message); } } }),
            el('button', { type: 'button', class: 'boto', text: 'Tanca', onclick: pinta }))));
          setTimeout(() => t.focus(), 30);
        } else if (d.tipus === 'imatge') {
          cos.append(el('div', { class: 'visor', style: 'position:static;height:100%' }, el('div', { class: 'imatge' }, el('img', { src: d.data, alt: nomDe(p) })),
            el('div', { class: 'barra-baix' },
              el('button', { type: 'button', class: 'boto', text: 'Edita amb MOIME', onclick: () => MehOS.instal('moime') ? obre('moime', { data: d.data, nom: nomDe(p) }) : toast('Instal·la MOIME des de la Botiga.') }),
              el('button', { type: 'button', class: 'boto', text: 'Tanca', onclick: pinta }))));
        } else if (d.tipus === 'so') {
          if (audio) audio.pause(); audio = new Audio(URL.createObjectURL(d.blob)); audio.controls = true;
          cos.append(el('div', { class: 'arx-so' }, el('img', { src: 'icones/gravadora.svg', alt: '' }), el('p', { text: nomDe(p) }), audio, el('button', { type: 'button', class: 'boto', text: 'Tanca', onclick: () => { audio.pause(); pinta(); } })));
          audio.play().catch(() => {});
        }
      }
      async function opcions(p, e) {
        const meu = esMeu(p) && p !== '/Documents';
        const ops = [];
        if (!e.carpeta) ops.push(['Obre', 'obre'], ['Descarrega a l’aparell', 'baixa']);
        if (meu) ops.push(['Reanomena', 'nom'], ['Mou a una altra carpeta', 'mou']);
        if (meu || ['/Fotos', '/Gravacions', '/Notes'].includes(pare(p))) ops.push(['Esborra', 'esborra']);
        if (!ops.length) return toast('Aquesta carpeta no es pot canviar.');
        const v = await dialeg({ titol: e.nom, icona: iconaEntrada(e), opcions: ops });
        try {
          if (v === 'obre') obreFitxer(p);
          if (v === 'baixa') { const d = await Arxius.llegeix(p); if (!d) return; descarrega(e.nom, d.tipus === 'text' ? URL.createObjectURL(new Blob([d.text], { type: 'text/plain' })) : d.tipus === 'so' ? URL.createObjectURL(d.blob) : d.data); }
          if (v === 'nom') { const r = await dialeg({ titol: 'Reanomena', camps: [{ nom: 'n', etiqueta: 'Nom nou', valor: e.nom }], botons: [['Reanomena', true], ['Cancel·la', null]] }); if (!r) return; const n = r.valors.n.trim(); if (!nomValid(n)) return toast('Aquest nom no és vàlid.'); await Arxius.mou(p, pare(p) + '/' + n); pinta(); }
          if (v === 'mou') { const ds = fs().carpetes.filter(c => c !== pare(p) && c !== p && !c.startsWith(p + '/')); if (!ds.length) return toast('No hi ha cap altra carpeta.'); const r = await dialeg({ titol: 'Mou a…', icona: 'icones/carpeta.svg', opcions: ds.map(c => [c.slice(1), c]) }); if (!r) return; await Arxius.mou(p, r); toast('Mogut.'); pinta(); }
          if (v === 'esborra') { if (!await confirma('Esborra', `Vols esborrar «${e.nom}»${e.carpeta ? ' i tot el que hi ha a dins' : ''}? No es pot desfer.`, 'Esborra')) return; await Arxius.esborra(p); toast('Esborrat.'); pinta(); }
        } catch (er) { toast(er.message); }
      }
      async function nouText() {
        if (!esMeu(cami)) return toast('Ves a Documents per crear fitxers.');
        const r = await dialeg({ titol: 'Fitxer de text nou', icona: 'icones/notes.svg', camps: [{ nom: 'n', etiqueta: 'Nom', valor: 'nou.txt' }], botons: [['Crea', true], ['Cancel·la', null]] }); if (!r) return;
        let n = r.valors.n.trim(); if (!nomValid(n)) return toast('Aquest nom no és vàlid.'); if (!n.includes('.')) n += '.txt';
        const p = cami + '/' + n; if (await Arxius.que(p)) return toast('Ja existeix.');
        try { Arxius.escriu(p, ''); obreFitxer(p); } catch (e) { toast(e.message); }
      }
      async function novaCarpeta() {
        if (!esMeu(cami)) return toast('Ves a Documents per crear carpetes.');
        const r = await dialeg({ titol: 'Carpeta nova', icona: 'icones/carpeta.svg', camps: [{ nom: 'n', etiqueta: 'Nom', valor: 'Carpeta nova' }], botons: [['Crea', true], ['Cancel·la', null]] }); if (!r) return;
        const n = r.valors.n.trim(); if (!nomValid(n)) return toast('Aquest nom no és vàlid.');
        try { Arxius.creaCarpeta(cami + '/' + n); pinta(); } catch (e) { toast(e.message); }
      }
      function puja() {
        if (!esMeu(cami)) return toast('Ves a Documents per afegir-hi fitxers.');
        const inp = el('input', { type: 'file', accept: 'image/*,text/*,.txt,.md,.csv,.json', multiple: true, hidden: true });
        inp.onchange = async () => {
          for (const f of inp.files) {
            const n = f.name.replace(/[\/\\]/g, '_').slice(0, 80), p = cami + '/' + n;
            try {
              if (f.type.startsWith('image/')) await Arxius.desaImatge(p, await redueix(f, 1600));
              else if (f.size < 300000) Arxius.escriu(p, await llegeixFitxer(f, 'text'));
              else toast(`«${n}» és massa gran.`);
            } catch (e) { toast(e.message); }
          }
          pinta();
        };
        cos.append(inp); inp.click();
      }
      pinta();
      return {
        enrere() { if (audio) audio.pause(); if (vista) { pinta(); return true; } if (cami !== '/') { va(pare(cami)); return true; } return false; },
        tanca() { if (audio) audio.pause(); },
        rep(a) { if (a && a.cami) va(a.cami); },
        menu: () => [['Fitxer de text nou', 'icones/notes.svg', nouText], ['Carpeta nova', 'icones/carpeta.svg', novaCarpeta], ['Afegeix des de l’aparell', 'icones/afegeix.svg', puja], ['Ves a Documents', 'icones/carpeta-oberta.svg', () => va('/Documents')]],
      };
    },
  });

  /* ================= TERMINAL ================= */
  const FRASES_LLANA = ['Si un arbre cau al bosc i ningú no el sent, ¿fa soroll o només fa pònting?', 'Pensar massa és com menjar massa pastís: al principi és genial.', 'Cada matí és una pregunta nova. Avui la resposta és: Maldives.', 'El temps és relatiu. Sobretot quan esperes un crep.', 'Qui és més savi: qui ho sap tot o qui sap que no sap on és el mòbil?', 'Una cabra sense dubtes és una cabra sense gràcia.'];
  const PARAULES_MEH = ['meh', 'llaneta', 'míwing', 'pa de pessic', 'crep', 'lasanya amb tomata', 'hòstima'];
  function calcula(expr) {
    // calculadora segura: només números, + - * / % ^ i parèntesis
    const t = expr.replace(/,/g, '.').replace(/\s+/g, '').match(/\d+\.?\d*|\.\d+|[-+*/%^()]/g);
    if (!t || t.join('') !== expr.replace(/,/g, '.').replace(/\s+/g, '')) throw new Error('expressió no vàlida');
    let i = 0;
    const pr = () => t[i], mj = () => t[i++];
    const prim = () => { const x = mj(); if (x === '(') { const v = suma(); if (mj() !== ')') throw new Error('falta un parèntesi'); return v; } if (x === '-') return -prim(); if (x === '+') return prim(); const n = Number(x); if (Number.isNaN(n)) throw new Error('expressió no vàlida'); return n; };
    const pot = () => { let b = prim(); if (pr() === '^') { mj(); b = Math.pow(b, pot()); } return b; };
    const prod = () => { let v = pot(); while (['*', '/', '%'].includes(pr())) { const o = mj(), w = pot(); v = o === '*' ? v * w : o === '/' ? v / w : v % w; } return v; };
    const suma = () => { let v = prod(); while (['+', '-'].includes(pr())) { const o = mj(), w = prod(); v = o === '+' ? v + w : v - w; } return v; };
    const v = suma(); if (i !== t.length) throw new Error('expressió no vàlida'); return v;
  }
  registra({
    id: 'terminal', nom: 'Terminal', icona: 'icones/terminal.svg', extra: true, desc: 'Ordres de text, com als ordinadors d’abans',
    obre(cos) {
      let cwd = '/Documents', hist = pref.histTerminal || [], pos = hist.length;
      const sortida = el('div', { class: 'term-sortida', role: 'log', 'aria-live': 'polite' });
      const prompt = el('span', { class: 'term-prompt' });
      const inp = el('input', { class: 'term-entrada', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Ordre' });
      const usuari = () => (pref.jo && pref.jo.nom ? pref.jo.nom : 'meh').toLowerCase().normalize('NFD').replace(/[^\w]/g, '') || 'meh';
      const pintaPrompt = () => { prompt.textContent = `${usuari()}@mehos:${cwd.replace(/^\/Documents/, '~')}$ `; };
      const escriu = (t, cls) => { sortida.append(el('pre', { class: cls || '', text: t })); sortida.scrollTop = sortida.scrollHeight; };
      const ORDRES = {
        ajuda: () => escriu(['Ordres que entén Meh OS:', '  ls [carpeta]        llista el que hi ha', '  cd <carpeta>        canvia de carpeta (cd .. per pujar)', '  pwd                 diu on ets', '  cat <fitxer>        mostra un text', '  echo <text> [> fitxer]  escriu un text (o el desa en un fitxer)', '  touch <fitxer>      crea un fitxer buit', '  mkdir <carpeta>     crea una carpeta', '  mv <a> <b>          mou o reanomena', '  rm <fitxer>         esborra', '  obre <app>          obre una app (prova: obre musica)', '  apps                llista les apps instal·lades', '  calc <compte>       calcula (2*(3+4))', '  date, whoami, uname, mehfetch, historial, neteja', '  meh, llana          ja ho veuràs…'].join('\n')),
        help: () => ORDRES.ajuda(),
        ls: async a => { const p = resol(cwd, a[0]); const q = await Arxius.que(p); if (q === 'fitxer') return escriu(nomDe(p)); if (!q) return escriu(`ls: no existeix «${a[0]}»`, 'err'); const ll = await Arxius.llista(p); escriu(ll.length ? ll.map(e => e.carpeta ? e.nom + '/' : e.nom).join('\n') : '(buit)'); },
        dir: a => ORDRES.ls(a),
        cd: async a => { const p = resol(cwd, a[0] || '~'); if (await Arxius.que(p) !== 'carpeta') return escriu(`cd: «${a[0]}» no és una carpeta`, 'err'); cwd = p; pintaPrompt(); },
        pwd: () => escriu(cwd),
        cat: async a => { if (!a[0]) return escriu('cat: digues quin fitxer', 'err'); const d = await Arxius.llegeix(resol(cwd, a[0])); if (!d) return escriu(`cat: no existeix «${a[0]}»`, 'err'); if (d.tipus !== 'text') return escriu('cat: això no és un text. Obre-ho amb l’Organitzador d’arxius.', 'err'); escriu(d.text || '(buit)'); },
        echo: (a, linia) => {
          const m = linia.match(/^echo\s+([\s\S]*?)\s*(>>?)\s*(\S+)\s*$/);
          if (!m) return escriu(linia.replace(/^echo\s*/, ''));
          const p = resol(cwd, m[3]); const text = m[1].replace(/^["']|["']$/g, '');
          return Arxius.llegeix(p).then(d => { Arxius.escriu(p, m[2] === '>>' && d && d.tipus === 'text' ? d.text + '\n' + text : text); });
        },
        touch: async a => { if (!a[0]) return escriu('touch: digues el nom', 'err'); const p = resol(cwd, a[0]); if (await Arxius.que(p)) return; if (!nomValid(nomDe(p))) return escriu('touch: nom no vàlid', 'err'); Arxius.escriu(p, ''); },
        mkdir: a => { if (!a[0]) return escriu('mkdir: digues el nom', 'err'); const p = resol(cwd, a[0]); if (!nomValid(nomDe(p))) return escriu('mkdir: nom no vàlid', 'err'); Arxius.creaCarpeta(p); },
        mv: async a => { if (a.length < 2) return escriu('mv: cal origen i destí', 'err'); await Arxius.mou(resol(cwd, a[0]), resol(cwd, a[1])); },
        rm: async a => { if (!a[0]) return escriu('rm: digues què vols esborrar', 'err'); const p = resol(cwd, a.filter(x => !x.startsWith('-'))[0]); if (!await Arxius.que(p)) return escriu(`rm: no existeix «${a[0]}»`, 'err'); await Arxius.esborra(p); escriu(`esborrat: ${nomDe(p)}`); },
        obre: a => { const q = (a.join(' ') || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); const ap = MehOS.apps().find(x => MehOS.instal(x.id) && (x.id === q || x.nom.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').startsWith(q))); if (!q || !ap) return escriu(`obre: no trobo l’app «${a.join(' ')}»`, 'err'); escriu(`S’obre ${ap.nom}…`); setTimeout(() => obre(ap.id), 400); },
        apps: () => escriu(MehOS.apps().filter(x => MehOS.instal(x.id)).map(x => `${x.id.padEnd(14)} ${x.nom}`).sort().join('\n')),
        calc: a => { try { const v = calcula(a.join('')); escriu(String(Math.round(v * 1e10) / 1e10)); } catch (e) { escriu('calc: ' + e.message, 'err'); } },
        date: () => escriu(new Date().toLocaleString('ca', { dateStyle: 'full', timeStyle: 'medium' })),
        whoami: () => escriu(usuari()),
        uname: () => escriu('Meh OS 1.0 (nucli de pa de pessic) · navegador'),
        hostname: () => escriu('mehos'),
        historial: () => escriu(hist.map((h, i) => `${String(i + 1).padStart(3)}  ${h}`).join('\n') || '(buit)'),
        neteja: () => { sortida.innerHTML = ''; },
        clear: () => ORDRES.neteja(),
        meh: () => escriu(PARAULES_MEH[Math.floor(Math.random() * PARAULES_MEH.length)] + '.', 'meh'),
        llana: () => escriu('La Llana diu: «' + FRASES_LLANA[Math.floor(Math.random() * FRASES_LLANA.length)] + '»', 'meh'),
        mehfetch: () => {
          const n = MehOS.apps().filter(x => MehOS.instal(x.id)).length;
          escriu(['   /\\_/\\      ' + usuari() + '@mehos', '  ( o.o )     ------------', '   > ^ <      Sistema: Meh OS 1.0', '  /|   |\\     Pantalla: ' + innerWidth + '×' + innerHeight, ' (_|   |_)    Apps: ' + n, '              Fons: ' + pref.fons, '              Xarxa: ' + (window.MehXarxa ? MehXarxa.estat() : '—'), '              Lletra: Helvetica'].join('\n'), 'meh');
        },
        sudo: () => escriu('Bon intent. Aquí mana en Meh: «meh».', 'err'),
        exit: () => { escriu('Adéu!'); setTimeout(() => MehOS.tecla('inici'), 400); },
      };
      const parteix = s => (s.match(/"[^"]*"|'[^']*'|\S+/g) || []).map(x => x.replace(/^["']|["']$/g, ''));
      async function executa(linia) {
        escriu(prompt.textContent + linia, 'eco');
        if (!linia.trim()) return;
        hist.push(linia); hist = hist.slice(-60); pos = hist.length; pref.histTerminal = hist; desa();
        const [ord, ...a] = parteix(linia.trim());
        const f = ORDRES[ord.toLowerCase()];
        if (!f) return escriu(`${ord}: no conec aquesta ordre. Escriu «ajuda».`, 'err');
        try { await f(a, linia.trim()); } catch (e) { escriu(`${ord}: ${e.message}`, 'err'); }
      }
      async function completa() {
        const v = inp.value, parts = v.split(' '); const ult = parts.pop();
        if (!parts.length) { const m = Object.keys(ORDRES).filter(k => k.startsWith(ult)); if (m.length === 1) inp.value = m[0] + ' '; else if (m.length) escriu(m.join('  ')); return; }
        const dir = ult.includes('/') ? ult.slice(0, ult.lastIndexOf('/') + 1) : '', tros = ult.slice(dir.length);
        const ll = await Arxius.llista(resol(cwd, dir || '.')).catch(() => null); if (!ll) return;
        const m = ll.filter(e => e.nom.toLowerCase().startsWith(tros.toLowerCase()));
        if (m.length === 1) inp.value = [...parts, dir + m[0].nom + (m[0].carpeta ? '/' : '')].join(' '); else if (m.length) escriu(m.map(e => e.nom).join('  '));
      }
      inp.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); const l = inp.value; inp.value = ''; executa(l); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); if (pos > 0) inp.value = hist[--pos]; }
        else if (e.key === 'ArrowDown') { e.preventDefault(); if (pos < hist.length - 1) inp.value = hist[++pos]; else { pos = hist.length; inp.value = ''; } }
        else if (e.key === 'Tab') { e.preventDefault(); completa(); }
        else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); ORDRES.neteja(); }
      });
      const caixa = el('div', { class: 'terminal', onclick: e => { if (!getSelection().toString()) inp.focus(); } }, sortida, el('div', { class: 'term-linia' }, prompt, inp));
      cos.append(caixa); pintaPrompt();
      escriu('Meh OS Terminal · escriu «ajuda» per veure les ordres.', 'meh');
      setTimeout(() => inp.focus(), 50);
      return { menu: [['Neteja la pantalla', 'icones/esborra.svg', () => ORDRES.neteja()], ['Ajuda', 'icones/info.svg', () => ORDRES.ajuda()]] };
    },
  });

  /* ================= MOIME · Meh OS Image Manipulator Executable ================= */
  registra({
    id: 'moime', nom: 'MOIME', icona: 'icones/moime.svg', extra: true, desc: 'Editor d’imatges: filtres, dibuix, text i adhesius',
    obre(cos, args) {
      const canvas = el('canvas', { class: 'moime-tela', 'aria-label': 'Imatge que estàs editant' }), ctx = canvas.getContext('2d', { willReadFrequently: true });
      let base = null, desfer = [], refer = [], eina = 'filtres', color = '#ef2929', gruix = 8, dibuixant = false, ultim = null, adhesiu = 'meh', nomFitxer = 'imatge';
      const filtres = { llum: 100, contrast: 100, color: 100, gris: 0, sepia: 0, inverteix: 0, desenfoca: 0, to: 0 };
      const ADH = { meh: 'icones/meh.png', llana: 'icones/llana.png', cor: null, estrella: null, crep: null };
      const imgs = {}; Object.entries(ADH).forEach(([k, s]) => { if (s) { const i = new Image(); i.src = s; imgs[k] = i; } });
      const tools = el('div', { class: 'moime-eines' });
      const panell = el('div', { class: 'moime-panell' });
      const inici = el('div', { class: 'moime-inici' });
      const guarda = () => { desfer.push(ctx.getImageData(0, 0, canvas.width, canvas.height)); if (desfer.length > 20) desfer.shift(); refer = []; };
      const posaBase = () => { base = ctx.getImageData(0, 0, canvas.width, canvas.height); Object.assign(filtres, { llum: 100, contrast: 100, color: 100, gris: 0, sepia: 0, inverteix: 0, desenfoca: 0, to: 0 }); };
      function carrega(src, nom) {
        const img = new Image();
        img.onload = () => {
          const e = Math.min(1, 1400 / Math.max(img.width, img.height));
          canvas.width = Math.max(1, Math.round(img.width * e)); canvas.height = Math.max(1, Math.round(img.height * e));
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height); desfer = []; refer = []; posaBase(); nomFitxer = (nom || 'imatge').replace(/\.[^.]+$/, '');
          inici.hidden = true; editor.hidden = false; triaEina('filtres');
        };
        img.onerror = () => toast('No s’ha pogut obrir la imatge.'); img.src = src;
      }
      function nova() { canvas.width = 900; canvas.height = 900; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 900, 900); desfer = []; refer = []; posaBase(); nomFitxer = 'dibuix'; inici.hidden = true; editor.hidden = false; triaEina('pinzell'); }
      const cssFiltre = () => `brightness(${filtres.llum}%) contrast(${filtres.contrast}%) saturate(${filtres.color}%) grayscale(${filtres.gris}%) sepia(${filtres.sepia}%) invert(${filtres.inverteix}%) hue-rotate(${filtres.to}deg) blur(${filtres.desenfoca * canvas.width / 600}px)`;
      function aplicaFiltres() {
        if (!base) return; const t = document.createElement('canvas'); t.width = canvas.width; t.height = canvas.height; t.getContext('2d').putImageData(base, 0, 0);
        ctx.save(); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.filter = cssFiltre(); ctx.drawImage(t, 0, 0); ctx.restore();
      }
      const fixaFiltres = () => { posaBase(); };
      function transforma(tipus) {
        guarda(); const t = document.createElement('canvas'); t.width = canvas.width; t.height = canvas.height; t.getContext('2d').drawImage(canvas, 0, 0);
        if (tipus === 'gira') { canvas.width = t.height; canvas.height = t.width; ctx.save(); ctx.translate(canvas.width, 0); ctx.rotate(Math.PI / 2); ctx.drawImage(t, 0, 0); ctx.restore(); }
        if (tipus === 'mirallH') { ctx.save(); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.translate(canvas.width, 0); ctx.scale(-1, 1); ctx.drawImage(t, 0, 0); ctx.restore(); }
        if (tipus === 'mirallV') { ctx.save(); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.translate(0, canvas.height); ctx.scale(1, -1); ctx.drawImage(t, 0, 0); ctx.restore(); }
        if (tipus.startsWith('retalla')) {
          const [a, b] = tipus.slice(8).split('x').map(Number), r = a / b; let w = t.width, h = t.height;
          if (w / h > r) w = Math.round(h * r); else h = Math.round(w / r);
          canvas.width = w; canvas.height = h; ctx.drawImage(t, (t.width - w) / 2, (t.height - h) / 2, w, h, 0, 0, w, h);
        }
        if (tipus === 'redueix') { canvas.width = Math.max(1, Math.round(t.width / 2)); canvas.height = Math.max(1, Math.round(t.height / 2)); ctx.drawImage(t, 0, 0, canvas.width, canvas.height); }
        if (tipus === 'marc') { const m = Math.round(Math.min(t.width, t.height) * .04); ctx.fillStyle = color; ctx.fillRect(0, 0, canvas.width, m); ctx.fillRect(0, canvas.height - m, canvas.width, m); ctx.fillRect(0, 0, m, canvas.height); ctx.fillRect(canvas.width - m, 0, m, canvas.height); }
        if (tipus === 'pixela') { const p = Math.max(4, Math.round(canvas.width / 60)), w = Math.ceil(canvas.width / p), h = Math.ceil(canvas.height / p), s = document.createElement('canvas'); s.width = w; s.height = h; s.getContext('2d').drawImage(t, 0, 0, w, h); ctx.imageSmoothingEnabled = false; ctx.drawImage(s, 0, 0, canvas.width, canvas.height); ctx.imageSmoothingEnabled = true; }
        posaBase();
      }
      const punt = e => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * canvas.width / r.width, y: (e.clientY - r.top) * canvas.height / r.height }; };
      function dibuixaAdhesiu(p) {
        const m = canvas.width * .18; guarda();
        if (imgs[adhesiu] && imgs[adhesiu].complete) { const i = imgs[adhesiu]; const h = m * i.height / i.width; ctx.drawImage(i, p.x - m / 2, p.y - h / 2, m, h); }
        else { ctx.font = `${m}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText({ cor: '❤️', estrella: '⭐', crep: '🥞' }[adhesiu], p.x, p.y); }
        posaBase(); so(900, .05, 'triangle', .04);
      }
      async function posaText(p) {
        const r = await dialeg({ titol: 'Afegeix un text', icona: 'icones/moime.svg', camps: [{ nom: 't', etiqueta: 'Text' }, { nom: 'm', etiqueta: 'Mida', tipus: 'select', valor: 'm', opcions: [['Petita', 's'], ['Mitjana', 'm'], ['Gran', 'l']] }], botons: [['Posa', true], ['Cancel·la', null]] });
        if (!r || !r.valors.t.trim()) return; guarda();
        const mida = canvas.width * { s: .05, m: .08, l: .13 }[r.valors.m];
        ctx.font = `bold ${mida}px "Helvetica Neue", Helvetica, Arial, "Meh Helvetica", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = mida / 7; ctx.strokeStyle = color === '#ffffff' ? '#000' : '#fff'; ctx.strokeText(r.valors.t, p.x, p.y); ctx.fillStyle = color; ctx.fillText(r.valors.t, p.x, p.y);
        posaBase();
      }
      canvas.addEventListener('pointerdown', e => {
        const p = punt(e);
        if (eina === 'pinzell' || eina === 'goma') { guarda(); dibuixant = true; ultim = p; canvas.setPointerCapture(e.pointerId); traca(p); }
        if (eina === 'adhesius') dibuixaAdhesiu(p);
        if (eina === 'text') posaText(p);
      });
      canvas.addEventListener('pointermove', e => { if (dibuixant) traca(punt(e)); });
      const acaba = () => { if (dibuixant) { dibuixant = false; posaBase(); } };
      canvas.addEventListener('pointerup', acaba); canvas.addEventListener('pointercancel', acaba);
      function traca(p) {
        ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = gruix * canvas.width / 600;
        if (eina === 'goma') ctx.strokeStyle = '#ffffff'; else ctx.strokeStyle = color;
        ctx.beginPath(); ctx.moveTo(ultim.x, ultim.y); ctx.lineTo(p.x + .01, p.y); ctx.stroke(); ctx.restore(); ultim = p;
      }
      const COLORS = ['#000000', '#ffffff', '#ef2929', '#f57900', '#fce94f', '#73d216', '#3465a4', '#75507b', '#c17d11', '#ff8ac6'];
      const selColor = () => el('div', { class: 'moime-colors' }, ...COLORS.map(c => el('button', { type: 'button', 'aria-label': 'Color ' + c, 'aria-pressed': String(c === color), style: 'background:' + c, onclick: () => { color = c; triaEina(eina); } })));
      const control = (nom, k, min, max) => { const i = el('input', { type: 'range', min, max, value: filtres[k], 'aria-label': nom }); i.oninput = () => { filtres[k] = +i.value; aplicaFiltres(); }; i.onchange = () => {}; return el('label', { class: 'moime-control' }, el('span', { text: nom }), i); };
      function triaEina(n) {
        if (eina === 'filtres' && n !== 'filtres') fixaFiltres();
        eina = n; tools.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.e === n)));
        panell.innerHTML = '';
        if (n === 'filtres') {
          panell.append(control('Llum', 'llum', 30, 200), control('Contrast', 'contrast', 30, 200), control('Color', 'color', 0, 250), control('To', 'to', 0, 360), control('Desenfoca', 'desenfoca', 0, 10));
          const pre = (t, f) => el('button', { type: 'button', class: 'boto', text: t, onclick: () => { Object.assign(filtres, { llum: 100, contrast: 100, color: 100, gris: 0, sepia: 0, inverteix: 0, desenfoca: 0, to: 0 }, f); guarda(); aplicaFiltres(); triaEina('filtres'); } });
          panell.append(el('div', { class: 'moime-fila' }, pre('Original', {}), pre('Blanc i negre', { gris: 100, contrast: 115 }), pre('Sèpia', { sepia: 90 }), pre('Vintage', { sepia: 40, contrast: 85, llum: 110, color: 70 }), pre('Viu', { color: 170, contrast: 115 }), pre('Negatiu', { inverteix: 100 }), pre('Bosc de fantasia', { to: 300, color: 140, llum: 108 })));
          panell.querySelectorAll('input').forEach(i => i.addEventListener('pointerdown', () => guarda(), { once: true }));
        }
        if (n === 'transforma') {
          const b = (t, k) => el('button', { type: 'button', class: 'boto', text: t, onclick: () => transforma(k) });
          panell.append(el('div', { class: 'moime-fila' }, b('Gira 90°', 'gira'), b('Mirall ↔', 'mirallH'), b('Mirall ↕', 'mirallV'), b('Quadrat', 'retalla 1x1'), b('4:3', 'retalla 4x3'), b('16:9', 'retalla 16x9'), b('Meitat de mida', 'redueix'), b('Píxels', 'pixela'), b('Marc del color', 'marc')), selColor());
        }
        if (n === 'pinzell' || n === 'goma') {
          const g = el('input', { type: 'range', min: 1, max: 60, value: gruix, 'aria-label': 'Gruix' }); g.oninput = () => { gruix = +g.value; };
          panell.append(el('p', { class: 'moime-ajuda', text: n === 'goma' ? 'Passa el dit per pintar de blanc.' : 'Passa el dit per dibuixar.' }), el('label', { class: 'moime-control' }, el('span', { text: 'Gruix' }), g));
          if (n === 'pinzell') panell.append(selColor());
        }
        if (n === 'text') panell.append(el('p', { class: 'moime-ajuda', text: 'Toca la imatge on vulguis posar el text.' }), selColor());
        if (n === 'adhesius') {
          panell.append(el('p', { class: 'moime-ajuda', text: 'Tria un adhesiu i toca la imatge.' }), el('div', { class: 'moime-fila' }, ...[['meh', 'En Meh'], ['llana', 'La Llana'], ['cor', '❤️'], ['estrella', '⭐'], ['crep', '🥞']].map(([k, t]) => el('button', { type: 'button', class: 'boto', 'aria-pressed': String(adhesiu === k), text: t, onclick: () => { adhesiu = k; triaEina('adhesius'); } }))));
        }
      }
      [['filtres', 'Filtres'], ['transforma', 'Transforma'], ['pinzell', 'Pinzell'], ['goma', 'Goma'], ['text', 'Text'], ['adhesius', 'Adhesius']].forEach(([k, t]) => tools.append(el('button', { type: 'button', 'data-e': k, text: t, onclick: () => triaEina(k) })));
      const fesDesfer = () => { if (!desfer.length) return toast('No hi ha res per desfer.'); refer.push(ctx.getImageData(0, 0, canvas.width, canvas.height)); const d = desfer.pop(); canvas.width = d.width; canvas.height = d.height; ctx.putImageData(d, 0, 0); posaBase(); };
      const fesRefer = () => { if (!refer.length) return; desfer.push(ctx.getImageData(0, 0, canvas.width, canvas.height)); const d = refer.pop(); canvas.width = d.width; canvas.height = d.height; ctx.putImageData(d, 0, 0); posaBase(); };
      async function desa() {
        fixaFiltres(); const data = canvas.toDataURL('image/jpeg', 0.9);
        const v = await dialeg({ titol: 'Desa la imatge', icona: 'icones/moime.svg', opcions: [['A la Galeria', 'g'], ['A Documents/Imatges', 'd'], ['Descarrega a l’aparell', 'b']] });
        try {
          if (v === 'g') { await db.afegeix('fotos', { data, quan: Date.now() }); toast('Desada a la Galeria.'); }
          if (v === 'd') { if (!pref.arxius || !fs().carpetes.includes('/Documents/Imatges')) { fs(); if (!fs().carpetes.includes('/Documents/Imatges')) Arxius.creaCarpeta('/Documents/Imatges'); } let n = `${nomFitxer}-moime.jpg`, k = 2; while (fs().fitxers['/Documents/Imatges/' + n]) n = `${nomFitxer}-moime-${k++}.jpg`; await Arxius.desaImatge('/Documents/Imatges/' + n, data); toast(`Desada com a ${n}`); }
          if (v === 'b') descarrega(`${nomFitxer}-moime.jpg`, data);
        } catch (e) { toast(e.message || 'No s’ha pogut desar.'); }
      }
      const editor = el('div', { class: 'moime', hidden: true }, el('div', { class: 'moime-area' }, canvas), tools, panell,
        el('div', { class: 'barra-baix' }, el('button', { type: 'button', class: 'boto', text: '↶ Desfés', onclick: fesDesfer }), el('button', { type: 'button', class: 'boto', text: '↷ Refés', onclick: fesRefer }), el('span', { style: 'flex:1' }), el('button', { type: 'button', class: 'boto verd', text: 'Desa', onclick: desa })));
      async function pintaInici() {
        inici.innerHTML = '';
        const inp = el('input', { type: 'file', accept: 'image/*', hidden: true }); inp.onchange = async () => { const f = inp.files[0]; if (f) carrega(await redueix(f, 1600), f.name); };
        inici.append(el('div', { class: 'moime-logo' }, el('img', { src: 'il/meh-pintor.webp', alt: 'En Meh pintor', class: 'il-pintor' }), el('div', {}, el('b', { text: 'MOIME' }), el('small', { text: 'Meh OS Image Manipulator Executable' }))),
          el('div', { class: 'llista' }, fila({ icona: 'icones/afegeix.svg', titol: 'Llenç en blanc', sub: 'Per dibuixar des de zero', onclick: nova }), fila({ icona: 'icones/carpeta.svg', titol: 'Imatge de l’aparell', sub: 'Tria una foto o un dibuix', onclick: () => inp.click() }), inp),
          el('p', { class: 'separador', text: 'Fotos de la Galeria' }));
        let fotos = []; try { fotos = await db.tots('fotos'); } catch (e) {}
        const g = el('div', { class: 'galeria' });
        fotos.slice(0, 30).forEach(f => g.append(el('button', { type: 'button', 'aria-label': 'Foto ' + f.id, style: `background-image:url("${f.data}")`, onclick: () => carrega(f.data, 'foto-' + f.id) })));
        IL.forEach((u, i) => g.append(el('button', { type: 'button', 'aria-label': 'Il·lustració ' + (i + 1), style: `background-image:url("${u}")`, onclick: () => carrega(u, 'il·lustracio-' + (i + 1)) })));
        inici.append(g);
      }
      cos.append(el('div', { class: 'moime-cont' }, inici, editor));
      if (args && args.data) carrega(args.data, args.nom); else pintaInici();
      return {
        enrere() { if (!editor.hidden) { editor.hidden = true; inici.hidden = false; pintaInici(); return true; } return false; },
        rep(a) { if (a && a.data) carrega(a.data, a.nom); },
        tecla(e) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.shiftKey ? fesRefer() : fesDesfer(); return true; } return false; },
        menu: () => [['Imatge nova', 'icones/afegeix.svg', () => { editor.hidden = true; inici.hidden = false; pintaInici(); }], ['Desa', 'icones/galeria.svg', desa]],
      };
    },
  });

  /* ================= XARXA DIGITAL =================
     Una xarxa social petita i privada: segueixes números de Meh OS i veus el que publiquen.
     Les publicacions viatgen xifrades de punta a punta, com els missatges. Res no passa per cap empresa. */
  const xd = () => { if (!pref.xd) pref.xd = { segueixo: [], seguidors: [], posts: [], bio: '' }; return pref.xd; };
  const X = () => window.MehXarxa;
  const nomNum = n => (MehOS.nomDe ? MehOS.nomDe(n) : null) || (MehOS.formataNum ? MehOS.formataNum(n) : n);
  const oientsXD = new Set();
  const avisaXD = () => oientsXD.forEach(f => { try { f(); } catch (e) {} });
  function rebXD(ev) {
    const d = xd(), de = String(ev.de);
    if (ev.accio === 'segueix') { if (!d.seguidors.includes(de)) { d.seguidors.push(de); if (MehOS.instal('xarxadigital')) notifica({ titol: 'Xarxa digital', text: `${nomNum(de)} et segueix.`, icona: 'icones/xarxadigital.svg', app: 'xarxadigital' }); }
      d.posts.filter(p => p.de === 'jo').slice(0, 5).forEach(p => X().senyal(de, { tipus: 'xd', accio: 'publica', post: { id: p.id, text: p.text, foto: p.foto || null, quan: p.quan } })); }
    if (ev.accio === 'deixa') d.seguidors = d.seguidors.filter(x => x !== de);
    if (ev.accio === 'publica' && ev.post && d.segueixo.includes(de) && !d.posts.some(p => p.id === ev.post.id && p.de === de)) {
      const p = ev.post; d.posts.push({ id: String(p.id).slice(0, 40), de, text: String(p.text || '').slice(0, 500), foto: typeof p.foto === 'string' && p.foto.startsWith('data:image/') && p.foto.length < 400000 ? p.foto : null, quan: Math.min(Date.now(), +p.quan || Date.now()), likes: [] });
      d.posts.sort((a, b) => b.quan - a.quan); d.posts = d.posts.slice(0, 200);
      if (MehOS.instal('xarxadigital') && Date.now() - p.quan < 36e5) notifica({ titol: `${nomNum(de)} ha publicat`, text: String(p.text || 'Una foto').slice(0, 80), icona: 'icones/xarxadigital.svg', app: 'xarxadigital' });
    }
    if (ev.accio === 'magrada' || ev.accio === 'treu') { const p = d.posts.find(x => x.de === 'jo' && x.id === (ev.ref || ev.id)); if (p) { p.likes = (p.likes || []).filter(x => x !== de); if (ev.accio === 'magrada') p.likes.push(de); } }
    desa(); avisaXD();
  }
  if (window.MehXarxa) MehXarxa.escolta(ev => { if (ev.tipus === 'xd') rebXD(ev); });
  registra({
    id: 'xarxadigital', nom: 'Xarxa digital', icona: 'icones/xarxadigital.svg', extra: true, desc: 'Xarxa social privada i xifrada',
    obre(cos) {
      const enLinia = () => !pref.avio && X() && X().estat() === 'connectat';
      let pest = 'inici', fotoNova = null;
      const barra = el('div', { class: 'pestanyes', role: 'tablist' }), area = el('div', { class: 'desplaca' });
      [['inici', 'Inici'], ['publica', 'Publica'], ['persones', 'Persones']].forEach(([k, t]) => barra.append(el('button', { type: 'button', role: 'tab', 'data-id': k, text: t, onclick: () => tria(k) })));
      function tria(k) { pest = k; barra.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.id === k))); area.innerHTML = ''; ({ inici, publica, persones })[k](); }
      function targeta(p) {
        const meu = p.de === 'jo', jaM = (p.likes || []).includes('jo');
        const cor = el('button', { type: 'button', class: 'xd-cor' + (jaM ? ' fet' : ''), 'aria-label': meu ? `${(p.likes || []).length} m’agrada` : (jaM ? 'Treu el m’agrada' : 'M’agrada'), text: meu ? `❤ ${(p.likes || []).length}` : (jaM ? '❤ T’agrada' : '♡ M’agrada'),
          onclick: async () => { if (meu) return; if (!enLinia()) return toast('Cal connexió.'); p.likes = jaM ? [] : ['jo']; desa(); X().senyal(p.de, { tipus: 'xd', accio: jaM ? 'treu' : 'magrada', ref: p.id }); tria(pest); } });
        const t = el('article', { class: 'xd-post' },
          el('header', {}, el('span', { class: 'avatar', text: (meu ? (pref.jo && pref.jo.nom) || 'Jo' : nomNum(p.de)).charAt(0).toUpperCase(), 'aria-hidden': 'true' }), el('div', {}, el('b', { text: meu ? 'Tu' : nomNum(p.de) }), el('small', { text: dataCurta(p.quan) }))),
          p.text ? el('p', { text: p.text }) : null, p.foto ? el('img', { src: p.foto, alt: 'Foto publicada' }) : null,
          el('footer', {}, cor, meu ? el('button', { type: 'button', class: 'xd-cor', text: 'Esborra', onclick: async () => { if (await confirma('Esborra la publicació', 'Només s’esborra d’aquest telèfon: qui ja l’hagi rebuda la continuarà veient.', 'Esborra')) { xd().posts = xd().posts.filter(x => x !== p); desa(); tria(pest); } } }) : null));
        return t;
      }
      function inici() {
        const d = xd();
        if (!d.segueixo.length && !d.posts.length) { area.append(el('div', { class: 'xd-buit' }, el('img', { src: 'il/xarxa-buida.webp', alt: 'En Meh i la Llana sols al bosc', class: 'il-buit' }), el('p', { text: 'Encara no segueixes ningú.' }), el('p', { text: 'Ves a «Persones» i afegeix el número de Meh OS d’algú que conegui’s. Quan publiqui, ho veuràs aquí.' }), el('button', { type: 'button', class: 'boto verd', text: 'Busca persones', onclick: () => tria('persones') }))); return; }
        const posts = d.posts.filter(p => p.de === 'jo' || d.segueixo.includes(p.de)).sort((a, b) => b.quan - a.quan);
        if (!posts.length) area.append(el('p', { class: 'buit', text: 'Encara no hi ha publicacions. Sigues el primer!' }));
        posts.forEach(p => area.append(targeta(p)));
      }
      function publica() {
        const t = el('textarea', { class: 'xd-text', maxlength: 500, rows: 5, placeholder: 'Què vols explicar?', 'aria-label': 'Text de la publicació' });
        const vista = el('div', { class: 'xd-vista' });
        const pintaFoto = () => { vista.innerHTML = ''; if (fotoNova) vista.append(el('img', { src: fotoNova, alt: 'Foto que publicaràs' }), el('button', { type: 'button', class: 'boto', text: 'Treu la foto', onclick: () => { fotoNova = null; pintaFoto(); } })); };
        const inp = el('input', { type: 'file', accept: 'image/*', hidden: true }); inp.onchange = async () => { const f = inp.files[0]; if (f) { fotoNova = await redueix(f, 720); pintaFoto(); } };
        const n = xd().seguidors.length;
        area.append(el('div', { class: 'xd-form' }, t, vista, inp,
          el('p', { class: 'xd-nota', text: n ? `Ho veuran les ${n} persones que et segueixen. Viatja xifrat de punta a punta.` : 'Encara no et segueix ningú: la publicació només es quedarà aquí fins que algú et segueixi (llavors rebrà les 5 últimes).' }),
          el('div', { class: 'fila-botons' }, el('button', { type: 'button', class: 'boto', text: 'Afegeix una foto', onclick: () => inp.click() }), el('button', { type: 'button', class: 'boto verd', text: 'Publica', onclick: async () => {
            const text = t.value.trim(); if (!text && !fotoNova) return toast('Escriu alguna cosa o afegeix una foto.');
            const post = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), text, foto: fotoNova, quan: Date.now() };
            xd().posts.unshift({ ...post, de: 'jo', likes: [] }); desa();
            let ok = 0; if (enLinia()) for (const s of xd().seguidors) { if (await X().senyal(s, { tipus: 'xd', accio: 'publica', post })) ok++; }
            fotoNova = null; so(1200, .1, 'triangle', .05); toast(xd().seguidors.length ? (enLinia() ? `Publicat! Enviat a ${ok} persones.` : 'Publicat aquí. Sense connexió no s’ha pogut enviar.') : 'Publicat.'); tria('inici');
          } }))));
        pintaFoto(); setTimeout(() => t.focus(), 30);
      }
      function persones() {
        const d = xd(), l = el('div', { class: 'llista' });
        l.append(fila({ icona: 'icones/afegeix.svg', titol: 'Segueix algú', sub: 'Amb el seu número de Meh OS', onclick: segueix }));
        if (pref.jo && pref.jo.num) l.append(el('p', { class: 'xd-nota', text: `El teu número és el ${MehOS.formataNum ? MehOS.formataNum(pref.jo.num) : pref.jo.num}. Dona’l a qui vulguis que et segueixi.` }));
        l.append(el('p', { class: 'separador', text: `Segueixes (${d.segueixo.length})` }));
        d.segueixo.forEach(n => l.append(fila({ icona: 'icones/contactes.svg', titol: nomNum(n), sub: 'Mantén premut per deixar de seguir', onclick: () => deixa(n), context: () => deixa(n) })));
        l.append(el('p', { class: 'separador', text: `Et segueixen (${d.seguidors.length})` }));
        d.seguidors.forEach(n => l.append(fila({ icona: 'icones/contactes.svg', titol: nomNum(n), sub: d.segueixo.includes(n) ? 'Us seguiu mútuament' : 'Toca per seguir-lo tu també', onclick: () => d.segueixo.includes(n) ? null : segueixNum(n) })));
        area.append(l);
      }
      async function segueix() {
        const ops = (pref.contactes || []).filter(c => c.tel && /^\d{7}$/.test(c.tel.replace(/\D/g, '')) && !xd().segueixo.includes(c.tel.replace(/\D/g, ''))).map(c => [c.nom, c.tel.replace(/\D/g, '')]);
        let num = null;
        if (ops.length) num = await dialeg({ titol: 'Segueix', icona: 'icones/xarxadigital.svg', opcions: [...ops, ['Un altre número…', 'altre']] });
        if (!ops.length || num === 'altre') { const r = await dialeg({ titol: 'Segueix un número', icona: 'icones/xarxadigital.svg', camps: [{ nom: 'n', etiqueta: 'Número de Meh OS (7 xifres)', inputmode: 'numeric' }], botons: [['Segueix', true], ['Cancel·la', null]] }); if (!r) return; num = r.valors.n.replace(/\D/g, ''); }
        if (!num) return; segueixNum(num);
      }
      async function segueixNum(num) {
        if (!/^\d{7}$/.test(num)) return toast('El número ha de tenir 7 xifres.');
        if (pref.jo && num === pref.jo.num) return toast('No et pots seguir a tu mateix. Meh.');
        if (!enLinia()) return toast('Cal connexió per seguir algú.');
        toast('Buscant…');
        if (!await X().existeix(num)) return toast('No trobo aquest número. Ha d’haver obert Meh OS amb connexió.');
        const d = xd(); if (!d.segueixo.includes(num)) d.segueixo.push(num); desa();
        await X().senyal(num, { tipus: 'xd', accio: 'segueix' });
        toast(`Ara segueixes ${nomNum(num)}.`); tria('persones');
      }
      async function deixa(n) {
        if (!await confirma('Deixa de seguir', `Vols deixar de seguir ${nomNum(n)}? Les seves publicacions desapareixeran d’aquí.`, 'Deixa de seguir')) return;
        const d = xd(); d.segueixo = d.segueixo.filter(x => x !== n); d.posts = d.posts.filter(p => p.de !== n); desa();
        if (enLinia()) X().senyal(n, { tipus: 'xd', accio: 'deixa' }); tria('persones');
      }
      const treu = (oientsXD.add(() => { if (pest !== 'publica') tria(pest); }), () => oientsXD.clear());
      cos.append(el('div', { class: 'ple' }, barra, area)); tria('inici');
      return { tanca: treu, menu: () => [['Publica', 'icones/afegeix.svg', () => tria('publica')], ['Segueix algú', 'icones/contactes.svg', segueix]] };
    },
  });
})();
