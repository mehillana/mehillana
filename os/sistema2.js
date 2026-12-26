/* Meh OS · temes de color, ginys de l'inici (temps, música i alarma) i notificacions a la pantalla de bloqueig */
(() => {
  'use strict';
  const { el, pref, obre, fHora } = MehOS;
  const $ = s => document.querySelector(s);

  /* ---------- temes de color ---------- */
  const TEMES = {
    taronja: { nom: 'Taronja (Android 1)', c: '#ffa200', f: '#ff7200', l: '#ffc04d' },
    llana: { nom: 'Lila de la Llana', c: '#b07cc6', f: '#7b3f99', l: '#d8b6e6' },
    meh: { nom: 'Marró d’en Meh', c: '#c0703f', f: '#8a4a22', l: '#e0a77f' },
    verd: { nom: 'Verd herba', c: '#7fc31c', f: '#4e9a06', l: '#b4e06a' },
    blau: { nom: 'Blau cel', c: '#4a90e2', f: '#2a5db0', l: '#9cc5f2' },
    vermell: { nom: 'Vermell gerd', c: '#ef4444', f: '#b91c1c', l: '#f7a1a1' },
  };
  function aplicaTema() {
    const t = TEMES[pref.tema] || TEMES.taronja, r = document.documentElement.style;
    r.setProperty('--taronja', t.c); r.setProperty('--taronja-fosc', t.f); r.setProperty('--taronja-clar', t.l);
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t.f;
  }
  MehOS.TEMES = TEMES; MehOS.aplicaTema = aplicaTema;
  // punts /mehillana a la Cartera quan acabes un joc (el servidor en posa el límit de cada dia)
  MehOS.guanyaJoc = () => { if (window.MehCartera && MehCartera.te()) MehCartera.guanya('joc').then(n => { if (n) MehOS.toast(`+${n} punts /mehillana a la Cartera`); }); };
  aplicaTema();

  /* ---------- ginys de l'inici ---------- */
  const caixa = el('div', { class: 'ginys-info', id: 'ginys-info' });
  const rellotge = $('#giny-rellotge'); if (rellotge) rellotge.after(caixa);
  let temps = null, tempsQuan = 0;
  async function carregaTemps() {
    if (Date.now() - tempsQuan < 30 * 60000 && temps) return;
    tempsQuan = Date.now();
    try {
      const L = (MehOS.LLOCS || [['Sant Cugat', 41.4722, 2.0861]])[pref.llocTemps || 0];
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${L[1]}&longitude=${L[2]}&current=temperature_2m,weather_code,is_day&timezone=auto`);
      const d = await r.json(); const [desc, ic] = MehOS.WMO ? MehOS.WMO(d.current.weather_code) : ['', 'clear'];
      temps = { lloc: L[0], graus: Math.round(d.current.temperature_2m), desc, ic: ic + (!d.current.is_day && (ic === 'clear' || ic === 'few-clouds') ? '-night' : '') };
      pinta();
    } catch (e) { tempsQuan = 0; }
  }
  function properaAlarma() {
    const ara = new Date(); let millor = null;
    (pref.alarmes || []).filter(a => a.activa && /^\d{1,2}:\d{2}$/.test(a.hora)).forEach(a => {
      const [h, m] = a.hora.split(':').map(Number), d = new Date(ara); d.setHours(h, m, 0, 0); if (d <= ara) d.setDate(d.getDate() + 1);
      if (!millor || d < millor.d) millor = { d, a };
    });
    return millor;
  }
  function pinta() {
    const gy = pref.ginys || {}; caixa.innerHTML = '';
    if (gy.temps !== false) {
      if (!temps) carregaTemps();
      caixa.append(el('button', { type: 'button', class: 'giny-info', 'aria-label': temps ? `El temps a ${temps.lloc}: ${temps.graus} graus, ${temps.desc}` : 'El temps', onclick: () => obre('temps') },
        el('img', { src: `icones/temps-${temps ? temps.ic : 'clear'}.svg`, alt: '' }), el('span', {}, el('b', { text: temps ? `${temps.graus}°` : '…' }), el('small', { text: temps ? temps.lloc : 'El temps' }))));
    }
    const e = MehOS.reproductor && MehOS.reproductor.estat();
    if (gy.musica !== false && e) {
      caixa.append(el('div', { class: 'giny-info giny-musica' },
        el('button', { type: 'button', class: 'giny-musica-obre', 'aria-label': 'Música: ' + e.titol, onclick: () => obre('musica') }, el('img', { src: 'icones/musica.svg', alt: '' }), el('span', {}, el('b', { text: e.titol }), el('small', { text: 'Sona ara' }))),
        el('button', { type: 'button', class: 'giny-atura', 'aria-label': 'Atura la música', text: '■', onclick: () => MehOS.reproductor.atura() })));
    }
    const pa = gy.alarma !== false && properaAlarma();
    if (pa) caixa.append(el('button', { type: 'button', class: 'giny-info', 'aria-label': `Propera alarma a les ${pa.a.hora}`, onclick: () => obre('rellotge') }, el('img', { src: 'icones/rellotge.svg', alt: '' }), el('span', {}, el('b', { text: pa.a.hora }), el('small', { text: pa.d.getDate() === new Date().getDate() ? 'Alarma avui' : 'Alarma demà' }))));
    caixa.hidden = !caixa.children.length;
  }
  MehOS.pintaGinys = pinta;
  if (MehOS.reproductor) MehOS.reproductor.escolta(pinta);
  setInterval(() => { pinta(); carregaTemps(); }, 60000);
  // es torna a pintar quan es torna a l'inici (per si han canviat les alarmes)
  const inici = $('#inici'); if (inici) new MutationObserver(() => { if (inici.classList.contains('activa')) pinta(); }).observe(inici, { attributes: true, attributeFilter: ['class'] });
  setTimeout(pinta, 500);

  /* ---------- notificacions a la pantalla de bloqueig ---------- */
  const bloqueig = $('#bloqueig'), llistaB = el('div', { class: 'notif-bloqueig', 'aria-label': 'Notificacions' });
  const cap = bloqueig && bloqueig.querySelector('.cap-bloqueig'); if (cap) cap.after(llistaB);
  function pintaBloqueig() {
    llistaB.innerHTML = '';
    const mode = pref.notifBloqueig || 'mostra';
    const ns = mode === 'no' ? [] : (pref.notifs || []).filter(n => !n.fixa).slice(0, 4);
    ns.forEach(n => llistaB.append(el('button', { type: 'button', class: 'notif-b', onclick: () => { MehOS.tecla('menu'); if (n.app) setTimeout(() => obre(n.app, n.args), 250); } },
      el('img', { src: n.icona || 'icones/info.svg', alt: '' }), el('span', {}, el('b', { text: mode === 'amaga' ? (n.app === 'missatges' ? 'Missatge nou' : n.app === 'telefon' ? 'Trucada' : 'Notificació') : n.titol }), mode === 'amaga' ? null : el('small', { text: String(n.text || '').slice(0, 90) })),
      el('time', { text: fHora ? fHora.format(new Date(n.quan)) : '' }))));
    if ((pref.notifs || []).filter(n => !n.fixa).length > 4 && mode !== 'no') llistaB.append(el('p', { class: 'notif-mes', text: `i ${(pref.notifs.filter(n => !n.fixa).length - 4)} més` }));
    llistaB.hidden = !ns.length;
  }
  if (bloqueig) new MutationObserver(() => { if (bloqueig.classList.contains('activa')) pintaBloqueig(); }).observe(bloqueig, { attributes: true, attributeFilter: ['class'] });
  // mentre el telèfon està bloquejat, la llista es posa al dia sola
  let vistes = -1;
  setInterval(() => { if (bloqueig && bloqueig.classList.contains('activa')) { const n = (pref.notifs || []).length + ':' + ((pref.notifs || [])[0] || {}).id; if (n !== vistes) { vistes = n; pintaBloqueig(); } } }, 2000);
})();
