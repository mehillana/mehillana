/* Meh OS · les apps del telèfon */
(() => {
  'use strict';
  const { el, pref, desa, db, so, vibra, clic, toast, dialeg, confirma, registra, obre, titol, notifica, sona, fHora } = MehOS;
  const dd = n => String(n).padStart(2, '0');
  const ara = () => new Date();
  const quanCurt = t => { const d = new Date(t), a = ara(); return d.toDateString() === a.toDateString() ? fHora.format(d) : `${d.getDate()}/${d.getMonth() + 1}`; };
  const inicial = n => (n || '?').trim().charAt(0).toUpperCase();
  const avatar = n => el('span', { class: 'avatar', text: inicial(n), 'aria-hidden': 'true' });
  const fila = ({ icona, av, titol: t, sub, extra, onclick, context }) => {
    const b = el('button', { type: 'button', class: 'fila', onclick },
      icona ? el('img', { src: icona, alt: '' }) : av != null ? avatar(av) : null,
      el('span', { class: 'txt' }, el('b', { text: t }), sub ? el('small', { text: sub }) : null), extra ? el('span', { class: 'extra', text: extra }) : null);
    if (context) b.addEventListener('contextmenu', e => { e.preventDefault(); context(); });
    return b;
  };
  function pestanyes(cos, defs, pinta) {
    const barra = el('div', { class: 'pestanyes', role: 'tablist' }), area = el('div', { class: 'desplaca' });
    const tria = id => { barra.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.id === id))); area.innerHTML = ''; area.scrollTop = 0; pinta(id, area); };
    defs.forEach(([id, nom, ic]) => barra.append(el('button', { type: 'button', role: 'tab', 'data-id': id, onclick: () => { clic(); tria(id); } }, ic ? el('img', { src: ic, alt: '' }) : null, nom)));
    cos.append(el('div', { class: 'ple' }, barra, area));
    return { tria };
  }
  const contacte = id => pref.contactes.find(c => c.id === id);
  const perTelefon = tel => pref.contactes.find(c => c.tel && c.tel.replace(/\D/g, '') === String(tel).replace(/\D/g, ''));

  /* ================= TELÈFON ================= */
  const DTMF = { 1: [697, 1209], 2: [697, 1336], 3: [697, 1477], 4: [770, 1209], 5: [770, 1336], 6: [770, 1477], 7: [852, 1209], 8: [852, 1336], 9: [852, 1477], '*': [941, 1209], 0: [941, 1336], '#': [941, 1477] };
  const URGENCIES = ['112', '061', '091', '092', '080', '085', '088', '062', '016', '024', '900202010'];
  const VEUS = {
    1: ['Hola! Sóc en Meh, mig gat i mig cabra. Ara mateix estic menjant herba, però m’ha fet molta il·lusió que em truquessis!', 'Ei! En Meh al telèfon. Saps que a la Llana li encanten les teves eines?'],
    2: ['Hola, sóc la Llana! Gràcies per trucar. Recorda que totes les eines de /mehillana són en català i gratuïtes.', 'La Llana al telèfon! Ara no et puc atendre gaire, que estic fent un jersei.'],
    3: ['No tens cap missatge nou a la bústia de veu.'],
  };
  function parla(text) {
    if (!('speechSynthesis' in window) || !pref.so) return;
    try { const u = new SpeechSynthesisUtterance(text); u.lang = 'ca-ES'; const v = speechSynthesis.getVoices().find(v => v.lang && v.lang.startsWith('ca')); if (v) u.voice = v; speechSynthesis.speak(u); } catch (e) {}
  }
  registra({
    id: 'telefon', nom: 'Telèfon', icona: 'icones/telefon.svg',
    obre(cos, args) {
      let numero = '', trucada = null;
      const pant = el('span'), pinta = () => { pant.textContent = numero; };
      const marca = d => { numero = (numero + d).slice(0, 18); pinta(); const f = DTMF[d]; if (f && pref.so) { so(f[0], 0.15, 'sine', 0.05); so(f[1], 0.15, 'sine', 0.05); } };
      function truca(num, nom) {
        num = String(num || '').trim(); if (!num) return toast('Escriu un número.');
        if (URGENCIES.includes(num.replace(/\D/g, ''))) {
          return dialeg({ titol: 'Trucada d’emergència', icona: 'icones/info.svg', text: 'Meh OS és un telèfon de mentida i no pot fer trucades reals. En una emergència, truca al 112 des d’un telèfon de veritat.' });
        }
        const c = perTelefon(num); nom = nom || (c && c.nom) || num;
        const estat = el('p', { class: 'estat', text: 'S’està trucant…' });
        const capa = el('div', { class: 'trucada' }, avatar(nom), el('p', { class: 'qui', text: nom }), el('p', { text: c ? num : 'Número desconegut', style: 'margin:0;color:#aaa' }), estat,
          el('p', { class: 'nota', text: 'Trucada simulada: Meh OS no fa trucades de veritat.' }),
          el('button', { type: 'button', class: 'boto vermell', text: 'Penja', onclick: () => penja() }));
        cos.innerHTML = ''; cos.append(capa); capa.querySelector('button').focus();
        const inici = Date.now(); let despenjat = 0;
        const to = setInterval(() => { if (!despenjat) { so(425, 1.2, 'sine', 0.04); } }, 3000); so(425, 1.2, 'sine', 0.04);
        const contesta = setTimeout(() => {
          if (c && VEUS[c.id]) {
            despenjat = Date.now(); const frases = VEUS[c.id]; parla(frases[Math.floor(Math.random() * frases.length)]);
          } else { estat.textContent = 'No contesta'; setTimeout(() => trucada && penja(), 2500); }
        }, 4500);
        const crono = setInterval(() => { if (despenjat) { const s = Math.floor((Date.now() - despenjat) / 1000); estat.textContent = `En línia · ${dd(Math.floor(s / 60))}:${dd(s % 60)}`; } }, 500);
        trucada = { aturar() { clearInterval(to); clearInterval(crono); clearTimeout(contesta); try { speechSynthesis.cancel(); } catch (e) {} } };
        function penja() {
          if (!trucada) return; trucada.aturar(); trucada = null; so(480, 0.25, 'sine', 0.05);
          const durada = despenjat ? Math.round((Date.now() - despenjat) / 1000) : 0;
          pref.registre.unshift({ num, nom: c ? c.nom : null, quan: inici, durada, tipus: 'sortint' }); pref.registre = pref.registre.slice(0, 50); desa();
          toast(despenjat ? `Trucada acabada · ${dd(Math.floor(durada / 60))}:${dd(durada % 60)}` : 'Trucada acabada');
          numero = ''; principal();
        }
        api.penja = () => { penja(); return true; };
      }
      const api = {
        penja: () => false,
        trucada: () => { if (!trucada && numero) { truca(numero); return true; } return false; },
        tecla(e) { if (trucada) return false; if (/^[\d*#]$/.test(e.key)) { marca(e.key); return true; } if (e.key === 'Backspace') { numero = numero.slice(0, -1); pinta(); return true; } if (e.key === 'Enter' && numero) { truca(numero); return true; } return false; },
        tanca() { if (trucada) trucada.aturar(); },
        menu: () => [['Contacte nou', 'icones/afegeix.svg', () => obre('contactes', { nou: numero })], ['Esborra el registre', 'icones/esborra.svg', async () => { if (await confirma('Registre de trucades', 'Vols esborrar el registre de trucades?', 'Esborra')) { pref.registre = []; desa(); principal(); } }]],
      };
      function principal() {
        cos.innerHTML = '';
        pestanyes(cos, [['marcador', 'Telèfon', 'icones/telefon.svg'], ['registre', 'Registre', 'icones/rellotge.svg'], ['contactes', 'Contactes', 'icones/contactes.svg']], (id, area) => {
          if (id === 'marcador') {
            const teclat = el('div', { class: 'teclat' });
            [['1', ''], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ'], ['*', ''], ['0', '+'], ['#', '']].forEach(([d, l]) =>
              teclat.append(el('button', { type: 'button', 'aria-label': d, onclick: () => marca(d) }, d, el('small', { text: l || ' ' }))));
            area.style.display = 'flex';
            area.append(el('div', { class: 'marcador' },
              el('div', { class: 'numero' }, pant, el('button', { type: 'button', 'aria-label': 'Esborra', text: '⌫', onclick: () => { numero = numero.slice(0, -1); pinta(); } })),
              teclat, el('button', { type: 'button', class: 'boto-trucar', onclick: () => truca(numero), html: '<svg viewBox="0 0 24 24"><path d="M6.6 3.5c.8-.4 1.7 0 2.1.8l1.4 2.9c.4.8.1 1.7-.5 2.2L8.3 10.4a11 11 0 005.3 5.3l1-1.3c.5-.6 1.4-.9 2.2-.5l2.9 1.4c.8.4 1.2 1.3.8 2.1l-.9 2.1c-.5 1-1.7 1.6-2.9 1.3C10.3 19.4 4.6 13.7 3.2 7.3c-.3-1.2.3-2.4 1.3-2.9z" fill="currentColor"/></svg> Truca' })));
            pinta(); setTimeout(() => teclat.querySelector('button').focus(), 30);
          } else {
            area.style.display = '';
            if (id === 'registre') {
              if (!pref.registre.length) area.append(el('p', { class: 'buit', text: 'Encara no has fet cap trucada.' }));
              pref.registre.forEach(r => area.append(fila({ av: r.nom || '#', titol: r.nom || r.num, sub: `${r.num} · ${r.durada ? `${Math.floor(r.durada / 60)} min ${r.durada % 60} s` : 'sense resposta'}`, extra: quanCurt(r.quan), onclick: () => truca(r.num) })));
            } else {
              [...pref.contactes].sort((a, b) => a.nom.localeCompare(b.nom, 'ca')).filter(c => c.tel).forEach(c => area.append(fila({ av: c.nom, titol: c.nom, sub: c.tel, onclick: () => truca(c.tel, c.nom) })));
            }
            setTimeout(() => { const f = area.querySelector('button'); if (f) f.focus(); }, 30);
          }
        }).tria(args === 'registre' ? 'registre' : 'marcador');
      }
      if (args && args.truca) { principal(); truca(args.truca, args.nom); } else principal();
      api.rep = a => { if (a && a.truca) truca(a.truca, a.nom); };
      return api;
    },
  });

  /* ================= CONTACTES ================= */
  registra({
    id: 'contactes', nom: 'Contactes', icona: 'icones/contactes.svg',
    obre(cos, args) {
      let fitxa = null;
      function llista() {
        fitxa = null; titol('Contactes'); cos.innerHTML = '';
        const l = el('div', { class: 'llista' });
        l.append(fila({ icona: 'icones/afegeix.svg', titol: 'Contacte nou', sub: 'Afegeix una persona a l’agenda', onclick: () => edita() }));
        let lletra = '';
        [...pref.contactes].sort((a, b) => a.nom.localeCompare(b.nom, 'ca')).forEach(c => {
          const i = inicial(c.nom); if (i !== lletra) { lletra = i; l.append(el('p', { class: 'separador', text: i })); }
          l.append(fila({ av: c.nom, titol: c.nom, sub: c.tel || c.correu || '', onclick: () => mostra(c.id) }));
        });
        cos.append(l); setTimeout(() => l.querySelector('button').focus(), 30);
      }
      function mostra(id) {
        const c = contacte(id); if (!c) return llista();
        fitxa = id; titol(c.nom); cos.innerHTML = '';
        const l = el('div', { class: 'llista' },
          el('div', { style: 'display:flex;align-items:center;gap:14px;padding:16px;background:linear-gradient(#3a3a3a,#111)' }, Object.assign(avatar(c.nom), { style: 'width:80px;height:80px;font-size:38px' }), el('b', { text: c.nom, style: 'font-size:22px' })));
        if (c.tel) {
          l.append(fila({ icona: 'icones/telefon.svg', titol: `Truca a ${c.tel}`, sub: 'Mòbil', onclick: () => obre('telefon', { truca: c.tel, nom: c.nom }) }));
          l.append(fila({ icona: 'icones/missatges.svg', titol: 'Envia un missatge', sub: c.tel, onclick: () => obre('missatges', c.id) }));
        }
        if (c.correu) l.append(fila({ icona: 'icones/navegador.svg', titol: c.correu, sub: 'Correu electrònic', onclick: () => { location.href = 'mailto:' + c.correu; } }));
        l.append(fila({ icona: 'icones/notes.svg', titol: 'Edita el contacte', onclick: () => edita(c) }), fila({ icona: 'icones/esborra.svg', titol: 'Esborra el contacte', onclick: () => esborra(c) }));
        cos.append(l); setTimeout(() => l.querySelector('button').focus(), 30);
      }
      async function edita(c, tel) {
        const r = await dialeg({ titol: c ? 'Edita el contacte' : 'Contacte nou', icona: 'icones/contactes.svg', camps: [
          { nom: 'nom', etiqueta: 'Nom', valor: c ? c.nom : '' }, { nom: 'tel', etiqueta: 'Telèfon', tipus: 'tel', inputmode: 'tel', valor: c ? c.tel : (tel || '') }, { nom: 'correu', etiqueta: 'Correu electrònic', tipus: 'email', valor: c ? c.correu : '' }], botons: [['Desa', true], ['Cancel·la', null]] });
        if (!r) return;
        const v = { nom: r.valors.nom.trim(), tel: r.valors.tel.trim(), correu: r.valors.correu.trim() };
        if (!v.nom) return toast('El contacte necessita un nom.');
        if (c) Object.assign(c, v); else { c = { id: Date.now(), ...v }; pref.contactes.push(c); }
        desa(); toast('Contacte desat.'); mostra(c.id);
      }
      async function esborra(c) {
        if (!await confirma('Esborra el contacte', `Vols esborrar ${c.nom}?`, 'Esborra')) return;
        pref.contactes = pref.contactes.filter(x => x.id !== c.id); MehOS.pref.contactes = pref.contactes; desa(); llista();
      }
      if (args && args.nou != null) { llista(); edita(null, args.nou); } else llista();
      return { enrere() { if (fitxa) { llista(); return true; } return false; }, menu: () => [['Contacte nou', 'icones/afegeix.svg', () => edita()]] };
    },
  });

  /* ================= MISSATGES ================= */
  const RESPOSTES = {
    1: { // en Meh
      hola: ['Meeeh! Hola! 🐐🐱', 'Hola, hola! Què fas?'], com: ['Molt bé! He trobat un tros d’herba boníssim.', 'Una mica ensopit, però ara que m’escrius millor.'],
      fas: ['Res, mirant com en Etienne programa. Fa molta gràcia.', 'Estic dibuixant. Bé, intentant-ho: no tinc dits.'],
      acudit: ['Què diu una cabra quan entra a internet? Meeeh-ga byte!', 'Per què les cabres no fan servir l’ordinador? Perquè sempre se mengen el cable.'],
      gracies: ['De res! 😺'], adeu: ['Adeu! Vine a veure’m aviat.', 'A reveure!'],
      res: ['Meeeh.', 'No t’he entès gaire, però m’ha agradat llegir-te.', 'Ho diré a la Llana!', 'Saps que existeixo des del 2024? Sóc mig gat, mig cabra.'],
    },
    2: { // la Llana
      hola: ['Hola! Quina alegria.', 'Bon dia! O bona nit, no sé quina hora és.'], com: ['Molt bé, fent punt de creu.', 'Una mica cansada de vigilar en Meh.'],
      fas: ['Llegeixo Noséquè, aprenc moltes coses.', 'Provo les eines noves de /mehillana.'],
      acudit: ['Saps quin és el ball preferit de les cabres? El meeeh-rengue!'],
      gracies: ['A tu!'], adeu: ['Adeu! Abriga’t, que fa fred.'],
      res: ['Ho apunto.', 'Interessant! Explica-me’n més.', 'Mmm… potser en Meh ho sap.', 'D’acord!'],
    },
  };
  function resposta(id, text) {
    const r = RESPOSTES[id]; if (!r) return null;
    const t = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const clau = /hola|bon dia|bona tarda|bona nit|ei\b/.test(t) ? 'hola' : /com (estas|va|et va)/.test(t) ? 'com' : /que fas|que feu/.test(t) ? 'fas' : /acudit|riure|broma/.test(t) ? 'acudit' : /graci/.test(t) ? 'gracies' : /adeu|a reveure|fins/.test(t) ? 'adeu' : 'res';
    const ll = r[clau]; return ll[Math.floor(Math.random() * ll.length)];
  }
  registra({
    id: 'missatges', nom: 'Missatges', icona: 'icones/missatges.svg',
    obre(cos, args) {
      let actiu = null;
      const nomDe = k => { const c = contacte(+k) || perTelefon(k); return c ? c.nom : k; };
      function llista() {
        actiu = null; titol('Missatges'); cos.innerHTML = '';
        const l = el('div', { class: 'llista' }, fila({ icona: 'icones/afegeix.svg', titol: 'Missatge nou', onclick: nou }));
        const fils = Object.entries(pref.converses).filter(([, c]) => c.msgs && c.msgs.length).sort((a, b) => b[1].msgs.at(-1).quan - a[1].msgs.at(-1).quan);
        if (!fils.length) l.append(el('p', { class: 'buit', text: 'No tens cap conversa.' }));
        fils.forEach(([k, c]) => { const ult = c.msgs.at(-1); l.append(fila({ av: nomDe(k), titol: nomDe(k) + (c.noLlegits ? ` (${c.noLlegits})` : ''), sub: ult.text, extra: quanCurt(ult.quan), onclick: () => fil(k) })); });
        cos.append(l); setTimeout(() => l.querySelector('button').focus(), 30);
      }
      async function nou() {
        const r = await dialeg({ titol: 'Missatge nou', icona: 'icones/missatges.svg', camps: [{ nom: 'a', etiqueta: 'Per a', tipus: 'select', opcions: [...pref.contactes.filter(c => c.tel).map(c => [c.nom, c.id]), ['Un altre número…', 'altre']] }], botons: [['Continua', true], ['Cancel·la', null]] });
        if (!r) return;
        if (r.valors.a === 'altre') { const n = await dialeg({ titol: 'Número', icona: 'icones/telefon.svg', camps: [{ nom: 'n', etiqueta: 'Número de telèfon', tipus: 'tel', inputmode: 'tel' }], botons: [['Continua', true], ['Cancel·la', null]] }); if (n && n.valors.n.trim()) fil(n.valors.n.trim()); }
        else fil(String(r.valors.a));
      }
      function fil(k) {
        k = String(k); actiu = k; titol(nomDe(k));
        const c = pref.converses[k] || (pref.converses[k] = { msgs: [], noLlegits: 0 });
        c.noLlegits = 0; desa(); MehOS.pintaInici();
        cos.innerHTML = '';
        const caixa = el('div', { class: 'fil' }), area = el('div', { class: 'desplaca', style: 'background:#dfe6ee' }, caixa);
        const pinta = () => { caixa.innerHTML = ''; c.msgs.forEach(m => caixa.append(el('div', { class: 'bombolla ' + (m.de === 'jo' ? 'enviat' : 'rebut') }, m.text, el('time', { text: quanCurt(m.quan) })))); area.scrollTop = area.scrollHeight; };
        const camp = el('input', { class: 'camp', type: 'text', placeholder: 'Escriu per redactar', 'aria-label': 'Missatge', maxlength: 480 });
        const envia = () => {
          const t = camp.value.trim(); if (!t) return;
          c.msgs.push({ de: 'jo', text: t, quan: Date.now() }); camp.value = ''; desa(); pinta(); so(1400, 0.05, 'sine', 0.04);
          const r = resposta(+k, t);
          if (r) setTimeout(() => {
            c.msgs.push({ de: +k, text: r, quan: Date.now() });
            if (actiu === k && document.body.contains(caixa)) { pinta(); so(988, 0.1, 'sine', 0.05); }
            else { c.noLlegits = (c.noLlegits || 0) + 1; notifica({ titol: nomDe(k), text: r, icona: 'icones/missatges.svg', app: 'missatges', args: k }); }
            desa();
          }, 1500 + Math.random() * 2000);
          else toast('Missatge enviat (simulat).');
        };
        camp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); envia(); } });
        cos.append(el('div', { class: 'ple' }, area, el('div', { class: 'barra-baix' }, camp, el('button', { type: 'button', class: 'boto', text: 'Envia', onclick: envia }))));
        pinta(); setTimeout(() => camp.focus(), 30);
      }
      if (args != null) fil(args); else llista();
      return {
        rep: a => { if (a != null) fil(a); },
        enrere() { if (actiu) { llista(); return true; } return false; },
        menu: () => actiu ? [['Truca', 'icones/telefon.svg', () => { const c = contacte(+actiu) || perTelefon(actiu); obre('telefon', { truca: c ? c.tel : actiu, nom: c && c.nom }); }], ['Esborra la conversa', 'icones/esborra.svg', async () => { if (await confirma('Esborra la conversa', 'Vols esborrar tots els missatges d’aquesta conversa?', 'Esborra')) { delete pref.converses[actiu]; desa(); llista(); } }]]
          : [['Missatge nou', 'icones/afegeix.svg', nou]],
      };
    },
  });

  /* ================= NAVEGADOR ================= */
  const MARCADORS = [
    ['Viquipèdia', 'https://ca.m.wikipedia.org/', 'L’enciclopèdia lliure'], ['/mehillana', 'https://mehillana.github.io/', 'El portafoli'],
    ['Blog de /mehillana', 'https://mehillana.github.io/blog/', 'Les novetats'], ['Noséquè', 'https://mehillana.github.io/noseque/', 'Curiositats en català'],
    ['OpenStreetMap', 'https://www.openstreetmap.org/export/embed.html?bbox=2.05,41.45,2.11,41.49&layer=mapnik', 'Mapa lliure'], ['Softcatalà', 'https://www.softcatala.org/', 'Programari en català'],
  ];
  registra({
    id: 'navegador', nom: 'Navegador', icona: 'icones/navegador.svg',
    obre(cos, args) {
      const camp = el('input', { type: 'url', 'aria-label': 'Adreça', placeholder: 'Escriu una adreça o cerca', autocomplete: 'off' });
      const area = el('div', { class: 'desplaca', style: 'position:relative' });
      const avis = el('p', { class: 'avis-web', hidden: true });
      let historial = [];
      function va(u, desa_ = true) {
        u = u.trim(); if (!u) return inicia();
        if (!/^https?:\/\//.test(u)) u = /\.\w{2,}/.test(u) && !/\s/.test(u) ? 'https://' + u : 'https://ca.m.wikipedia.org/w/index.php?search=' + encodeURIComponent(u);
        camp.value = u; if (desa_) historial.push(u);
        area.innerHTML = '';
        const carrega = el('div', { class: 'carregant' }, el('span', { text: 'S’està carregant…' }));
        const fr = el('iframe', { src: u, title: 'Pàgina web', referrerpolicy: 'no-referrer', sandbox: 'allow-scripts allow-same-origin allow-forms allow-popups' });
        fr.addEventListener('load', () => carrega.remove());
        area.append(fr, carrega);
        avis.hidden = false; avis.innerHTML = ''; avis.append('Si la pàgina surt en blanc és que no es deixa obrir dins d’una altra. ', el('a', { href: u, target: '_blank', rel: 'noopener', text: 'Obre-la en una pestanya nova' }));
      }
      function inicia() {
        camp.value = ''; avis.hidden = true; area.innerHTML = '';
        const m = el('div', { class: 'marcadors' });
        MARCADORS.forEach(([n, u, d]) => m.append(el('button', { type: 'button', onclick: () => va(u) }, n, el('small', { text: d }))));
        area.append(el('div', { class: 'inici-web' }, el('h2', { text: 'Adreces d’interès' }), m));
        setTimeout(() => m.querySelector('button').focus(), 30);
      }
      cos.append(el('div', { class: 'ple' }, el('form', { class: 'barra-url', onsubmit: e => { e.preventDefault(); va(camp.value); } }, camp, el('button', { type: 'submit', text: 'Vés' })), avis, area));
      if (args) va(args); else inicia();
      return {
        enrere() { if (historial.length > 1) { historial.pop(); va(historial.at(-1), false); return true; } if (historial.length) { historial = []; inicia(); return true; } return false; },
        cerca() { camp.focus(); camp.select(); return true; },
        menu: () => [['Pàgina d’inici', 'icones/inici.svg', () => { historial = []; inicia(); }], ['Ves a una adreça', 'icones/navegador.svg', () => camp.focus()]],
      };
    },
  });

  /* ================= CÀMERA ================= */
  registra({
    id: 'camera', nom: 'Càmera', icona: 'icones/camera.svg',
    obre(cos) {
      let flux = null, cara = 'environment';
      const video = el('video', { autoplay: true, playsinline: true, muted: true, 'aria-label': 'Visor de la càmera' });
      const miniatura = el('button', { type: 'button', class: 'ultima-foto', 'aria-label': 'Obre la galeria', onclick: () => obre('galeria', 'fotos') });
      const caixa = el('div', { class: 'camera', style: 'position:relative' }, video, el('div', { class: 'controls' }, miniatura,
        el('button', { type: 'button', class: 'obturador', 'aria-label': 'Fes una foto', onclick: fes }),
        el('button', { type: 'button', class: 'boto', text: 'Gira', onclick: () => { cara = cara === 'user' ? 'environment' : 'user'; engega(); } })));
      cos.append(caixa);
      async function engega() {
        atura();
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return error('Aquest navegador no deixa fer servir la càmera.');
        try { flux = await navigator.mediaDevices.getUserMedia({ video: { facingMode: cara }, audio: false }); video.srcObject = flux; }
        catch (e) { error('No s’ha pogut obrir la càmera. Cal donar permís al navegador perquè la faci servir.'); }
      }
      const error = t => { video.replaceWith(el('p', { class: 'buit', style: 'flex:1', text: t })); };
      function atura() { if (flux) flux.getTracks().forEach(t => t.stop()); flux = null; }
      async function fes() {
        if (!flux || !video.videoWidth) return toast('La càmera encara no està a punt.');
        const c = document.createElement('canvas'), escala = Math.min(1, 1280 / video.videoWidth);
        c.width = video.videoWidth * escala; c.height = video.videoHeight * escala;
        c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
        const data = c.toDataURL('image/jpeg', 0.82);
        [0, 0.05].forEach(r => so(2400, 0.04, 'square', 0.05, r)); vibra(40);
        caixa.append(Object.assign(el('div', { class: 'flaix' }), { onanimationend: e => e.target.remove() }));
        try { await db.afegeix('fotos', { data, quan: Date.now() }); miniatura.style.background = `url(${data}) center / cover`; toast('Foto desada a la Galeria.'); }
        catch (e) { toast('No s’ha pogut desar la foto.'); }
      }
      db.tots('fotos').then(f => { if (f[0]) miniatura.style.background = `url(${f[0].data}) center / cover`; }).catch(() => {});
      engega();
      return { tanca: atura, tecla(e) { if (e.key === ' ' || e.key === 'Enter') { fes(); return true; } return false; } };
    },
  });

  /* ================= GALERIA ================= */
  registra({
    id: 'galeria', nom: 'Galeria', icona: 'icones/galeria.svg',
    obre(cos, args) {
      let album = null, visor = null;
      const IL = Array.from({ length: 12 }, (_, i) => ({ data: `../ilustracio${i + 1}.webp`, nom: `Il·lustració ${i + 1}` }));
      async function albums() {
        album = null; titol('Galeria'); cos.innerHTML = '';
        let fotos = []; try { fotos = await db.tots('fotos'); } catch (e) {}
        const l = el('div', { class: 'llista' },
          fila({ icona: 'icones/camera.svg', titol: 'Càmera', sub: `${fotos.length} fotos`, onclick: () => obreAlbum('fotos') }),
          fila({ icona: 'icones/galeria.svg', titol: 'Il·lustracions', sub: '12 dibuixos d’en Etienne', onclick: () => obreAlbum('il') }));
        cos.append(l); setTimeout(() => l.querySelector('button').focus(), 30);
      }
      async function obreAlbum(q) {
        album = q; titol(q === 'fotos' ? 'Càmera' : 'Il·lustracions'); cos.innerHTML = '';
        let items = q === 'il' ? IL : []; if (q === 'fotos') try { items = await db.tots('fotos'); } catch (e) {}
        if (!items.length) { cos.append(el('p', { class: 'buit', text: 'Encara no hi ha fotos. Fes-ne amb l’app Càmera.' })); return; }
        const g = el('div', { class: 'galeria' });
        items.forEach((it, i) => g.append(el('button', { type: 'button', 'aria-label': it.nom || `Foto ${i + 1}`, style: `background-image:url("${it.data}")`, onclick: () => mira(items, i) })));
        cos.append(g); setTimeout(() => g.querySelector('button').focus(), 30);
      }
      function mira(items, i) {
        if (visor) visor.remove();
        const it = items[i];
        visor = el('div', { class: 'visor', role: 'dialog', 'aria-label': it.nom || 'Foto' },
          el('div', { class: 'imatge' }, el('img', { src: it.data, alt: it.nom || 'Foto feta amb la càmera' })),
          el('div', { class: 'barra-baix' },
            el('button', { type: 'button', class: 'boto', text: '◀', 'aria-label': 'Anterior', onclick: () => mira(items, (i + items.length - 1) % items.length) }),
            el('span', { style: 'flex:1;text-align:center;align-self:center', text: `${i + 1} de ${items.length}` }),
            album === 'fotos' ? el('button', { type: 'button', class: 'boto vermell', text: 'Esborra', onclick: async () => { if (await confirma('Esborra la foto', 'Vols esborrar aquesta foto?', 'Esborra')) { await db.esborra('fotos', it.id); visor.remove(); visor = null; obreAlbum('fotos'); } } }) : null,
            el('button', { type: 'button', class: 'boto', text: '▶', 'aria-label': 'Següent', onclick: () => mira(items, (i + 1) % items.length) })));
        visor._i = i; visor._items = items;
        cos.append(visor); setTimeout(() => visor.querySelector('.boto:last-child').focus(), 30);
      }
      if (args === 'fotos') obreAlbum('fotos'); else albums();
      return {
        enrere() { if (visor) { visor.remove(); visor = null; return true; } if (album) { albums(); return true; } return false; },
        tecla(e) { if (visor && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { const n = visor._items.length; mira(visor._items, (visor._i + (e.key === 'ArrowRight' ? 1 : n - 1)) % n); return true; } return false; },
      };
    },
  });

  /* ================= MÚSICA ================= */
  // melodies de domini públic: [nota, durada en temps]
  const N = { C4: 262, D4: 294, E4: 330, F4: 349, G4: 392, A4: 440, B4: 494, C5: 523, D5: 587, E5: 659, F5: 698, G5: 784, A5: 880, B3: 247, G3: 196, A3: 220, '-': 0 };
  const CANCONS = [
    { nom: 'Himne de l’alegria', autor: 'Ludwig van Beethoven', bpm: 150, n: 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:.5 D4:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2 D4 D4 E4 C4 D4 E4:.5 F4:.5 E4 C4 D4 E4:.5 F4:.5 E4 D4 C4 D4 G3:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2' },
    { nom: 'Jingle Bells', autor: 'James Lord Pierpont', bpm: 200, n: 'E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:.5 E4:4 F4 F4 F4:1.5 F4:.5 F4 E4 E4 E4:.5 E4:.5 E4 D4 D4 E4 D4:2 G4:2 E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:.5 E4:4 F4 F4 F4:1.5 F4:.5 F4 E4 E4 E4:.5 E4:.5 G4 G4 F4 D4 C4:4' },
    { nom: 'Germà Jaume', autor: 'Popular', bpm: 140, n: 'C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4 F4 G4:2 G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 C4 G3 C4:2 C4 G3 C4:2' },
    { nom: 'Estrelleta, on ets?', autor: 'Popular', bpm: 130, n: 'C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2 G4 G4 F4 F4 E4 E4 D4:2 G4 G4 F4 F4 E4 E4 D4:2 C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2' },
  ];
  registra({
    id: 'musica', nom: 'Música', icona: 'icones/musica.svg',
    obre(cos) {
      let actual = 0, sonant = false, temps = [], inici = 0, total = 0, raf;
      const tNom = el('h2'), tAutor = el('p'), barra = el('i'), play = el('button', { type: 'button', 'aria-label': 'Reprodueix', text: '▶' });
      const parsa = c => c.n.split(' ').map(x => { const [n, d] = x.split(':'); return [N[n] || 0, +(d || 1)]; });
      function atura() { temps.forEach(clearTimeout); temps = []; sonant = false; play.textContent = '▶'; play.setAttribute('aria-label', 'Reprodueix'); cancelAnimationFrame(raf); }
      function toca() {
        atura(); const c = CANCONS[actual], notes = parsa(c), b = 60 / c.bpm; let t = 0;
        if (!pref.so) toast('El so està desactivat als Ajustos.');
        notes.forEach(([f, d]) => { if (f) temps.push(setTimeout(() => { so(f, d * b * 0.9, 'square', 0.035); so(f / 2, d * b * 0.9, 'triangle', 0.03); }, t * 1000)); t += d * b; });
        total = t; inici = performance.now(); sonant = true; play.textContent = '❚❚'; play.setAttribute('aria-label', 'Pausa');
        temps.push(setTimeout(() => { seguent(); }, t * 1000 + 600));
        const pr = () => { barra.style.width = Math.min(100, (performance.now() - inici) / 10 / total) + '%'; raf = requestAnimationFrame(pr); }; pr();
      }
      const pinta = () => { const c = CANCONS[actual]; tNom.textContent = c.nom; tAutor.textContent = c.autor; barra.style.width = '0'; llista.querySelectorAll('.fila').forEach((f, i) => { f.querySelector('b').textContent = (i === actual ? '♪ ' : '') + CANCONS[i].nom; if (i === actual) f.setAttribute('aria-current', 'true'); else f.removeAttribute('aria-current'); }); };
      const seguent = () => { actual = (actual + 1) % CANCONS.length; pinta(); toca(); };
      const anterior = () => { actual = (actual + CANCONS.length - 1) % CANCONS.length; pinta(); toca(); };
      play.onclick = () => sonant ? atura() : toca();
      const llista = el('div', { class: 'llista' });
      CANCONS.forEach((c, i) => llista.append(fila({ icona: 'icones/musica.svg', titol: c.nom, sub: c.autor, onclick: () => { actual = i; pinta(); toca(); } })));
      cos.append(el('div', { class: 'ple' }, el('div', { class: 'reproductor' }, el('div', { class: 'caratula' }, el('img', { src: 'icones/musica.svg', alt: '' })), tNom, tAutor, el('div', { class: 'progres' }, barra),
        el('div', { class: 'controls-musica' }, el('button', { type: 'button', 'aria-label': 'Anterior', text: '⏮', onclick: anterior }), play, el('button', { type: 'button', 'aria-label': 'Següent', text: '⏭', onclick: seguent }))),
        el('p', { class: 'separador', text: 'Cançons (melodies de domini públic)' }), el('div', { class: 'desplaca' }, llista)));
      pinta(); setTimeout(() => play.focus(), 30);
      return { tanca: atura, tecla(e) { if (e.key === ' ') { play.click(); return true; } return false; } };
    },
  });

  /* ================= GRAVADORA ================= */
  registra({
    id: 'gravadora', nom: 'Gravadora', icona: 'icones/gravadora.svg',
    obre(cos) {
      let rec = null, trossos = [], inici = 0, int = null, flux = null, so_ = null;
      const temps = el('p', { class: 'temps-grav', text: '00:00' }), boto = el('button', { type: 'button', class: 'boto-grav', 'aria-label': 'Comença a gravar' });
      const llista = el('div', { class: 'llista' });
      async function pintaLlista() {
        llista.innerHTML = ''; let vs = []; try { vs = await db.tots('veus'); } catch (e) {}
        if (!vs.length) llista.append(el('p', { class: 'buit', text: 'Encara no hi ha cap gravació.' }));
        vs.forEach(v => llista.append(fila({ icona: 'icones/gravadora.svg', titol: `Gravació del ${new Date(v.quan).toLocaleString('ca', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}`, sub: `${v.durada} s · toca per escoltar-la`,
          onclick: () => { if (so_) so_.pause(); so_ = new Audio(URL.createObjectURL(v.blob)); so_.play(); },
          context: async () => { if (await confirma('Esborra la gravació', 'Vols esborrar aquesta gravació?', 'Esborra')) { await db.esborra('veus', v.id); pintaLlista(); } } })));
      }
      boto.onclick = async () => {
        if (rec) { rec.stop(); return; }
        if (!navigator.mediaDevices || !window.MediaRecorder) return toast('Aquest navegador no pot gravar so.');
        try { flux = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { return toast('Cal donar permís per fer servir el micròfon.'); }
        trossos = []; rec = new MediaRecorder(flux);
        rec.ondataavailable = e => trossos.push(e.data);
        rec.onstop = async () => {
          clearInterval(int); flux.getTracks().forEach(t => t.stop()); boto.classList.remove('grava'); boto.setAttribute('aria-label', 'Comença a gravar');
          const durada = Math.round((Date.now() - inici) / 1000); rec = null;
          try { await db.afegeix('veus', { blob: new Blob(trossos, { type: trossos[0] ? trossos[0].type : 'audio/webm' }), durada, quan: Date.now() }); toast('Gravació desada.'); } catch (e) { toast('No s’ha pogut desar.'); }
          temps.textContent = '00:00'; pintaLlista();
        };
        rec.start(); inici = Date.now(); boto.classList.add('grava'); boto.setAttribute('aria-label', 'Atura la gravació');
        int = setInterval(() => { const s = Math.floor((Date.now() - inici) / 1000); temps.textContent = `${dd(Math.floor(s / 60))}:${dd(s % 60)}`; }, 250);
      };
      cos.append(el('div', { class: 'ple' }, el('div', { class: 'gravadora' }, temps, boto, el('p', { style: 'color:#999;font-size:14px', text: 'Prem el botó vermell per gravar i torna’l a prémer per aturar. Mantén premuda una gravació per esborrar-la.' })),
        el('p', { class: 'separador', text: 'Gravacions' }), el('div', { class: 'desplaca' }, llista)));
      pintaLlista(); setTimeout(() => boto.focus(), 30);
      return { tanca() { if (rec) rec.stop(); if (so_) so_.pause(); } };
    },
  });

  /* ================= RELLOTGE ================= */
  registra({
    id: 'rellotge', nom: 'Rellotge', icona: 'icones/rellotge.svg',
    obre(cos) {
      let int = null, raf = null;
      const neteja = () => { clearInterval(int); cancelAnimationFrame(raf); };
      const crono = { acum: 0, inici: 0, corre: false, voltes: [] };
      const temporitzador = { fi: 0, resta: 300000, corre: false, t: null };
      pestanyes(cos, [['rellotge', 'Rellotge', 'icones/rellotge.svg'], ['alarmes', 'Alarmes', 'icones/so.svg'], ['crono', 'Cronòmetre', 'icones/rellotge.svg'], ['temps', 'Temporitzador', 'icones/rellotge.svg']], (id, area) => {
        neteja();
        if (id === 'rellotge') {
          const h = el('p', { class: 'gran-hora' }), d = el('p', { class: 'gran-dia' });
          const pinta = () => { const a = ara(); h.textContent = a.toLocaleTimeString('ca', { hour: '2-digit', minute: '2-digit', second: '2-digit' }); d.textContent = MehOS.fData.format(a); };
          pinta(); int = setInterval(pinta, 500); area.append(h, d);
        }
        if (id === 'alarmes') {
          const pinta = () => {
            area.innerHTML = '';
            area.append(fila({ icona: 'icones/afegeix.svg', titol: 'Afegeix una alarma', onclick: nova }));
            if (!pref.alarmes.length) area.append(el('p', { class: 'buit', text: 'No hi ha cap alarma. Les alarmes sonen mentre Meh OS està obert.' }));
            pref.alarmes.forEach(a => {
              const f = fila({ titol: a.hora, sub: (a.etiqueta || 'Alarma') + (a.unica ? ' · una vegada' : ' · cada dia'), onclick: () => { a.activa = !a.activa; desa(); pinta(); toast(a.activa ? `Alarma activada per a les ${a.hora}.` : 'Alarma desactivada.'); },
                context: async () => { if (await confirma('Esborra l’alarma', `Vols esborrar l’alarma de les ${a.hora}?`, 'Esborra')) { pref.alarmes = pref.alarmes.filter(x => x !== a); desa(); pinta(); } } });
              f.querySelector('.txt b').style.fontSize = '26px'; f.append(el('span', { class: 'casella', text: a.activa ? '✓' : '' })); area.append(f);
            });
            area.append(el('p', { class: 'buit', style: 'padding:12px', text: 'Toca una alarma per activar-la o desactivar-la. Mantén-la premuda per esborrar-la.' }));
          };
          const nova = async () => {
            const a = ara(); a.setMinutes(a.getMinutes() + 1);
            const r = await dialeg({ titol: 'Alarma nova', icona: 'icones/rellotge.svg', camps: [{ nom: 'hora', etiqueta: 'Hora', tipus: 'time', valor: `${dd(a.getHours())}:${dd(a.getMinutes())}` }, { nom: 'et', etiqueta: 'Etiqueta', valor: 'Alarma' }, { nom: 'rep', etiqueta: 'Repetició', tipus: 'select', opcions: [['Cada dia', 'dia'], ['Només una vegada', 'una']], valor: 'una' }], botons: [['Desa', true], ['Cancel·la', null]] });
            if (!r || !/^\d\d:\d\d$/.test(r.valors.hora)) return;
            pref.alarmes.push({ id: Date.now(), hora: r.valors.hora, etiqueta: r.valors.et.trim(), activa: true, unica: r.valors.rep === 'una' }); pref.alarmes.sort((x, y) => x.hora.localeCompare(y.hora)); desa(); pinta(); toast(`Alarma per a les ${r.valors.hora}.`);
          };
          pinta();
        }
        if (id === 'crono') {
          const t = el('p', { class: 'crono' }), ll = el('div', { class: 'llista' });
          const fmt = ms => `${dd(Math.floor(ms / 60000))}:${dd(Math.floor(ms / 1000) % 60)},${Math.floor(ms / 100) % 10}`;
          const val = () => crono.acum + (crono.corre ? performance.now() - crono.inici : 0);
          const b1 = el('button', { type: 'button', class: 'boto verd' }), b2 = el('button', { type: 'button', class: 'boto' });
          const etiq = () => { b1.textContent = crono.corre ? 'Atura' : val() ? 'Continua' : 'Comença'; b1.className = 'boto ' + (crono.corre ? 'vermell' : 'verd'); b2.textContent = crono.corre ? 'Volta' : 'A zero'; };
          const voltes = () => { ll.innerHTML = ''; crono.voltes.forEach((v, i) => ll.append(fila({ titol: `Volta ${crono.voltes.length - i}`, extra: fmt(v) }))); };
          b1.onclick = () => { if (crono.corre) { crono.acum += performance.now() - crono.inici; crono.corre = false; } else { crono.inici = performance.now(); crono.corre = true; } etiq(); };
          b2.onclick = () => { if (crono.corre) crono.voltes.unshift(val()); else { crono.acum = 0; crono.voltes = []; } voltes(); etiq(); };
          const pr = () => { t.textContent = fmt(val()); raf = requestAnimationFrame(pr); }; pr(); etiq(); voltes();
          area.append(t, el('div', { class: 'fila-botons' }, b1, b2), el('div', { style: 'margin-top:14px' }, ll));
          setTimeout(() => b1.focus(), 30);
        }
        if (id === 'temps') {
          const t = el('p', { class: 'crono' });
          const fmt = ms => { const s = Math.ceil(ms / 1000); return `${dd(Math.floor(s / 3600))}:${dd(Math.floor(s / 60) % 60)}:${dd(s % 60)}`; };
          const val = () => temporitzador.corre ? Math.max(0, temporitzador.fi - Date.now()) : temporitzador.resta;
          const b1 = el('button', { type: 'button', class: 'boto verd' }), b2 = el('button', { type: 'button', class: 'boto', text: 'Canvia el temps' });
          const etiq = () => { b1.textContent = temporitzador.corre ? 'Atura' : 'Comença'; b1.className = 'boto ' + (temporitzador.corre ? 'vermell' : 'verd'); };
          b1.onclick = () => {
            if (temporitzador.corre) { temporitzador.resta = val(); temporitzador.corre = false; clearTimeout(temporitzador.t); }
            else if (temporitzador.resta > 0) { temporitzador.fi = Date.now() + temporitzador.resta; temporitzador.corre = true; temporitzador.t = setTimeout(() => { temporitzador.corre = false; temporitzador.resta = 300000; sona('S’ha acabat el temps', fHora.format(ara())); }, temporitzador.resta); }
            etiq();
          };
          b2.onclick = async () => {
            const r = await dialeg({ titol: 'Temporitzador', icona: 'icones/rellotge.svg', camps: [{ nom: 'm', etiqueta: 'Minuts', tipus: 'number', inputmode: 'numeric', valor: Math.round(temporitzador.resta / 60000) || 5 }], botons: [['Desa', true], ['Cancel·la', null]] });
            if (r && +r.valors.m > 0) { clearTimeout(temporitzador.t); temporitzador.corre = false; temporitzador.resta = Math.min(+r.valors.m, 1440) * 60000; etiq(); }
          };
          const pr = () => { t.textContent = fmt(val()); raf = requestAnimationFrame(pr); }; pr(); etiq();
          area.append(t, el('div', { class: 'fila-botons' }, b1, b2), el('p', { class: 'buit', text: 'El temporitzador sona mentre Meh OS està obert.' }));
          setTimeout(() => b1.focus(), 30);
        }
      }).tria('rellotge');
      return { tanca: neteja };
    },
  });

  /* ================= CALENDARI ================= */
  registra({
    id: 'calendari', nom: 'Calendari', icona: 'icones/calendari.svg',
    obre(cos) {
      const a = ara(); let any = a.getFullYear(), mes = a.getMonth(), triat = `${any}-${dd(mes + 1)}-${dd(a.getDate())}`;
      const nomMes = new Intl.DateTimeFormat('ca', { month: 'long', year: 'numeric' });
      function pinta() {
        cos.innerHTML = '';
        const dies = el('div', { class: 'dies', role: 'grid' });
        ['dl', 'dt', 'dc', 'dj', 'dv', 'ds', 'dg'].forEach(d => dies.append(el('span', { class: 'nom-dia', text: d })));
        const primer = new Date(any, mes, 1), despl = (primer.getDay() + 6) % 7, avui = `${a.getFullYear()}-${dd(a.getMonth() + 1)}-${dd(a.getDate())}`;
        for (let i = 0; i < 42; i++) {
          const d = new Date(any, mes, 1 - despl + i), k = `${d.getFullYear()}-${dd(d.getMonth() + 1)}-${dd(d.getDate())}`;
          const cls = [d.getMonth() !== mes && 'fora', k === avui && 'avui', k === triat && 'triat', (pref.esdeveniments[k] || []).length && 'te'].filter(Boolean).join(' ');
          dies.append(el('button', { type: 'button', class: cls, text: d.getDate(), 'aria-label': d.toLocaleDateString('ca', { weekday: 'long', day: 'numeric', month: 'long' }), onclick: () => { triat = k; if (d.getMonth() !== mes) { mes = d.getMonth(); any = d.getFullYear(); } pinta(); setTimeout(() => cos.querySelector('.triat').focus(), 10); } }));
        }
        const llista = el('div', { class: 'llista' }), evs = pref.esdeveniments[triat] || [];
        const [y, m, d] = triat.split('-').map(Number);
        llista.append(el('p', { class: 'separador', text: new Date(y, m - 1, d).toLocaleDateString('ca', { weekday: 'long', day: 'numeric', month: 'long' }) }));
        if (!evs.length) llista.append(el('p', { class: 'buit', style: 'padding:14px', text: 'Cap esdeveniment aquest dia.' }));
        evs.forEach((e, i) => llista.append(fila({ icona: 'icones/calendari.svg', titol: e.titol, sub: e.hora || 'Tot el dia', onclick: async () => {
          if (await confirma('Esborra l’esdeveniment', `Vols esborrar «${e.titol}»?`, 'Esborra')) { evs.splice(i, 1); if (!evs.length) delete pref.esdeveniments[triat]; desa(); pinta(); } } })));
        llista.append(fila({ icona: 'icones/afegeix.svg', titol: 'Afegeix un esdeveniment', onclick: nou }));
        cos.append(el('div', { class: 'mes' }, el('div', { class: 'cap-mes' },
          el('button', { type: 'button', 'aria-label': 'Mes anterior', text: '◀', onclick: () => { mes--; if (mes < 0) { mes = 11; any--; } pinta(); } }),
          el('h2', { text: (t => t.charAt(0).toUpperCase() + t.slice(1))(nomMes.format(new Date(any, mes, 1))) }),
          el('button', { type: 'button', 'aria-label': 'Mes següent', text: '▶', onclick: () => { mes++; if (mes > 11) { mes = 0; any++; } pinta(); } })), dies), llista);
      }
      async function nou() {
        const r = await dialeg({ titol: 'Esdeveniment nou', icona: 'icones/calendari.svg', camps: [{ nom: 't', etiqueta: 'Què', placeholder: 'Sopar amb la iaia' }, { nom: 'h', etiqueta: 'Hora (opcional)', tipus: 'time' }], botons: [['Desa', true], ['Cancel·la', null]] });
        if (!r || !r.valors.t.trim()) return;
        (pref.esdeveniments[triat] = pref.esdeveniments[triat] || []).push({ titol: r.valors.t.trim(), hora: r.valors.h });
        pref.esdeveniments[triat].sort((x, y) => (x.hora || '').localeCompare(y.hora || '')); desa(); pinta();
      }
      pinta(); setTimeout(() => cos.querySelector('.triat').focus(), 30);
      return { menu: () => [['Esdeveniment nou', 'icones/afegeix.svg', nou], ['Avui', 'icones/calendari.svg', () => { any = a.getFullYear(); mes = a.getMonth(); triat = `${any}-${dd(mes + 1)}-${dd(a.getDate())}`; pinta(); }]] };
    },
  });

  /* ================= CALCULADORA ================= */
  registra({
    id: 'calculadora', nom: 'Calculadora', icona: 'icones/calculadora.svg',
    obre(cos) {
      let actual = '0', anterior = null, op = null, nou = true;
      const pant = el('output', { 'aria-live': 'polite' });
      const fmt = n => String(+(+n).toPrecision(12)).replace('.', ',');
      const pinta = () => { pant.innerHTML = ''; pant.append(el('small', { text: anterior != null ? `${fmt(anterior)} ${op}` : '' }), actual.replace('.', ',')); };
      const calcula = () => { const x = +anterior, y = +actual, r = { '+': x + y, '−': x - y, '×': x * y, '÷': y === 0 ? NaN : x / y }[op]; actual = Number.isFinite(r) ? String(+r.toPrecision(12)) : 'Error'; anterior = null; op = null; nou = true; };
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
      const g = el('div', { class: 'tecles-calc' });
      ['C', '±', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', ',', '='].forEach(t => g.append(el('button', { type: 'button', text: t, 'aria-label': { '−': 'menys', '×': 'per', '÷': 'entre', '±': 'canvia el signe', C: 'esborra' }[t] || t, class: '÷×−+'.includes(t) ? 'op' : t === '=' ? 'igual' : t === '0' ? 'zero' : null, onclick: () => { so(900, 0.02); prem(t); } })));
      cos.append(el('div', { class: 'calc' }, pant, g)); pinta();
      return { tecla(e) { const m = { '+': '+', '-': '−', '*': '×', '/': '÷', Enter: '=', '=': '=', ',': ',', '.': ',', Backspace: 'C', Delete: 'C', '%': '%' }; if (/^\d$/.test(e.key)) { prem(e.key); return true; } if (m[e.key]) { prem(m[e.key]); return true; } return false; } };
    },
  });

  /* ================= NOTES ================= */
  registra({
    id: 'notes', nom: 'Notes', icona: 'icones/notes.svg',
    obre(cos) {
      let oberta = null;
      if (typeof pref.notes === 'string') pref.notes = pref.notes.trim() ? [{ id: 1, text: pref.notes, quan: Date.now() }] : [];
      function llista() {
        oberta = null; titol('Notes'); cos.innerHTML = '';
        const l = el('div', { class: 'llista' }, fila({ icona: 'icones/afegeix.svg', titol: 'Nota nova', onclick: () => edita() }));
        if (!pref.notes.length) l.append(el('p', { class: 'buit', text: 'No tens cap nota.' }));
        [...pref.notes].sort((a, b) => b.quan - a.quan).forEach(n => l.append(fila({ icona: 'icones/notes.svg', titol: n.text.split('\n')[0] || '(sense títol)', sub: quanCurt(n.quan), onclick: () => edita(n) })));
        cos.append(l); setTimeout(() => l.querySelector('button').focus(), 30);
      }
      function edita(n) {
        if (!n) { n = { id: Date.now(), text: '', quan: Date.now() }; pref.notes.push(n); }
        oberta = n; titol('Nota'); cos.innerHTML = '';
        const t = el('textarea', { class: 'full-notes', 'aria-label': 'Text de la nota', placeholder: 'Escriu aquí…' }); t.value = n.text;
        t.addEventListener('input', () => { n.text = t.value; n.quan = Date.now(); desa(); });
        cos.append(el('div', { class: 'ple', style: 'background:#fff9c4' }, t)); setTimeout(() => t.focus(), 30);
      }
      const tanca = () => { pref.notes = pref.notes.filter(n => n.text.trim()); desa(); };
      llista();
      return {
        enrere() { if (oberta) { tanca(); llista(); return true; } return false; }, tanca,
        menu: () => oberta ? [['Esborra la nota', 'icones/esborra.svg', async () => { if (await confirma('Esborra la nota', 'Vols esborrar aquesta nota?', 'Esborra')) { pref.notes = pref.notes.filter(x => x !== oberta); desa(); llista(); } }]] : [['Nota nova', 'icones/afegeix.svg', () => edita()]],
      };
    },
  });

  /* ================= MAPES ================= */
  const LLOCS = [['Sant Cugat', 41.4722, 2.0861], ['Barcelona', 41.3874, 2.1686], ['Girona', 41.9794, 2.8214], ['Lleida', 41.6176, 0.6200], ['Tarragona', 41.1189, 1.2445], ['Andorra la Vella', 42.5063, 1.5218], ['Palma', 39.5696, 2.6502], ['València', 39.4699, -0.3763], ['Perpinyà', 42.6986, 2.8956], ['L’Alguer', 40.5580, 8.3190]];
  registra({
    id: 'mapes', nom: 'Mapes', icona: 'icones/mapes.svg',
    obre(cos) {
      const area = el('div', { class: 'mapa' });
      const posa = (lat, lon, z = 0.03) => { area.innerHTML = ''; area.append(el('iframe', { title: 'Mapa d’OpenStreetMap', src: `https://www.openstreetmap.org/export/embed.html?bbox=${lon - z * 1.4},${lat - z},${lon + z * 1.4},${lat + z}&layer=mapnik&marker=${lat},${lon}` })); };
      const llocs = el('div', { class: 'llocs' });
      llocs.append(el('button', { type: 'button', class: 'boto verd', text: 'On sóc?', onclick: () => {
        if (!navigator.geolocation) return toast('Aquest navegador no sap on ets.');
        toast('S’està buscant on ets…'); navigator.geolocation.getCurrentPosition(p => posa(p.coords.latitude, p.coords.longitude, 0.01), () => toast('No s’ha pogut saber on ets. Cal donar permís.'));
      } }));
      LLOCS.forEach(([n, la, lo]) => llocs.append(el('button', { type: 'button', class: 'boto', text: n, onclick: () => posa(la, lo) })));
      cos.append(el('div', { class: 'ple' }, llocs, area, el('p', { class: 'avis-web', html: 'Mapa: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">col·laboradors d’OpenStreetMap</a>' })));
      posa(41.4722, 2.0861, 0.012); setTimeout(() => llocs.querySelector('button').focus(), 30);
    },
  });

  /* ================= EL TEMPS ================= */
  const WMO = c => c === 0 ? ['Cel serè', 'clear'] : c <= 2 ? ['Poc ennuvolat', 'few-clouds'] : c === 3 ? ['Ennuvolat', 'overcast'] : c <= 48 ? ['Boira', 'overcast'] : c <= 57 ? ['Plugim', 'showers-scattered'] : c <= 67 ? ['Pluja', 'showers'] : c <= 77 ? ['Neu', 'snow'] : c <= 82 ? ['Ruixats', 'showers-scattered'] : c <= 86 ? ['Neu', 'snow'] : ['Tempesta', 'storm'];
  registra({
    id: 'temps', nom: 'El temps', icona: 'icones/temps.svg',
    obre(cos) {
      async function carrega(lat, lon, lloc) {
        cos.innerHTML = ''; cos.append(el('div', { class: 'carregant' }, el('span', { text: `S’està consultant el temps de ${lloc}…` })));
        try {
          const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=6`);
          if (!r.ok) throw 0; const d = await r.json();
          const [desc, ic] = WMO(d.current.weather_code), nit = !d.current.is_day && (ic === 'clear' || ic === 'few-clouds');
          cos.innerHTML = '';
          const l = el('div', { class: 'llista' });
          d.daily.time.slice(1).forEach((t, i) => { const [dsc, ic2] = WMO(d.daily.weather_code[i + 1]); l.append(fila({ icona: `icones/temps-${ic2}.svg`, titol: new Date(t + 'T12:00').toLocaleDateString('ca', { weekday: 'long', day: 'numeric' }), sub: dsc, extra: `${Math.round(d.daily.temperature_2m_max[i + 1])}° / ${Math.round(d.daily.temperature_2m_min[i + 1])}°` })); });
          cos.append(el('div', { class: 'temps-ara' }, el('img', { src: `icones/temps-${ic}${nit ? '-night' : ''}.svg`, alt: '' }),
            el('div', {}, el('b', { text: lloc, style: 'font-size:20px' }), el('p', { class: 'graus', text: `${Math.round(d.current.temperature_2m)}°` }), el('p', { text: desc }),
              el('p', { style: 'color:#cde', text: `Vent ${Math.round(d.current.wind_speed_10m)} km/h · Humitat ${d.current.relative_humidity_2m}%` }))),
            el('p', { class: 'separador', text: 'Propers dies' }), l, el('p', { class: 'avis-web', html: 'Dades: <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>' }));
        } catch (e) { cos.innerHTML = ''; cos.append(el('p', { class: 'buit', text: 'No s’ha pogut consultar el temps. Comprova la connexió a internet.' })); }
      }
      const tria = async () => {
        const v = await dialeg({ titol: 'Tria un lloc', icona: 'icones/temps.svg', opcions: [['On sóc ara', 'gps'], ...LLOCS.map(([n], i) => [n, i])] });
        if (v === 'gps') navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => carrega(p.coords.latitude, p.coords.longitude, 'On ets'), () => toast('No s’ha pogut saber on ets.')) : toast('Aquest navegador no sap on ets.');
        else if (v != null) { const [n, la, lo] = LLOCS[v]; pref.llocTemps = v; desa(); carrega(la, lo, n); }
      };
      const [n, la, lo] = LLOCS[pref.llocTemps || 0]; carrega(la, lo, n);
      return { menu: () => [['Canvia el lloc', 'icones/mapes.svg', tria], ['Actualitza', 'icones/temps.svg', () => { const [n2, la2, lo2] = LLOCS[pref.llocTemps || 0]; carrega(la2, lo2, n2); }]] };
    },
  });

  /* ================= LLANTERNA ================= */
  registra({
    id: 'llanterna', nom: 'Llanterna', icona: 'icones/llanterna.svg',
    obre(cos) {
      let wake = null;
      const capa = el('button', { type: 'button', class: 'llanterna', 'aria-label': 'Encén o apaga la llanterna', onclick: () => { capa.classList.toggle('apagada'); so(1200, 0.03); } }, el('span', { text: 'Toca la pantalla per encendre-la o apagar-la' }));
      cos.append(capa); setTimeout(() => capa.focus(), 30);
      if (navigator.wakeLock) navigator.wakeLock.request('screen').then(w => { wake = w; }).catch(() => {});
      return { tanca() { if (wake) wake.release().catch(() => {}); } };
    },
  });

  /* ================= AJUSTOS ================= */
  registra({
    id: 'ajustos', nom: 'Ajustos', icona: 'icones/ajustos.svg',
    obre(cos, args) {
      let sub = null;
      const commuta = (k, t, s, ic) => { const f = fila({ icona: ic, titol: t, sub: s, onclick: () => { pref[k] = !pref[k]; desa(); llista(); if (k === 'vibra') vibra(80); } }); f.append(el('span', { class: 'casella', text: pref[k] ? '✓' : '' })); return f; };
      function llista() {
        sub = null; titol('Ajustos'); cos.innerHTML = '';
        const l = el('div', { class: 'llista' },
          el('p', { class: 'separador', text: 'Pantalla' }),
          fila({ icona: 'icones/fons.svg', titol: 'Fons de pantalla', sub: 'Tria el fons de la pantalla d’inici', onclick: fons }),
          fila({ icona: 'icones/inici.svg', titol: 'Restableix la pantalla d’inici', sub: 'Torna a posar les icones i les carpetes de fàbrica', onclick: async () => { if (await confirma('Pantalla d’inici', 'Vols tornar a la pantalla d’inici de fàbrica?', 'Restableix')) { pref.inici = null; desa(); MehOS.pintaInici(); toast('Pantalla d’inici restablerta.'); } } }),
          el('p', { class: 'separador', text: 'So i vibració' }),
          commuta('so', 'So', 'Tecles, notificacions, alarmes i música', 'icones/so.svg'),
          commuta('vibra', 'Vibració', 'Si l’aparell pot vibrar', 'icones/so.svg'),
          el('p', { class: 'separador', text: 'Seguretat' }),
          fila({ icona: 'icones/bloqueja.svg', titol: 'Bloqueja la pantalla', onclick: MehOS.bloqueja }),
          el('p', { class: 'separador', text: 'Emmagatzematge' }),
          fila({ icona: 'icones/restableix.svg', titol: 'Restableix el telèfon', sub: 'Esborra contactes, missatges, notes, fotos, gravacions i ajustos', onclick: async () => {
            if (!await confirma('Restableix el telèfon', 'S’esborrarà tot el que has desat a Meh OS en aquest navegador: contactes, missatges, notes, fotos i gravacions. No es pot desfer.', 'Esborra-ho tot')) return;
            try { await db.buida('fotos'); await db.buida('veus'); } catch (e) {}
            localStorage.removeItem('meh-os-2'); location.reload();
          } }),
          el('p', { class: 'separador', text: 'Quant a' }),
          fila({ icona: 'icones/info.svg', titol: 'Quant a Meh OS', sub: 'Versió, autor i llicències', onclick: quant }));
        cos.append(l); setTimeout(() => l.querySelector('button').focus(), 30);
      }
      const FONS = { 1: ['Android', 'radial-gradient(ellipse at 50% 120%, #2f6a14, #0d2607 45%, #030803 80%)'], 2: ['Herba i cel', '#5d9ad6 url("fons-herba.svg") center bottom / cover'], 3: ['Blau', 'radial-gradient(circle at 70% 20%, #6fb6ff, #0b4c8c 40%, #031428 80%)'], 4: ['Posta de sol', 'radial-gradient(circle at 80% 10%, #ffcf6b, #e8590c 35%, #5a1704 75%, #1e0601)'], 5: ['Un dibuix', '#fff url("../ilustracio1.webp") center / cover'], 6: ['Negre', '#111'] };
      function fons() {
        sub = 'fons'; titol('Fons de pantalla'); cos.innerHTML = '';
        const g = el('div', { class: 'fons-tria' });
        Object.entries(FONS).forEach(([k, [n, bg]]) => { const b = el('button', { type: 'button', 'aria-label': n, title: n, 'aria-pressed': String(pref.fons === k), onclick: () => { pref.fons = k; desa(); MehOS.$('#pantalla').dataset.fons = k; toast(`Fons: ${n}`); fons(); } }); b.style.background = bg; g.append(b); });
        cos.append(g); setTimeout(() => g.querySelector('[aria-pressed="true"]').focus(), 30);
      }
      function quant() {
        sub = 'quant'; titol('Quant a Meh OS'); cos.innerHTML = '';
        cos.append(el('div', { class: 'text-app', html: `<h2>Meh OS 2.0</h2>
          <p>Un mòbil complet a l’estil del primer Android, en català, que funciona al navegador. Té telèfon, missatges, contactes, navegador, càmera, galeria, música, gravadora, rellotge amb alarmes, calendari, calculadora, notes, mapes, el temps, llanterna i jocs, i les eines de <b>/mehillana</b> en una carpeta.</p>
          <p>Mantén premuda qualsevol icona (o fes-hi clic amb el botó dret) per moure-la, posar-la en una carpeta o treure-la de l’inici. La tecla <b>Menú</b> mostra les opcions de cada pantalla.</p>
          <p>Al teclat: <b>F1</b> és Menú, <b>Esc</b> és Enrere, <b>Inici</b> torna a l’inici, <b>F3</b> obre el telèfon i <b>F4</b> penja o bloqueja.</p>
          <p>Les trucades i els missatges són de mentida: no surten del telèfon. Tot el que desis es queda en aquest navegador.</p>
          <p>Icones: Tango Desktop Project (domini públic). Mapes: col·laboradors d’OpenStreetMap. El temps: Open-Meteo. Les cançons són melodies de domini públic.</p>
          <p>Fet per l’Etienne González Zárate a Sant Cugat del Vallès. <a href="https://github.com/mehillana/mehillana/tree/main/os" target="_blank" rel="noopener">Codi obert a GitHub</a>.</p>` }));
      }
      if (args === 'fons') fons(); else llista();
      return { enrere() { if (sub) { llista(); return true; } return false; } };
    },
  });

  /* ================= JOCS ================= */
  registra({
    id: 'serp', nom: 'Serp', icona: 'icones/serp.svg',
    obre(cos) {
      const M = 17, C = 20;
      const canvas = el('canvas', { width: M * C, height: M * C, 'aria-label': 'Joc de la serp' }), ctx = canvas.getContext('2d');
      const punts = el('span'), record = el('span');
      let serp, dir, seg, menjar, punt, viu, temps;
      const nouMenjar = () => { do { menjar = { x: Math.floor(Math.random() * M), y: Math.floor(Math.random() * M) }; } while (serp.some(p => p.x === menjar.x && p.y === menjar.y)); };
      const reinicia = () => { serp = [{ x: 8, y: 8 }, { x: 7, y: 8 }, { x: 6, y: 8 }]; dir = { x: 1, y: 0 }; seg = dir; punt = 0; viu = true; nouMenjar(); };
      const dibuixa = () => {
        ctx.fillStyle = '#9bbc0f'; ctx.fillRect(0, 0, M * C, M * C); ctx.fillStyle = '#0f380f';
        serp.forEach(p => ctx.fillRect(p.x * C + 1, p.y * C + 1, C - 2, C - 2));
        ctx.fillRect(menjar.x * C + 7, menjar.y * C + 2, C - 14, C - 4); ctx.fillRect(menjar.x * C + 2, menjar.y * C + 7, C - 4, C - 14);
        if (!viu) { ctx.fillStyle = 'rgba(155,188,15,.9)'; ctx.fillRect(0, M * C / 2 - 40, M * C, 80); ctx.fillStyle = '#0f380f'; ctx.textAlign = 'center'; ctx.font = 'bold 24px monospace'; ctx.fillText('FI DEL JOC', M * C / 2, M * C / 2 - 6); ctx.font = 'bold 13px monospace'; ctx.fillText('Toca o prem Retorn per tornar-hi', M * C / 2, M * C / 2 + 20); }
        punts.textContent = `Punts: ${punt}`; record.textContent = `Rècord: ${pref.recordSerp}`;
      };
      const pas = () => {
        if (!viu) return; dir = seg;
        const cap = { x: serp[0].x + dir.x, y: serp[0].y + dir.y };
        if (cap.x < 0 || cap.y < 0 || cap.x >= M || cap.y >= M || serp.some(p => p.x === cap.x && p.y === cap.y)) { viu = false; so(150, 0.4, 'sawtooth', 0.05); vibra(200); if (punt > pref.recordSerp) { pref.recordSerp = punt; desa(); } return dibuixa(); }
        serp.unshift(cap);
        if (cap.x === menjar.x && cap.y === menjar.y) { punt += 10; so(1300, 0.05); nouMenjar(); } else serp.pop();
        dibuixa();
      };
      const gira = (x, y) => { if (!viu) { reinicia(); return dibuixa(); } if (x !== -dir.x || y !== -dir.y) seg = { x, y }; };
      const fl = (t, x, y, l) => el('button', { type: 'button', text: t, 'aria-label': l, onclick: () => gira(x, y) });
      let toc = null;
      canvas.addEventListener('pointerdown', e => { toc = { x: e.clientX, y: e.clientY }; });
      canvas.addEventListener('pointerup', e => { if (!toc) return; const dx = e.clientX - toc.x, dy = e.clientY - toc.y; toc = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) { if (!viu) gira(0, 0); return; } Math.abs(dx) > Math.abs(dy) ? gira(Math.sign(dx), 0) : gira(0, Math.sign(dy)); });
      cos.append(el('div', { class: 'serp' }, el('div', { class: 'marcador' }, punts, record), canvas, el('div', { class: 'fletxes' }, el('span'), fl('▲', 0, -1, 'amunt'), el('span'), fl('◀', -1, 0, 'esquerra'), fl('▼', 0, 1, 'avall'), fl('▶', 1, 0, 'dreta'))));
      reinicia(); dibuixa(); temps = setInterval(pas, 140);
      return {
        tanca() { clearInterval(temps); },
        tecla(e) { const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], 2: [0, -1], 8: [0, 1], 4: [-1, 0], 6: [1, 0] }[e.key]; if (m) { gira(...m); return true; } if (e.key === 'Enter' || e.key === ' ' || e.key === '5') { if (!viu) { reinicia(); dibuixa(); } return true; } return false; },
        menu: [['Torna a començar', 'icones/serp.svg', () => { reinicia(); dibuixa(); }]],
      };
    },
  });

  registra({
    id: 'pescamines', nom: 'Pescamines', icona: 'icones/pescamines.svg',
    obre(cos) {
      const F = 9, MINES = 10;
      let camp, obertes, banderes, acabat, primer, rellotge, segons, modeBandera = false;
      const tauler = el('div', { class: 'tauler', role: 'grid', style: `grid-template-columns:repeat(${F},1fr)` });
      const comptador = el('span'), crono = el('span'), cara = el('button', { type: 'button', class: 'boto', text: '🙂', 'aria-label': 'Partida nova', onclick: () => nova() });
      const mode = el('button', { type: 'button', class: 'boto', text: 'Mode: obrir', onclick: () => { modeBandera = !modeBandera; mode.textContent = modeBandera ? 'Mode: bandera' : 'Mode: obrir'; } });
      const veins = (i) => { const x = i % F, y = Math.floor(i / F), r = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < F && ny < F) r.push(ny * F + nx); } return r; };
      function nova() {
        camp = Array(F * F).fill(0); obertes = new Set(); banderes = new Set(); acabat = false; primer = true; segons = 0; clearInterval(rellotge);
        cara.textContent = '🙂'; pinta();
      }
      function posaMines(evita) {
        const prohibides = new Set([evita, ...veins(evita)]); let n = 0;
        while (n < MINES) { const i = Math.floor(Math.random() * F * F); if (camp[i] !== -1 && !prohibides.has(i)) { camp[i] = -1; n++; } }
        camp.forEach((v, i) => { if (v !== -1) camp[i] = veins(i).filter(j => camp[j] === -1).length; });
        rellotge = setInterval(() => { segons++; crono.textContent = String(Math.min(segons, 999)).padStart(3, '0'); }, 1000);
      }
      function obreCasella(i) {
        if (acabat || banderes.has(i) || obertes.has(i)) return;
        if (primer) { primer = false; posaMines(i); }
        if (camp[i] === -1) { acabat = true; clearInterval(rellotge); cara.textContent = '😵'; so(120, 0.5, 'sawtooth', 0.06); vibra(300); camp.forEach((v, j) => v === -1 && obertes.add(j)); return pinta(); }
        const pila = [i];
        while (pila.length) { const j = pila.pop(); if (obertes.has(j)) continue; obertes.add(j); if (camp[j] === 0) veins(j).forEach(k => !obertes.has(k) && !banderes.has(k) && pila.push(k)); }
        so(900, 0.02);
        if (obertes.size === F * F - MINES) { acabat = true; clearInterval(rellotge); cara.textContent = '😎'; [523, 659, 784, 1047].forEach((f, k) => so(f, 0.15, 'triangle', 0.05, k * 0.12)); if (!pref.recordPesca || segons < pref.recordPesca) { pref.recordPesca = segons; desa(); toast(`Rècord nou: ${segons} segons!`); } else toast(`Has guanyat en ${segons} segons!`); }
        pinta();
      }
      function bandera(i) { if (acabat || obertes.has(i)) return; banderes.has(i) ? banderes.delete(i) : banderes.add(i); so(600, 0.03); pinta(); }
      function pinta() {
        const focus = [...tauler.children].indexOf(document.activeElement);
        tauler.innerHTML = '';
        camp.forEach((v, i) => {
          const ob = obertes.has(i), b = el('button', { type: 'button', class: ob ? (v === -1 ? 'obert mina' : 'obert n' + v) : null, 'aria-label': ob ? (v === -1 ? 'mina' : v ? `${v} mines a prop` : 'buida') : banderes.has(i) ? 'bandera' : 'tapada',
            text: ob ? (v === -1 ? '✹' : v || '') : banderes.has(i) ? '⚑' : '' });
          b.addEventListener('click', () => modeBandera ? bandera(i) : obreCasella(i));
          b.addEventListener('contextmenu', e => { e.preventDefault(); bandera(i); });
          let t; b.addEventListener('pointerdown', () => { t = setTimeout(() => { bandera(i); b._llarg = true; }, 450); });
          b.addEventListener('pointerup', () => clearTimeout(t));
          b.addEventListener('click', e => { if (b._llarg) { e.stopImmediatePropagation(); b._llarg = false; } }, true);
          if (banderes.has(i) && !ob) b.style.color = '#c00';
          tauler.append(b);
        });
        comptador.textContent = String(MINES - banderes.size).padStart(3, '0'); crono.textContent = String(Math.min(segons, 999)).padStart(3, '0');
        if (focus >= 0) tauler.children[focus].focus();
      }
      cos.append(el('div', { class: 'pesca' }, el('div', { class: 'info' }, comptador, cara, crono), tauler, el('div', { class: 'fila-botons' }, mode),
        el('p', { style: 'margin:0;color:#ccc;font-size:13px;text-align:center', text: `Mantén premuda una casella (o clic dret, o la tecla F) per posar-hi una bandera.${pref.recordPesca ? ` Rècord: ${pref.recordPesca} s.` : ''}` })));
      nova(); setTimeout(() => tauler.children[40].focus(), 30);
      return {
        tanca() { clearInterval(rellotge); },
        tecla(e) {
          const i = [...tauler.children].indexOf(document.activeElement); if (i < 0) return false;
          const m = { ArrowUp: -F, ArrowDown: F, ArrowLeft: -1, ArrowRight: 1 }[e.key];
          if (m) { const n = i + m; if (n >= 0 && n < F * F && !(m === 1 && n % F === 0) && !(m === -1 && i % F === 0)) tauler.children[n].focus(); return true; }
          if (e.key === 'f' || e.key === 'F') { bandera(i); return true; }
          return false;
        },
        menu: [['Partida nova', 'icones/pescamines.svg', () => nova()]],
      };
    },
  });

  registra({
    id: 'tresenratlla', nom: 'Tres en ratlla', icona: 'icones/tresenratlla.svg',
    obre(cos) {
      let t, torn, fi, vJo = 0, vMeh = 0;
      const LINIES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
      const tauler = el('div', { class: 'tauler' }), estat = el('p'), marcador = el('p', { style: 'font-size:15px;color:#555' });
      const guanya = b => { for (const [a, c, d] of LINIES) if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a]; return b.every(Boolean) ? 'empat' : null; };
      function minimax(b, jug) {
        const g = guanya(b); if (g === 'O') return { v: 1 }; if (g === 'X') return { v: -1 }; if (g === 'empat') return { v: 0 };
        let millor = { v: jug === 'O' ? -2 : 2 };
        b.forEach((c, i) => { if (c) return; b[i] = jug; const r = minimax(b, jug === 'O' ? 'X' : 'O'); b[i] = null; if (jug === 'O' ? r.v > millor.v : r.v < millor.v) millor = { v: r.v, i }; });
        return millor;
      }
      function nova() { t = Array(9).fill(null); torn = 'X'; fi = false; pinta(); estat.textContent = 'Et toca: tu fas les X'; setTimeout(() => tauler.children[4].focus(), 20); }
      function juga(i) {
        if (fi || t[i] || torn !== 'X') return;
        t[i] = 'X'; so(800, 0.04); torn = 'O'; pinta(); if (comprova()) return;
        estat.textContent = 'En Meh pensa…';
        setTimeout(() => { const lliures = t.map((c, j) => c ? null : j).filter(j => j != null); const j = Math.random() < 0.2 ? lliures[Math.floor(Math.random() * lliures.length)] : minimax([...t], 'O').i; t[j] = 'O'; so(600, 0.04); torn = 'X'; pinta(); if (!comprova()) estat.textContent = 'Et toca'; }, 500);
      }
      function comprova() {
        const g = guanya(t); if (!g) return false; fi = true;
        if (g === 'X') { vJo++; estat.textContent = 'Has guanyat! 🎉'; [523, 659, 784].forEach((f, k) => so(f, 0.15, 'triangle', 0.05, k * 0.12)); }
        else if (g === 'O') { vMeh++; estat.textContent = 'Ha guanyat en Meh 🐐'; } else estat.textContent = 'Empat!';
        marcador.textContent = `Tu ${vJo} · Meh ${vMeh}`; return true;
      }
      function pinta() { tauler.innerHTML = ''; t.forEach((c, i) => tauler.append(el('button', { type: 'button', class: c ? c.toLowerCase() : null, text: c || '', 'aria-label': c ? (c === 'X' ? 'creu' : 'rodona') : `casella ${i + 1} buida`, onclick: () => juga(i) }))); }
      cos.append(el('div', { class: 'ratlla' }, estat, tauler, marcador, el('button', { type: 'button', class: 'boto', text: 'Partida nova', onclick: nova })));
      marcador.textContent = 'Tu 0 · Meh 0'; nova();
      return { menu: [['Partida nova', 'icones/tresenratlla.svg', nova]], tecla(e) { const i = [...tauler.children].indexOf(document.activeElement); const m = { ArrowUp: -3, ArrowDown: 3, ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (i >= 0 && m) { const n = i + m; if (n >= 0 && n < 9) tauler.children[n].focus(); return true; } return false; } };
    },
  });
})();
