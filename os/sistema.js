/* Meh OS · el sistema operatiu de /mehillana
   Estètica de Symbian S60 i Android 1. Tot passa aquí: arrencada, bloqueig,
   pantalla d'inici, calaix d'apps, apps pròpies i tecles. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const el = (tag, props = {}, ...fills) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v);
    }
    fills.forEach(f => f != null && e.append(f));
    return e;
  };

  /* ---------- preferències ---------- */
  const CLAU = 'meh-os';
  let pref = { fons: '1', so: true, notes: '', recordSerp: 0 };
  try { pref = { ...pref, ...JSON.parse(localStorage.getItem(CLAU) || '{}') }; } catch (e) {}
  const desa = () => { try { localStorage.setItem(CLAU, JSON.stringify(pref)); } catch (e) {} };
  $('#pantalla').dataset.fons = pref.fons;

  /* ---------- so: el «bip» de les tecles d'abans ---------- */
  let audio = null;
  function so(freq = 880, durada = 0.04, tipus = 'square', volum = 0.035) {
    if (!pref.so) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = tipus; o.frequency.value = freq;
      g.gain.setValueAtTime(volum, audio.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + durada);
      o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + durada);
    } catch (e) {}
  }
  const melodia = () => [659, 587, 370, 415, 554, 494].forEach((f, i) => setTimeout(() => so(f, 0.16, 'triangle', 0.05), i * 150));

  /* ---------- les apps ---------- */
  const W = 'https://mehillana.github.io';
  const APPS = [
    { id: 'naan', nom: 'Naan', url: `${W}/naan/`, logo: '../logos/naan.webp' },
    { id: 'lavender', nom: 'Lavender', url: `${W}/lavender/`, logo: '../logos/lavender.svg' },
    { id: 'tiramisu', nom: 'Tiramisú', url: `${W}/tiramisu/`, logo: '../logos/tiramisu.svg' },
    { id: 'octavia', nom: 'Octavià', url: `${W}/octavia/`, logo: '../logos/octavia.svg' },
    { id: 'laconferencia', nom: 'La Conferència', url: `${W}/laconferencia/`, logo: '../logos/laconferencia.webp' },
    { id: 'noseque', nom: 'Noséquè', url: `${W}/noseque/`, logo: '../logos/noseque.webp' },
    { id: 'ateneu', nom: 'Ateneu', url: `${W}/ateneu/`, logo: '../logos/ateneu.svg' },
    { id: 'localteach', nom: 'LocalTeach', url: `${W}/localteach/`, logo: '../logos/localteach.webp' },
    { id: 'projectai', nom: 'ProjectAI', url: `${W}/projectai/`, logo: '../logos/projectai.webp' },
    { id: 'farmia', nom: 'Farmia', url: `${W}/farmia/`, logo: '../logos/farmia.webp' },
    { id: 'chaufa', nom: 'Chaufa', url: `${W}/chaufa/`, logo: '../logos/chaufa.svg' },
    { id: 'rellotge', nom: 'Rellotge', propia: true, icona: 'icones/rellotge.svg' },
    { id: 'calculadora', nom: 'Calculadora', propia: true, icona: 'icones/calculadora.svg' },
    { id: 'notes', nom: 'Notes', propia: true, icona: 'icones/notes.svg' },
    { id: 'galeria', nom: 'Galeria', propia: true, icona: 'icones/galeria.svg' },
    { id: 'serp', nom: 'Serp', propia: true, icona: 'icones/serp.svg' },
    { id: 'blog', nom: 'Blog', url: `${W}/blog/`, icona: 'icones/blog.svg' },
    { id: 'portafoli', nom: '/mehillana', url: `${W}/`, icona: 'icones/portafoli.svg' },
    { id: 'ajustos', nom: 'Ajustos', propia: true, icona: 'icones/ajustos.svg' },
  ];
  const DRECERES = ['naan', 'lavender', 'tiramisu', 'octavia', 'laconferencia', 'noseque', 'ateneu', 'chaufa', 'calculadora', 'galeria', 'serp', 'ajustos'];
  const MOLL = ['naan', 'portafoli', 'blog', 'notes'];
  const app = id => APPS.find(a => a.id === id);
  const iconaDe = a => a.logo || a.icona;

  /* ---------- hora i data en català ---------- */
  const fHora = new Intl.DateTimeFormat('ca', { hour: '2-digit', minute: '2-digit' });
  const fData = new Intl.DateTimeFormat('ca', { weekday: 'long', day: 'numeric', month: 'long' });
  // marques del rellotge analògic
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, r1 = i % 3 ? 78 : 72, r2 = 84;
    const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    l.setAttribute('x1', 100 + r1 * Math.sin(a)); l.setAttribute('y1', 100 - r1 * Math.cos(a));
    l.setAttribute('x2', 100 + r2 * Math.sin(a)); l.setAttribute('y2', 100 - r2 * Math.cos(a));
    l.setAttribute('stroke-width', i % 3 ? 2 : 4); $('#marques').append(l);
  }
  function rellotge() {
    const ara = new Date(), h = fHora.format(ara), d = fData.format(ara);
    ['#hora-barra', '#hora-bloqueig', '#giny-hora'].forEach(s => { $(s).textContent = h; });
    ['#data-bloqueig', '#notif-data'].forEach(s => { $(s).textContent = d; });
    const dc = ['dg.', 'dl.', 'dt.', 'dc.', 'dj.', 'dv.', 'ds.'][ara.getDay()], dd = n => String(n).padStart(2, '0');
    $('#giny-data').textContent = `${dc} ${dd(ara.getDate())}/${dd(ara.getMonth() + 1)}/${String(ara.getFullYear()).slice(2)}`;
    const s = ara.getSeconds(), m = ara.getMinutes() + s / 60, hh = (ara.getHours() % 12) + m / 60;
    $('#agulla-h').setAttribute('transform', `rotate(${hh * 30} 100 100)`);
    $('#agulla-m').setAttribute('transform', `rotate(${m * 6} 100 100)`);
    $('#agulla-s').setAttribute('transform', `rotate(${s * 6} 100 100)`);
  }
  rellotge(); setInterval(rellotge, 1000);

  if (navigator.getBattery) navigator.getBattery().then(b => {
    const pinta = () => { $('#bat-nivell').style.height = Math.max(10, b.level * 100) + '%'; };
    pinta(); b.addEventListener('levelchange', pinta);
  }).catch(() => {});

  /* ---------- vistes ---------- */
  let vista = 'arrencada', appOberta = null, origen = 'inici';
  function mostra(nom, focus = true) {
    document.querySelectorAll('.vista').forEach(v => v.classList.toggle('activa', v.id === nom));
    vista = nom; $('#pantalla').dataset.vista = nom; tancaMenu(); tancaNotif();
    $('#tecla-dreta').textContent = nom === 'inici' ? 'Apps' : nom === 'bloqueig' ? '' : 'Enrere';
    if (!focus) return;
    setTimeout(() => {
      if (nom === 'inici') { notaInici(); (document.querySelector(`.pagina:nth-child(${pagina + 1}) .icona-app`) || $('#pestanya')).focus(); }
      if (nom === 'calaix') (document.querySelector('#graella .icona-app.ultima') || document.querySelector('#graella .icona-app:not([hidden])') || $('#graella')).focus();
      if (nom === 'bloqueig') $('#pom').focus();
    }, 30);
  }

  /* ---------- icones ---------- */
  function iconaApp(a) {
    return el('button', { type: 'button', class: 'icona-app', 'data-app': a.id, onclick: () => obre(a.id) },
      el('img', { src: iconaDe(a), alt: '', class: a.logo ? 'logo' : '' }), el('span', { text: a.nom }));
  }
  APPS.forEach(a => $('#graella').append(iconaApp(a)));
  DRECERES.forEach(id => $('#dreceres').append(iconaApp(app(id))));
  MOLL.forEach(id => $('#moll').append(iconaApp(app(id))));
  const obreCalaix = (cerca = false) => { so(700, 0.03); $('#cerca').value = ''; filtra(''); mostra('calaix', !cerca); if (cerca) setTimeout(() => $('#cerca').focus(), 30); };
  $('#pestanya').addEventListener('click', () => obreCalaix());
  $('#obre-cerca').addEventListener('click', () => obreCalaix(true));
  $('#obre-notes').addEventListener('click', () => obre('notes'));
  $('#widget-rellotge').addEventListener('click', () => obre('rellotge'));
  $('#nota-inici').addEventListener('click', () => obre('notes'));
  function notaInici() { const t = (pref.notes || '').trim(); $('#nota-text').textContent = t ? t.slice(0, 160) : 'Encara no has escrit cap nota.'; }

  // les dues pàgines d'inici
  let pagina = 0;
  function posaPagina(n, focus = true) {
    pagina = Math.max(0, Math.min(1, n));
    $('#pagines').style.transform = `translateX(${-pagina * 100}%)`;
    document.querySelectorAll('#punts button').forEach(b => b.classList.toggle('actiu', +b.dataset.p === pagina));
    if (focus) setTimeout(() => { const f = document.querySelector(`.pagina:nth-child(${pagina + 1}) .icona-app`); if (f) f.focus({ preventScroll: true }); }, 320);
  }
  document.querySelectorAll('#punts button').forEach(b => b.addEventListener('click', () => { so(700, 0.02); posaPagina(+b.dataset.p); }));
  let lliscaInici = null;
  $('#pagines').addEventListener('pointerdown', e => { lliscaInici = { x: e.clientX, y: e.clientY }; });
  $('#pagines').addEventListener('pointerup', e => {
    if (!lliscaInici) return; const dx = e.clientX - lliscaInici.x, dy = e.clientY - lliscaInici.y; lliscaInici = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { so(700, 0.02); posaPagina(pagina + (dx < 0 ? 1 : -1)); }
  });
  posaPagina(0, false);

  // cercador: filtra el calaix
  function filtra(t) {
    const q = t.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    document.querySelectorAll('#graella .icona-app').forEach(b => {
      const nom = app(b.dataset.app).nom.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      b.hidden = !!q && !nom.includes(q);
    });
  }
  $('#cerca').addEventListener('input', e => filtra(e.target.value));
  $('#cercador').addEventListener('submit', e => {
    e.preventDefault();
    const primera = document.querySelector('#graella .icona-app:not([hidden])');
    if (primera) primera.click();
  });

  /* ---------- obrir i tancar apps ---------- */
  function obre(id) {
    const a = app(id); if (!a) return;
    so(1200, 0.03);
    origen = vista === 'calaix' ? 'calaix' : 'inici';
    document.querySelectorAll('.icona-app.ultima').forEach(b => b.classList.remove('ultima'));
    document.querySelectorAll(`.icona-app[data-app="${id}"]`).forEach(b => b.classList.add('ultima'));
    tancaApp();
    $('#app-nom').textContent = a.nom;
    $('#app-icona').src = iconaDe(a);
    const cos = $('#app-cos'); cos.innerHTML = '';
    mostra('app', false);
    if (a.url) {
      const carrega = el('div', { class: 'carregant' }, el('span', { text: `S’està obrint ${a.nom}…` }));
      const fr = el('iframe', { src: a.url, title: a.nom, allow: 'microphone; camera; clipboard-write; fullscreen; gamepad' });
      fr.addEventListener('load', () => carrega.remove());
      cos.append(fr, carrega);
      appOberta = { id };
      setTimeout(() => fr.focus(), 50);
    } else {
      appOberta = { id, ...(PROPIES[id](cos) || {}) };
    }
  }
  function tancaApp() {
    if (appOberta && appOberta.tanca) appOberta.tanca();
    appOberta = null; $('#app-cos').innerHTML = '';
  }
  const bloqueja = () => { tancaApp(); mostra('bloqueig'); };

  /* ---------- menú Opcions (Symbian) ---------- */
  function obreMenu() {
    const m = $('#menu');
    if (!m.hidden) return tancaMenu();
    let opcions = [];
    if (vista === 'inici') opcions = [['Totes les apps', () => $('#pestanya').click()], ['Fons de pantalla', () => { obre('ajustos'); appOberta.fons(); }], ['Ajustos', () => obre('ajustos')], ['Bloqueja', bloqueja]];
    else if (vista === 'calaix') opcions = [['Obre', () => { const f = document.activeElement; if (f && f.classList.contains('icona-app')) f.click(); }], ['Ajustos', () => obre('ajustos')], ['Bloqueja', bloqueja]];
    else if (vista === 'app') opcions = [...((appOberta && appOberta.menu) || []), ['Pantalla d’inici', () => tecla('inici')], ['Tanca l’app', () => { tancaApp(); mostra(origen); }], ['Bloqueja', bloqueja]];
    m.innerHTML = '';
    opcions.forEach(([t, f]) => m.append(el('button', { type: 'button', role: 'menuitem', text: t, onclick: () => { tancaMenu(); f(); } })));
    m.hidden = false; m.querySelector('button').focus(); so(660, 0.03);
  }
  function tancaMenu() { $('#menu').hidden = true; }

  /* ---------- notificacions ---------- */
  const NOTIF = [
    ['icona.svg', 'Benvingut a Meh OS', 'Opcions obre el menú, Enrere torna enrere.'],
    ['../logos/laconferencia.webp', 'La Conferència', 'Tira 34 nova: «Les cinc i mitja».'],
    ['icones/blog.svg', 'Blog de /mehillana', 'Quatre entrades noves, de Nadal i de les eines.'],
  ];
  NOTIF.forEach(([i, t, s]) => $('#notif-llista').append(el('li', {}, el('img', { src: i, alt: '' }), el('div', {}, t, el('small', { text: s })))));
  function tancaNotif() { $('#notificacions').hidden = true; }
  $('#barra').addEventListener('click', () => {
    if (vista === 'arrencada' || vista === 'bloqueig') return;
    const n = $('#notificacions'); n.hidden = !n.hidden; so(740, 0.03);
    if (!n.hidden) n.querySelector('button').focus();
  });
  $('#notificacions').addEventListener('click', e => { if (e.target.dataset.accio === 'tanca-notif') tancaNotif(); });

  /* ---------- desbloqueig lliscant ---------- */
  const pom = $('#pom'), carril = $('#lliscador');
  let arrossega = null;
  function desbloqueja() { so(990, 0.08, 'triangle', 0.05); pom.style.transform = ''; mostra('inici'); }
  pom.addEventListener('pointerdown', e => { arrossega = { x: e.clientX }; pom.setPointerCapture(e.pointerId); pom.style.transition = 'none'; });
  pom.addEventListener('pointermove', e => {
    if (!arrossega) return;
    const max = carril.clientWidth - pom.offsetWidth - 8;
    pom.style.transform = `translateX(${Math.max(0, Math.min(max, e.clientX - arrossega.x))}px)`;
  });
  pom.addEventListener('pointerup', e => {
    if (!arrossega) return;
    const max = carril.clientWidth - pom.offsetWidth - 8, dx = e.clientX - arrossega.x;
    arrossega = null; pom.style.transition = 'transform .25s';
    if (dx > max * 0.7 || Math.abs(dx) < 4) desbloqueja(); else pom.style.transform = '';
  });

  const pomSo = $('#pom-so');
  const pintaSo = () => pomSo.classList.toggle('silenci', !pref.so);
  pomSo.addEventListener('click', () => { pref.so = !pref.so; desa(); pintaSo(); so(900, 0.05); });
  pintaSo();

  /* ---------- tecles ---------- */
  function tecla(t) {
    so(t === 'inici' ? 1000 : 820, 0.03);
    if (vista === 'arrencada') return;
    if (vista === 'bloqueig') { if (t === 'menu') desbloqueja(); return; }
    if (t === 'menu') return obreMenu();
    if (!$('#menu').hidden && (t === 'enrere' || t === 'inici')) return tancaMenu();
    if (!$('#notificacions').hidden) return tancaNotif();
    if (t === 'inici') { tancaApp(); $('#cerca').value = ''; filtra(''); return mostra('inici'); }
    if (t === 'enrere') {
      if (vista === 'inici') return pagina ? posaPagina(0) : $('#pestanya').click();
      if (vista === 'calaix') { $('#cerca').value = ''; filtra(''); return mostra('inici'); }
      if (vista === 'app') {
        if (appOberta && appOberta.enrere && appOberta.enrere()) return;
        tancaApp(); return mostra(origen);
      }
    }
  }
  document.querySelectorAll('.tecles [data-tecla]').forEach(b => b.addEventListener('click', () => tecla(b.dataset.tecla)));

  // el teclat de l'ordinador: F1 i F2 fan de tecles de funció, com als Nokia
  document.addEventListener('keydown', e => {
    const dins = e.target.closest && e.target.closest('textarea, input');
    if (e.key === 'Escape') { e.preventDefault(); return tecla('enrere'); }
    if (e.key === 'F1' || e.key === 'ContextMenu') { e.preventDefault(); return tecla('menu'); }
    if (e.key === 'F2') { e.preventDefault(); return tecla('enrere'); }
    if (dins) return;
    if (e.key === 'Home') { e.preventDefault(); return tecla('inici'); }
    if (vista === 'bloqueig' && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight')) { e.preventDefault(); return desbloqueja(); }
    if (vista === 'app' && appOberta && appOberta.tecla && appOberta.tecla(e)) { e.preventDefault(); return; }
    if (vista === 'inici' && (e.key === 'PageDown' || e.key === 'PageUp')) { e.preventDefault(); return posaPagina(pagina + (e.key === 'PageDown' ? 1 : -1)); }
    if ((vista === 'calaix' || vista === 'inici') && e.key.startsWith('Arrow')) { e.preventDefault(); mouFocus(e.key); }
  });
  // moure's per la graella amb les fletxes (com la bola d'Android 1)
  function mouFocus(k) {
    const zona = vista === 'calaix' ? '#graella .icona-app:not([hidden])' : `.pagina:nth-child(${pagina + 1}) button`;
    const totes = [...document.querySelectorAll(zona)];
    if (!totes.length) return;
    let act = document.activeElement; if (!totes.includes(act)) { totes[0].focus(); return; }
    const r = act.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let millor = null, dist = Infinity;
    totes.forEach(b => {
      if (b === act) return;
      const q = b.getBoundingClientRect(), x = q.left + q.width / 2 - cx, y = q.top + q.height / 2 - cy;
      const ok = { ArrowLeft: x < -5 && Math.abs(y) < r.height, ArrowRight: x > 5 && Math.abs(y) < r.height, ArrowUp: y < -5, ArrowDown: y > 5 }[k];
      if (!ok) return;
      const d = k === 'ArrowUp' || k === 'ArrowDown' ? Math.abs(y) * 2 + Math.abs(x) : Math.abs(x);
      if (d < dist) { dist = d; millor = b; }
    });
    if (millor) { so(700, 0.02); millor.focus(); millor.scrollIntoView({ block: 'nearest' }); }
    else if (vista === 'inici' && (k === 'ArrowRight' || k === 'ArrowLeft')) posaPagina(pagina + (k === 'ArrowRight' ? 1 : -1));
  }

  /* ================= apps pròpies ================= */
  const PROPIES = {
    calculadora(cos) {
      let actual = '0', anterior = null, op = null, nou = true;
      const pant = el('output', { 'aria-live': 'polite' });
      const fmt = n => String(+(+n).toPrecision(12)).replace('.', ',');
      const pinta = () => { pant.innerHTML = ''; pant.append(el('small', { text: anterior != null ? `${fmt(anterior)} ${op}` : '' }), actual.replace('.', ',')); };
      const calcula = () => {
        const a = +anterior, b = +actual;
        const r = { '+': a + b, '−': a - b, '×': a * b, '÷': b === 0 ? NaN : a / b }[op];
        actual = Number.isFinite(r) ? String(+r.toPrecision(12)) : 'Error'; anterior = null; op = null; nou = true;
      };
      const prem = t => {
        if (actual === 'Error') actual = '0';
        if (/\d/.test(t)) { actual = nou || actual === '0' ? t : (actual.length < 14 ? actual + t : actual); nou = false; }
        else if (t === ',') { if (nou) { actual = '0.'; nou = false; } else if (!actual.includes('.')) actual += '.'; }
        else if (t === 'C') { actual = '0'; anterior = null; op = null; nou = true; }
        else if (t === '±') actual = String(-actual);
        else if (t === '%') actual = String(+actual / 100);
        else if (t === '=') { if (op) calcula(); }
        else { if (op && !nou) calcula(); anterior = actual; op = t; nou = true; }
        pinta();
      };
      const graella = el('div', { class: 'tecles-calc' });
      ['C', '±', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', ',', '='].forEach(t => graella.append(el('button', {
        type: 'button', text: t, 'aria-label': { '−': 'menys', '×': 'per', '÷': 'entre', '±': 'canvia el signe', C: 'esborra' }[t] || t,
        class: '÷×−+'.includes(t) ? 'op' : t === '=' ? 'igual' : t === '0' ? 'zero' : '', onclick: () => { so(900, 0.02); prem(t); }
      })));
      cos.append(el('div', { class: 'calc' }, pant, graella)); pinta();
      return {
        tecla(e) {
          const m = { '+': '+', '-': '−', '*': '×', '/': '÷', Enter: '=', '=': '=', ',': ',', '.': ',', Backspace: 'C', Delete: 'C', '%': '%' };
          if (/^\d$/.test(e.key)) { prem(e.key); return true; }
          if (m[e.key]) { prem(m[e.key]); return true; }
          return false;
        },
        menu: [['Esborra', () => prem('C')]],
      };
    },

    rellotge(cos) {
      let inici = 0, acumulat = 0, corrent = false, raf;
      const gran = el('p', { class: 'gran' }), dia = el('p', { class: 'dia' }), crono = el('p', { class: 'crono', text: '00:00,0' });
      const fmt = ms => { const s = ms / 1000; return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')},${Math.floor((ms % 1000) / 100)}`; };
      const bt = el('button', { type: 'button', class: 'boto-gris', text: 'Comença' });
      const zero = el('button', { type: 'button', class: 'boto-gris', text: 'A zero' });
      const bucle = () => {
        const ara = new Date();
        gran.textContent = ara.toLocaleTimeString('ca', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        dia.textContent = fData.format(ara);
        crono.textContent = fmt(acumulat + (corrent ? performance.now() - inici : 0));
        raf = requestAnimationFrame(bucle);
      };
      bt.onclick = () => {
        if (corrent) { acumulat += performance.now() - inici; corrent = false; bt.textContent = 'Continua'; }
        else { inici = performance.now(); corrent = true; bt.textContent = 'Atura'; }
      };
      zero.onclick = () => { acumulat = 0; inici = performance.now(); if (!corrent) bt.textContent = 'Comença'; };
      cos.append(el('div', { class: 'rellotge-app' }, gran, dia, el('p', { class: 'dia', text: 'Cronòmetre' }), crono, el('div', { class: 'botons-fila' }, bt, zero)));
      bucle(); setTimeout(() => bt.focus(), 30);
      return { tanca() { cancelAnimationFrame(raf); } };
    },

    notes(cos) {
      const t = el('textarea', { 'aria-label': 'Notes', placeholder: 'Escriu aquí… es desa sol.' });
      t.value = pref.notes || '';
      const compta = el('span', { style: 'margin-left:auto;align-self:center;font-size:14px' });
      const recompta = () => { compta.textContent = `${t.value.trim() ? t.value.trim().split(/\s+/).length : 0} paraules`; };
      t.addEventListener('input', () => { pref.notes = t.value; desa(); recompta(); });
      const esborra = () => { if (confirm('Vols esborrar totes les notes?')) { t.value = ''; pref.notes = ''; desa(); recompta(); } };
      cos.append(el('div', { class: 'notes-app' }, t, el('div', { class: 'barra-notes' }, el('button', { type: 'button', class: 'boto-gris', text: 'Esborra-ho tot', onclick: esborra }), compta)));
      recompta(); setTimeout(() => t.focus(), 30);
      return { menu: [['Esborra-ho tot', esborra]] };
    },

    galeria(cos) {
      const imgs = Array.from({ length: 12 }, (_, i) => `../ilustracio${i + 1}.webp`);
      const g = el('div', { class: 'galeria' });
      let visor = null, idx = 0;
      const obreVisor = i => {
        idx = i; if (visor) visor.remove();
        visor = el('div', { class: 'visor', role: 'dialog', 'aria-label': `Il·lustració ${i + 1}`, onclick: () => tanca() }, el('img', { src: imgs[i], alt: `Il·lustració ${i + 1} d’Etienne González` }));
        cos.append(visor);
      };
      const tanca = () => { if (visor) { visor.remove(); visor = null; g.children[idx].focus(); return true; } return false; };
      imgs.forEach((src, i) => g.append(el('button', { type: 'button', 'aria-label': `Il·lustració ${i + 1}`, style: `background-image:url(${src})`, onclick: () => obreVisor(i) })));
      cos.append(g); setTimeout(() => g.querySelector('button').focus(), 30);
      return {
        enrere: tanca,
        tecla(e) {
          if (visor && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { obreVisor((idx + (e.key === 'ArrowRight' ? 1 : 11)) % 12); return true; }
          if (!visor && e.key.startsWith('Arrow')) {
            const bs = [...g.children], cols = Math.round(g.clientWidth / bs[0].offsetWidth) || 3;
            let i = bs.indexOf(document.activeElement); if (i < 0) i = 0;
            const n = i + { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[e.key];
            if (bs[n]) bs[n].focus(); return true;
          }
          return false;
        }
      };
    },

    serp(cos) {
      const N = 17, C = 20;
      const canvas = el('canvas', { width: N * C, height: N * C, 'aria-label': 'Joc de la serp' });
      const ctx = canvas.getContext('2d');
      const punts = el('span'), record = el('span');
      let serp, dir, seg, menjar, punt, viu, temps;
      const nouMenjar = () => { do { menjar = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) }; } while (serp.some(p => p.x === menjar.x && p.y === menjar.y)); };
      const reinicia = () => { serp = [{ x: 8, y: 8 }, { x: 7, y: 8 }, { x: 6, y: 8 }]; dir = { x: 1, y: 0 }; seg = dir; punt = 0; viu = true; nouMenjar(); };
      const dibuixa = () => {
        ctx.fillStyle = '#9bbc0f'; ctx.fillRect(0, 0, N * C, N * C);
        ctx.fillStyle = '#0f380f';
        serp.forEach(p => ctx.fillRect(p.x * C + 1, p.y * C + 1, C - 2, C - 2));
        ctx.fillRect(menjar.x * C + 7, menjar.y * C + 2, C - 14, C - 4); ctx.fillRect(menjar.x * C + 2, menjar.y * C + 7, C - 4, C - 14);
        if (!viu) {
          ctx.fillStyle = 'rgba(155,188,15,.9)'; ctx.fillRect(0, N * C / 2 - 40, N * C, 80);
          ctx.fillStyle = '#0f380f'; ctx.textAlign = 'center';
          ctx.font = 'bold 24px Courier New'; ctx.fillText('FI DEL JOC', N * C / 2, N * C / 2 - 6);
          ctx.font = 'bold 14px Courier New'; ctx.fillText('Toca o prem Retorn per tornar-hi', N * C / 2, N * C / 2 + 20);
        }
        punts.textContent = `Punts: ${punt}`; record.textContent = `Rècord: ${pref.recordSerp}`;
      };
      const pas = () => {
        if (!viu) return;
        dir = seg;
        const cap = { x: serp[0].x + dir.x, y: serp[0].y + dir.y };
        if (cap.x < 0 || cap.y < 0 || cap.x >= N || cap.y >= N || serp.some(p => p.x === cap.x && p.y === cap.y)) {
          viu = false; so(150, 0.4, 'sawtooth', 0.06);
          if (punt > pref.recordSerp) { pref.recordSerp = punt; desa(); }
          return dibuixa();
        }
        serp.unshift(cap);
        if (cap.x === menjar.x && cap.y === menjar.y) { punt += 10; so(1300, 0.05); nouMenjar(); } else serp.pop();
        dibuixa();
      };
      const gira = (x, y) => { if (!viu) { reinicia(); return dibuixa(); } if (x !== -dir.x || y !== -dir.y) seg = { x, y }; };
      const fl = (t, x, y, l) => el('button', { type: 'button', text: t, 'aria-label': l, onclick: () => gira(x, y) });
      let toc = null;
      canvas.addEventListener('pointerdown', e => { toc = { x: e.clientX, y: e.clientY }; });
      canvas.addEventListener('pointerup', e => {
        if (!toc) return; const dx = e.clientX - toc.x, dy = e.clientY - toc.y; toc = null;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) { if (!viu) gira(0, 0); return; }
        Math.abs(dx) > Math.abs(dy) ? gira(Math.sign(dx), 0) : gira(0, Math.sign(dy));
      });
      cos.append(el('div', { class: 'serp' },
        el('div', { class: 'marcador' }, punts, record), canvas,
        el('div', { class: 'fletxes' }, el('span'), fl('▲', 0, -1, 'amunt'), el('span'), fl('◀', -1, 0, 'esquerra'), fl('▼', 0, 1, 'avall'), fl('▶', 1, 0, 'dreta'))));
      reinicia(); dibuixa(); temps = setInterval(pas, 140);
      return {
        tanca() { clearInterval(temps); },
        tecla(e) {
          const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], '2': [0, -1], '8': [0, 1], '4': [-1, 0], '6': [1, 0] }[e.key];
          if (m) { gira(...m); return true; }
          if (e.key === 'Enter' || e.key === ' ' || e.key === '5') { if (!viu) { reinicia(); dibuixa(); } return true; }
          return false;
        },
        menu: [['Torna a començar', () => { reinicia(); dibuixa(); }]],
      };
    },

    ajustos(cos) {
      let sub = null;
      const fila = (icona, titol, subt, accio, dreta) => el('button', { type: 'button', class: 'boto-llista', onclick: accio },
        el('img', { src: icona, alt: '' }), el('span', { class: 'txt' }, titol, el('small', { text: subt })), dreta || null);
      const llista = () => {
        sub = null; cos.innerHTML = '';
        const l = el('div', { class: 'llista' },
          fila('icones/fons.svg', 'Fons de pantalla', 'Tria el fons de la pantalla d’inici', fons),
          fila('icones/so.svg', 'So de les tecles', 'Els bips i la melodia d’arrencada', () => { pref.so = !pref.so; desa(); llista(); },
            el('span', { class: 'casella', text: pref.so ? '✓' : '' })),
          fila('icones/bloqueja.svg', 'Bloqueja la pantalla', 'Torna a la pantalla de bloqueig', bloqueja),
          fila('icones/info.svg', 'Quant a Meh OS', 'Versió, autor i codi', quant),
          fila('icones/restableix.svg', 'Restableix', 'Torna als ajustos de fàbrica', () => { if (confirm('Vols tornar als ajustos de fàbrica? S’esborraran les notes i el rècord de la serp.')) { localStorage.removeItem(CLAU); location.reload(); } }),
        );
        cos.append(l); setTimeout(() => l.querySelector('button').focus(), 30);
      };
      const FONS = {
        1: ['Herba i cel', 'url("fons-herba.svg")'],
        2: ['Gingerbread', 'radial-gradient(ellipse at 20% 0%, #3d5c00 0, transparent 55%), radial-gradient(ellipse at 90% 100%, #1f3300 0, transparent 50%), #050505'],
        3: ['Blau Eclair', 'radial-gradient(circle at 70% 25%, #4fb3ff, #0b4c8c 40%, #031428 80%)'],
        4: ['Posta de sol', 'radial-gradient(circle at 80% 10%, #ffcf6b, #e8590c 35%, #5a1704 75%, #1e0601)'],
        5: ['Un dibuix', '#fff url("../ilustracio1.webp") center / cover'],
      };
      const fons = () => {
        sub = 'fons'; cos.innerHTML = '';
        const g = el('div', { class: 'fons-tria' });
        Object.entries(FONS).forEach(([k, [n, bg]]) => {
          const b = el('button', { type: 'button', 'aria-label': n, title: n, 'aria-pressed': String(pref.fons === k), onclick: () => { pref.fons = k; desa(); $('#pantalla').dataset.fons = k; fons(); } });
          b.style.background = bg; g.append(b);
        });
        cos.append(el('p', { class: 'text-app', style: 'padding-bottom:0', text: 'Tria un fons per a la pantalla d’inici:' }), g);
        setTimeout(() => g.querySelector('[aria-pressed="true"]').focus(), 30);
      };
      const quant = () => {
        sub = 'quant'; cos.innerHTML = '';
        const t = el('div', { class: 'text-app' });
        t.innerHTML = `<h2>Meh OS 1.0</h2>
          <p>El sistema operatiu de <b>/mehillana</b>, entre Android 2 (Eclair i Gingerbread) i Symbian^3: els ginys de vidre fosc, la barra blava amb <b>Opcions</b> i <b>Enrere</b>, la barra d’estat negra, les pestanyes per desbloquejar i el calaix de les apps. Llisca o fes servir els punts per passar de pàgina.</p>
          <p>Hi tens totes les eines de /mehillana com a apps, i unes quantes apps pròpies: rellotge amb cronòmetre, calculadora, notes, galeria i el joc de la serp.</p>
          <p>Funciona al navegador, en català i sense enviar res enlloc: els ajustos i les notes es queden en aquest aparell.</p>
          <p>Al teclat: <b>F1</b> és Opcions, <b>F2</b> o <b>Esc</b> és Enrere, <b>Inici</b> torna a la pantalla d’inici i les fletxes et mouen per les icones.</p>
          <p>Les icones de les apps pròpies són del Tango Desktop Project, de domini públic.</p>
          <p>Fet per l’Etienne González Zárate a Sant Cugat del Vallès. <a href="https://github.com/mehillana/mehillana/tree/main/os" target="_blank" rel="noopener">Codi obert a GitHub</a>.</p>`;
        cos.append(t);
      };
      llista();
      return { enrere() { if (sub) { llista(); return true; } return false; }, fons, quant };
    },
  };

  /* ---------- arrencada ---------- */
  melodia();
  $('#arrencada').addEventListener('pointerdown', melodia, { once: true });
  setTimeout(() => mostra('bloqueig'), 2200);

  if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
