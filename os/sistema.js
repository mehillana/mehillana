/* Meh OS · el nucli del sistema
   Pantalles, tecles, pantalla d'inici amb carpetes, calaix, menú, diàlegs,
   notificacions, alarmes i desament. Les apps són a apps.js. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const el = (tag, props = {}, ...fills) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    fills.flat().forEach(f => f != null && f !== false && e.append(f));
    return e;
  };

  /* ---------- preferències (es desen en aquest navegador) ---------- */
  const CLAU = 'meh-os-3';
  const pref = {
    jo: null, fons: 'ones', llavor: 1, so: true, vibra: true, avio: false, gps: true, llum: 1, inici: null, notifs: [], alarmes: [], contactes: null, converses: {}, registre: [],
    notes: [], esdeveniments: {}, recordSerp: 0, recordPesca: null, pendents: [],
  };
  try { Object.assign(pref, JSON.parse(localStorage.getItem(CLAU) || '{}')); } catch (e) {}
  let tempsDesa = null;
  const desa = () => { clearTimeout(tempsDesa); tempsDesa = setTimeout(() => { try { localStorage.setItem(CLAU, JSON.stringify(pref)); } catch (e) { toast('No s’ha pogut desar: no hi ha prou espai.'); } }, 150); };
  window.addEventListener('pagehide', () => { try { localStorage.setItem(CLAU, JSON.stringify(pref)); } catch (e) {} });

  /* ---------- base de dades per a fotos i gravacions ---------- */
  let dbP = null;
  const obreDb = () => dbP || (dbP = new Promise((ok, ko) => {
    const r = indexedDB.open('meh-os', 2);
    r.onupgradeneeded = () => {
      ['fotos', 'veus'].forEach(n => { if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n, { keyPath: 'id', autoIncrement: true }); });
      if (!r.result.objectStoreNames.contains('adjunts')) r.result.createObjectStore('adjunts', { keyPath: 'id' });
    };
    r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error);
  }));
  const db = {
    async tots(m) { const d = await obreDb(); return new Promise((ok, ko) => { const r = d.transaction(m).objectStore(m).getAll(); r.onsuccess = () => ok(r.result.reverse()); r.onerror = () => ko(r.error); }); },
    async afegeix(m, v) { const d = await obreDb(); return new Promise((ok, ko) => { const r = d.transaction(m, 'readwrite').objectStore(m).add(v); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); }); },
    async esborra(m, id) { const d = await obreDb(); return new Promise((ok, ko) => { const r = d.transaction(m, 'readwrite').objectStore(m).delete(id); r.onsuccess = () => ok(); r.onerror = () => ko(r.error); }); },
    async posa(m, v) { const d = await obreDb(); return new Promise((ok, ko) => { const r = d.transaction(m, 'readwrite').objectStore(m).put(v); r.onsuccess = () => ok(); r.onerror = () => ko(r.error); }); },
    async agafa(m, id) { const d = await obreDb(); return new Promise((ok, ko) => { const r = d.transaction(m).objectStore(m).get(id); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); }); },
    async buida(m) { const d = await obreDb(); return new Promise((ok, ko) => { const r = d.transaction(m, 'readwrite').objectStore(m).clear(); r.onsuccess = () => ok(); r.onerror = () => ko(r.error); }); },
  };

  /* ---------- so i vibració ---------- */
  let audio = null;
  const ctxAudio = () => { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); } catch (e) {} return audio; };
  function so(freq = 880, durada = 0.04, tipus = 'square', volum = 0.03, retard = 0) {
    if (!pref.so) return;
    const a = ctxAudio(); if (!a) return;
    const t = a.currentTime + retard, o = a.createOscillator(), g = a.createGain();
    o.type = tipus; o.frequency.value = freq;
    g.gain.setValueAtTime(volum, t); g.gain.exponentialRampToValueAtTime(0.0001, t + durada);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + durada + 0.02);
  }
  const vibra = ms => { if (pref.vibra && navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) try { navigator.vibrate(ms); } catch (e) {} };
  const clic = () => so(1100, 0.025);

  /* ---------- toast ---------- */
  let tempsToast = null;
  function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('visible'); clearTimeout(tempsToast); tempsToast = setTimeout(() => e.classList.remove('visible'), 2600); }

  /* ---------- diàlegs d'Android 1 ----------
     dialeg({ titol, icona, text, camps:[{nom, etiqueta, tipus, valor, opcions}], opcions:[[text, valor]], botons:[[text, valor]] })
     Torna una promesa amb { boto, valors } (o el valor de l'opció triada), o null si es cancel·la. */
  let tancaDialeg = null;
  function dialeg(o) {
    return new Promise(acaba => {
      const d = $('#dialeg'); d.innerHTML = '';
      const focusAbans = document.activeElement;
      const fi = v => { d.hidden = true; d.innerHTML = ''; tancaDialeg = null; if (focusAbans && focusAbans.isConnected) focusAbans.focus(); acaba(v); };
      tancaDialeg = () => fi(null);
      const caixa = el('div', { class: 'caixa-dialeg' });
      if (o.titol) caixa.append(el('p', { class: 'titol-dialeg', id: 'dialeg-titol' }, o.icona ? el('img', { src: o.icona, alt: '' }) : null, o.titol));
      const cos = el('div', { class: 'cos-dialeg' });
      if (o.imatge) cos.append(el('img', { src: o.imatge, alt: '', class: 'il-dialeg' }));
      if (o.text) cos.append(el('p', { style: 'margin:0 0 6px', text: o.text }));
      const camps = {};
      (o.camps || []).forEach(c => {
        const id = 'c-' + c.nom;
        cos.append(el('label', { for: id, text: c.etiqueta }));
        let inp;
        if (c.tipus === 'checks') {
          inp = el('div', { class: 'caselles', id });
          c.opcions.forEach(([t, v]) => inp.append(el('label', { class: 'casella-fila' }, el('input', { type: 'checkbox', value: v }), t)));
          inp.value = null; camps[c.nom] = { get value() { return [...inp.querySelectorAll('input:checked')].map(x => x.value); } }; cos.append(inp); return;
        }
        if (c.tipus === 'select') { inp = el('select', { id }); c.opcions.forEach(([t, v]) => inp.append(el('option', { value: v, text: t, selected: String(v) === String(c.valor) }))); }
        else if (c.tipus === 'textarea') { inp = el('textarea', { id, rows: 3 }); inp.value = c.valor || ''; }
        else { inp = el('input', { id, type: c.tipus || 'text', placeholder: c.placeholder, inputmode: c.inputmode, autocomplete: 'off' }); inp.value = c.valor || ''; }
        camps[c.nom] = inp; cos.append(inp);
      });
      if (o.text || o.imatge || (o.camps || []).length) caixa.append(cos);
      if (o.opcions) {
        const ll = el('div', { class: 'opcions-dialeg' });
        o.opcions.forEach(([t, v]) => ll.append(el('button', { type: 'button', text: t, onclick: () => { clic(); fi(v); } })));
        caixa.append(ll);
      }
      const botons = o.botons || (o.opcions ? [['Cancel·la', null]] : [['D’acord', true]]);
      const bb = el('div', { class: 'botons-dialeg' });
      const valors = () => Object.fromEntries(Object.entries(camps).map(([k, i]) => [k, i.value]));
      botons.forEach(([t, v]) => bb.append(el('button', { type: 'button', text: t, onclick: () => { clic(); fi(v == null ? null : { boto: v, valors: valors() }); } })));
      caixa.append(bb);
      caixa.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); fi({ boto: botons[0][1], valors: valors() }); } });
      d.append(caixa); d.hidden = false;
      setTimeout(() => (caixa.querySelector('input, select, textarea') || caixa.querySelector('.opcions-dialeg button') || bb.querySelector('button')).focus(), 30);
    });
  }
  const confirma = (titol, text, si = 'D’acord') => dialeg({ titol, icona: 'icones/info.svg', text, botons: [[si, true], ['Cancel·la', null]] }).then(r => !!r);

  /* ---------- idioma de l'app Naan (català, anglès o castellà) ---------- */
  const tn = t => { const d = window.NAAN_IDIOMES && pref.idiomaNaan && window.NAAN_IDIOMES[pref.idiomaNaan]; return (d && d[t]) || t; };

  /* ---------- les apps ---------- */
  const APPS = [];
  const app = id => APPS.find(a => a.id === id);
  const iconaDe = a => a.logo || a.icona;
  function registra(a) { APPS.push(a); }
  const W = 'https://mehillana.github.io';
  [
    ['cartera', 'Cartera', '/mehillana/cartera/', 'cartera.svg'], ['lavender', 'Lavender', '/lavender/', 'lavender.svg'], ['tiramisu', 'Tiramisú', '/tiramisu/', 'tiramisu.svg'],
    ['octavia', 'Octavià', '/octavia/', 'octavia.svg'], ['cuquilleta', 'Cuquilleta', '/cuquilleta/', 'cuquilleta.svg'], ['laconferencia', 'La Conferència', '/laconferencia/', 'laconferencia.webp'], ['noseque', 'Noséquè', '/noseque/', 'noseque.webp'],
    ['ateneu', 'Ateneu', '/ateneu/', 'ateneu.svg'], ['localteach', 'LocalTeach', '/localteach/', 'localteach.webp'], ['projectai', 'ProjectAI', '/projectai/', 'projectai.webp'],
    ['farmia', 'Farmia', '/farmia/', 'farmia.webp'], ['chaufa', 'Chaufa', '/chaufa/', 'chaufa.svg'],
  ].forEach(([id, nom, ruta, logo]) => registra({ id, nom, url: W + ruta, logo: '../logos/' + logo, mehillana: true }));
  registra({ id: 'blog', nom: 'Blog', url: W + '/blog/', icona: 'icones/blog.svg', mehillana: true });
  registra({ id: 'portafoli', nom: 'Portafoli', url: W + '/', icona: 'icones/portafoli.svg', mehillana: true });

  const INICI_DEFECTE = () => [
    { app: 'naan' }, { app: 'llana' }, { app: 'mapes' }, { app: 'musica' },
    { app: 'camera' }, { app: 'galeria' }, { app: 'arxius' }, { app: 'temps' },
    { carpeta: 'Eines', apps: ['rellotge', 'calendari', 'calculadora', 'notes', 'gravadora', 'llanterna', 'temps'] },
    { carpeta: 'Jocs', apps: ['mehkart', 'detectiu', 'mehcorre', 'blocs', 'memoria', 'paraula', 'serp', 'pescamines', 'tresenratlla'] },
    { app: 'navegador' }, { app: 'ajustos' },
    { app: 'botiga', p: 1 }, { app: 'temps', p: 1 }, { app: 'calendari', p: 1 }, { app: 'notes', p: 1 },
    { carpeta: '/mehillana', p: 1, apps: APPS.filter(a => a.mehillana).map(a => a.id) },
    { app: 'mehkart', p: 2 }, { app: 'detectiu', p: 2 },
  ];

  /* ---------- hora ---------- */
  const fHora = new Intl.DateTimeFormat('ca', { hour: '2-digit', minute: '2-digit' });
  const fData = new Intl.DateTimeFormat('ca', { weekday: 'long', day: 'numeric', month: 'long' });
  function rellotge() {
    const ara = new Date(), h = fHora.format(ara), d = fData.format(ara);
    $('#hora-barra').textContent = h; $('#hora-bloqueig').textContent = h;
    $('#data-bloqueig').textContent = d; $('#notif-data').textContent = d;
    const s = ara.getSeconds(), m = ara.getMinutes() + s / 60, hh = (ara.getHours() % 12) + m / 60;
    $('#agulla-h').setAttribute('transform', `rotate(${hh * 30} 100 100)`);
    $('#agulla-m').setAttribute('transform', `rotate(${m * 6} 100 100)`);
    $('#agulla-s').setAttribute('transform', `rotate(${s * 6} 100 100)`);
    if (s === 0 || !rellotge.fet) { revisaAlarmes(ara); rellotge.fet = true; }
  }

  /* ---------- vistes ---------- */
  let vista = 'arrencada', oberta = null, origen = 'inici', carpetaOberta = null;
  function mostra(nom, focus = true) {
    document.querySelectorAll('.vista').forEach(v => v.classList.toggle('activa', v.id === nom));
    vista = nom; $('#pantalla').dataset.vista = nom; if (window.MehFons) MehFons.pausa(nom === 'app');
    tancaMenu(); tancaNotif(); tancaCarpeta();
    if (focus) setTimeout(() => {
      if (nom === 'inici') ($('#graella-inici .icona-app.ultima') || $('#graella-inici .icona-app') || $('#pestanya')).focus();
      if (nom === 'calaix') ($('#graella .icona-app.ultima:not([hidden])') || $('#graella .icona-app:not([hidden])') || $('#graella')).focus();
      if (nom === 'bloqueig') $('#desbloqueja').focus();
    }, 30);
  }

  /* ---------- pulsació llarga (o clic dret) ---------- */
  function premLlarg(boto, accio) {
    let t = null, fet = false;
    boto.addEventListener('pointerdown', e => { if (e.button) return; fet = false; t = setTimeout(() => { fet = true; vibra(30); accio(); }, 550); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => boto.addEventListener(ev, () => clearTimeout(t)));
    boto.addEventListener('click', e => { if (fet) { e.stopImmediatePropagation(); e.preventDefault(); fet = false; } }, true);
    boto.addEventListener('contextmenu', e => { e.preventDefault(); clearTimeout(t); accio(); });
  }

  /* ---------- icones ---------- */
  function iconaApp(a, opts = {}) {
    const b = el('button', { type: 'button', class: 'icona-app', 'data-app': a.id, onclick: () => obre(a.id) },
      el('img', { src: iconaDe(a), alt: '', class: a.logo ? 'logo' : null }), el('span', { text: a.nom }));
    const n = insignia(a.id); if (n) b.append(el('span', { class: 'insignia', text: n }));
    if (opts.arrossega != null) arrossegable(b, opts.arrossega, () => opts.context(a, b));
    else if (opts.context) premLlarg(b, () => opts.context(a, b));
    b._context = opts.context ? () => opts.context(a, b) : null;
    return b;
  }
  function iconaCarpeta(it, i) {
    const b = el('button', { type: 'button', class: 'icona-app icona-carpeta', 'data-carpeta': i, onclick: () => obreCarpeta(i) },
      el('img', { src: 'icones/carpeta.svg', alt: '' }), el('span', { text: it.carpeta }));
    const mini = el('span', { class: 'mini-apps', 'aria-hidden': 'true' });
    it.apps.slice(0, 4).forEach(id => { const a = app(id); if (a) mini.append(el('img', { src: iconaDe(a), alt: '' })); });
    b.append(mini);
    const n = it.apps.reduce((s, id) => s + (insignia(id) || 0), 0); if (n) b.append(el('span', { class: 'insignia', text: n }));
    b._context = () => contextCarpeta(i);
    return b;
  }
  const insignia = id => id === 'naan' ? (insignia('missatges') || 0) + (insignia('telefon') || 0) || '' : id === 'missatges' ? Object.values(pref.converses).reduce((s, c) => s + (c.noLlegits || 0), 0) : id === 'telefon' ? pref.registre.filter(r => r.tipus === 'perduda' && !r.vista).length : 0;

  /* ---------- pantalla d'inici ---------- */
  const instal = id => { const a = app(id); if (!a) return false; return a.extra ? (pref.posades || []).includes(id) : !(pref.tretes || []).includes(id); };
  function inici() {
    if (!pref.inici) pref.inici = INICI_DEFECTE();
    pref.inici = pref.inici.filter(it => it.carpeta || instal(it.app));
    pref.inici.forEach(it => { if (it.p == null) it.p = 0; if (it.carpeta) it.apps = it.apps.filter(instal); });
    return pref.inici;
  }
  const PAGINES = 3;
  function pintaInici() {
    const g = $('#graella-inici'), act = document.activeElement, focusIdx = act && g.contains(act) && act.dataset.idx != null ? +act.dataset.idx : null;
    const scroll = g.scrollLeft;
    g.innerHTML = '';
    const pags = Array.from({ length: PAGINES }, (_, p) => el('div', { class: 'pagina-inici', 'data-p': p, 'aria-label': `Pàgina ${p + 1}` }));
    inici().forEach((it, i) => { const b = it.carpeta ? iconaCarpeta(it, i) : iconaApp(app(it.app), { context: () => contextInici(i), arrossega: i }); b.dataset.idx = i; if (it.carpeta) arrossegable(b, i, () => contextCarpeta(i)); pags[Math.min(PAGINES - 1, it.p || 0)].append(b); });
    pags.forEach(p => g.append(p));
    g.scrollLeft = scroll;
    const punts = $('#punts-inici'); punts.innerHTML = '';
    pags.forEach((_, p) => punts.append(el('button', { type: 'button', 'aria-label': `Pàgina ${p + 1}`, onclick: () => g.scrollTo({ left: p * g.clientWidth, behavior: 'smooth' }) })));
    marcaPunt();
    if (focusIdx != null) { const f = g.querySelector(`[data-idx="${focusIdx}"]`); if (f) f.focus({ preventScroll: false }); }
    // ginys que es poden amagar
    const gy = pref.ginys || {};
    $('#cerca-inici').hidden = gy.cerca === false; $('#giny-energia').hidden = gy.energia === false; $('#giny-rellotge').hidden = gy.rellotge === false;
  }
  function marcaPunt() { const g = $('#graella-inici'), p = Math.round(g.scrollLeft / Math.max(1, g.clientWidth)); $('#punts-inici').querySelectorAll('button').forEach((b, i) => b.classList.toggle('actiu', i === p)); }
  $('#graella-inici').addEventListener('scroll', () => { clearTimeout(marcaPunt.t); marcaPunt.t = setTimeout(marcaPunt, 60); });

  /* arrossegar icones de la pantalla d'inici: mantén premut i mou */
  function arrossegable(b, i, context) {
    let t = null, ini = null, fantasma = null, actiu = false, vora = null;
    const fi = () => { clearTimeout(t); clearTimeout(vora); if (fantasma) fantasma.remove(); fantasma = null; b.classList.remove('arrossegant'); };
    b.addEventListener('pointerdown', e => {
      if (e.button) return; ini = { x: e.clientX, y: e.clientY }; actiu = false;
      t = setTimeout(() => { actiu = true; vibra(30); b.classList.add('arrossegant'); fantasma = b.cloneNode(true); fantasma.classList.add('fantasma'); fantasma.style.left = (e.clientX - 46) + 'px'; fantasma.style.top = (e.clientY - 40) + 'px'; document.body.append(fantasma); try { b.setPointerCapture(e.pointerId); } catch (er) {} }, 500);
    });
    b.addEventListener('pointermove', e => {
      if (!ini) return;
      if (!actiu) { if (Math.hypot(e.clientX - ini.x, e.clientY - ini.y) > 10) { clearTimeout(t); ini = null; } return; }
      fantasma.style.left = (e.clientX - 46) + 'px'; fantasma.style.top = (e.clientY - 40) + 'px';
      const g = $('#graella-inici'), r = g.getBoundingClientRect();
      clearTimeout(vora);
      if (e.clientX < r.left + 28 || e.clientX > r.right - 28) vora = setTimeout(() => g.scrollBy({ left: (e.clientX < r.left + 28 ? -1 : 1) * g.clientWidth, behavior: 'smooth' }), 450);
    });
    b.addEventListener('pointerup', e => {
      if (!actiu) { clearTimeout(t); ini = null; return; }
      const mogut = Math.hypot(e.clientX - ini.x, e.clientY - ini.y) > 12; ini = null;
      fantasma.style.display = 'none'; const sota = document.elementFromPoint(e.clientX, e.clientY); fi();
      b._evitaClic = true; setTimeout(() => { b._evitaClic = false; }, 50);
      if (!mogut) return context();
      deixa(i, sota);
    });
    b.addEventListener('pointercancel', () => { fi(); ini = null; });
    b.addEventListener('click', e => { if (b._evitaClic) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    b.addEventListener('contextmenu', e => { e.preventDefault(); clearTimeout(t); context(); });
  }
  function deixa(i, sota) {
    const ll = inici(), it = ll[i]; if (!it || !sota) return;
    const desti = sota.closest('#graella-inici .icona-app'), pagina = sota.closest('.pagina-inici');
    if (desti && +desti.dataset.idx !== i) {
      const j = +desti.dataset.idx, d = ll[j];
      if (d.carpeta && it.app) { d.apps.push(it.app); ll.splice(i, 1); toast(`${app(it.app).nom} és ara a «${d.carpeta}».`); }
      else { ll.splice(i, 1); it.p = d.p; ll.splice(ll.indexOf(d), 0, it); }
    } else if (pagina) { ll.splice(i, 1); it.p = +pagina.dataset.p; ll.push(it); }
    so(700, .04); desa(); pintaInici();
  }
  const mou = (llista, i, d) => { const j = i + d; if (j < 0 || j >= llista.length) return; [llista[i], llista[j]] = [llista[j], llista[i]]; };
  async function triaCarpeta(excepte) {
    const carpetes = inici().map((it, i) => [it, i]).filter(([it, i]) => it.carpeta && i !== excepte);
    const v = await dialeg({ titol: 'Tria una carpeta', icona: 'icones/carpeta.svg', opcions: [...carpetes.map(([it, i]) => [it.carpeta, i]), ['Carpeta nova…', 'nova']] });
    if (v == null) return null;
    if (v !== 'nova') return v;
    const r = await dialeg({ titol: 'Carpeta nova', icona: 'icones/carpeta.svg', camps: [{ nom: 'nom', etiqueta: 'Nom de la carpeta', valor: 'Carpeta' }], botons: [['Crea', true], ['Cancel·la', null]] });
    if (!r || !r.valors.nom.trim()) return null;
    inici().push({ carpeta: r.valors.nom.trim().slice(0, 24), apps: [] }); return inici().length - 1;
  }
  async function contextInici(i) {
    const it = inici()[i], a = app(it.app);
    const v = await dialeg({ titol: a.nom, icona: iconaDe(a), opcions: [['Obre', 'obre'], ['Mou a una carpeta', 'carpeta'], ['Mou cap a l’esquerra', -1], ['Mou cap a la dreta', 1], ...[0, 1, 2].filter(p => p !== it.p).map(p => [`Mou a la pàgina ${p + 1}`, 'p' + p]), ['Treu de la pantalla d’inici', 'treu']] });
    if (typeof v === 'string' && /^p\d$/.test(v)) { it.p = +v[1]; desa(); pintaInici(); return; }
    if (v === 'obre') return obre(a.id);
    if (v === 'treu') { inici().splice(i, 1); toast(`${a.nom} s’ha tret de l’inici. Continua al calaix.`); }
    if (v === -1 || v === 1) mou(inici(), i, v);
    if (v === 'carpeta') { const c = await triaCarpeta(); if (c == null) return; const nom = inici()[c].carpeta; inici()[c].apps.push(a.id); inici().splice(i, 1); toast(`${a.nom} és ara a «${nom}».`); }
    desa(); pintaInici();
  }
  async function contextCarpeta(i) {
    const it = inici()[i];
    const v = await dialeg({ titol: it.carpeta, icona: 'icones/carpeta.svg', opcions: [['Obre', 'obre'], ['Canvia el nom', 'nom'], ['Mou cap a l’esquerra', -1], ['Mou cap a la dreta', 1], ...[0, 1, 2].filter(p => p !== it.p).map(p => [`Mou a la pàgina ${p + 1}`, 'p' + p]), ['Esborra la carpeta', 'esborra']] });
    if (typeof v === 'string' && /^p\d$/.test(v)) { it.p = +v[1]; desa(); pintaInici(); return; }
    if (v === 'obre') return obreCarpeta(i);
    if (v === 'nom') { const r = await dialeg({ titol: 'Canvia el nom', icona: 'icones/carpeta.svg', camps: [{ nom: 'nom', etiqueta: 'Nom de la carpeta', valor: it.carpeta }], botons: [['Desa', true], ['Cancel·la', null]] }); if (r && r.valors.nom.trim()) it.carpeta = r.valors.nom.trim().slice(0, 24); }
    if (v === -1 || v === 1) mou(inici(), i, v);
    if (v === 'esborra' && await confirma('Esborra la carpeta', `Vols esborrar «${it.carpeta}»? Les apps no s’esborren: continuen al calaix.`, 'Esborra')) inici().splice(i, 1);
    desa(); pintaInici(); if (carpetaOberta === i && v === 'nom') obreCarpeta(i);
  }

  /* carpeta oberta */
  function obreCarpeta(i) {
    const it = inici()[i]; if (!it) return;
    clic(); carpetaOberta = i;
    $('#carpeta-nom').textContent = it.carpeta;
    const g = $('#carpeta-apps'); g.innerHTML = '';
    it.apps.map(app).filter(Boolean).forEach(a => g.append(iconaApp(a, { context: () => contextDinsCarpeta(i, a.id) })));
    if (!it.apps.length) g.append(el('p', { class: 'buit', text: 'La carpeta és buida. Mantén premuda una app del calaix i tria «Afegeix a una carpeta».' }));
    $('#carpeta').hidden = false;
    setTimeout(() => ($('#carpeta-apps .icona-app') || $('#carpeta-cap')).focus(), 30);
  }
  function tancaCarpeta() { $('#carpeta').hidden = true; carpetaOberta = null; }
  async function contextDinsCarpeta(i, id) {
    const it = inici()[i], a = app(id);
    const v = await dialeg({ titol: a.nom, icona: iconaDe(a), opcions: [['Obre', 'obre'], ['Mou a la pantalla d’inici', 'inici'], ['Mou a una altra carpeta', 'carpeta'], ['Treu de la carpeta', 'treu']] });
    if (v === 'obre') return obre(id);
    if (v == null) return;
    if (v === 'carpeta') { const c = await triaCarpeta(i); if (c == null) return; inici()[c].apps.push(id); }
    it.apps = it.apps.filter(x => x !== id);
    if (v === 'inici') inici().push({ app: id });
    desa(); pintaInici(); obreCarpeta(i);
  }
  $('#carpeta').addEventListener('click', e => { if (e.target.id === 'carpeta') tancaCarpeta(); });
  $('#carpeta-cap').addEventListener('click', () => contextCarpeta(carpetaOberta));

  /* ---------- calaix ---------- */
  function pintaCalaix() {
    const g = $('#graella'); g.innerHTML = '';
    [...APPS].filter(a => instal(a.id) && !a.dinsNaan).sort((a, b) => a.nom.localeCompare(b.nom, 'ca', { sensitivity: 'base' })).forEach(a => g.append(iconaApp(a, { context: contextCalaix })));
  }
  async function contextCalaix(a) {
    const v = await dialeg({ titol: a.nom, icona: iconaDe(a), opcions: [['Obre', 'obre'], ['Afegeix a la pantalla d’inici', 'inici'], ['Afegeix a una carpeta', 'carpeta']] });
    if (v === 'obre') return obre(a.id);
    if (v === 'inici') { inici().push({ app: a.id }); toast(`${a.nom} s’ha afegit a l’inici.`); }
    if (v === 'carpeta') { const c = await triaCarpeta(); if (c == null) return; inici()[c].apps.push(a.id); toast(`${a.nom} s’ha afegit a «${inici()[c].carpeta}».`); }
    desa(); pintaInici();
  }
  function filtra(t) {
    const net = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const q = net(t.trim()); let n = 0;
    document.querySelectorAll('#graella .icona-app').forEach(b => { const ok = !q || net(app(b.dataset.app).nom).includes(q); b.hidden = !ok; n += ok; });
    return n;
  }
  const obreCalaix = () => { clic(); filtra(''); mostra('calaix'); };
  $('#pestanya').addEventListener('click', obreCalaix);
  $('#giny-rellotge').addEventListener('click', () => obre('rellotge'));
  $('#cerca-inici').addEventListener('submit', e => {
    e.preventDefault();
    const q = $('#cerca-text').value;
    if (!q.trim()) return obreCalaix();
    const n = filtra(q); mostra('calaix');
    if (!n) { toast(`No hi ha cap app que es digui «${q}».`); filtra(''); }
    $('#cerca-text').value = '';
  });

  /* ---------- obrir apps ---------- */
  const DINS_NAAN = { missatges: 'xats', telefon: 'trucades', contactes: 'contactes' };
  function obre(id, args, directe) {
    if (DINS_NAAN[id] && !directe && app('naan')) return obre('naan', { pestanya: DINS_NAAN[id], args });
    const a = app(id); if (!a) return;
    clic();
    if (vista === 'app' && oberta && oberta.id === id && oberta.rep) { oberta.rep(args); return; }
    if (vista !== 'app') origen = vista === 'calaix' ? 'calaix' : 'inici';
    document.querySelectorAll('.icona-app.ultima').forEach(b => b.classList.remove('ultima'));
    document.querySelectorAll(`.icona-app[data-app="${id}"]`).forEach(b => b.classList.add('ultima'));
    tancaApp();
    $('#app-nom').textContent = a.nom; $('#app-icona').src = iconaDe(a);
    const cos = $('#app-cos'); cos.innerHTML = '';
    mostra('app', false);
    if (a.url) {
      const carrega = el('div', { class: 'carregant' }, el('span', { text: `S’està obrint ${a.nom}…` }));
      const fr = el('iframe', { src: a.url, title: a.nom, allow: 'microphone; camera; clipboard-write; fullscreen; gamepad; geolocation' });
      fr.addEventListener('load', () => carrega.remove());
      cos.append(fr, carrega); oberta = { id };
    } else {
      oberta = Object.assign(a.obre(cos, args) || {}, { id });
    }
  }
  function tancaApp() { if (oberta && oberta.tanca) try { oberta.tanca(); } catch (e) {} oberta = null; $('#app-cos').innerHTML = ''; }
  const titol = t => { $('#app-nom').textContent = t; };
  function bloqueja() { tancaApp(); mostra('bloqueig'); }

  /* ---------- menú d'Android 1 ---------- */
  function obreMenu() {
    const m = $('#menu');
    if (!m.hidden) return tancaMenu();
    let items = [];
    const focus = document.activeElement;
    if (!$('#carpeta').hidden) {
      const i = carpetaOberta;
      items = [['Canvia el nom', 'icones/carpeta.svg', () => contextCarpeta(i)], ['Tanca', 'icones/inici.svg', tancaCarpeta]];
      if (focus && focus.dataset.app) items.unshift(['Opcions de l’app', 'icones/ajustos.svg', () => contextDinsCarpeta(i, focus.dataset.app)]);
    } else if (vista === 'inici') {
      items = [['Afegeix', 'icones/afegeix.svg', afegeix], ['Fons de pantalla', 'icones/fons.svg', () => obre('ajustos', 'fons')], ['Cerca', 'icones/cerca.svg', () => $('#cerca-text').focus()],
        ['Notificacions', 'icones/info.svg', obreNotif], ['Ajustos', 'icones/ajustos.svg', () => obre('ajustos')], ['Bloqueja', 'icones/bloqueja.svg', bloqueja]];
      if (focus && focus._context && $('#graella-inici').contains(focus)) items.unshift(['Opcions de la icona', 'icones/ajustos.svg', focus._context]);
    } else if (vista === 'calaix') {
      items = [['Cerca', 'icones/cerca.svg', cercaCalaix], ['Ajustos', 'icones/ajustos.svg', () => obre('ajustos')], ['Bloqueja', 'icones/bloqueja.svg', bloqueja]];
      if (focus && focus._context) items.unshift(['Afegeix a l’inici o a una carpeta', 'icones/afegeix.svg', focus._context]);
    } else if (vista === 'app') {
      const propis = oberta && oberta.menu ? (typeof oberta.menu === 'function' ? oberta.menu() : oberta.menu) : [];
      items = [...propis, ['Inici', 'icones/inici.svg', () => tecla('inici')], ['Tanca l’app', 'icones/esborra.svg', () => { tancaApp(); mostra(origen); }]];
    }
    if (!items.length) return;
    items = items.slice(0, 6);
    m.className = items.length === 4 || items.length === 2 ? 'dos' : '';
    m.innerHTML = '';
    items.forEach(([t, ic, f]) => m.append(el('button', { type: 'button', role: 'menuitem', onclick: () => { tancaMenu(); f(); } }, el('img', { src: ic || 'icones/ajustos.svg', alt: '' }), t)));
    m.hidden = false; m.querySelector('button').focus(); so(660, 0.03);
  }
  function tancaMenu() { $('#menu').hidden = true; }
  document.addEventListener('pointerdown', e => { if (!$('#menu').hidden && !e.target.closest('#menu, .tecles')) tancaMenu(); }, true);
  async function afegeix() {
    const v = await dialeg({ titol: 'Afegeix a l’inici', icona: 'icones/afegeix.svg', opcions: [['Drecera d’una app', 'app'], ['Carpeta nova', 'carpeta']] });
    if (v === 'carpeta') { const c = await triaCarpetaNova(); if (c != null) toast('Carpeta creada. Mantén premudes les apps per posar-les-hi.'); }
    if (v === 'app') {
      const id = await dialeg({ titol: 'Tria una app', icona: 'icones/afegeix.svg', opcions: [...APPS].sort((a, b) => a.nom.localeCompare(b.nom, 'ca')).map(a => [a.nom, a.id]) });
      if (id) { inici().push({ app: id }); toast(`${app(id).nom} s’ha afegit a l’inici.`); }
    }
    desa(); pintaInici();
  }
  async function triaCarpetaNova() {
    const r = await dialeg({ titol: 'Carpeta nova', icona: 'icones/carpeta.svg', camps: [{ nom: 'nom', etiqueta: 'Nom de la carpeta', valor: 'Carpeta' }], botons: [['Crea', true], ['Cancel·la', null]] });
    if (!r || !r.valors.nom.trim()) return null;
    inici().push({ carpeta: r.valors.nom.trim().slice(0, 24), apps: [] }); return inici().length - 1;
  }
  async function cercaCalaix() {
    const r = await dialeg({ titol: 'Cerca una app', icona: 'icones/cerca.svg', camps: [{ nom: 'q', etiqueta: 'Nom de l’app' }], botons: [['Cerca', true], ['Cancel·la', null]] });
    if (r) { const n = filtra(r.valors.q); if (!n) { toast('No s’ha trobat cap app.'); filtra(''); } else setTimeout(() => $('#graella .icona-app:not([hidden])').focus(), 30); }
  }

  /* ---------- notificacions ---------- */
  function notifica(n) {
    pref.notifs.unshift({ ...n, quan: Date.now(), id: Date.now() + Math.random() });
    pref.notifs = pref.notifs.slice(0, 30); desa(); pintaNotif();
    so(988, 0.12, 'sine', 0.05); so(1319, 0.18, 'sine', 0.05, 0.13); vibra([80, 60, 80]);
    toast(`${n.titol}: ${n.text}`);
  }
  function pintaNotif() {
    const ll = $('#notif-llista'); ll.innerHTML = '';
    pref.notifs.forEach(n => ll.append(el('li', {}, el('button', { type: 'button', onclick: () => { if (!n.fixa) pref.notifs = pref.notifs.filter(x => x.id !== n.id); desa(); pintaNotif(); tancaNotif(); if (n.app) obre(n.app, n.args); } },
      el('img', { src: n.icona || 'icona.svg', alt: '' }), el('span', {}, n.titol, el('small', { text: n.text })), el('time', { text: fHora.format(new Date(n.quan)) })))));
    $('#notif-buida').hidden = pref.notifs.length > 0;
    const ics = $('#icones-notif'); ics.innerHTML = '';
    [...new Set(pref.notifs.map(n => n.icona))].slice(0, 5).forEach(i => ics.append(el('img', { src: i, alt: '' })));
    if (!pref.notifs.length) ics.append(el('span', { text: 'mehillana', style: 'font-weight:600;font-size:13px' }));
    if (vista === 'inici') pintaInici();
  }
  function obreNotif() { $('#notificacions').hidden = false; so(740, 0.03); setTimeout(() => ($('#notif-llista button') || $('#esborra-notif')).focus(), 30); }
  function tancaNotif() { $('#notificacions').hidden = true; }
  $('#barra').addEventListener('click', () => { if (vista === 'arrencada' || vista === 'bloqueig') return; $('#notificacions').hidden ? obreNotif() : tancaNotif(); });
  $('#esborra-notif').addEventListener('click', () => { pref.notifs = pref.notifs.filter(n => n.fixa); desa(); pintaNotif(); tancaNotif(); });

  /* ---------- alarmes ---------- */
  let sonant = null;
  function revisaAlarmes(ara) {
    const hm = `${String(ara.getHours()).padStart(2, '0')}:${String(ara.getMinutes()).padStart(2, '0')}`, avui = ara.toDateString();
    (pref.alarmes || []).forEach(a => {
      if (!a.activa || a.hora !== hm || a.sonat === avui + hm) return;
      a.sonat = avui + hm; if (a.unica) a.activa = false; desa(); sona(a.etiqueta || 'Alarma', a.hora);
    });
  }
  function sona(etiqueta, hora) {
    if (sonant) return;
    const capa = el('div', { class: 'alarma-sona', role: 'alertdialog', 'aria-label': etiqueta });
    const atura = () => { clearInterval(sonant); sonant = null; capa.remove(); };
    const posposa = () => {
      atura(); const t = new Date(Date.now() + 5 * 60000);
      pref.alarmes.push({ id: Date.now(), hora: `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`, etiqueta, activa: true, unica: true }); desa();
      toast('L’alarma tornarà a sonar d’aquí a 5 minuts.');
    };
    capa.append(el('img', { src: 'il/alarma.webp', alt: 'La Llana fent pònting a les Maldives', class: 'il-alarma' }), el('p', { text: hora || fHora.format(new Date()) }), el('span', { text: etiqueta, style: 'font-size:20px' }),
      el('div', { class: 'fila-botons' }, el('button', { type: 'button', class: 'boto vermell', text: 'Atura', onclick: atura }), el('button', { type: 'button', class: 'boto', text: 'Posposa 5 min', onclick: posposa })));
    $('#pantalla').append(capa);
    const bip = () => { [0, 0.15, 0.3].forEach(r => so(1568, 0.1, 'square', 0.06, r)); vibra(300); };
    bip(); sonant = setInterval(bip, 1000);
    setTimeout(() => capa.querySelector('button').focus(), 30);
  }

  /* ---------- desbloqueig ---------- */
  function desbloqueja() { so(990, 0.08, 'triangle', 0.05); mostra('inici'); }
  $('#desbloqueja').addEventListener('click', desbloqueja);

  /* ---------- tecles ---------- */
  function tecla(t) {
    if (vista === 'arrencada') return;
    so(t === 'inici' ? 1000 : 820, 0.03);
    if (sonant && (t === 'enrere' || t === 'penja')) { document.querySelector('.alarma-sona .boto').click(); return; }
    if (!$('#entrant').hidden) { if (t === 'trucada') $('#entrant .contesta').click(); if (t === 'penja' || t === 'enrere') $('#entrant .rebutja').click(); return; }
    if (!$('#benvinguda').hidden) return;
    if (vista === 'bloqueig') { if (t === 'menu') desbloqueja(); return; }
    if (!$('#dialeg').hidden) { if (t === 'enrere' || t === 'inici') tancaDialeg && tancaDialeg(); if (t === 'inici') mostra('inici'); return; }
    if (t === 'menu') return obreMenu();
    if (t === 'penja') { if (oberta && oberta.penja && oberta.penja()) return; return bloqueja(); }
    if (t === 'trucada') { if (oberta && oberta.trucada && oberta.trucada()) return; return obre('telefon'); }
    if (!$('#menu').hidden && (t === 'enrere' || t === 'inici')) return tancaMenu();
    if (!$('#notificacions').hidden) return tancaNotif();
    if (!$('#carpeta').hidden && t === 'enrere') return tancaCarpeta();
    if (t === 'cerca') {
      if (oberta && oberta.cerca && oberta.cerca()) return;
      tancaApp(); mostra('inici', false); setTimeout(() => $('#cerca-text').focus(), 30); return;
    }
    if (t === 'inici') { tancaApp(); filtra(''); return mostra('inici'); }
    if (t === 'enrere') {
      if (vista === 'calaix') { filtra(''); return mostra('inici'); }
      if (vista === 'app') {
        if (oberta && oberta.enrere && oberta.enrere()) return;
        tancaApp(); return mostra(origen);
      }
    }
  }
  document.querySelectorAll('.tecles [data-tecla]').forEach(b => b.addEventListener('click', () => tecla(b.dataset.tecla)));

  document.addEventListener('keydown', e => {
    const dins = e.target.closest && e.target.closest('textarea, input, select');
    if (e.key === 'Escape') { e.preventDefault(); return tecla('enrere'); }
    if (e.key === 'F1' || e.key === 'ContextMenu') { e.preventDefault(); return tecla('menu'); }
    if (e.key === 'F3') { e.preventDefault(); return tecla('trucada'); }
    if (e.key === 'F4') { e.preventDefault(); return tecla('penja'); }
    if (dins) return;
    if (e.key === 'Home') { e.preventDefault(); return tecla('inici'); }
    if (vista === 'bloqueig' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); return desbloqueja(); }
    if (vista === 'app' && oberta && oberta.tecla && $('#dialeg').hidden && oberta.tecla(e)) { e.preventDefault(); return; }
    if (e.key.startsWith('Arrow') && $('#dialeg').hidden) {
      const zona = !$('#menu').hidden ? '#menu button' : !$('#carpeta').hidden ? '#carpeta button' : vista === 'calaix' ? '#graella .icona-app:not([hidden])' : vista === 'inici' ? '#inici button, #inici input' : null;
      if (zona) { e.preventDefault(); mouFocus(zona, e.key); }
    }
  });
  // moure's amb les fletxes, com amb la bola del primer Android
  function mouFocus(zona, k) {
    const totes = [...document.querySelectorAll(zona)].filter(b => b.offsetParent);
    if (!totes.length) return;
    const act = document.activeElement; if (!totes.includes(act)) { totes[0].focus(); return; }
    const r = act.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let millor = null, dist = Infinity;
    totes.forEach(b => {
      if (b === act) return;
      const q = b.getBoundingClientRect(), x = q.left + q.width / 2 - cx, y = q.top + q.height / 2 - cy;
      const ok = { ArrowLeft: x < -5 && Math.abs(y) < r.height * .6, ArrowRight: x > 5 && Math.abs(y) < r.height * .6, ArrowUp: y < -5, ArrowDown: y > 5 }[k];
      if (!ok) return;
      const d = k === 'ArrowUp' || k === 'ArrowDown' ? Math.abs(y) * 2 + Math.abs(x) : Math.abs(x);
      if (d < dist) { dist = d; millor = b; }
    });
    if (millor) { so(700, 0.02); millor.focus(); millor.scrollIntoView({ block: 'nearest' }); }
  }

  /* ---------- engegada ---------- */
  function engega() {
    pref.notifs = pref.notifs.filter(n => !n.fixa);
    if ((pref.versio || 0) < 4 && pref.inici) { const j = pref.inici.find(it => it.carpeta === 'Jocs'); if (j) ['mehkart', 'detectiu'].forEach(id => j.apps.includes(id) || j.apps.unshift(id)); }
    if ((pref.versio || 0) < 5 && pref.inici && !pref.inici.some(it => it.app === 'botiga')) pref.inici.push({ app: 'botiga', p: 0 });
    if ((pref.versio || 0) < 6 && pref.inici) { const j = pref.inici.find(it => it.carpeta === 'Jocs'); if (j) ['mehcorre', 'blocs', 'memoria', 'paraula'].forEach(id => j.apps.includes(id) || j.apps.push(id)); }
    if ((pref.versio || 0) < 7 && pref.inici) {
      // Telèfon, Missatges i Contactes ara són una sola app: Naan
      const velles = ['telefon', 'missatges', 'contactes']; let posada = false;
      pref.inici = pref.inici.filter(it => { if (it.app && velles.includes(it.app)) { if (!posada) { it.app = 'naan'; posada = true; return true; } return false; } return true; });
      pref.inici.forEach(it => { if (it.apps) { const tenia = it.apps.some(x => velles.includes(x)); it.apps = it.apps.filter(x => !velles.includes(x) && x !== 'naan'); if (tenia && !posada) { it.apps.unshift('naan'); posada = true; } } });
      if (!posada) pref.inici.unshift({ app: 'naan' });
      delete pref.pontNaan;
    }
    pref.versio = 7;
    aplicaFons();
    if (!pref.contactes) pref.contactes = [
      { id: 1, nom: 'Llana (assistent)', tel: '100', bot: 'llana' },
      { id: 2, nom: 'Meh', tel: '101', bot: 'meh' },
      { id: 3, nom: 'Bústia de veu', tel: '123', bot: 'bustia' },
    ];
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, r1 = i % 3 ? 78 : 70, r2 = 84;
      const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      l.setAttribute('x1', 100 + r1 * Math.sin(a)); l.setAttribute('y1', 100 - r1 * Math.cos(a));
      l.setAttribute('x2', 100 + r2 * Math.sin(a)); l.setAttribute('y2', 100 - r2 * Math.cos(a));
      l.setAttribute('stroke-width', i % 3 ? 2 : 4); $('#marques').append(l);
    }
    pintaInici(); pintaCalaix(); pintaNotif(); pintaControls();
    rellotge(); setInterval(rellotge, 1000);
    if (navigator.getBattery) navigator.getBattery().then(b => {
      const pinta = () => { $('#bat-nivell').style.height = Math.max(10, b.level * 100) + '%'; };
      pinta(); b.addEventListener('levelchange', pinta);
    }).catch(() => {});
    const melodia = () => [784, 659, 523, 659, 784, 1047].forEach((f, i) => so(f, 0.14, 'triangle', 0.05, i * 0.12));
    melodia(); $('#arrencada').addEventListener('pointerdown', melodia, { once: true });
    setTimeout(() => {
      if (pref.jo) mostra('bloqueig');
      if (!pref.jo) assistentInici(); else arrencaXarxa();
    }, 2000);
    if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }

  /* ---------- fons de pantalla ---------- */
  function aplicaFons() {
    $('#pantalla').dataset.fons = pref.fons;
    if (window.MehFons) MehFons.posa(pref.fons, pref.llavor);
    const capa = $('.fons'); capa.style.background = '';
    if (pref.fons === 'propi') db.agafa('adjunts', 'fons-propi').then(a => { if (a && pref.fons === 'propi') capa.style.background = `#000 url("${a.data}") center / cover`; }).catch(() => {});
    $('#pantalla').style.zoom = pref.lletra && pref.lletra !== 1 ? String(pref.lletra) : '';
  }
  // sons de trucada, fets amb el sintetitzador
  const TONS = {
    classic: { nom: 'Clàssic', toca: () => { [0, .18].forEach(r => { so(784, .15, 'sine', .07, r); so(988, .15, 'sine', .05, r + .08); }); } },
    marimba: { nom: 'Marimba', toca: () => { [523, 659, 784, 659, 1047].forEach((f, i) => so(f, .22, 'triangle', .08, i * .13)); } },
    meh: { nom: 'Meeeh', toca: () => { [0, .5].forEach(r => { for (let k = 0; k < 6; k++) so(440 + (k % 2) * 25, .07, 'sawtooth', .04, r + k * .06); }); } },
    digital: { nom: 'Digital', toca: () => { for (let k = 0; k < 8; k++) so(k % 2 ? 1760 : 1320, .06, 'square', .04, k * .07); } },
  };

  /* ---------- giny de control ràpid (com el d'Android 1.6) ---------- */
  const NIVELLS_LLUM = [1, 0.7, 0.45];
  function pintaControls() {
    document.querySelectorAll('#giny-energia button').forEach(b => {
      const k = b.dataset.ctrl, on = k === 'llum' ? pref.llum : !!pref[k];
      b.querySelector('i').className = k === 'llum' ? (pref.llum === 1 ? 'on' : pref.llum >= .7 ? 'mig' : 'baix') : on ? 'on' : '';
      b.setAttribute('aria-pressed', k === 'llum' ? 'mixed' : String(on));
    });
    $('#enfosqueix').style.opacity = String(1 - (pref.llum || 1));
    $('#pantalla').classList.toggle('mode-avio', !!pref.avio);
  }
  document.querySelectorAll('#giny-energia button').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.ctrl;
    if (k === 'llum') { const i = NIVELLS_LLUM.indexOf(pref.llum); pref.llum = NIVELLS_LLUM[(i + 1) % NIVELLS_LLUM.length]; toast(`Lluminositat: ${Math.round(pref.llum * 100)} %`); }
    else {
      pref[k] = !pref[k];
      toast({ avio: pref.avio ? 'Mode avió activat: sense missatges ni trucades' : 'Mode avió desactivat', so: pref.so ? 'So activat' : 'So silenciat', vibra: pref.vibra ? 'Vibració activada' : 'Vibració desactivada', gps: pref.gps ? 'Ubicació activada' : 'Ubicació desactivada' }[k]);
      if (k === 'avio' && window.MehXarxa) pref.avio ? MehXarxa.apaga() : MehXarxa.torna();
      if (k === 'vibra') vibra(80);
    }
    clic(); desa(); pintaControls();
  }));

  /* ---------- xarxa: missatges i trucades de veritat ---------- */
  const oientsXarxa = new Set();
  function pintaCobertura(e) {
    const c = $('#cobertura'); if (!c) return;
    c.dataset.estat = pref.avio ? 'avio' : e;
    c.title = { connectat: 'Connectat', connectant: 'S’està connectant…', desconnectat: 'Sense connexió', apagat: 'Mode avió' }[pref.avio ? 'apagat' : e] || '';
  }
  async function desaAudio(dataUrl) { const id = 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); try { await db.posa('adjunts', { id, data: dataUrl }); return id; } catch (e) { return null; } }
  async function rebMissatge(ev) {
    const k = ev.grup && ev.grup.id ? 'grup:' + ev.grup.id : String(ev.de);
    const c = pref.converses[k] || (pref.converses[k] = { msgs: [], noLlegits: 0 });
    if (ev.grup) { c.grup = { nom: String(ev.grup.nom || 'Grup').slice(0, 40), membres: (ev.grup.membres || []).map(String).slice(0, 30) }; c.nom = c.grup.nom; c.noms = c.noms || {}; c.noms[ev.de] = ev.nom; }
    else if (!perTel(k)) c.nom = ev.nom;
    if (c.msgs.some(m => m.id === ev.id)) return;
    const audio = ev.audio ? await desaAudio(ev.audio) : null;
    const foto = ev.foto && /^data:image\/(jpeg|png|webp);base64,/.test(ev.foto) ? await desaAudio(ev.foto) : null;
    const txt = (v, n) => String(v == null ? '' : v).slice(0, n);
    const resposta = ev.resposta && typeof ev.resposta === 'object' ? { id: txt(ev.resposta.id, 60), text: txt(ev.resposta.text, 200), autor: ev.resposta.autor === pref.jo.num ? 'jo' : txt(ev.resposta.autor, 20) } : null;
    const enquesta = ev.enquesta && Array.isArray(ev.enquesta.opcions) ? { pregunta: txt(ev.enquesta.pregunta, 200), opcions: ev.enquesta.opcions.slice(0, 10).map(o => txt(o, 80)), vots: {} } : null;
    const llista = ev.llista && Array.isArray(ev.llista.items) ? { titol: txt(ev.llista.titol, 80), items: ev.llista.items.slice(0, 30).map(i => ({ t: txt(i && i.t, 80), fet: !!(i && i.fet) })) } : null;
    c.msgs.push({ id: ev.id, uid: ev.uid ? txt(ev.uid, 60) : ev.id, de: 'ell', autor: ev.grup ? String(ev.de) : null, text: String(ev.text || '').slice(0, 4000), audio, foto, durada: ev.durada, quan: ev.quan || ev.ts || Date.now(), resposta, enquesta, llista });
    c.escriu = 0;
    c.msgs = c.msgs.slice(-150);
    const obertAra = MehOS.filActiu === k && vista === 'app';
    if (!obertAra) c.noLlegits = (c.noLlegits || 0) + 1;
    desa();
    oientsXarxa.forEach(f => f({ tipus: 'missatge', k }));
    if (obertAra && !ev.grup && window.MehXarxa) MehXarxa.senyal(ev.de, { tipus: 'llegit', ids: [ev.id] });
    if (!obertAra) notifica({ titol: nomDe(k), text: (ev.grup ? (ev.nom || formataNum(ev.de)) + ': ' : '') + (ev.text || (enquesta ? '📊 ' + enquesta.pregunta : llista ? '☑ ' + llista.titol : foto ? '📷 Foto' : 'Nota de veu')), icona: 'icones/missatges.svg', app: 'missatges', args: k });
    else so(988, 0.1, 'sine', 0.05);
  }
  // Naan: reaccions, edicions, esborrats, vots i llistes que arriben d'altres telèfons
  function aplicaNaan(ev) {
    const de = String(ev.de), k = ev.grup ? 'grup:' + String(ev.grup) : de, c = pref.converses[k]; if (!c) return;
    if (c.grup && !c.grup.membres.includes(de)) return;
    const ref = ev.ref || ev.id; const m = c.msgs.find(x => (x.uid || x.id) === ref || x.idXarxa === ref); if (!m) return;
    const esAutor = m.de === 'ell' && (c.grup ? m.autor === de : true);
    if (ev.accio === 'reacciona') { m.reaccions = m.reaccions || {}; if (typeof ev.emoji === 'string' && ev.emoji.length <= 8) m.reaccions[de] = ev.emoji; else delete m.reaccions[de]; }
    if (ev.accio === 'edita' && esAutor && !m.esborrat && typeof ev.text === 'string') { m.text = ev.text.slice(0, 4000); m.editat = true; }
    if (ev.accio === 'esborra' && esAutor) Object.assign(m, { esborrat: true, text: '', foto: null, audio: null, enquesta: null, llista: null, resposta: null, reaccions: {} });
    if (ev.accio === 'vota' && m.enquesta) { m.enquesta.vots = m.enquesta.vots || {}; const o = ev.opcio; if (Number.isInteger(o) && o >= 0 && o < m.enquesta.opcions.length) m.enquesta.vots[de] = o; else delete m.enquesta.vots[de]; }
    if (ev.accio === 'marca' && m.llista && m.llista.items[ev.item]) m.llista.items[ev.item].fet = !!ev.fet;
    if (ev.accio === 'afegeix' && m.llista && m.llista.items.length < 30 && typeof ev.t === 'string' && ev.t.trim()) m.llista.items.push({ t: ev.t.trim().slice(0, 80), fet: false });
    desa(); oientsXarxa.forEach(f => f({ tipus: 'estat', k }));
  }
  const perTel = t => pref.contactes.find(c => c.tel && c.tel.replace(/\D/g, '') === String(t).replace(/\D/g, ''));
  const nomDe = k => { const c = perTel(k); if (c) return c.nom; const cv = pref.converses[k]; return (cv && cv.nom) || formataNum(k); };
  const formataNum = n => { const d = String(n).replace(/\D/g, ''); return d.length === 7 ? d.replace(/(\d{3})(\d{2})(\d{2})/, '$1 $2 $3') : String(n); };
  async function enviaPendents() {
    if (!pref.pendents.length || !window.MehXarxa || MehXarxa.estat() !== 'connectat') return;
    const llista = pref.pendents; pref.pendents = [];
    for (const p of llista) {
      let audio = null; if (p.audio) { const a = await db.agafa('adjunts', p.audio).catch(() => null); if (a) audio = { data: a.data, durada: p.durada }; }
      const id = await MehXarxa.missatge(p.k, p.text, audio, p.extra || {});
      const c = pref.converses[p.conv || p.k], m = c && c.msgs.find(x => x.id === p.id);
      if (id && id !== 'sense-clau' && m) { m.estat = 'enviat'; if (!p.conv) m.idXarxa = id; } else if (!id || id === 'sense-clau') pref.pendents.push(p);
    }
    desa(); oientsXarxa.forEach(f => f({ tipus: 'estat' }));
  }
  let xarxaEngegada = false;
  async function arrencaXarxa() {
    if (!window.MehXarxa || !pref.jo) return;
    // els números ara tenen 7 xifres i surten de la clau del telèfon
    const num = await MehXarxa.prepara();
    if (pref.jo.num !== num) { const vell = pref.jo.num; pref.jo.num = num; desa(); if (vell) setTimeout(() => notifica({ titol: 'Número nou', text: `Ara el teu número és el ${formataNum(num)}: més curt i més segur.`, icona: 'icones/contactes.svg', app: 'contactes' }), 1500); }
    if (xarxaEngegada) { MehXarxa.engega(pref.jo); return; }
    xarxaEngegada = true;
    MehXarxa.enEstat(e => { pintaCobertura(e); if (e === 'connectat') { enviaPendents(); recullBustia(); } });
    MehXarxa.escolta(ev => {
      if (ev.tipus === 'missatge') rebMissatge(ev);
      if (ev.tipus === 'naan') aplicaNaan(ev);
      if (ev.tipus === 'llegit') { const c = pref.converses[String(ev.de)]; if (c) { (ev.ids || []).forEach(id => { const m = c.msgs.find(x => x.id === id || x.idXarxa === id); if (m) m.estat = 'llegit'; }); c.msgs.forEach(m => { if (m.de === 'jo' && m.estat === 'enviat' && (ev.ids || []).includes('*')) m.estat = 'llegit'; }); desa(); oientsXarxa.forEach(f => f({ tipus: 'estat' })); } }
      if (ev.tipus === 'escriu') { const c = pref.converses[String(ev.de)]; if (c) { c.escriu = Date.now(); oientsXarxa.forEach(f => f({ tipus: 'escriu', k: String(ev.de) })); } }
      if (ev.tipus === 'alerta') notifica({ titol: 'Alerta de seguretat', text: `Algú ha intentat fer-se passar per ${nomDe(ev.de)}. S’ha bloquejat.`, icona: 'icones/bloqueja.svg', app: 'contactes' });
      if (ev.tipus === 'trucada') {
        if (ev.accio === 'ring' && !MehOS.trucadaActiva) trucadaEntrant(ev);
        else if (ev.accio === 'penja' && entrantActiu && entrantActiu.callId === ev.callId) tancaEntrant(true);
        oientsXarxa.forEach(f => f({ tipus: 'trucada', ev }));
      }
    });
    pintaCobertura(pref.avio ? 'apagat' : 'connectant');
    if (!pref.avio) MehXarxa.engega(pref.jo);
  }

  /* ---------- servidor de la Pi: bústia per quan Meh OS està tancat, i avisos ---------- */
  let apiP = null;
  const api = () => pref.xarxaBasica ? Promise.resolve(null) : apiP || (apiP = fetch('/servidor.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : {}).then(j => (j && j.api ? String(j.api).replace(/\/$/, '') : null)).catch(() => null));
  async function recullBustia() {
    const a = await api(); const tema = MehXarxa.tema(); if (!a || !tema) return;
    try {
      await fetch(a + '/api/bustia/registra', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tema }) });
      const r = await fetch(`${a}/api/bustia/missatges?tema=${encodeURIComponent(tema)}&des=${pref.ultimaBustia || 0}`); if (!r.ok) return;
      const ll = await r.json(); let max = pref.ultimaBustia || 0;
      for (const m of ll) { await MehXarxa.processa(m.d); max = Math.max(max, m.t); }
      if (max !== pref.ultimaBustia) { pref.ultimaBustia = max; desa(); }
    } catch (e) {}
  }
  async function activaAvisos() {
    const a = await api(); if (!a) return 'sense-servidor';
    try {
      if (!('serviceWorker' in navigator) || !('PushManager' in window)) return false;
      if (await Notification.requestPermission() !== 'granted') return false;
      const { clau } = await (await fetch(a + '/api/bustia/clau')).json();
      const reg = await navigator.serviceWorker.ready;
      const pad = '='.repeat((4 - clau.length % 4) % 4), raw = atob((clau + pad).replace(/-/g, '+').replace(/_/g, '/'));
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(raw, c => c.charCodeAt(0)) });
      const r = await fetch(a + '/api/bustia/registra', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tema: MehXarxa.tema(), subscripcio: sub }) });
      return r.ok;
    } catch (e) { return false; }
  }

  /* trucada entrant, amb les dues pestanyes d'Android */
  let entrantActiu = null, tonEntrant = null;
  function trucadaEntrant(ev) {
    if (entrantActiu) return;
    entrantActiu = ev;
    const capa = $('#entrant'); capa.innerHTML = '';
    const nom = nomDe(ev.de);
    capa.append(el('div', { class: 'cap-entrant' }, el('p', { text: ev.video ? 'Videotrucada entrant' : 'Trucada entrant' }), el('span', { class: 'avatar gran', text: nom.charAt(0).toUpperCase() }),
      el('p', { class: 'qui', id: 'entrant-nom', text: nom }), el('p', { text: formataNum(ev.de), style: 'color:#bbb;margin:0' })),
      el('div', { class: 'pestanyes-entrant' },
        el('button', { type: 'button', class: 'contesta', onclick: () => { tancaEntrant(); obre('telefon', { entrant: ev }); } }, el('img', { src: 'icones/telefon.svg', alt: '' }), 'Contesta'),
        el('button', { type: 'button', class: 'rebutja', onclick: () => { MehXarxa.trucada(ev.de, 'rebutja', { callId: ev.callId }); tancaEntrant(); } }, 'Rebutja')));
    capa.hidden = false;
    const sona_ = () => { (TONS[pref.to] || TONS.classic).toca(); vibra([400, 200, 400]); };
    sona_(); tonEntrant = setInterval(sona_, 2000);
    setTimeout(() => capa.querySelector('button').focus(), 30);
    setTimeout(() => { if (entrantActiu === ev) tancaEntrant(true); }, 40000);
  }
  function tancaEntrant(perduda) {
    clearInterval(tonEntrant); const ev = entrantActiu; entrantActiu = null; $('#entrant').hidden = true;
    if (perduda && ev) {
      pref.registre.unshift({ num: ev.de, nom: nomDe(ev.de), quan: Date.now(), durada: 0, tipus: 'perduda' }); desa();
      notifica({ titol: 'Trucada perduda', text: nomDe(ev.de), icona: 'icones/telefon.svg', app: 'telefon', args: 'registre' });
    }
  }

  /* ---------- reproductor de música (continua sonant fora de l'app) ---------- */
  const reproductor = (() => {
    const audioEl = new Audio(); audioEl.preload = 'none';
    let temps = [], estat = null; const oients = new Set();
    const avisa = () => oients.forEach(f => f(estat));
    function atura() { temps.forEach(clearTimeout); temps = []; audioEl.pause(); estat = null; treuOngoing(); avisa(); }
    function ongoing(t) { pref.notifs = pref.notifs.filter(n => n.id !== 'musica'); pref.notifs.unshift({ id: 'musica', titol: 'S’està reproduint', text: t, icona: 'icones/musica.svg', app: 'musica', quan: Date.now(), fixa: true }); pintaNotif(); }
    function treuOngoing() { pref.notifs = pref.notifs.filter(n => n.id !== 'musica'); pintaNotif(); }
    return {
      audio: audioEl,
      estat: () => estat,
      escolta(f) { oients.add(f); return () => oients.delete(f); },
      notes(c, fi) {
        atura(); const b = 60 / c.bpm; let t = 0;
        c.notes.forEach(([f, d]) => { if (f) temps.push(setTimeout(() => { so(f, d * b * .9, 'square', .035); so(f / 2, d * b * .9, 'triangle', .03); }, t * 1000)); t += d * b; });
        estat = { tipus: 'notes', titol: c.nom, inici: performance.now(), durada: t }; temps.push(setTimeout(() => { estat = null; treuOngoing(); avisa(); if (fi) fi(); }, t * 1000 + 500));
        ongoing(c.nom); avisa();
      },
      url(src, titol, fi) {
        atura(); audioEl.src = src; audioEl.onended = () => { estat = null; treuOngoing(); avisa(); if (fi) fi(); };
        audioEl.play().then(() => { estat = { tipus: 'audio', titol }; ongoing(titol); avisa(); }).catch(() => toast('No s’ha pogut reproduir.'));
      },
      atura,
    };
  })();

  /* ---------- assistent d'inici (la primera vegada) ---------- */
  function assistentInici() {
    const capa = $('#benvinguda'); capa.hidden = false; capa.innerHTML = '';
    const pas = (...fills) => { capa.innerHTML = ''; capa.append(el('div', { class: 'pas-benvinguda' }, ...fills)); const f = capa.querySelector('input, button'); if (f) setTimeout(() => f.focus(), 30); };
    pas(el('img', { src: 'il/benvinguda.webp', alt: 'La Llana t’explica com començar', class: 'logo-benvinguda il-dibuix' }), el('h2', { text: 'Benvingut a Meh OS' }),
      el('p', { text: 'El mòbil de /mehillana, en català. Toca el botó per començar.' }),
      el('button', { type: 'button', class: 'boto verd', text: 'Comença', onclick: nom }));
    function nom() {
      const i = el('input', { class: 'camp', type: 'text', placeholder: 'El teu nom', 'aria-label': 'El teu nom', maxlength: 30, autocomplete: 'given-name' });
      const seg = () => { if (!i.value.trim()) return toast('Escriu com et dius.'); numero(i.value.trim()); };
      i.addEventListener('keydown', e => { if (e.key === 'Enter') seg(); });
      pas(el('h2', { text: 'Com et dius?' }), el('p', { text: 'Ho veuran les persones a qui escriguis o truquis.' }), i, el('button', { type: 'button', class: 'boto verd', text: 'Següent', onclick: seg }));
    }
    async function numero(n) {
      pas(el('h2', { text: 'S’està creant el teu número…' }), el('p', { text: 'Meh OS crea unes claus secretes que només té aquest telèfon. El número surt d’aquestes claus.' }));
      const num = await MehXarxa.prepara();
      pas(el('h2', { text: 'El teu número' }), el('p', { class: 'numero-gran', text: formataNum(num) }),
        el('p', { text: 'Amb aquest número, altres persones amb Meh OS et poden escriure i trucar de veritat. Tot va xifrat de punta a punta: només aquest telèfon pot llegir el que t’envien.' }),
        el('button', { type: 'button', class: 'boto verd', text: 'Següent', onclick: () => fons(n, num) }));
    }
    function fons(n, num) {
      const g = el('div', { class: 'fons-tria' });
      Object.entries(MehFons.TIPUS).forEach(([k, t]) => {
        const b = el('button', { type: 'button', 'aria-label': t.nom, title: t.nom, 'aria-pressed': String(pref.fons === k), onclick: () => { pref.fons = k; aplicaFons(); g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); } });
        b.style.background = `url(${MehFons.miniatura(k, pref.llavor)}) center / cover`; g.append(b);
      });
      pas(el('h2', { text: 'Tria un fons' }), el('p', { text: 'Els fa l’ordinador al moment, a la mida de la teva pantalla. N’hi ha que es mouen.' }), g,
        el('button', { type: 'button', class: 'boto verd', text: 'Fet', onclick: () => { pref.jo = { nom: n, num }; desa(); capa.hidden = true; arrencaXarxa(); mostra('inici'); toast(`Hola, ${n}! El teu número és el ${formataNum(num)}.`); } }));
    }
  }

  window.MehOS = { tn, apps: () => APPS, activaAvisos, TONS, arrencaXarxa, pintaCalaix: () => pintaCalaix(), instal, el, $, pref, desa, db, so, vibra, clic, toast, dialeg, confirma, registra, app, obre, titol, notifica, mostra, sona, bloqueja, fHora, fData, engega, pintaInici, tecla,
    aplicaFons, reproductor, nomDe, perTel, formataNum, desaAudio, enviaPendents, filActiu: null, trucadaActiva: false, escoltaXarxa: f => { oientsXarxa.add(f); return () => oientsXarxa.delete(f); }, pintaNotif: () => pintaNotif() };
})();
