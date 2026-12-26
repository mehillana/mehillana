/* Meh OS · apps petites de la Botiga: Conversor, Brúixola, Nivell, Metrònom, Piano, Tasques, Atzar, Receptes d'en Dolçet, Monitor del sistema i 2048 */
(() => {
  'use strict';
  const { el, pref, desa, so, vibra, toast, dialeg, confirma, registra, obre, titol } = MehOS;
  const LLETRA = '"Helvetica Neue", Helvetica, Arial, "Meh Helvetica", sans-serif';
  const fila = ({ icona, titol: t, sub, onclick, context }) => {
    const b = el('button', { type: 'button', class: 'fila', onclick }, icona ? el('img', { src: icona, alt: '' }) : null, el('span', { class: 'txt' }, el('b', { text: t }), sub ? el('small', { text: sub }) : null));
    if (context) b.addEventListener('contextmenu', e => { e.preventDefault(); context(); });
    return b;
  };
  const sensor = (cos, on) => {
    // als iPhone cal demanar permís per llegir l'orientació
    const boto = el('button', { type: 'button', class: 'boto verd', text: 'Activa el sensor' });
    const avis = el('p', { class: 'eina-avis', text: 'Necessita un mòbil o tauleta amb sensor de moviment.' });
    let rebut = false;
    const f = e => { if (e.alpha == null && e.beta == null) return; rebut = true; avis.hidden = true; boto.hidden = true; on(e); };
    const engega = async () => {
      try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission && await DeviceOrientationEvent.requestPermission() !== 'granted') return toast('Sense permís no puc llegir el sensor.'); } catch (e) {}
      addEventListener('deviceorientationabsolute', f); addEventListener('deviceorientation', f);
      setTimeout(() => { if (!rebut) avis.textContent = 'Aquest aparell no té sensor d’orientació (els ordinadors no en solen tenir).'; }, 1500);
    };
    boto.onclick = engega;
    if (!(window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission)) { boto.hidden = true; engega(); }
    cos.append(boto, avis);
    return () => { removeEventListener('deviceorientationabsolute', f); removeEventListener('deviceorientation', f); };
  };

  /* ================= CONVERSOR D'UNITATS ================= */
  const UNITATS = {
    Longitud: { 'mil·límetres': .001, 'centímetres': .01, 'metres': 1, 'quilòmetres': 1000, 'polzades': .0254, 'peus': .3048, 'iardes': .9144, 'milles': 1609.344 },
    Pes: { 'grams': 1, 'quilos': 1000, 'tones': 1e6, 'unces': 28.3495, 'lliures': 453.592 },
    Volum: { 'mil·lilitres': 1, 'litres': 1000, 'metres cúbics': 1e6, 'tasses': 240, 'galons (EUA)': 3785.41 },
    Superfície: { 'metres quadrats': 1, 'hectàrees': 1e4, 'quilòmetres quadrats': 1e6, 'peus quadrats': .092903, 'acres': 4046.86 },
    Velocitat: { 'km/h': 1, 'm/s': 3.6, 'milles/h': 1.609344, 'nusos': 1.852 },
    Temps: { 'segons': 1, 'minuts': 60, 'hores': 3600, 'dies': 86400, 'setmanes': 604800, 'anys': 31557600 },
    Dades: { 'bytes': 1, 'kB': 1e3, 'MB': 1e6, 'GB': 1e9, 'TB': 1e12 },
    Temperatura: { 'graus Celsius': 'C', 'graus Fahrenheit': 'F', 'kelvins': 'K' },
  };
  const aC = (v, u) => u === 'C' ? v : u === 'F' ? (v - 32) * 5 / 9 : v - 273.15;
  const deC = (v, u) => u === 'C' ? v : u === 'F' ? v * 9 / 5 + 32 : v + 273.15;
  registra({
    id: 'conversor', nom: 'Conversor', icona: 'icones/conversor.svg', extra: true, desc: 'Metres, quilos, graus, litres…',
    obre(cos) {
      const cat = el('select', { 'aria-label': 'Magnitud' }), de = el('select', { 'aria-label': 'De' }), a = el('select', { 'aria-label': 'A' });
      const v = el('input', { type: 'number', value: '1', inputmode: 'decimal', 'aria-label': 'Valor' }), res = el('p', { class: 'conv-res', 'aria-live': 'polite' });
      Object.keys(UNITATS).forEach(k => cat.append(el('option', { value: k, text: k })));
      const omple = () => { const us = Object.keys(UNITATS[cat.value]); [de, a].forEach(s => { s.innerHTML = ''; us.forEach(u => s.append(el('option', { value: u, text: u }))); }); de.selectedIndex = 0; a.selectedIndex = 1; calcula(); };
      const calcula = () => {
        const x = parseFloat(String(v.value).replace(',', '.')); if (Number.isNaN(x)) { res.textContent = '—'; return; }
        const U = UNITATS[cat.value], r = cat.value === 'Temperatura' ? deC(aC(x, U[de.value]), U[a.value]) : x * U[de.value] / U[a.value];
        res.textContent = `${x.toLocaleString('ca')} ${de.value} = ${(+r.toPrecision(8)).toLocaleString('ca', { maximumFractionDigits: 6 })} ${a.value}`;
      };
      [cat].forEach(s => s.onchange = omple); [de, a].forEach(s => s.onchange = calcula); v.oninput = calcula;
      const gira = el('button', { type: 'button', class: 'boto', text: '⇅ Intercanvia', onclick: () => { const i = de.selectedIndex; de.selectedIndex = a.selectedIndex; a.selectedIndex = i; calcula(); } });
      cos.append(el('div', { class: 'eina' }, el('label', { text: 'Què vols convertir?' }), cat, el('label', { text: 'Valor' }), v, el('label', { text: 'De' }), de, gira, el('label', { text: 'A' }), a, res));
      omple(); setTimeout(() => v.focus(), 30);
    },
  });

  /* ================= BRÚIXOLA ================= */
  registra({
    id: 'bruixola', nom: 'Brúixola', icona: 'icones/bruixola.svg', extra: true, desc: 'On és el nord?',
    obre(cos) {
      const agulla = el('div', { class: 'bruix-rosa' }, ...['N', 'E', 'S', 'O'].map((t, i) => el('span', { class: 'bruix-p', style: `transform:rotate(${i * 90}deg) translateY(-118px) rotate(${-i * 90}deg)`, text: t })), el('i', { class: 'bruix-agulla' }));
      const graus = el('p', { class: 'bruix-graus', text: '—' });
      const caixa = el('div', { class: 'eina centrada' }, agulla, graus);
      cos.append(caixa);
      const DIR = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
      const atura = sensor(caixa, e => {
        let h = e.webkitCompassHeading != null ? e.webkitCompassHeading : (e.absolute || e.type === 'deviceorientationabsolute') && e.alpha != null ? 360 - e.alpha : null;
        if (h == null) { graus.textContent = 'Aquest sensor no sap on és el nord.'; return; }
        agulla.style.transform = `rotate(${-h}deg)`; graus.textContent = `${Math.round(h)}° ${DIR[Math.round(h / 45) % 8]}`;
      });
      return { tanca: atura };
    },
  });

  /* ================= NIVELL ================= */
  registra({
    id: 'nivell', nom: 'Nivell', icona: 'icones/nivell.svg', extra: true, desc: 'Per penjar quadres rectes',
    obre(cos) {
      const bombolla = el('i', { class: 'nivell-bombolla' }), graus = el('p', { class: 'bruix-graus', text: 'Posa el mòbil pla sobre una superfície.' });
      const caixa = el('div', { class: 'eina centrada' }, el('div', { class: 'nivell-cercle' }, el('span'), bombolla), graus);
      cos.append(caixa);
      let pla = false;
      const atura = sensor(caixa, e => {
        const b = Math.max(-45, Math.min(45, e.beta || 0)), g = Math.max(-45, Math.min(45, e.gamma || 0));
        bombolla.style.transform = `translate(${g / 45 * 100}px, ${b / 45 * 100}px)`;
        const ok = Math.abs(b) < 1 && Math.abs(g) < 1; bombolla.classList.toggle('ok', ok);
        graus.textContent = `${Math.abs(g).toFixed(1)}° · ${Math.abs(b).toFixed(1)}°${ok ? ' · Recte!' : ''}`;
        if (ok && !pla) { vibra(30); so(1200, .05, 'sine', .04); } pla = ok;
      });
      return { tanca: atura };
    },
  });

  /* ================= METRÒNOM ================= */
  registra({
    id: 'metronom', nom: 'Metrònom', icona: 'icones/metronom.svg', extra: true, desc: 'Marca el ritme per tocar música',
    obre(cos) {
      let bpm = pref.bpm || 100, compas = pref.compas || 4, temps = null, n = 0;
      const xifra = el('p', { class: 'metro-bpm' }), llums = el('div', { class: 'metro-llums' });
      const r = el('input', { type: 'range', min: 30, max: 240, value: bpm, 'aria-label': 'Pulsacions per minut' });
      const sel = el('select', { 'aria-label': 'Temps per compàs' }, ...[2, 3, 4, 6].map(x => el('option', { value: x, text: `${x} temps`, selected: x === compas })));
      const boto = el('button', { type: 'button', class: 'boto verd gran', text: 'Comença' });
      const pinta = () => { xifra.textContent = `${bpm} ppm`; llums.innerHTML = ''; for (let i = 0; i < compas; i++) llums.append(el('i')); };
      const pica = () => { const i = n % compas; so(i ? 880 : 1320, .04, 'square', .06); llums.querySelectorAll('i').forEach((l, k) => l.classList.toggle('on', k === i)); n++; };
      const engega = () => { clearInterval(temps); n = 0; pica(); temps = setInterval(pica, 60000 / bpm); boto.textContent = 'Atura'; boto.classList.remove('verd'); };
      const atura = () => { clearInterval(temps); temps = null; boto.textContent = 'Comença'; boto.classList.add('verd'); llums.querySelectorAll('i').forEach(l => l.classList.remove('on')); };
      r.oninput = () => { bpm = +r.value; pref.bpm = bpm; desa(); pinta(); if (temps) engega(); };
      sel.onchange = () => { compas = +sel.value; pref.compas = compas; desa(); pinta(); if (temps) engega(); };
      boto.onclick = () => temps ? atura() : engega();
      let tocs = [];
      const tap = el('button', { type: 'button', class: 'boto', text: 'Toca al ritme', onclick: () => { const ara = performance.now(); tocs = tocs.filter(t => ara - t < 3000); tocs.push(ara); if (tocs.length > 2) { bpm = Math.max(30, Math.min(240, Math.round(60000 / ((tocs.at(-1) - tocs[0]) / (tocs.length - 1))))); r.value = bpm; pinta(); if (temps) engega(); } so(660, .03); } });
      cos.append(el('div', { class: 'eina centrada' }, xifra, llums, r, sel, el('div', { class: 'fila-botons' }, tap, boto)));
      pinta();
      return { tanca: atura, tecla(e) { if (e.key === ' ' || e.key === 'Enter') { boto.click(); return true; } return false; } };
    },
  });

  /* ================= PIANO ================= */
  registra({
    id: 'piano', nom: 'Piano', icona: 'icones/piano.svg', extra: true, desc: 'Dues octaves per tocar',
    obre(cos) {
      const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], NOMS = { C: 'Do', D: 'Re', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si' };
      const TECLAT = 'awsedftgyhujkolpñ';
      let octava = 4, timbre = 'triangle';
      const teclat = el('div', { class: 'piano' });
      const freq = (i, o) => 440 * Math.pow(2, (i - 9) / 12 + (o - 4));
      const toca = (i, o, b) => { so(freq(i, o), .5, timbre, .09); if (b) { b.classList.add('premuda'); setTimeout(() => b.classList.remove('premuda'), 160); } };
      const pinta = () => {
        teclat.innerHTML = ''; let k = 0;
        for (let o = 0; o < 2; o++) NOTES.forEach((n, i) => {
          const negra = n.includes('#'), idx = k++;
          const b = el('button', { type: 'button', class: negra ? 'negra' : 'blanca', 'aria-label': (NOMS[n[0]] || n) + (negra ? ' sostingut' : '') + ' ' + (octava + o), text: negra ? '' : (NOMS[n] + (TECLAT[idx] ? '\n' + TECLAT[idx].toUpperCase() : '')) });
          b.addEventListener('pointerdown', e => { e.preventDefault(); toca(i, octava + o, b); });
          b.dataset.k = idx; teclat.append(b);
        });
      };
      const tria = el('select', { 'aria-label': 'So' }, el('option', { value: 'triangle', text: 'Piano suau' }), el('option', { value: 'sine', text: 'Flauta' }), el('option', { value: 'square', text: 'Videojoc' }), el('option', { value: 'sawtooth', text: 'Sintetitzador' }));
      tria.onchange = () => { timbre = tria.value; };
      const oct = d => { octava = Math.max(2, Math.min(5, octava + d)); pinta(); toast(`Octava ${octava}`); };
      cos.append(el('div', { class: 'piano-cont' }, el('div', { class: 'fila-botons' }, el('button', { type: 'button', class: 'boto', text: '− octava', onclick: () => oct(-1) }), tria, el('button', { type: 'button', class: 'boto', text: '+ octava', onclick: () => oct(1) })), teclat, el('p', { class: 'eina-avis', text: 'Amb teclat: A W S E D F T G Y H U J K…' })));
      pinta();
      return { tecla(e) { const k = TECLAT.indexOf(e.key.toLowerCase()); if (k < 0 || e.repeat) return false; toca(k % 12, octava + Math.floor(k / 12), teclat.querySelector(`[data-k="${k}"]`)); return true; } };
    },
  });

  /* ================= TASQUES ================= */
  registra({
    id: 'tasques', nom: 'Tasques', icona: 'icones/tasques.svg', extra: true, desc: 'Coses per fer i llista de la compra',
    obre(cos) {
      if (!pref.tasques) pref.tasques = [];
      const camp = el('input', { placeholder: 'Afegeix una tasca…', 'aria-label': 'Tasca nova', maxlength: 200 });
      const llista = el('div', { class: 'llista' });
      const pinta = () => {
        llista.innerHTML = '';
        const pend = pref.tasques.filter(t => !t.fet), fetes = pref.tasques.filter(t => t.fet);
        if (!pref.tasques.length) llista.append(el('img', { src: 'il/tasques-buides.webp', alt: 'En Meh estirat a l’herba dient meh', class: 'il-buit' }), el('p', { class: 'buit', text: 'No tens res per fer. Meh!' }));
        [...pend, ...fetes].forEach(t => {
          const c = el('input', { type: 'checkbox', checked: !!t.fet, 'aria-label': t.text }); c.onchange = () => { t.fet = c.checked; if (t.fet) so(1300, .06, 'triangle', .04); desa(); pinta(); };
          llista.append(el('label', { class: 'tasca' + (t.fet ? ' feta' : '') }, c, el('span', { text: t.text }), el('button', { type: 'button', class: 'tasca-x', 'aria-label': 'Esborra ' + t.text, text: '×', onclick: e => { e.preventDefault(); pref.tasques = pref.tasques.filter(x => x !== t); desa(); pinta(); } })));
        });
      };
      const afegeix = () => { const t = camp.value.trim(); if (!t) return; pref.tasques.unshift({ id: Date.now(), text: t, fet: false }); camp.value = ''; desa(); pinta(); };
      camp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); afegeix(); } });
      cos.append(el('div', { class: 'ple' }, el('div', { class: 'barra-baix', style: 'border-top:none' }, camp, el('button', { type: 'button', class: 'boto verd', text: 'Afegeix', onclick: afegeix })), el('div', { class: 'desplaca' }, llista)));
      pinta(); setTimeout(() => camp.focus(), 30);
      return { menu: () => [['Esborra les fetes', 'icones/esborra.svg', () => { pref.tasques = pref.tasques.filter(t => !t.fet); desa(); pinta(); }]] };
    },
  });

  /* ================= ATZAR ================= */
  const LLANA_DIU = ['Sí. Però pensa-hi mentre fas pònting.', 'No. I no és per tu, és pel cosmos.', 'Potser. La vida és un pa de pessic: depèn de com el tallis.', 'Sí, sense cap mena de dubte filosòfic.', 'No ho sé. Pregunta-ho demà, des de les Maldives.', 'Clarament no. Fins i tot en Meh diu «meh».', 'Sí! I celebra-ho amb un crep.', 'Hi ha massa variables. Torna-ho a preguntar.'];
  registra({
    id: 'atzar', nom: 'Atzar', icona: 'icones/atzar.svg', extra: true, desc: 'Daus, moneda i la Llana decideix',
    obre(cos) {
      const res = el('div', { class: 'atzar-res', 'aria-live': 'polite', text: '?' }), txt = el('p', { class: 'eina-avis' });
      const mostra = (gran, petit) => { res.textContent = gran; txt.textContent = petit || ''; res.classList.remove('salta'); void res.offsetWidth; res.classList.add('salta'); so(700 + Math.random() * 600, .06, 'triangle', .05); vibra(30); };
      const CARES = '⚀⚁⚂⚃⚄⚅';
      const dau = n => { const v = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 6)); mostra(v.map(x => CARES[x - 1]).join(' '), n > 1 ? `Total: ${v.reduce((a, b) => a + b, 0)}` : `Has tret un ${v[0]}`); };
      const b = (t, f) => el('button', { type: 'button', class: 'boto', text: t, onclick: f });
      cos.append(el('div', { class: 'eina centrada' }, res, txt, el('div', { class: 'atzar-botons' },
        b('1 dau', () => dau(1)), b('2 daus', () => dau(2)), b('Cara o creu', () => mostra(Math.random() < .5 ? 'Cara' : 'Creu')),
        b('Número…', async () => { const r = await dialeg({ titol: 'Número a l’atzar', icona: 'icones/atzar.svg', camps: [{ nom: 'a', etiqueta: 'Des de', valor: '1', inputmode: 'numeric' }, { nom: 'b', etiqueta: 'Fins a', valor: '100', inputmode: 'numeric' }], botons: [['Tria', true], ['Cancel·la', null]] }); if (!r) return; let x = parseInt(r.valors.a, 10), y = parseInt(r.valors.b, 10); if (Number.isNaN(x) || Number.isNaN(y)) return toast('Escriu dos números.'); if (x > y) [x, y] = [y, x]; mostra(String(x + Math.floor(Math.random() * (y - x + 1))), `Entre ${x} i ${y}`); }),
        b('La Llana decideix', () => mostra('🐐', LLANA_DIU[Math.floor(Math.random() * LLANA_DIU.length)])))));
    },
  });

  /* ================= RECEPTES D'EN DOLÇET ================= */
  const RECEPTES = [
    { nom: 'Creps', per: 'Les preferides d’en Meh («Crep!»)', ing: ['250 ml de llet', '2 ous', '125 g de farina', '1 cullerada de sucre', 'Un pessic de sal', 'Una mica de mantega per a la paella'], pas: ['Bat els ous amb la llet.', 'Afegeix la farina, el sucre i la sal i remena fins que no quedin grumolls.', 'Deixa reposar la massa mitja hora a la nevera.', 'Escalfa una paella amb una mica de mantega i tira-hi un cullerot de massa, movent-la perquè quedi fina.', 'Quan es despengi, gira-la i deixa-la un minut més.', 'Farceix-la amb el que vulguis: xocolata, sucre, fruita…'] },
    { nom: 'Pa de pessic', per: 'Esponjós com un núvol del bosc de fantasia', ing: ['4 ous', '120 g de sucre', '120 g de farina', 'Ratlladura de llimona', 'Sucre en pols per sobre'], pas: ['Escalfa el forn a 180 °C (amb l’ajuda d’un adult).', 'Bat els ous amb el sucre fins que doblin el volum i quedin blanquinosos (uns 10 minuts).', 'Afegeix la ratlladura de llimona.', 'Tamisa-hi la farina i barreja-la amb molta suavitat, de baix a dalt.', 'Posa-ho en un motlle untat amb mantega i enfarinat.', 'Cou-ho uns 30 minuts sense obrir el forn. Està fet quan un escuradents en surt net.', 'Deixa’l refredar i empolvora’l amb sucre.'] },
    { nom: 'Lasanya amb tomata', per: 'Una de les set paraules d’en Meh!', ing: ['12 plaques de lasanya', '400 g de carn picada (o verdures)', '1 ceba', '500 g de tomata triturada', 'Beixamel', 'Formatge ratllat', 'Oli, sal i orenga'], pas: ['Sofregeix la ceba picada amb oli.', 'Afegeix la carn i cou-la fins que canviï de color.', 'Tira-hi la tomata, la sal i l’orenga i deixa-ho fer 15 minuts.', 'Cou les plaques si el paquet ho diu.', 'En una safata, fes capes: plaques, salsa, beixamel… i repeteix.', 'Acaba amb beixamel i formatge.', 'Gratina-ho al forn a 200 °C uns 20 minuts (amb l’ajuda d’un adult).'] },
    { nom: 'Galetes de mantega', per: 'Per compartir amb la Lola i en Tano', ing: ['200 g de farina', '100 g de mantega tova', '80 g de sucre', '1 ou', 'Un pessic de sal'], pas: ['Barreja la mantega amb el sucre.', 'Afegeix l’ou i després la farina i la sal.', 'Fes una bola, embolica-la i deixa-la 30 minuts a la nevera.', 'Estira la massa i talla formes (un gatcabra, per exemple).', 'Cou-les a 180 °C uns 10-12 minuts, fins que les vores estiguin daurades (amb l’ajuda d’un adult).'] },
    { nom: 'Xocolata desfeta', per: 'Per a les tardes de neu a la muntanya Dolçuda', ing: ['500 ml de llet', '100 g de xocolata negra', '1 cullerada de sucre', '1 cullereta de maizena'], pas: ['Dissol la maizena en un raig de llet freda.', 'Escalfa la resta de llet amb la xocolata trossejada i el sucre, remenant.', 'Quan la xocolata s’hagi desfet, afegeix la maizena.', 'Remena fins que espesseixi. Compte, que crema!', 'Serveix-la amb melindros.'] },
  ];
  registra({
    id: 'receptes', nom: 'Receptes d’en Dolçet', icona: 'icones/receptes.svg', extra: true, desc: 'Les postres de l’elf pastisser',
    obre(cos) {
      let oberta = null;
      const llista = () => {
        oberta = null; titol('Receptes d’en Dolçet'); cos.innerHTML = '';
        const l = el('div', { class: 'llista' }, el('img', { src: 'il/dolcet.webp', alt: 'En Dolçet, l’elf pastisser', class: 'il-buit' }), el('p', { class: 'eina-avis', style: 'padding:12px', text: 'En Dolçet, l’elf pastisser del bosc de fantasia, comparteix les seves receptes. Quan facis servir el forn o el foc, demana ajuda a un adult.' }));
        RECEPTES.forEach((r, i) => l.append(fila({ icona: 'icones/receptes.svg', titol: r.nom, sub: r.per, onclick: () => mostra(i) })));
        cos.append(l); setTimeout(() => { const f = l.querySelector('.fila'); if (f) f.focus(); }, 30);
      };
      const mostra = i => {
        const r = RECEPTES[i]; oberta = i; titol(r.nom); cos.innerHTML = '';
        cos.append(el('article', { class: 'recepta' }, el('h2', { text: r.nom }), el('p', { class: 'eina-avis', text: r.per }),
          el('h3', { text: 'Ingredients' }), el('ul', {}, ...r.ing.map(x => el('li', { text: x }))),
          el('h3', { text: 'Com es fa' }), el('ol', {}, ...r.pas.map(x => el('li', { text: x })))));
        cos.scrollTop = 0;
      };
      llista();
      return { enrere() { if (oberta != null) { llista(); return true; } return false; } };
    },
  });

  /* ================= MONITOR DEL SISTEMA ================= */
  registra({
    id: 'monitor', nom: 'Monitor del sistema', icona: 'icones/monitor.svg', extra: true, desc: 'Memòria, bateria i xarxa',
    obre(cos) {
      const l = el('div', { class: 'llista' }), inici = performance.now();
      const linia = (t, v) => el('div', { class: 'monitor-fila' }, el('span', { text: t }), el('b', { text: v }));
      async function pinta() {
        l.innerHTML = '';
        const apps = MehOS.apps(), ins = apps.filter(a => MehOS.instal(a.id)).length;
        l.append(el('p', { class: 'separador', text: 'Meh OS' }), linia('Apps instal·lades', `${ins} de ${apps.length}`), linia('Fons de pantalla', String(pref.fons)), linia('Temps obert', `${Math.floor((performance.now() - inici) / 60000)} min`));
        try { const e = await navigator.storage.estimate(); l.append(el('p', { class: 'separador', text: 'Emmagatzematge' }), linia('Fet servir', `${(e.usage / 1048576).toFixed(1)} MB`), linia('Disponible', `${(e.quota / 1073741824).toFixed(1)} GB`), el('div', { class: 'monitor-barra' }, el('i', { style: `width:${Math.max(1, Math.min(100, e.usage / e.quota * 100))}%` }))); } catch (e) {}
        try { const b = await navigator.getBattery(); l.append(el('p', { class: 'separador', text: 'Bateria' }), linia('Càrrega', `${Math.round(b.level * 100)}%`), linia('Estat', b.charging ? 'Carregant' : 'Amb bateria')); } catch (e) {}
        l.append(el('p', { class: 'separador', text: 'Aparell' }), linia('Pantalla', `${screen.width}×${screen.height}`), linia('Nuclis del processador', String(navigator.hardwareConcurrency || '—')), linia('Memòria', navigator.deviceMemory ? `${navigator.deviceMemory} GB aprox.` : '—'), linia('Internet', navigator.onLine ? 'Connectat' : 'Sense connexió'));
        if (window.MehXarxa) { l.append(el('p', { class: 'separador', text: 'Xarxa de Meh OS' }), linia('Estat', MehXarxa.estat())); MehXarxa.servidors().forEach(s => l.append(linia(s.url.replace(/^wss:\/\/|:\d+.*$/g, ''), s.connectat ? 'Connectat' : 'Desconnectat'))); }
      }
      cos.append(l); pinta(); const t = setInterval(pinta, 5000);
      return { tanca() { clearInterval(t); } };
    },
  });

  /* ================= 2048 DE SUCRE ================= */
  registra({
    id: 'joc2048', nom: '2048 de sucre', icona: 'icones/joc2048.svg', extra: true, cat: 'joc', desc: 'Ajunta els números fins a 2048',
    obre(cos) {
      const M = 4, COL = { 2: '#fde8f2', 4: '#fcd2e3', 8: '#fcaf3e', 16: '#f57900', 32: '#ef2929', 64: '#cc0000', 128: '#fce94f', 256: '#edd400', 512: '#8ae234', 1024: '#73d216', 2048: '#ad7fa8' };
      let t, punts, acabat, guanyat;
      const graella = el('div', { class: 'g2048', role: 'grid', 'aria-label': 'Tauler del 2048' }), marc = el('div', { class: 'marcador' });
      const buides = () => { const b = []; t.forEach((r, y) => r.forEach((v, x) => { if (!v) b.push([y, x]); })); return b; };
      const posa = () => { const b = buides(); if (!b.length) return; const [y, x] = b[Math.floor(Math.random() * b.length)]; t[y][x] = Math.random() < .9 ? 2 : 4; };
      const reinicia = () => { t = Array.from({ length: M }, () => Array(M).fill(0)); punts = 0; acabat = false; guanyat = false; posa(); posa(); pinta(); };
      const pinta = () => {
        graella.innerHTML = '';
        t.flat().forEach(v => graella.append(el('div', { class: 'g2048-c', style: v ? `background:${COL[v] || '#2e3436'};color:${v >= 8 && v !== 128 && v !== 256 ? '#fff' : '#2e3436'};font-size:${v >= 1024 ? 20 : v >= 128 ? 24 : 30}px` : '', text: v || '' })));
        marc.textContent = `Punts: ${punts} · Rècord: ${pref.record2048 || 0}` + (acabat ? ' · Fi del joc! Toca per tornar-hi' : guanyat ? ' · 2048! En Meh diu «Míwing!»' : '');
      };
      const llisca = fila_ => { const f = fila_.filter(Boolean); for (let i = 0; i < f.length - 1; i++) if (f[i] === f[i + 1]) { f[i] *= 2; punts += f[i]; if (f[i] === 2048) guanyat = true; f.splice(i + 1, 1); } while (f.length < M) f.push(0); return f; };
      const mou = dir => {
        if (acabat) { reinicia(); return; }
        const abans = JSON.stringify(t);
        for (let i = 0; i < M; i++) {
          let l = dir === 'e' || dir === 'd' ? t[i].slice() : t.map(r => r[i]);
          if (dir === 'd' || dir === 'b') l.reverse();
          l = llisca(l); if (dir === 'd' || dir === 'b') l.reverse();
          if (dir === 'e' || dir === 'd') t[i] = l; else l.forEach((v, y) => { t[y][i] = v; });
        }
        if (JSON.stringify(t) === abans) return;
        posa(); so(500 + Math.min(punts, 2000) / 4, .04, 'triangle', .04);
        if (!buides().length && !t.some((r, y) => r.some((v, x) => (x < M - 1 && v === r[x + 1]) || (y < M - 1 && v === t[y + 1][x])))) { acabat = true; vibra(150); }
        if (punts > (pref.record2048 || 0)) { pref.record2048 = punts; desa(); }
        pinta();
      };
      let toc = null;
      graella.addEventListener('pointerdown', e => { toc = { x: e.clientX, y: e.clientY }; });
      graella.addEventListener('pointerup', e => { if (!toc) return; const dx = e.clientX - toc.x, dy = e.clientY - toc.y; toc = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) { if (acabat) reinicia(); return; } Math.abs(dx) > Math.abs(dy) ? mou(dx > 0 ? 'd' : 'e') : mou(dy > 0 ? 'b' : 'a'); });
      cos.append(el('div', { class: 'joc-simple' }, el('p', { class: 'text-joc', text: 'Llisca per ajuntar els números iguals. Arribaràs al 2048?' }), marc, graella));
      reinicia();
      return { tecla(e) { const d = { ArrowLeft: 'e', ArrowRight: 'd', ArrowUp: 'a', ArrowDown: 'b', 4: 'e', 6: 'd', 2: 'a', 8: 'b' }[e.key]; if (d) { mou(d); return true; } return false; }, menu: [['Torna a començar', 'icones/joc2048.svg', reinicia]] };
    },
  });
})();
