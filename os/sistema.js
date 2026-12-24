/* Meh OS · el sistema operatiu de /mehillana
   Tot passa aquí: arrencada, bloqueig, pantalla d'inici, apps i tecles. */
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

  /* ---------- so: el «clic» de les tecles d'abans ---------- */
  let audio = null;
  function so(freq = 880, durada = 0.04, tipus = 'square', volum = 0.04) {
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
  const melodiaArrencada = () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => so(f, 0.18, 'triangle', 0.05), i * 140));

  /* ---------- icones de les apps pròpies ---------- */
  const SVG = {
    rellotge: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 7v5l3.5 2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    calculadora: '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.2"/><rect x="8" y="6" width="8" height="3.5" rx="1" fill="currentColor"/><g fill="currentColor"><circle cx="9" cy="13.5" r="1.3"/><circle cx="12" cy="13.5" r="1.3"/><circle cx="15" cy="13.5" r="1.3"/><circle cx="9" cy="17.5" r="1.3"/><circle cx="12" cy="17.5" r="1.3"/><circle cx="15" cy="17.5" r="1.3"/></g></svg>',
    notes: '<svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M9 11h7M9 14.5h7M9 18h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    galeria: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="8.5" cy="10" r="1.8" fill="currentColor"/><path d="M4 18l5-5 3 3 3-4 5 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>',
    serp: '<svg viewBox="0 0 24 24"><path d="M4 18h6v-6h6V6h4" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square"/><rect x="18" y="4" width="4" height="4" fill="currentColor"/><circle cx="6" cy="7" r="1.8" fill="currentColor"/></svg>',
    ajustos: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    blog: '<svg viewBox="0 0 24 24"><path d="M5 19c0-8 6-14 14-14M5 12c4 0 7 3 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cx="6" cy="18" r="2" fill="currentColor"/></svg>',
  };
  const W = 'https://mehillana.github.io';
  const APPS = [
    { id: 'naan', nom: 'Naan', url: `${W}/naan/`, logo: '../logos/naan.webp', color: 'linear-gradient(#4aa3ff,#0b5fc4)' },
    { id: 'lavender', nom: 'Lavender', url: `${W}/lavender/`, logo: '../logos/lavender.svg', color: 'linear-gradient(#c9a7ff,#7a4fd1)' },
    { id: 'tiramisu', nom: 'Tiramisú', url: `${W}/tiramisu/`, logo: '../logos/tiramisu.svg', color: 'linear-gradient(#f3d7b0,#9b6436)' },
    { id: 'calculadora', nom: 'Calculadora', propia: true, color: 'linear-gradient(#8f969e,#3a3f46)' },
    { id: 'rellotge', nom: 'Rellotge', propia: true, color: 'linear-gradient(#5d6b7d,#1c232c)' },
    { id: 'notes', nom: 'Notes', propia: true, color: 'linear-gradient(#ffe27a,#d9a400)' },
    { id: 'galeria', nom: 'Galeria', propia: true, color: 'linear-gradient(#7fd0ff,#1b7fc4)' },
    { id: 'serp', nom: 'Serp', propia: true, color: 'linear-gradient(#b6e07a,#4c8a12)' },
    { id: 'octavia', nom: 'Octavià', url: `${W}/octavia/`, logo: '../logos/octavia.svg', color: 'linear-gradient(#ffb36b,#c45a12)' },
    { id: 'laconferencia', nom: 'La Conferència', url: `${W}/laconferencia/`, logo: '../logos/laconferencia.webp', color: 'linear-gradient(#fff,#cfcfcf)' },
    { id: 'noseque', nom: 'Noséquè', url: `${W}/noseque/`, logo: '../logos/noseque.webp', color: 'linear-gradient(#f6e9c8,#c9a868)' },
    { id: 'ateneu', nom: 'Ateneu', url: `${W}/ateneu/`, logo: '../logos/ateneu.svg', color: 'linear-gradient(#9fe1c8,#2a8a6a)' },
    { id: 'localteach', nom: 'LocalTeach', url: `${W}/localteach/`, logo: '../logos/localteach.webp', color: 'linear-gradient(#a7e0ff,#3a8fc4)' },
    { id: 'projectai', nom: 'ProjectAI', url: `${W}/projectai/`, logo: '../logos/projectai.webp', color: 'linear-gradient(#b7c4ff,#4a5bd1)' },
    { id: 'farmia', nom: 'Farmia', url: `${W}/farmia/`, logo: '../logos/farmia.webp', color: 'linear-gradient(#d6efa2,#6f9a2a)' },
    { id: 'chaufa', nom: 'Chaufa', url: `${W}/chaufa/`, logo: '../logos/chaufa.svg', color: 'linear-gradient(#ffd27a,#d1861a)' },
    { id: 'blog', nom: 'Blog', url: `${W}/blog/`, propiaIcona: 'blog', color: 'linear-gradient(#ff9d6b,#d1401a)' },
    { id: 'mehillana', nom: '/mehillana', url: `${W}/`, logo: 'icona.svg', color: 'linear-gradient(#3a3f46,#111)' },
    { id: 'ajustos', nom: 'Ajustos', propia: true, color: 'linear-gradient(#a3abb4,#4d545c)' },
  ];
  const MOLL = ['naan', 'lavender', 'tiramisu', 'ajustos'];
  const app = id => APPS.find(a => a.id === id);

  /* ---------- hora i data en català ---------- */
  const fHora = new Intl.DateTimeFormat('ca', { hour: '2-digit', minute: '2-digit' });
  const fData = new Intl.DateTimeFormat('ca', { weekday: 'long', day: 'numeric', month: 'long' });
  function rellotge() {
    const ara = new Date(), h = fHora.format(ara), d = fData.format(ara);
    ['#hora-barra', '#hora-bloqueig', '#giny-hora'].forEach(s => { $(s).textContent = h; });
    ['#data-bloqueig', '#giny-data', '#notif-data'].forEach(s => { $(s).textContent = d; });
  }
  rellotge(); setInterval(rellotge, 5000);

  // bateria real si el navegador la dona
  if (navigator.getBattery) navigator.getBattery().then(b => {
    const pinta = () => { $('#bat-nivell').style.width = Math.max(8, b.level * 100) + '%'; };
    pinta(); b.addEventListener('levelchange', pinta);
  }).catch(() => {});

  /* ---------- vistes ---------- */
  let vista = 'arrencada', appOberta = null;
  function mostra(nom) {
    document.querySelectorAll('.vista').forEach(v => v.classList.toggle('activa', v.id === nom));
    vista = nom; tancaMenu(); tancaNotif();
    if (nom === 'inici') setTimeout(() => (document.querySelector('#inici .icona-app.ultima') || document.querySelector('#graella .icona-app')).focus(), 30);
    if (nom === 'bloqueig') setTimeout(() => $('#pom').focus(), 30);
  }

  /* ---------- pantalla d'inici ---------- */
  function iconaApp(a) {
    const vidre = el('span', { class: 'vidre', style: `--color:${a.color}` });
    if (a.logo) vidre.append(el('img', { src: a.logo, alt: '' }));
    else vidre.innerHTML = SVG[a.propiaIcona || a.id];
    return el('button', { type: 'button', class: 'icona-app', 'data-app': a.id, onclick: () => obre(a.id) }, vidre, el('span', { text: a.nom }));
  }
  APPS.filter(a => !MOLL.includes(a.id)).forEach(a => $('#graella').append(iconaApp(a)));
  MOLL.forEach(id => $('#moll').append(iconaApp(app(id))));

  /* ---------- obrir i tancar apps ---------- */
  function obre(id) {
    const a = app(id); if (!a) return;
    so(1200, 0.03);
    document.querySelectorAll('.icona-app.ultima').forEach(b => b.classList.remove('ultima'));
    document.querySelectorAll(`.icona-app[data-app="${id}"]`).forEach(b => b.classList.add('ultima'));
    tancaApp();
    $('#app-nom').textContent = a.nom;
    $('#app-icona').src = a.logo || 'icona.svg';
    const cos = $('#app-cos'); cos.innerHTML = '';
    mostra('app');
    if (a.url) {
      const carrega = el('div', { class: 'carregant', text: `S'està obrint ${a.nom}…` });
      const fr = el('iframe', { src: a.url, title: a.nom, allow: 'microphone; camera; clipboard-write; fullscreen; gamepad' });
      fr.addEventListener('load', () => carrega.remove());
      cos.append(fr, carrega);
      appOberta = { id, tanca() {} };
    } else {
      appOberta = { id, ...(PROPIES[id](cos) || {}) };
    }
  }
  function tancaApp() {
    if (appOberta && appOberta.tanca) appOberta.tanca();
    appOberta = null; $('#app-cos').innerHTML = '';
  }

  /* ---------- menú de la tecla Menú ---------- */
  function obreMenu() {
    const m = $('#menu');
    if (!m.hidden) return tancaMenu();
    let opcions = [];
    if (vista === 'inici') opcions = [['Fons de pantalla', () => { obre('ajustos'); appOberta.fons(); }], ['Ajustos', () => obre('ajustos')], ['Quant a', () => { obre('ajustos'); appOberta.quant(); }]];
    else if (vista === 'app') opcions = [...((appOberta && appOberta.menu) || []), ['Pantalla d’inici', () => tecla('inici')], ['Tanca l’app', () => { tancaApp(); mostra('inici'); }]];
    if (!opcions.length) return;
    m.innerHTML = '';
    opcions.forEach(([t, f]) => m.append(el('button', { type: 'button', role: 'menuitem', text: t, onclick: () => { tancaMenu(); f(); } })));
    m.hidden = false; m.querySelector('button').focus(); so(660, 0.03);
  }
  function tancaMenu() { $('#menu').hidden = true; }

  /* ---------- notificacions ---------- */
  const NOTIF = [
    ['Benvingut a Meh OS', 'Fes servir les tecles de sota o el teclat de l’ordinador.'],
    ['La Conferència', 'Tira 34 nova: «Les cinc i mitja».'],
    ['Blog de /mehillana', 'Quatre entrades noves, de Nadal i de les eines.'],
  ];
  NOTIF.forEach(([t, s]) => $('#notif-llista').append(el('li', {}, t, el('small', { text: s }))));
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

  /* ---------- tecles ---------- */
  function tecla(t) {
    so(t === 'ok' ? 1000 : 820, 0.03);
    if (vista === 'arrencada') return;
    if (t === 'bloqueja') { tancaApp(); return mostra('bloqueig'); }
    if (vista === 'bloqueig') { if (t === 'ok' || t === 'menu') desbloqueja(); return; }
    if (t === 'menu') return obreMenu();
    if (!$('#menu').hidden && (t === 'enrere' || t === 'inici')) return tancaMenu();
    if (!$('#notificacions').hidden && t === 'enrere') return tancaNotif();
    if (t === 'inici') { tancaApp(); return mostra('inici'); }
    if (t === 'enrere') {
      if (vista === 'app') {
        if (appOberta && appOberta.enrere && appOberta.enrere()) return;
        tancaApp(); return mostra('inici');
      }
    }
    if (t === 'ok' && ultimFocus && ultimFocus.isConnected && ultimFocus.tagName === 'BUTTON') { ultimFocus.click(); }
  }
  let ultimFocus = null;
  $('#pantalla').addEventListener('focusin', e => { ultimFocus = e.target; });
  document.querySelectorAll('.tecles [data-tecla]').forEach(b => b.addEventListener('click', () => tecla(b.dataset.tecla)));

  // el teclat de l'ordinador
  document.addEventListener('keydown', e => {
    const dins = e.target.closest && e.target.closest('textarea, input');
    if (e.key === 'Escape') { e.preventDefault(); return tecla('enrere'); }
    if (dins) return;
    if (e.key === 'Home') { e.preventDefault(); return tecla('inici'); }
    if (e.key === 'ContextMenu' || (e.key === 'm' && !e.ctrlKey && vista !== 'app')) { e.preventDefault(); return tecla('menu'); }
    if (vista === 'bloqueig' && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight')) { e.preventDefault(); return desbloqueja(); }
    if (vista === 'app' && appOberta && appOberta.tecla && appOberta.tecla(e)) { e.preventDefault(); return; }
    if (vista === 'inici' && e.key.startsWith('Arrow')) { e.preventDefault(); mouGraella(e.key); }
  });
  function mouGraella(k) {
    const totes = [...document.querySelectorAll('#inici .icona-app')];
    let i = totes.indexOf(document.activeElement); if (i < 0) i = 0;
    const pas = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -4, ArrowDown: 4 }[k];
    const n = Math.max(0, Math.min(totes.length - 1, i + pas));
    if (n !== i) { so(700, 0.02); totes[n].focus(); totes[n].scrollIntoView({ block: 'nearest' }); }
  }

  /* ================= apps pròpies ================= */
  const PROPIES = {
    calculadora(cos) {
      let actual = '0', anterior = null, op = null, nou = true;
      const pant = el('output', { 'aria-live': 'polite' });
      const pinta = () => { pant.innerHTML = ''; pant.append(el('small', { text: anterior != null ? `${fmt(anterior)} ${op}` : '' }), actual.replace('.', ',')); };
      const fmt = n => String(+(+n).toPrecision(12)).replace('.', ',');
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
      const tecles = ['C', '±', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', ',', '='];
      const graella = el('div', { class: 'tecles-calc' });
      tecles.forEach(t => graella.append(el('button', {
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
        }
      };
    },

    rellotge(cos) {
      let inici = 0, acumulat = 0, corrent = false, raf;
      const gran = el('p', { class: 'gran' }), dia = el('p', { class: 'dia' }), crono = el('p', { class: 'crono', text: '00:00,0' });
      const fmt = ms => { const s = ms / 1000; return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')},${Math.floor((ms % 1000) / 100)}`; };
      const bt = el('button', { type: 'button', class: 'boto-vidre taronja', text: 'Comença' });
      const zero = el('button', { type: 'button', class: 'boto-vidre', text: 'A zero' });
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
      t.addEventListener('input', () => { pref.notes = t.value; desa(); });
      const esborra = el('button', { type: 'button', class: 'boto-vidre', text: 'Esborra-ho tot', onclick: () => { if (confirm('Vols esborrar totes les notes?')) { t.value = ''; pref.notes = ''; desa(); } } });
      const compta = el('span', { style: 'margin-left:auto;align-self:center;font-size:13px;color:#555' });
      const recompta = () => { compta.textContent = `${t.value.trim() ? t.value.trim().split(/\s+/).length : 0} paraules`; };
      t.addEventListener('input', recompta); recompta();
      cos.append(el('div', { class: 'notes-app', style: 'height:100%' }, t, el('div', { class: 'barra-notes' }, esborra, compta)));
      setTimeout(() => t.focus(), 30);
    },

    galeria(cos) {
      const imgs = Array.from({ length: 12 }, (_, i) => `../ilustracio${i + 1}.webp`);
      const g = el('div', { class: 'galeria' });
      let visor = null;
      const obreVisor = i => {
        visor = el('div', { class: 'visor', role: 'dialog', 'aria-label': `Il·lustració ${i + 1}`, onclick: () => tanca() }, el('img', { src: imgs[i], alt: `Il·lustració ${i + 1} d’Etienne González` }));
        cos.append(visor); visor.dataset.i = i;
      };
      const tanca = () => { if (visor) { visor.remove(); visor = null; g.children[0] && g.querySelector('button').focus(); return true; } return false; };
      imgs.forEach((src, i) => g.append(el('button', { type: 'button', 'aria-label': `Il·lustració ${i + 1}`, style: `background-image:url(${src})`, onclick: () => obreVisor(i) })));
      cos.append(g); setTimeout(() => g.querySelector('button').focus(), 30);
      return {
        enrere: tanca,
        tecla(e) {
          if (visor && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { const i = (+visor.dataset.i + (e.key === 'ArrowRight' ? 1 : 11)) % 12; visor.remove(); obreVisor(i); return true; }
          if (!visor && e.key.startsWith('Arrow')) {
            const bs = [...g.children]; let i = bs.indexOf(document.activeElement); if (i < 0) i = 0;
            const n = i + { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }[e.key];
            if (bs[n]) bs[n].focus(); return true;
          }
          return false;
        }
      };
    },

    serp(cos) {
      const N = 15, C = 20;
      const canvas = el('canvas', { width: N * C, height: N * C, 'aria-label': 'Joc de la serp' });
      const ctx = canvas.getContext('2d');
      const punts = el('span'), record = el('span');
      let serp, dir, seg, menjar, punt, viu, temps;
      const nouMenjar = () => { do { menjar = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) }; } while (serp.some(p => p.x === menjar.x && p.y === menjar.y)); };
      const reinicia = () => { serp = [{ x: 7, y: 7 }, { x: 6, y: 7 }, { x: 5, y: 7 }]; dir = { x: 1, y: 0 }; seg = dir; punt = 0; viu = true; nouMenjar(); };
      const marca = () => { punts.textContent = `Punts: ${punt}`; record.textContent = `Rècord: ${pref.recordSerp}`; };
      const dibuixa = () => {
        ctx.fillStyle = '#b4cf8a'; ctx.fillRect(0, 0, N * C, N * C);
        ctx.fillStyle = '#1d2a10';
        serp.forEach(p => ctx.fillRect(p.x * C + 1, p.y * C + 1, C - 2, C - 2));
        ctx.fillRect(menjar.x * C + 6, menjar.y * C + 2, C - 12, C - 4); ctx.fillRect(menjar.x * C + 2, menjar.y * C + 6, C - 4, C - 12);
        if (!viu) {
          ctx.fillStyle = 'rgba(180,207,138,.85)'; ctx.fillRect(0, N * C / 2 - 40, N * C, 80);
          ctx.fillStyle = '#1d2a10'; ctx.font = 'bold 22px Courier New'; ctx.textAlign = 'center';
          ctx.fillText('FI DEL JOC', N * C / 2, N * C / 2 - 6); ctx.font = 'bold 14px Courier New'; ctx.fillText('Prem D’acord per tornar-hi', N * C / 2, N * C / 2 + 20);
        }
        marca();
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
      // lliscar amb el dit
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
      reinicia(); dibuixa(); temps = setInterval(pas, 150);
      return {
        tanca() { clearInterval(temps); },
        tecla(e) {
          const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] }[e.key];
          if (m) { gira(...m); return true; }
          if (e.key === 'Enter' || e.key === ' ') { if (!viu) { reinicia(); dibuixa(); } return true; }
          return false;
        },
        menu: [['Torna a començar', () => { reinicia(); dibuixa(); }]],
      };
    },

    ajustos(cos) {
      let sub = null;
      const llista = () => {
        sub = null; cos.innerHTML = '';
        const ul = el('div', { class: 'llista' });
        const so_ = el('button', { type: 'button', class: 'boto-llista', onclick: () => { pref.so = !pref.so; desa(); llista(); } },
          el('span', { class: 'interruptor' + (pref.so ? '' : ' no'), text: pref.so ? 'SÍ' : 'NO' }), 'So de les tecles', el('small', { text: 'Els clics i la melodia d’arrencada' }));
        ul.append(
          el('button', { type: 'button', class: 'boto-llista', onclick: fons }, 'Fons de pantalla', el('small', { text: 'Tria el fons de la pantalla d’inici' })),
          so_,
          el('button', { type: 'button', class: 'boto-llista', onclick: quant }, 'Quant a Meh OS', el('small', { text: 'Versió, autor i codi' })),
          el('button', { type: 'button', class: 'boto-llista', onclick: () => { if (confirm('Vols tornar als ajustos de fàbrica? S’esborraran les notes i el rècord de la serp.')) { localStorage.removeItem(CLAU); location.reload(); } } }, 'Restableix', el('small', { text: 'Torna als ajustos de fàbrica' })),
        );
        cos.append(ul); setTimeout(() => ul.querySelector('button').focus(), 30);
      };
      const fons = () => {
        sub = 'fons'; cos.innerHTML = '';
        const noms = { 1: 'Nit blava', 2: 'Prat', 3: 'Posta de sol', 4: 'Galàxia', 5: 'Un dibuix' };
        const g = el('div', { class: 'fons-tria' });
        Object.entries(noms).forEach(([k, n]) => {
          const b = el('button', { type: 'button', 'aria-label': n, 'aria-pressed': String(pref.fons === k), onclick: () => { pref.fons = k; desa(); $('#pantalla').dataset.fons = k; fons(); } });
          const prova = { 1: 'radial-gradient(ellipse at 30% 0%, #2f6ea8, #0d2440 55%, #050b14)', 2: 'linear-gradient(170deg, #3b8f2a, #11380c 60%, #071a05)', 3: 'radial-gradient(circle at 70% 20%, #ff9b3d, #a02c0a 45%, #2a0703)', 4: 'linear-gradient(160deg, #4a2b6d, #150a24 70%)', 5: '#050505 url("../ilustracio1.webp") center / cover' }[k];
          b.style.background = prova; g.append(b);
        });
        cos.append(el('p', { class: 'text-app', style: 'padding-bottom:0', text: 'Tria un fons per a la pantalla d’inici:' }), g);
        setTimeout(() => g.querySelector('[aria-pressed="true"]').focus(), 30);
      };
      const quant = () => {
        sub = 'quant'; cos.innerHTML = '';
        const t = el('div', { class: 'text-app' });
        t.innerHTML = `<h2>Meh OS 1.0</h2>
          <p>El sistema operatiu de <b>/mehillana</b>, amb l’estètica dels primers telèfons intel·ligents: icones de vidre, tecles físiques i el lliscador per desbloquejar.</p>
          <p>Hi tens totes les eines de /mehillana com a apps, i unes quantes apps pròpies: rellotge amb cronòmetre, calculadora, notes, galeria i el joc de la serp.</p>
          <p>Funciona al navegador, en català i sense enviar res enlloc: els ajustos i les notes es queden en aquest aparell.</p>
          <p>Fet per l’Etienne González Zárate a Sant Cugat del Vallès. <a href="https://github.com/mehillana/mehillana/tree/main/os" target="_blank" rel="noopener">Codi obert a GitHub</a>.</p>`;
        cos.append(t);
      };
      llista();
      return { enrere() { if (sub) { llista(); return true; } return false; }, fons, quant };
    },
  };

  /* ---------- arrencada ---------- */
  function arrenca() {
    melodiaArrencada();
    setTimeout(() => mostra('bloqueig'), 2200);
  }
  // el so només pot sonar després d'un gest: la melodia sona si l'usuari toca durant l'arrencada
  $('#arrencada').addEventListener('pointerdown', melodiaArrencada, { once: true });
  arrenca();

  // es pot instal·lar com una app
  if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
