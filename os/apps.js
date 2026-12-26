/* Meh OS · les apps del telèfon */
(() => {
  'use strict';
  const { el, pref, desa, db, so, vibra, clic, toast, dialeg, confirma, registra, obre, titol, notifica, sona, fHora } = MehOS;
  const tn = t => MehOS.tn(t);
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

  const LLOCS = [['Sant Cugat', 41.4722, 2.0861], ['Barcelona', 41.3874, 2.1686], ['Girona', 41.9794, 2.8214], ['Lleida', 41.6176, 0.6200], ['Tarragona', 41.1189, 1.2445], ['Andorra la Vella', 42.5063, 1.5218], ['Palma', 39.5696, 2.6502], ['València', 39.4699, -0.3763], ['Perpinyà', 42.6986, 2.8956], ['L’Alguer', 40.5580, 8.3190], ['Terrassa', 41.5632, 2.0089], ['Sabadell', 41.5433, 2.1094]];
  const X = () => window.MehXarxa;
  const esReal = n => /^\d{7}$/.test(String(n).replace(/\D/g, ''));
  const enLinia = () => !pref.avio && X() && X().estat() === 'connectat';
  const llegeixDataUrl = blob => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); });
  const tipusAudio = () => ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4', 'audio/webm'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
  async function demanaMicro() {
    if (!navigator.mediaDevices || !window.MediaRecorder) { toast('Aquest navegador no pot gravar so.'); return null; }
    try { return await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch (e) { toast('Cal donar permís per fer servir el micròfon.'); return null; }
  }
  // les veus en català de la Llana i d'en Meh (veu.js)
  const parla = (text, qui, fi) => window.MehVeu ? MehVeu.parla(text, qui || 'llana', fi) : fi && setTimeout(fi, 300);

  /* ================= LLANA, L'ASSISTENT ================= */
  const NUMS = { zero: 0, u: 1, un: 1, una: 1, dos: 2, dues: 2, tres: 3, quatre: 4, cinc: 5, sis: 6, set: 7, vuit: 8, nou: 9, deu: 10, onze: 11, dotze: 12, tretze: 13, catorze: 14, quinze: 15, setze: 16, disset: 17, divuit: 18, dinou: 19, vint: 20, trenta: 30, quaranta: 40, cinquanta: 50, seixanta: 60, cent: 100 };
  const normal = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;]/g, ' ').replace(/\s+/g, ' ').trim();
  const numeritza = t => t.replace(/\b(vint|trenta|quaranta|cinquanta)-i-(u|un|una|dos|dues|tres|quatre|cinc|sis|set|vuit|nou)\b/g, (m, a, b) => NUMS[a] + NUMS[b]).replace(/\b(zero|u|un|una|dos|dues|tres|quatre|cinc|sis|set|vuit|nou|deu|onze|dotze|tretze|catorze|quinze|setze|disset|divuit|dinou|vint|trenta|quaranta|cinquanta|seixanta|cent)\b/g, m => NUMS[m]);
  const APPS_VEU = { camera: 'camera', foto: 'camera', calendari: 'calendari', agenda: 'calendari', calculadora: 'calculadora', notes: 'notes', mapa: 'mapes', mapes: 'mapes', musica: 'musica', radio: 'musica', galeria: 'galeria', fotos: 'galeria', rellotge: 'rellotge', alarmes: 'rellotge', temps: 'temps', missatges: 'missatges', telefon: 'telefon', contactes: 'contactes', ajustos: 'ajustos', internet: 'navegador', navegador: 'navegador', serp: 'serp', pescamines: 'pescamines', llanterna: 'llanterna', gravadora: 'gravadora', naan: 'naan', lavender: 'lavender', tiramisu: 'tiramisu', octavia: 'octavia', ateneu: 'ateneu', chaufa: 'chaufa', noseque: 'noseque', conferencia: 'laconferencia' };
  const horaParlada = d => { const h = d.getHours(), m = d.getMinutes(); return m === 0 ? `${h === 1 ? 'És la una' : `Són les ${h}`} en punt` : `${h === 1 ? 'És la una' : `Són les ${h}`} i ${m}`; };
  async function tempsDe(lloc) {
    const [nom, la, lo] = lloc;
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`);
    const d = await r.json(); return `A ${nom} ara fa ${Math.round(d.current.temperature_2m)} graus i el cel està ${WMO(d.current.weather_code)[0].toLowerCase()}. Avui la màxima serà de ${Math.round(d.daily.temperature_2m_max[0])} graus.`;
  }
  function trobaContacte(t) {
    return [...pref.contactes].sort((a, b) => b.nom.length - a.nom.length).find(c => t.includes(normal(c.nom).split(' (')[0]));
  }
  async function llana(text) {
    const t = numeritza(normal(text)), ara = new Date();
    if (!t) return 'No t’he sentit bé. Torna-ho a dir?';
    if (/^(hola|bon dia|bona tarda|bona nit|ei|ep)\b/.test(t) && t.split(' ').length < 4) return `Hola${pref.jo ? ', ' + pref.jo.nom : ''}! Què puc fer per tu?`;
    if (/que (pots|saps) fer|ajuda|com funciones/.test(t)) return 'Et puc dir l’hora, el dia i el temps, posar alarmes i temporitzadors, apuntar notes, trucar o escriure als teus contactes, fer càlculs, obrir apps i posar música. Prova a dir: posa una alarma a les set.';
    if (/qui ets|com et dius/.test(t)) return 'Sóc la Llana, una cabra que parla i l’assistent de Meh OS. Visc al bosc de fantasia amb en Meh. Tinc el cap ple de preguntes filosòfiques, totes alhora.';
    if (/que fas al mati|que has fet avui|maldives|ponting|esmorzar/.test(t)) return 'Cada matí començo igual: fent pònting a les Maldives. Després ja em poso a pensar en el sentit de la vida, i en tres coses més, i en una quarta…';
    if (/sentit de la vida|filosofi|per que existim|que es la veritat/.test(t)) return ['Ui, quina pregunta! Si existim, és perquè pensem? O pensem perquè hi ha herba? I l’herba pensa? Espera, que ara en tinc tres més.', 'El sentit de la vida? Potser és fer pònting a les Maldives. O potser és la pregunta mateixa. O potser són les dues coses. Ho hauria d’apuntar.'][Math.floor(Math.random() * 2)];
    if (/meh\b|qui es en meh/.test(t) && !/truca|missatge/.test(t)) return 'En Meh és el meu amic, un gat-cabra. Només diu meh, llaneta, míwing, pa de pessic, crep, lasanya amb tomata i hòstima. Però l’entenc perfectament.';
    if (/gracies|merci/.test(t)) return 'De res! Aquí em tens per al que vulguis.';
    if (/acudit|fes-me riure|broma/.test(t)) return ['Per què les cabres no fan servir l’ordinador? Perquè sempre es mengen el cable!', 'Què li diu una cabra a una altra? Que bé que estàs, cabra!', 'Saps quin és el ball preferit de les cabres? El meeeh-rengue!'][Math.floor(Math.random() * 3)];
    if (/quina hora|quina ora|hora es|l hora/.test(t)) return horaParlada(ara) + '.';
    if (/quin dia|quina data|a quants som|dia es avui/.test(t)) return `Avui és ${MehOS.fData.format(ara)} de ${ara.getFullYear()}.`;
    if (/temps|plou|ploura|fa fred|fa calor|temperatura/.test(t)) {
      const lloc = LLOCS.find(l => t.includes(normal(l[0]))) || LLOCS[pref.llocTemps || 0];
      try { return await tempsDe(lloc); } catch (e) { return 'Ara no puc consultar el temps. Comprova la connexió a internet.'; }
    }
    let m = t.match(/(?:alarma|desperta|despertador).*?(?:a les|a la|per a les|per les)\s*(\d{1,2})(?:[:.h ]+(\d{1,2}))?(?:\s*(i mitja|i quart|menys quart))?(?:.*?(tarda|nit|vespre))?/);
    if (m) {
      let h = +m[1], mi = m[2] ? +m[2] : 0; if (m[3] === 'i mitja') mi = 30; if (m[3] === 'i quart') mi = 15; if (m[3] === 'menys quart') { h -= 1; mi = 45; }
      if (m[4] && h < 12) h += 12; h = (h + 24) % 24;
      const hora = `${dd(h)}:${dd(mi % 60)}`; pref.alarmes.push({ id: Date.now(), hora, etiqueta: 'Alarma de la Llana', activa: true, unica: true }); desa();
      return `Fet! He posat una alarma a les ${h}${mi ? ' i ' + mi : ''}.`;
    }
    m = t.match(/temporitzador.*?(\d+)\s*(minut|segon|hora)/) || t.match(/avisa.*?(?:d aqui a|en)\s*(\d+)\s*(minut|segon|hora)/);
    if (m) {
      const ms = +m[1] * ({ minut: 60000, segon: 1000, hora: 3600000 }[m[2]]);
      setTimeout(() => sona('S’ha acabat el temps', MehOS.fHora.format(new Date())), ms);
      return `D’acord, t’aviso d’aquí a ${m[1]} ${m[2]}${+m[1] === 1 ? '' : 's'}.`;
    }
    m = t.match(/^(?:apunta|anota|pren nota|escriu una nota|nota)(?: que| de)?\s*(.+)/);
    if (m) { if (typeof pref.notes === 'string') pref.notes = []; pref.notes.push({ id: Date.now(), text: text.replace(/^\s*(apunta|anota|pren nota|escriu una nota|nota)( que| de)?\s*/i, ''), quan: Date.now() }); desa(); return 'Ho he apuntat a les teves notes.'; }
    m = t.match(/(?:quant es|quant fa|calcula|quant son)\s*(-?[\d.,]+)\s*(mes|\+|menys|-|per|x|vegades|entre|dividit per|\/)\s*(-?[\d.,]+)/);
    if (m) {
      const a = +m[1].replace(',', '.'), b = +m[3].replace(',', '.'), op = m[2];
      const r = /mes|\+/.test(op) ? a + b : /menys|-/.test(op) ? a - b : /per|x|vegades/.test(op) && !/dividit/.test(op) ? a * b : b ? a / b : NaN;
      return Number.isFinite(r) ? `Fa ${String(+r.toFixed(4)).replace('.', ',')}.` : 'Això no es pot calcular: no es pot dividir per zero.';
    }
    m = t.match(/(?:envia|escriu|manda)(?: un)?(?: missatge)? a (.+?) (?:que diu|dient|que|:)\s*(.+)/);
    if (m) {
      const c = trobaContacte(m[1]); if (!c) return `No trobo ${m[1]} als teus contactes.`;
      const cos = text.replace(/^.*?(que diu|dient|que|:)\s*/i, '');
      await enviaMissatge(c.tel.replace(/\D/g, ''), cos); return `Fet, he enviat el missatge a ${c.nom}.`;
    }
    m = t.match(/^(?:truca|trucar|telefona|crida)(?: a| al| a la| a en| a l)?\s*(.+)/);
    if (m) { const c = trobaContacte(m[1]); if (!c) return `No trobo ${m[1]} als teus contactes.`; setTimeout(() => obre('telefon', { truca: c.tel, nom: c.nom }), 1500); return `Truco a ${c.nom}.`; }
    if (/posa (musica|una canco|alguna canco)|vull escoltar musica/.test(t)) { setTimeout(() => { MehOS.reproductor.notes(CANCONS[Math.floor(Math.random() * CANCONS.length)]); }, 1200); return 'Ara mateix! Et poso una cançó.'; }
    if (/para (la )?musica|atura (la )?musica|silenci/.test(t)) { MehOS.reproductor.atura(); return 'Música aturada.'; }
    m = t.match(/(?:obre|obrir|engega|vull)(?: l| la| el| els| les)?\s*([a-z ]+)/);
    if (m) { const k = Object.keys(APPS_VEU).find(k => m[1].includes(k)); if (k) { setTimeout(() => obre(APPS_VEU[k]), 1200); return `Obro ${MehOS.app(APPS_VEU[k]).nom}.`; } }
    if (/quin es el meu numero|el meu numero/.test(t)) return pref.jo ? `El teu número és el ${pref.jo.num.split('').join(' ')}.` : 'Encara no tens número.';
    if (pref.llanaIA && navigator.gpu) { try { return await llanaIA(text); } catch (e) { console.error(e); } }
    return 'Ho sento, això encara no ho sé fer. Em pots demanar l’hora, el temps, una alarma, una nota, un càlcul, o que truqui a algú.';
  }
  // la Llana avançada: el mateix model que Tiramisú, dins del navegador
  let motorIA = null, carregantIA = null;
  async function llanaIA(text) {
    if (!motorIA) {
      carregantIA = carregantIA || (async () => {
        toast('La Llana s’està despertant… (la primera vegada triga una mica)');
        const { CreateWebWorkerMLCEngine } = await import('/tiramisu/vendor/web-llm.js');
        const w = new Worker('/tiramisu/treballador.js', { type: 'module' });
        let ultim = -1;
        motorIA = await CreateWebWorkerMLCEngine(w, 'gemma-2-2b-it-q4f16_1-MLC', { initProgressCallback: r => { const pc = Math.floor((r.progress || 0) * 10) * 10; if (pc !== ultim && pc < 100) { ultim = pc; toast(`La Llana s’està despertant… ${pc} %`); } } });
      })();
      await carregantIA;
    }
    const ara = new Date();
    const r = await motorIA.chat.completions.create({ max_tokens: 200, temperature: 0.6, messages: [{ role: 'user', content: `Ets la Llana, una cabra que parla i que fa d’assistent dins de Meh OS, el mòbil de /mehillana. Vius al bosc de fantasia amb en Meh, un gat-cabra. Ets filosòficament hiperactiva: t’encanta pensar en moltes preguntes alhora, però sense allargar-te. Cada matí comences fent pònting a les Maldives. Respon sempre en català, de manera breu (dues o tres frases), amable i clara, perquè la resposta es llegirà en veu alta. Avui és ${MehOS.fData.format(ara)} i són les ${MehOS.fHora.format(ara)}. Si no saps una cosa, digues-ho.\n\nPregunta: ${text}` }] });
    return (r.choices[0].message.content || '').replace(/[*#_`]/g, '').trim() || 'No sé què dir-te.';
  }
  const PERSONATGES = {
    llana: { nom: 'Llana', icona: 'icones/llana.png', fons: 'linear-gradient(#2a1d33,#0d0812)', cap: 'linear-gradient(#5c3566, #2a1533)', respon: t => llana(t),
      salutacio: () => `Hola${pref.jo ? ', ' + pref.jo.nom : ''}! Sóc la Llana. Què vols que faci?` },
    meh: { nom: 'Meh', icona: 'icones/meh.png', fons: 'linear-gradient(#3a2408,#120a02)', cap: 'linear-gradient(#ce5c00, #6b2f00)', respon: t => respostaMeh(t),
      salutacio: () => ['Meeeh! Míwing!', 'Meh! Meh meh! Llaneta?', 'Hòstima! Meh!'][Math.floor(Math.random() * 3)] },
  };
  function interficieLlana(cos, { trucada, qui = 'llana' } = {}) {
    const P = PERSONATGES[qui];
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    let rec = null, escoltant = false, viu = true;
    const fil = el('div', { class: 'fil' }), area = el('div', { class: 'desplaca', style: 'background:' + P.fons }, fil);
    const estat = el('p', { class: 'estat-llana', text: Rec ? 'Prem el micròfon i parla' : 'Escriu-me el que vulguis' });
    const cara = el('img', { src: P.icona, alt: '' });
    const posaCara = q => { if (qui === 'llana') cara.src = q === 'escolta' ? 'il/llana-escolta.webp' : q === 'pensa' ? 'il/llana-pensa.webp' : P.icona; };
    const afegeix = (qui, text) => { fil.append(el('div', { class: 'bombolla ' + (qui === 'jo' ? 'enviat' : 'rebut') }, text)); area.scrollTop = area.scrollHeight; };
    async function respon(text) {
      afegeix('jo', text); posaCara('pensa'); estat.textContent = qui === 'meh' ? 'En Meh pensa…' : 'La Llana pensa…';
      const r = await P.respon(text); if (!viu) return;
      afegeix(qui, r); posaCara(); estat.textContent = qui === 'meh' ? 'En Meh parla…' : 'La Llana parla…';
      parla(r, qui, () => { if (!viu) return; estat.textContent = Rec ? 'Prem el micròfon i parla' : 'Escriu-me el que vulguis'; if (trucada && Rec) escolta(); });
    }
    function escolta() {
      if (!Rec || escoltant) return;
      if (window.MehVeu) MehVeu.atura();
      rec = new Rec(); rec.lang = 'ca-ES'; rec.interimResults = true; rec.maxAlternatives = 1;
      let final = '';
      rec.onresult = e => { const r = e.results[e.results.length - 1]; estat.textContent = '«' + r[0].transcript + '»'; if (r.isFinal) final = r[0].transcript; };
      rec.onerror = e => { escoltant = false; boto.classList.remove('grava'); estat.textContent = e.error === 'not-allowed' ? 'Cal donar permís per fer servir el micròfon.' : 'No t’he sentit. Torna-ho a provar.'; };
      rec.onend = () => { escoltant = false; posaCara(); boto.classList.remove('grava'); if (final && viu) respon(final); };
      rec.start(); escoltant = true; posaCara('escolta'); boto.classList.add('grava'); estat.textContent = 'T’escolto…'; so(1200, 0.05, 'sine', 0.04);
    }
    const boto = el('button', { type: 'button', class: 'boto-micro', 'aria-label': 'Parla amb ' + (qui === 'meh' ? 'en Meh' : 'la Llana'), onclick: () => escoltant ? rec.stop() : escolta() }, el('img', { src: 'icones/gravadora.svg', alt: '' }));
    const camp = el('input', { class: 'camp', type: 'text', placeholder: 'O escriu-li aquí', 'aria-label': 'Escriu a ' + (qui === 'meh' ? 'en Meh' : 'la Llana') });
    camp.addEventListener('keydown', e => { if (e.key === 'Enter' && camp.value.trim()) { respon(camp.value.trim()); camp.value = ''; } });
    cos.append(el('div', { class: 'ple' },
      el('div', { class: 'cap-llana', style: 'background:' + P.cap }, cara, el('div', {}, el('b', { text: trucada ? P.nom + ' · en línia' : P.nom }), estat)),
      area, el('div', { class: 'barra-baix' }, camp, Rec ? boto : null, trucada ? el('button', { type: 'button', class: 'boto vermell', text: 'Penja', onclick: () => MehOS.tecla('penja') }) : null)));
    const salutacio = P.salutacio();
    afegeix(qui, salutacio); parla(salutacio, qui, () => { if (trucada && viu && Rec) escolta(); });
    setTimeout(() => (Rec ? boto : camp).focus(), 30);
    return { tanca() { viu = false; try { rec && rec.abort(); } catch (e) {} if (window.MehVeu) MehVeu.atura(); } };
  }
  registra({ id: 'llana', nom: 'Llana', icona: 'icones/llana.png', obre: cos => interficieLlana(cos) });

  /* ================= BOTIGA ================= */
  const BASIQUES = ['telefon', 'missatges', 'contactes', 'naan', 'ajustos', 'botiga'];
  registra({
    id: 'botiga', nom: 'Botiga', icona: 'icones/botiga.svg',
    obre(cos) {
      const pinta = () => {
        cos.innerHTML = '';
        const l = el('div', { class: 'llista' }, el('p', { class: 'separador', text: 'Totes les apps són gratuïtes i en català' }));
        const grups = [['Apps del telèfon', a => !a.mehillana && a.cat !== 'joc' && !['mehkart', 'detectiu', 'mehcorre', 'blocs', 'memoria', 'paraula', 'serp', 'pescamines', 'tresenratlla'].includes(a.id)], ['Jocs', a => a.cat === 'joc' || ['mehkart', 'detectiu', 'mehcorre', 'blocs', 'memoria', 'paraula', 'serp', 'pescamines', 'tresenratlla'].includes(a.id)], ['Eines de /mehillana', a => a.mehillana]];
        const totes = MehOS.apps().filter(a => !BASIQUES.includes(a.id));
        grups.forEach(([n, f]) => {
          l.append(el('p', { class: 'separador', text: n }));
          totes.filter(f).sort((a, b) => a.nom.localeCompare(b.nom, 'ca')).forEach(a => {
            const ins = MehOS.instal(a.id);
            const b = el('button', { type: 'button', class: 'boto ' + (ins ? '' : 'verd'), text: ins ? 'Desinstal·la' : 'Instal·la', onclick: e => { e.stopPropagation(); commuta(a, ins); } });
            const fl = fila({ icona: a.logo || a.icona, titol: a.nom, sub: (ins ? 'Instal·lada' : 'No instal·lada') + (a.desc ? ' · ' + a.desc : ''), onclick: () => ins ? obre(a.id) : commuta(a, ins) }); fl.append(b); l.append(fl);
          });
        });
        cos.append(l);
      };
      function commuta(a, ins) {
        pref.tretes = (pref.tretes || []).filter(x => x !== a.id); pref.posades = (pref.posades || []).filter(x => x !== a.id);
        if (a.extra && !ins) pref.posades.push(a.id);
        if (ins) { if (!a.extra) pref.tretes.push(a.id); toast(`${a.nom} s’ha desinstal·lat.`); } else { so(1200, .1, 'triangle', .05); toast(`${a.nom} s’ha instal·lat. És al calaix.`); }
        desa(); MehOS.pintaCalaix(); MehOS.pintaInici(); pinta();
      }
      pinta(); setTimeout(() => { const f = cos.querySelector('.fila'); if (f) f.focus(); }, 30);
    },
  });

  /* ================= TELÈFON ================= */
  const DTMF = { 1: [697, 1209], 2: [697, 1336], 3: [697, 1477], 4: [770, 1209], 5: [770, 1336], 6: [770, 1477], 7: [852, 1209], 8: [852, 1336], 9: [852, 1477], '*': [941, 1209], 0: [941, 1336], '#': [941, 1477] };
  const URGENCIES = ['112', '061', '091', '092', '080', '085', '088', '062', '016', '024', '900202010'];
  const ICONA_TRUCA = '<svg viewBox="0 0 24 24"><path d="M6.6 3.5c.8-.4 1.7 0 2.1.8l1.4 2.9c.4.8.1 1.7-.5 2.2L8.3 10.4a11 11 0 005.3 5.3l1-1.3c.5-.6 1.4-.9 2.2-.5l2.9 1.4c.8.4 1.2 1.3.8 2.1l-.9 2.1c-.5 1-1.7 1.6-2.9 1.3C10.3 19.4 4.6 13.7 3.2 7.3c-.3-1.2.3-2.4 1.3-2.9z" fill="currentColor"/></svg>';
  registra({
    id: 'telefon', nom: 'Telèfon', dinsNaan: true, icona: 'icones/telefon.svg',
    obre(cos, args) {
      let numero = '', sessio = null;
      const pant = el('span'), pinta = () => { pant.textContent = MehOS.formataNum(numero) || numero; };
      const marca = d => { numero = (numero + d).slice(0, 18); pinta(); const f = DTMF[d]; if (f) { so(f[0], 0.15, 'sine', 0.05); so(f[1], 0.15, 'sine', 0.05); } };
      const registraTrucada = (num, tipus, durada) => { pref.registre.unshift({ num, nom: MehOS.nomDe(num), quan: Date.now(), durada, tipus, vista: true }); pref.registre = pref.registre.slice(0, 80); desa(); };

      /* pantalla de trucada en curs */
      function pantallaTrucada(num, nom, estatInicial) {
        const estat = el('p', { class: 'estat', text: estatInicial }), nota = el('p', { class: 'nota' }), botons = el('div', { class: 'fila-botons' });
        cos.innerHTML = '';
        cos.append(el('div', { class: 'trucada' }, el('span', { class: 'avatar gran', text: (nom || '?').charAt(0).toUpperCase() }), el('p', { class: 'qui', text: nom }), el('p', { text: MehOS.formataNum(num), style: 'margin:0;color:#aaa' }), estat, nota, botons));
        return { estat, nota, botons };
      }
      /* trucada de veritat: en directe amb WebRTC (veu o vídeo). Si la connexió directa no surt, la veu va a trossos */
      function trucadaReal(num, entrant, opcions = {}) {
        const video = entrant ? !!entrant.video : !!opcions.video;
        const nom = MehOS.nomDe(num), callId = entrant ? entrant.callId : Math.random().toString(36).slice(2, 12);
        const ui = pantallaTrucada(num, nom, entrant ? 'S’està connectant…' : video ? tn('Videotrucada: s’està trucant…') : tn('S’està trucant…'));
        let connectada = false, directa = false, inici = 0, flux = null, rec = null, silenciat = false, senseCamera = false, cua = [], sonant = null, seq = 0, acabada = false, ringT = null, toT = null, cronoT = null, limit = null, pc = null, ofertaPendent = null, rescat = null;
        MehOS.trucadaActiva = true;
        const remotAudio = el('audio', { autoplay: true }), remotVideo = el('video', { class: 'video-remot', autoplay: true, playsinline: true }), local = el('video', { class: 'video-local', autoplay: true, playsinline: true, muted: true });
        if (video) { cos.querySelector('.trucada').classList.add('amb-video'); cos.querySelector('.trucada').prepend(remotVideo, local); }
        cos.append(remotAudio);
        const silenci = el('button', { type: 'button', class: 'boto', text: tn('Silencia'), onclick: () => { silenciat = !silenciat; silenci.textContent = silenciat ? tn('Activa el micro') : tn('Silencia'); if (flux) flux.getAudioTracks().forEach(t => { t.enabled = !silenciat; }); } });
        const camera = el('button', { type: 'button', class: 'boto', text: tn('Amaga la càmera'), onclick: () => { senseCamera = !senseCamera; camera.textContent = senseCamera ? tn('Mostra la càmera') : tn('Amaga la càmera'); if (flux) flux.getVideoTracks().forEach(t => { t.enabled = !senseCamera; }); } });
        ui.botons.append(silenci, video ? camera : null, el('button', { type: 'button', class: 'boto vermell', text: tn('Penja'), onclick: () => penja(true) }));
        silenci.hidden = true; camera.hidden = true;
        const treu = MehOS.escoltaXarxa(e => {
          if (e.tipus !== 'trucada' || String(e.ev.de) !== String(num).replace(/\D/g, '') || e.ev.callId !== callId) return;
          const a = e.ev.accio;
          if (a === 'accepta' && !connectada) connecta();
          if (a === 'rebutja') { ui.estat.textContent = 'Ha rebutjat la trucada'; acaba(false, 2000); }
          if (a === 'penja') { ui.estat.textContent = 'Ha penjat'; acaba(false, 1500); }
          if (a === 'sdp') repSdp(e.ev);
          if (a === 'veu' && e.ev.audio && !directa) { cua.push(e.ev.audio); toca(); }
        });
        function toca() {
          if (sonant || !cua.length) return;
          sonant = new Audio(cua.shift()); sonant.onended = sonant.onerror = () => { sonant = null; toca(); };
          sonant.play().catch(() => { sonant = null; });
        }
        const recull = () => new Promise(ok => { if (pc.iceGatheringState === 'complete') return ok(); const t = setTimeout(ok, 3500); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } }); });
        function creaPc() {
          pc = new RTCPeerConnection({ iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }, { urls: 'stun:stun.cloudflare.com:3478' }] });
          flux.getTracks().forEach(t => pc.addTrack(t, flux));
          pc.ontrack = e => { const s = e.streams[0]; remotAudio.srcObject = s; if (video) remotVideo.srcObject = s; remotAudio.play().catch(() => {}); };
          pc.onconnectionstatechange = () => {
            if (pc.connectionState === 'connected' && !directa) { directa = true; clearTimeout(rescat); aturaTrossos(); ui.nota.textContent = video ? tn('Videotrucada en directe, xifrada.') : tn('En directe, xifrada de punta a punta.'); so(988, .06, 'sine', .04); }
            if ((pc.connectionState === 'failed' || pc.connectionState === 'disconnected') && !acabada) { directa = false; comencaTrossos(); }
          };
        }
        async function repSdp(ev) {
          if (!pc) { ofertaPendent = ev; return; }
          try {
            await pc.setRemoteDescription({ type: ev.tipusSdp, sdp: ev.sdp });
            if (ev.tipusSdp === 'offer') { await pc.setLocalDescription(await pc.createAnswer()); await recull(); X().trucada(num, 'sdp', { callId, tipusSdp: 'answer', sdp: pc.localDescription.sdp }); }
          } catch (e) { comencaTrossos(); }
        }
        let trossos = false;
        function aturaTrossos() { trossos = false; if (rec && rec.state === 'recording') try { rec.stop(); } catch (e) {} }
        function comencaTrossos() {
          if (trossos || acabada || directa) return; trossos = true;
          ui.nota.textContent = 'No s’ha pogut connectar en directe: la veu va a trossos de dos segons.';
          const tipus = tipusAudio(), af = new MediaStream(flux.getAudioTracks());
          const tros = () => {
            if (acabada || !trossos) return;
            const parts = []; rec = new MediaRecorder(af, tipus ? { mimeType: tipus, audioBitsPerSecond: 24000 } : {});
            rec.ondataavailable = e => e.data.size && parts.push(e.data);
            rec.onstop = async () => {
              if (!silenciat && parts.length && !acabada && trossos) { const d = await llegeixDataUrl(new Blob(parts, { type: rec.mimeType })); X().trucada(num, 'veu', { callId, audio: d, seq: seq++ }); }
              tros();
            };
            rec.start(); setTimeout(() => rec && rec.state === 'recording' && rec.stop(), 2000);
          };
          tros();
        }
        async function connecta() {
          connectada = true; clearInterval(ringT); clearInterval(toT); clearTimeout(limit);
          if (!navigator.mediaDevices) { penja(true); return; }
          try { flux = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true }, video: video ? { facingMode: 'user', width: { ideal: 640 } } : false }); }
          catch (e) { toast(video ? tn('Cal donar permís per fer servir la càmera i el micròfon.') : tn('Cal donar permís per fer servir el micròfon.')); penja(true); return; }
          if (video) local.srcObject = flux;
          inici = Date.now(); silenci.hidden = false; camera.hidden = !video; so(880, .08, 'sine', .04);
          ui.nota.textContent = 'S’està connectant en directe…';
          cronoT = setInterval(() => { const s = Math.floor((Date.now() - inici) / 1000); ui.estat.textContent = `En línia · ${dd(Math.floor(s / 60))}:${dd(s % 60)}`; }, 500);
          if (window.RTCPeerConnection) {
            creaPc();
            if (!entrant) { await pc.setLocalDescription(await pc.createOffer()); await recull(); X().trucada(num, 'sdp', { callId, tipusSdp: 'offer', sdp: pc.localDescription.sdp }); }
            else if (ofertaPendent) repSdp(ofertaPendent);
            rescat = setTimeout(() => { if (!directa) comencaTrossos(); }, 12000);
          } else comencaTrossos();
        }
        function acaba(enviaPenja, retard = 800) {
          if (acabada) return; acabada = true; MehOS.trucadaActiva = false; trossos = false;
          clearInterval(ringT); clearInterval(toT); clearInterval(cronoT); clearTimeout(limit); clearTimeout(rescat); treu();
          if (rec && rec.state === 'recording') try { rec.stop(); } catch (e) {}
          if (pc) try { pc.close(); } catch (e) {}
          if (flux) flux.getTracks().forEach(t => t.stop());
          if (sonant) sonant.pause();
          if (enviaPenja) X().trucada(num, 'penja', { callId });
          so(480, .25, 'sine', .05);
          const durada = connectada ? Math.round((Date.now() - inici) / 1000) : 0;
          registraTrucada(num, entrant ? 'entrant' : 'sortint', durada);
          sessio = null; setTimeout(() => { if (cos.isConnected) principal(); }, retard);
        }
        function penja(envia) { ui.estat.textContent = 'Trucada acabada'; acaba(envia); }
        if (entrant) { X().trucada(num, 'accepta', { callId }); connecta(); }
        else {
          const ring = () => X().trucada(num, 'ring', { callId, video }); ring(); ringT = setInterval(ring, 3000);
          so(425, 1.2, 'sine', .04); toT = setInterval(() => so(425, 1.2, 'sine', .04), 3000);
          limit = setTimeout(() => {
            if (connectada) return; clearInterval(ringT); clearInterval(toT); X().trucada(num, 'penja', { callId });
            ui.estat.textContent = 'No contesta'; ui.nota.textContent = 'Si vols, li pots deixar una nota de veu.';
            ui.botons.innerHTML = '';
            ui.botons.append(el('button', { type: 'button', class: 'boto verd', text: tn('Deixa una nota de veu'), onclick: () => { acaba(false, 0); obre('missatges', String(num).replace(/\D/g, '')); } }), el('button', { type: 'button', class: 'boto', text: tn('Tanca'), onclick: () => acaba(false, 0) }));
          }, 30000);
        }
        sessio = { penja: () => penja(true), acaba };
      }
      /* trucades als contactes especials */
      function trucadaSimulada(num, c) {
        const ui = pantallaTrucada(num, c.nom, tn('S’està trucant…')); let viu = true, inici = 0;
        ui.botons.append(el('button', { type: 'button', class: 'boto vermell', text: tn('Penja'), onclick: () => fi() }));
        so(425, 1.2, 'sine', .04);
        const t = setTimeout(() => {
          inici = Date.now(); ui.estat.textContent = 'En línia';
          parla('Benvingut a la bústia de veu. No tens cap missatge nou.', 'llana', () => viu && fi());
        }, 2500);
        function fi() { if (!viu) return; viu = false; clearTimeout(t); if (window.MehVeu) MehVeu.atura(); registraTrucada(num, 'sortint', inici ? Math.round((Date.now() - inici) / 1000) : 0); sessio = null; principal(); }
        sessio = { penja: fi, acaba: fi };
      }
      function trucadaLlana(num, qui = 'llana') {
        cos.innerHTML = ''; const inici = Date.now(); MehOS.trucadaActiva = true;
        const ll = interficieLlana(cos, { trucada: true, qui });
        const fi = () => { ll.tanca(); MehOS.trucadaActiva = false; registraTrucada(num, 'sortint', Math.round((Date.now() - inici) / 1000)); sessio = null; principal(); };
        sessio = { penja: fi, acaba: fi };
      }
      function truca(num, opc = {}) {
        num = String(num || '').trim(); const net = num.replace(/[^\d*#]/g, '');
        if (!net) return toast(tn('Escriu un número.'));
        if (URGENCIES.includes(net)) return dialeg({ titol: tn('Trucada d’emergència'), icona: 'icones/info.svg', text: tn('Meh OS no pot trucar a números d’emergència. En una emergència, truca al 112 des d’un telèfon de veritat.') });
        const c = MehOS.perTel(net);
        if (c && c.bot === 'llana') return trucadaLlana(net, 'llana');
        if (c && c.bot === 'meh') return trucadaLlana(net, 'meh');
        if (c && c.bot) return trucadaSimulada(net, c);
        if (!/^\d{7}$/.test(net)) return dialeg({ titol: tn('Número no vàlid'), icona: 'icones/info.svg', text: tn('Els números de Meh OS tenen 7 xifres, perquè no es confonguin amb els números de telèfon normals. També pots trucar al 100 (la Llana), al 101 (en Meh) o al 123 (la bústia de veu).') });
        if (pref.jo && net === pref.jo.num) return toast(tn('No et pots trucar a tu mateix.'));
        if (!enLinia()) return dialeg({ titol: tn('Sense connexió'), icona: 'icones/info.svg', text: pref.avio ? tn('Tens el mode avió activat. Desactiva’l des del giny de control de la pantalla d’inici.') : tn('Ara no hi ha connexió amb la xarxa. Torna-ho a provar d’aquí a uns segons.') });
        toast(tn('Buscant el número…')); X().existeix(net).then(si => si ? trucadaReal(net, null, opc) : dialeg({ titol: tn('No trobo aquest número'), icona: 'icones/info.svg', imatge: X().estat() !== 'connectat' ? 'il/sense-connexio.webp' : 'il/no-trobat.webp', text: X().estat() !== 'connectat' ? tn('Ara mateix aquest telèfon no té connexió amb la xarxa de Meh OS. Espera uns segons i torna-ho a provar.') : tn('No he trobat cap telèfon amb aquest número. Comprova que estigui ben escrit i que l’altre telèfon hagi obert Meh OS almenys una vegada amb connexió.') }));
      }
      function principal() {
        cos.innerHTML = '';
        pestanyes(cos, [['marcador', tn('Telèfon'), 'icones/telefon.svg'], ['registre', tn('Registre'), 'icones/rellotge.svg']], (id, area) => {
          if (id === 'marcador') {
            const teclat = el('div', { class: 'teclat' });
            [['1', ''], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ'], ['*', ''], ['0', '+'], ['#', '']].forEach(([d, l]) =>
              teclat.append(el('button', { type: 'button', 'aria-label': d, onclick: () => marca(d) }, d, el('small', { text: l || ' ' }))));
            area.style.display = 'flex';
            area.append(el('div', { class: 'marcador' },
              el('div', { class: 'numero' }, pant, el('button', { type: 'button', 'aria-label': tn('Esborra'), text: '⌫', onclick: () => { numero = numero.slice(0, -1); pinta(); } })),
              teclat, el('button', { type: 'button', class: 'boto-trucar', onclick: () => truca(numero), html: ICONA_TRUCA + ' ' + tn('Truca') })));
            pinta(); setTimeout(() => teclat.querySelector('button').focus(), 30);
          } else {
            area.style.display = '';
            if (id === 'registre') {
              pref.registre.forEach(r => { r.vista = true; }); desa(); MehOS.pintaInici();
              if (!pref.registre.length) area.append(el('p', { class: 'buit', text: tn('Encara no hi ha cap trucada.') }));
              const ic = { sortint: '↗', entrant: '↙', perduda: '✕' };
              pref.registre.forEach(r => area.append(fila({ av: r.nom || '#', titol: `${ic[r.tipus] || ''} ${r.nom || MehOS.formataNum(r.num)}`, sub: `${{ sortint: tn('Sortint'), entrant: tn('Entrant'), perduda: tn('Perduda') }[r.tipus] || ''} · ${r.durada ? `${Math.floor(r.durada / 60)} min ${r.durada % 60} s` : 'sense resposta'}`, extra: quanCurt(r.quan), onclick: () => truca(r.num) })));
            } else {
              [...pref.contactes].sort((a, b) => a.nom.localeCompare(b.nom, 'ca')).filter(c => c.tel).forEach(c => area.append(fila({ av: c.nom, titol: c.nom, sub: MehOS.formataNum(c.tel), onclick: () => truca(c.tel) })));
            }
            setTimeout(() => { const f = area.querySelector('button'); if (f) f.focus(); }, 30);
          }
        }).tria(args === 'registre' ? 'registre' : 'marcador');
      }
      principal();
      if (args && args.truca) truca(args.truca, { video: args.video });
      if (args && args.entrant) trucadaReal(args.entrant.de, args.entrant);
      return {
        rep(a) { if (a && a.truca && !sessio) truca(a.truca, { video: a.video }); if (a && a.entrant && !sessio) trucadaReal(a.entrant.de, a.entrant); if (a === 'registre' && !sessio) principal(); },
        penja: () => { if (sessio) { sessio.penja(); return true; } return false; },
        trucada: () => { if (!sessio && numero) { truca(numero); return true; } return false; },
        enrere: () => !!sessio,
        tecla(e) { if (sessio) return false; if (/^[\d*#]$/.test(e.key)) { marca(e.key); return true; } if (e.key === 'Backspace') { numero = numero.slice(0, -1); pinta(); return true; } if (e.key === 'Enter' && numero) { truca(numero); return true; } return false; },
        tanca() { if (sessio) sessio.acaba(true); },
        menu: () => [[tn('Contacte nou'), 'icones/afegeix.svg', () => obre('contactes', { nou: numero })], [tn('Esborra el registre'), 'icones/esborra.svg', async () => { if (await confirma(tn('Registre de trucades'), tn('Vols esborrar el registre de trucades?'), tn('Esborra'))) { pref.registre = []; desa(); principal(); } }]],
      };
    },
  });

  /* ================= CONTACTES ================= */
  async function comparteixNumero() {
    if (!pref.jo) return;
    const op = [[tn('Copia el número'), 'num'], ...(navigator.share ? [[tn('Comparteix…'), 'share']] : [])];
    const v = await dialeg({ titol: tn('El meu número'), icona: 'icones/contactes.svg', text: `${pref.jo.nom} · ${MehOS.formataNum(pref.jo.num)}\nDes d’un altre Meh OS et poden trucar i escriure a aquest número. Tot va xifrat de punta a punta.`, opcions: op });
    const text = `El meu número de Meh OS és el ${MehOS.formataNum(pref.jo.num)}. Obre https://mehillana.github.io/mehillana/os/ per trucar-me o escriure’m.`;
    try {
      if (v === 'num') { await navigator.clipboard.writeText(pref.jo.num); toast(tn('Número copiat.')); }
      if (v === 'share') await navigator.share({ title: tn('El meu número de Meh OS'), text });
    } catch (e) { if (v) toast(tn('No s’ha pogut copiar.')); }
  }
  async function codiSeguretat(c) {
    const codi = await X().codiSeguretat(c.tel);
    if (!codi) return dialeg({ titol: tn('Codi de seguretat'), icona: 'icones/bloqueja.svg', text: `Encara no has parlat mai amb ${c.nom}. El codi apareixerà quan us hàgiu escrit o trucat.` });
    const v = await dialeg({ titol: tn('Codi de seguretat'), icona: 'icones/bloqueja.svg', text: `${codi}\n\nSi ${c.nom} veu el mateix codi al seu telèfon, ningú no s’ha posat entremig i parleu de manera segura. Compareu-lo en persona.`,
      opcions: [[c.verificat ? tn('Verificat ✓') : tn('Marca com a verificat'), 'si'], [tn('Ha canviat de telèfon: confia en la clau nova'), 'oblida']] });
    if (v === 'si') { c.verificat = true; desa(); toast(tn('Contacte verificat.')); }
    if (v === 'oblida' && await confirma(tn('Clau nova'), `Fes-ho només si saps segur que ${c.nom} ha canviat de telèfon o ha esborrat Meh OS.`, 'Confia en la clau nova')) { await X().oblidaClau(c.tel); c.verificat = false; desa(); toast(tn('La propera clau que arribi d’aquest número es farà servir.')); }
  }
  registra({
    id: 'contactes', nom: 'Contactes', dinsNaan: true, icona: 'icones/contactes.svg',
    obre(cos, args) {
      let fitxa = null;
      function llista() {
        fitxa = null; titol(tn('Contactes')); cos.innerHTML = '';
        const l = el('div', { class: 'llista' });
        if (pref.jo) l.append(fila({ av: pref.jo.nom, titol: `Jo · ${pref.jo.nom}`, sub: `El meu número: ${MehOS.formataNum(pref.jo.num)}`, onclick: comparteixNumero }));
        l.append(fila({ icona: 'icones/afegeix.svg', titol: tn('Contacte nou'), sub: tn('Afegeix algú amb el seu número de Meh OS'), onclick: () => edita() }));
        let lletra = '';
        [...pref.contactes].sort((a, b) => a.nom.localeCompare(b.nom, 'ca')).forEach(c => {
          const i = inicial(c.nom); if (i !== lletra) { lletra = i; l.append(el('p', { class: 'separador', text: i })); }
          l.append(fila({ av: c.nom, titol: c.nom, sub: MehOS.formataNum(c.tel || '') + (c.bot ? tn(' · de Meh OS') : ''), onclick: () => mostra(c.id) }));
        });
        cos.append(l); setTimeout(() => l.querySelector('button').focus(), 30);
      }
      function mostra(id) {
        const c = pref.contactes.find(x => x.id === id); if (!c) return llista();
        fitxa = id; titol(c.nom); cos.innerHTML = '';
        const l = el('div', { class: 'llista' },
          el('div', { style: 'display:flex;align-items:center;gap:14px;padding:16px;background:linear-gradient(#3a3a3a,#111)' }, el('span', { class: 'avatar', style: 'width:80px;height:80px;font-size:38px', text: inicial(c.nom) }), el('b', { text: c.nom, style: 'font-size:22px' })));
        if (c.tel) {
          l.append(fila({ icona: 'icones/telefon.svg', titol: `Truca al ${MehOS.formataNum(c.tel)}`, sub: c.bot ? tn('Contacte de Meh OS') : tn('Trucada per internet'), onclick: () => obre('telefon', { truca: c.tel }) }));
          l.append(fila({ icona: 'icones/missatges.svg', titol: tn('Envia un missatge'), onclick: () => obre('missatges', c.tel.replace(/\D/g, '')) }));
          if (!c.bot) l.append(fila({ icona: 'icones/camera.svg', titol: tn('Videotrucada'), sub: tn('En directe, xifrada'), onclick: () => obre('telefon', { truca: c.tel, video: true }) }));
        }
        if (c.tel && !c.bot) l.append(fila({ icona: 'icones/bloqueja.svg', titol: tn('Codi de seguretat'), sub: c.verificat ? tn('Verificat en persona ✓') : tn('Compara’l en persona per estar-ne segur'), onclick: () => codiSeguretat(c) }));
        if (c.correu) l.append(fila({ icona: 'icones/navegador.svg', titol: c.correu, sub: tn('Correu electrònic'), onclick: () => { location.href = 'mailto:' + c.correu; } }));
        if (!c.bot) l.append(fila({ icona: 'icones/notes.svg', titol: tn('Edita el contacte'), onclick: () => edita(c) }), fila({ icona: 'icones/esborra.svg', titol: tn('Esborra el contacte'), onclick: () => esborra(c) }));
        cos.append(l); setTimeout(() => l.querySelector('button').focus(), 30);
      }
      async function edita(c, tel) {
        const r = await dialeg({ titol: c ? tn('Edita el contacte') : tn('Contacte nou'), icona: 'icones/contactes.svg', camps: [
          { nom: 'nom', etiqueta: tn('Nom'), valor: c ? c.nom : '' }, { nom: 'tel', etiqueta: tn('Número de Meh OS (7 xifres)'), tipus: 'tel', inputmode: 'tel', valor: c ? c.tel : (tel || '') }, { nom: 'correu', etiqueta: tn('Correu electrònic (opcional)'), tipus: 'email', valor: c ? c.correu : '' }], botons: [[tn('Desa'), true], [tn('Cancel·la'), null]] });
        if (!r) return;
        const v = { nom: r.valors.nom.trim(), tel: r.valors.tel.replace(/\D/g, ''), correu: r.valors.correu.trim() };
        if (!v.nom) return toast(tn('El contacte necessita un nom.'));
        if (v.tel && v.tel.length !== 7 && v.tel.length !== 3) toast(tn('Compte: els números de Meh OS tenen 7 xifres.'));
        if (c) Object.assign(c, v); else { c = { id: Date.now(), ...v }; pref.contactes.push(c); }
        desa(); toast(tn('Contacte desat.')); mostra(c.id);
      }
      async function esborra(c) {
        if (!await confirma(tn('Esborra el contacte'), `Vols esborrar ${c.nom}?`, tn('Esborra'))) return;
        const i = pref.contactes.indexOf(c); if (i >= 0) pref.contactes.splice(i, 1); desa(); llista();
      }
      if (args && args.nou != null) { llista(); edita(null, args.nou); } else llista();
      return { enrere() { if (fitxa) { llista(); return true; } return false; }, menu: () => [[tn('Contacte nou'), 'icones/afegeix.svg', () => edita()], [tn('El meu número'), 'icones/contactes.svg', comparteixNumero]] };
    },
  });

  /* ================= MISSATGES ================= */
  // en Meh és un gat-cabra que només diu set coses: meh, llaneta, míwing, pa de pessic, crep, lasanya amb tomata i hòstima
  const MEH = [
    [/hola|bon dia|bona tarda|bona nit|\bei\b|\bep\b/, ['Meh! Meh meh!', 'Míwing! Meh!', 'Meeeh! Llaneta?']],
    [/llana/, ['Llaneta! Llaneta, llaneta!', 'Meh… llaneta. Míwing.']],
    [/menjar|gana|menges|dinar|sopar|esmorzar|berenar/, ['Lasanya amb tomata! Lasanya amb tomata!', 'Crep. Crep, crep. Pa de pessic!', 'Pa de pessic… meeeh.']],
    [/kebab/, ['Hòstima! Hòstima, meh!', 'Meh… hòstima. Míwing.']],
    [/t estimo|ets maco|m agrades|carinyo/, ['Míwing! Míwing, míwing!', 'Meeeh… pa de pessic.']],
    [/trist|malament|plorar|enfadat/, ['Meh… míwing. Llaneta?', 'Meeeh. Pa de pessic?']],
    [/adeu|a reveure|fins aviat/, ['Meh! Míwing!', 'Meeeh…']],
    [/graci/, ['Míwing!', 'Meh meh!']],
    [/acudit|riure|broma/, ['Hòstima! Meh meh meh!', 'Crep! Hòstima! Meeeh!']],
  ];
  const MEH_RES = ['Meh.', 'Meh?', 'Meeeh!', 'Llaneta!', 'Míwing.', 'Pa de pessic.', 'Crep!', 'Lasanya amb tomata.', 'Hòstima!', 'Meh… crep?', 'Míwing, meh, meh.'];
  function respostaMeh(text) {
    const t = normal(text || ''); const f = MEH.find(([re]) => re.test(t)); const ll = f ? f[1] : MEH_RES;
    return ll[Math.floor(Math.random() * ll.length)];
  }
  async function enviaMissatge(k, text, audio, foto, mes = {}) {
    k = String(k); const c = pref.converses[k] || (pref.converses[k] = { msgs: [], noLlegits: 0 });
    const audioId = audio ? await MehOS.desaAudio(audio.data) : null, fotoId = foto ? await MehOS.desaAudio(foto) : null;
    const m = { id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), de: 'jo', text, audio: audioId, foto: fotoId, durada: audio && audio.durada, quan: Date.now(), estat: 'enviant', ...mes };
    m.uid = m.id;
    c.msgs.push(m); c.msgs = c.msgs.slice(-150); desa();
    const bot = MehOS.perTel(k);
    const extra = { uid: m.id, ...(foto ? { foto } : {}), ...(mes.resposta ? { resposta: mes.resposta } : {}), ...(mes.enquesta ? { enquesta: { pregunta: mes.enquesta.pregunta, opcions: mes.enquesta.opcions } } : {}), ...(mes.llista ? { llista: mes.llista } : {}) };
    if (bot && bot.bot) {
      m.estat = 'enviat';
      setTimeout(async () => {
        const r = bot.bot === 'llana' ? (text ? await llana(text) : foto ? 'Quina foto més bonica! Però encara no sé mirar fotos.' : 'He rebut la teva nota de veu, però encara no les sé escoltar. Escriu-me o truca’m al 100.') : bot.bot === 'meh' ? (foto ? 'Hòstima! Míwing!' : respostaMeh(text || '')) : 'Aquest número només rep trucades.';
        c.msgs.push({ id: 'b' + Date.now(), de: 'ell', text: r, quan: Date.now() });
        if (MehOS.filActiu !== k) { c.noLlegits = (c.noLlegits || 0) + 1; notifica({ titol: bot.nom, text: r, icona: 'icones/missatges.svg', app: 'missatges', args: k }); } else so(988, 0.1, 'sine', 0.05);
        desa(); avisaFil();
      }, 1200 + Math.random() * 1500);
      desa(); avisaFil(); return m;
    }
    // un grup: s'envia a cada membre per separat, xifrat per a cadascun
    const destins = c.grup ? c.grup.membres.filter(n => n !== pref.jo.num) : [k];
    if (c.grup) extra.grup = { id: k.slice(5), nom: c.grup.nom, membres: c.grup.membres };
    const pendent = d => pref.pendents.push({ k: d, id: m.id, conv: k, text, audio: audioId, durada: m.durada, extra });
    if (!enLinia()) { destins.forEach(pendent); m.estat = 'pendent'; toast(tn('Sense connexió: s’enviarà quan hi hagi xarxa.')); desa(); avisaFil(); return m; }
    let bons = 0, senseClau = false;
    for (const d of destins) {
      const id = await X().missatge(d, text, audio, extra);
      if (id && id !== 'sense-clau') { bons++; if (!c.grup) m.idXarxa = id; }
      else { if (id === 'sense-clau') senseClau = true; pendent(d); }
    }
    m.estat = bons === destins.length ? 'enviat' : 'pendent';
    if (senseClau) toast(c.grup ? tn('Algú del grup encara no s’ha connectat mai a Meh OS: li arribarà quan es connecti.') : tn('Aquest número encara no s’ha connectat mai a Meh OS. S’enviarà quan es connecti.'));
    desa(); avisaFil(); return m;
  }
  MehOS.enviaMissatge = (k, text, audio, foto, mes) => enviaMissatge(k, text, audio, foto, mes);
  // reaccions, edicions, vots...: s'apliquen aquí i s'envien a l'altra persona (o a tot el grup)
  function enviaNaan(k, cos_) {
    const c = pref.converses[k]; if (!c) return;
    if (MehOS.perTel(k) && MehOS.perTel(k).bot) return;
    const destins = c.grup ? c.grup.membres.filter(n => n !== pref.jo.num) : [k];
    if (!enLinia()) { toast(tn('Sense connexió: només ha canviat en aquest telèfon.')); return; }
    destins.forEach(d => X().senyal(d, { tipus: 'naan', grup: c.grup ? k.slice(5) : null, ...cos_ }));
  }
  const REACCIONS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];
  const EMOJIS = '😀 😂 🥰 😍 😎 🤔 😴 😭 😡 🥳 👍 👎 👏 🙏 💪 👋 ❤️ 💔 ✨ 🔥 🎉 🎂 🎄 🎁 ☀️ 🌧️ ❄️ 🌈 🐐 🐱 🐰 🦝 🧁 🍰 🥙 🍕 🍔 🍟 🍩 ☕ ⚽ 🎮 🎨 🎵 📚 🚗 ✈️ 🏠 ⏰ ✅ ❌ ❓'.split(' ');
  function redueixFoto(fitxer, max = 1024) {
    return new Promise((ok, ko) => {
      const img = new Image(); img.onload = () => {
        const e = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * e); c.height = Math.round(img.height * e); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(img.src); ok(c.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = ko; img.src = URL.createObjectURL(fitxer);
    });
  }
  let avisaFil = () => {};
  registra({
    id: 'missatges', nom: 'Missatges', dinsNaan: true, icona: 'icones/missatges.svg',
    obre(cos, args) {
      let actiu = null, rec = null, flux = null, sonant = null;
      const treu = MehOS.escoltaXarxa(e => { if (e.tipus === 'escriu' && actiu === e.k && pintaFil) { pintaFil(); setTimeout(() => actiu === e.k && pintaFil && pintaFil(), 5200); return; } if (e.tipus === 'missatge' || e.tipus === 'estat') { if (actiu) pintaFil && pintaFil(); else if (!actiu) llista(); } });
      let pintaFil = null;
      avisaFil = () => { if (actiu && pintaFil) pintaFil(); };
      function llista() {
        actiu = null; MehOS.filActiu = null; pintaFil = null; titol(tn('Missatges')); cos.innerHTML = '';
        const l = el('div', { class: 'llista' }, fila({ icona: 'icones/afegeix.svg', titol: tn('Missatge nou'), onclick: nou }), fila({ icona: 'icones/contactes.svg', titol: tn('Grup nou'), sub: tn('Escriu a diverses persones alhora'), onclick: grupNou }));
        const fils = Object.entries(pref.converses).filter(([, c]) => c.msgs && c.msgs.length).sort((a, b) => b[1].msgs.at(-1).quan - a[1].msgs.at(-1).quan);
        if (!fils.length) l.append(el('img', { src: 'il/missatges-buit.webp', alt: '', class: 'il-buit' }), el('p', { class: 'buit', text: tn('No tens cap conversa. Escriu a la Llana (100) per provar-ho, o a algú que tingui Meh OS amb el seu número.') }));
        fils.forEach(([k, c]) => { const ult = c.msgs.at(-1); l.append(fila({ av: MehOS.nomDe(k), titol: MehOS.nomDe(k) + (c.noLlegits ? ` (${c.noLlegits})` : ''), sub: (ult.text || (ult.foto ? tn('📷 Foto') : tn('🎤 Nota de veu'))), extra: quanCurt(ult.quan), onclick: () => fil(k) })); });
        cos.append(l); setTimeout(() => l.querySelector('button').focus(), 30);
      }
      function mostraFoto(id) {
        MehOS.db.agafa('adjunts', id).then(a => { if (!a) return; const v = el('div', { class: 'visor', role: 'dialog', 'aria-label': tn('Foto'), onclick: () => v.remove() }, el('div', { class: 'imatge' }, el('img', { src: a.data, alt: tn('Foto') }))); cos.append(v); });
      }
      async function grupNou() {
        const persones = pref.contactes.filter(c => c.tel && !c.bot && /^\d{7}$/.test(c.tel));
        if (!persones.length) return dialeg({ titol: tn('Grup nou'), icona: 'icones/missatges.svg', text: tn('Primer afegeix als contactes les persones que vulguis posar al grup (amb el seu número de Meh OS).') });
        const r = await dialeg({ titol: tn('Grup nou'), icona: 'icones/missatges.svg', camps: [{ nom: 'nom', etiqueta: tn('Nom del grup'), valor: 'Colla' }, { nom: 'qui', etiqueta: tn('Qui hi vols posar?'), tipus: 'checks', opcions: persones.map(c => [c.nom, c.tel]) }], botons: [[tn('Crea'), true], [tn('Cancel·la'), null]] });
        if (!r || !r.valors.qui.length) return;
        const id = Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(16).padStart(2, '0')).join('');
        pref.converses['grup:' + id] = { msgs: [], noLlegits: 0, nom: r.valors.nom.trim().slice(0, 40) || 'Grup', grup: { nom: r.valors.nom.trim().slice(0, 40) || 'Grup', membres: [pref.jo.num, ...r.valors.qui] } };
        desa(); fil('grup:' + id);
      }
      async function nou() {
        const r = await dialeg({ titol: tn('Missatge nou'), icona: 'icones/missatges.svg', camps: [{ nom: 'a', etiqueta: tn('Per a'), tipus: 'select', opcions: [...pref.contactes.filter(c => c.tel).map(c => [c.nom, c.tel.replace(/\D/g, '')]), [tn('Un altre número…'), 'altre']] }], botons: [[tn('Continua'), true], [tn('Cancel·la'), null]] });
        if (!r) return;
        if (r.valors.a === 'altre') { const n = await dialeg({ titol: tn('Número'), icona: 'icones/telefon.svg', camps: [{ nom: 'n', etiqueta: tn('Número de Meh OS (7 xifres)'), tipus: 'tel', inputmode: 'tel' }], botons: [[tn('Continua'), true], [tn('Cancel·la'), null]] }); const nn = n && n.valors.n.replace(/\D/g, ''); if (nn && nn.length === 7) fil(nn); else if (n) toast(tn('Els números de Meh OS tenen 7 xifres.')); }
        else fil(r.valors.a);
      }
      async function toca(id, boto) {
        if (sonant) { sonant.pause(); sonant = null; }
        const a = await MehOS.db.agafa('adjunts', id).catch(() => null); if (!a) return toast(tn('Aquesta nota de veu ja no hi és.'));
        sonant = new Audio(a.data); boto.textContent = '❚❚ S’està escoltant'; sonant.onended = () => { boto.textContent = tn('▶ Nota de veu'); sonant = null; }; sonant.play().catch(() => toast(tn('No s’ha pogut reproduir.')));
      }
      function fil(k) {
        k = String(k); actiu = k; MehOS.filActiu = k; titol(MehOS.nomDe(k));
        const c = pref.converses[k] || (pref.converses[k] = { msgs: [], noLlegits: 0 });
        c.noLlegits = 0; desa(); MehOS.pintaInici();
        pref.notifs = pref.notifs.filter(n => !(n.app === 'missatges' && String(n.args) === k)); MehOS.pintaNotif();
        cos.innerHTML = '';
        const caixa = el('div', { class: 'fil' }), area = el('div', { class: 'desplaca', style: 'background:#dfe6ee' }, caixa);
        const esPersona = /^\d{7}$/.test(k) && !MehOS.perTel(k)?.bot;
        if (esPersona && enLinia() && c.msgs.some(m => m.de === 'ell')) X().senyal(k, { tipus: 'llegit', ids: ['*'] });
        pintaFil = () => {
          titol(MehOS.nomDe(k) + (c.escriu && Date.now() - c.escriu < 5000 ? tn(' · escrivint…') : ''));
          caixa.innerHTML = '';
          if (c.grup) caixa.append(el('p', { class: 'avis-web', text: tn('Grup: ') + c.grup.membres.map(n => n === pref.jo.num ? 'tu' : MehOS.nomDe(n)).join(', ') }));
          const fixats = (c.fixats || []).map(u => c.msgs.find(x => (x.uid || x.id) === u)).filter(x => x && !x.esborrat);
          if (fixats.length) caixa.append(el('div', { class: 'naan-fixats' }, el('b', { text: '📌 ' + tn('Missatges fixats') }), ...fixats.map(x => el('button', { type: 'button', text: (x.text || (x.enquesta ? '📊 ' + x.enquesta.pregunta : x.llista ? '☑ ' + x.llista.titol : x.foto ? tn('📷 Foto') : tn('🎤 Nota de veu'))).slice(0, 80), onclick: () => { const d = caixa.querySelector(`[data-uid="${CSS.escape(x.uid || x.id)}"]`); if (d) { d.scrollIntoView({ block: 'center' }); d.classList.add('ressalta'); setTimeout(() => d.classList.remove('ressalta'), 1200); } } }))));
          c.msgs.forEach(m => {
            const uid = m.uid || m.id;
            const b = el('div', { class: 'bombolla ' + (m.de === 'jo' ? 'enviat' : 'rebut') + (m.esborrat ? ' esborrat' : ''), 'data-uid': uid, tabindex: '0' });
            if (m.autor) b.append(el('b', { class: 'autor', text: (c.noms && c.noms[m.autor]) || MehOS.nomDe(m.autor) }));
            if (m.esborrat) { b.append(el('i', { text: tn('S’ha esborrat aquest missatge') })); b.append(el('time', { text: quanCurt(m.quan) })); caixa.append(b); return; }
            if (m.resposta) b.append(el('div', { class: 'naan-cita' }, el('b', { text: m.resposta.autor === 'jo' ? tn('Tu') : m.resposta.autor ? MehOS.nomDe(m.resposta.autor) : '' }), el('span', { text: m.resposta.text || '…' })));
            if (m.foto) { const im = el('img', { class: 'foto-missatge', alt: tn('Foto'), onclick: () => mostraFoto(m.foto) }); MehOS.db.agafa('adjunts', m.foto).then(a => { if (a) im.src = a.data; }); b.append(im); }
            if (m.audio) b.append(el('button', { type: 'button', class: 'boto nota-veu', text: tn('▶ Nota de veu') + (m.durada ? ` (${m.durada} s)` : ''), onclick: e => toca(m.audio, e.currentTarget) }));
            if (m.text) b.append(m.text);
            if (m.enquesta) {
              const e = m.enquesta, vots = Object.values(e.vots || {}), total = vots.length, meu = (e.vots || {}).jo;
              b.append(el('div', { class: 'naan-enquesta' }, el('b', { text: '📊 ' + e.pregunta }), ...e.opcions.map((o, i) => {
                const n = vots.filter(v => v === i).length;
                return el('button', { type: 'button', class: 'naan-opcio' + (meu === i ? ' meva' : ''), style: `--pct:${total ? Math.round(n / total * 100) : 0}%`, onclick: ev => { ev.stopPropagation(); e.vots = e.vots || {}; if (e.vots.jo === i) delete e.vots.jo; else e.vots.jo = i; desa(); pintaFil(); enviaNaan(k, { accio: 'vota', ref: uid, opcio: e.vots.jo == null ? null : i }); } }, el('span', { text: o }), el('small', { text: `${n} ${n === 1 ? tn('vot') : tn('vots')}` }));
              })));
            }
            if (m.llista) {
              const ll = m.llista;
              b.append(el('div', { class: 'naan-llista' }, el('b', { text: '☑ ' + ll.titol }), ...ll.items.map((it, i) => {
                const cb = el('input', { type: 'checkbox', checked: !!it.fet, 'aria-label': it.t }); cb.onclick = ev => ev.stopPropagation();
                cb.onchange = () => { it.fet = cb.checked; desa(); pintaFil(); enviaNaan(k, { accio: 'marca', ref: uid, item: i, fet: it.fet }); };
                return el('label', { class: it.fet ? 'fet' : '' }, cb, el('span', { text: it.t }));
              }), el('button', { type: 'button', class: 'boto', text: '+ ' + tn('Afegeix'), onclick: async ev => { ev.stopPropagation(); const r = await dialeg({ titol: ll.titol, icona: 'icones/tasques.svg', camps: [{ nom: 't', etiqueta: tn('Afegeix') }], botons: [[tn('Afegeix'), true], [tn('Cancel·la'), null]] }); const t = r && r.valors.t.trim().slice(0, 80); if (!t || ll.items.length >= 30) return; ll.items.push({ t, fet: false }); desa(); pintaFil(); enviaNaan(k, { accio: 'afegeix', ref: uid, t }); } })));
            }
            const rs = Object.values(m.reaccions || {});
            if (rs.length) { const comptes = {}; rs.forEach(r => { comptes[r] = (comptes[r] || 0) + 1; }); b.append(el('div', { class: 'naan-reaccions' }, ...Object.entries(comptes).map(([r, n]) => el('span', { text: n > 1 ? `${r} ${n}` : r })))); }
            b.append(el('time', { class: m.estat === 'llegit' ? 'llegit' : null, text: quanCurt(m.quan) + (m.editat ? ' · ' + tn('editat') : '') + (m.de === 'jo' ? { enviat: ' ✓', llegit: ' ✓✓', pendent: ' · pendent', enviant: ' …' }[m.estat] || '' : '') }));
            b.addEventListener('contextmenu', ev => { ev.preventDefault(); opcions(m); });
            let pt = null; b.addEventListener('pointerdown', ev => { if (ev.target.closest('button, input, img')) return; pt = setTimeout(() => { pt = null; vibra(20); opcions(m); }, 550); });
            ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => b.addEventListener(t, () => { if (pt) { clearTimeout(pt); pt = null; } }));
            b.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); opcions(m); } });
            caixa.append(b);
          });
          area.scrollTop = area.scrollHeight;
        };
        let responent = null;
        const barraResp = el('div', { class: 'naan-responent', hidden: true });
        const posaResposta = m => {
          responent = m ? { id: m.uid || m.id, text: (m.text || (m.enquesta ? '📊 ' + m.enquesta.pregunta : m.llista ? '☑ ' + m.llista.titol : m.foto ? tn('📷 Foto') : tn('🎤 Nota de veu'))).slice(0, 200), autor: m.de === 'jo' ? pref.jo.num : (m.autor || k) } : null;
          barraResp.hidden = !m; barraResp.innerHTML = '';
          if (m) barraResp.append(el('span', {}, el('b', { text: tn('Responent a') + ' ' + (m.de === 'jo' ? tn('Tu') : (m.autor ? MehOS.nomDe(m.autor) : MehOS.nomDe(k))) }), el('small', { text: responent.text })), el('button', { type: 'button', class: 'boto', 'aria-label': tn('Cancel·la'), text: '✕', onclick: () => posaResposta(null) }));
          if (m) camp.focus();
        };
        async function opcions(m) {
          const uid = m.uid || m.id, meu = m.de === 'jo', fixat = (c.fixats || []).includes(uid);
          if (m.esborrat) { if (await confirma(tn('Esborra per a mi'), tn('Esborra per a mi') + '?', tn('Esborra'))) { c.msgs = c.msgs.filter(x => x !== m); desa(); pintaFil(); } return; }
          const op = [[tn('Respon'), 'respon'], [tn('Reacciona'), 'reacciona']];
          if (m.text) op.push([tn('Copia el text'), 'copia']);
          op.push([fixat ? tn('Desfixa') : tn('Fixa'), 'fixa']);
          if (meu && m.text && !m.enquesta && !m.llista) op.push([tn('Edita'), 'edita']);
          if (meu) op.push([tn('Esborra per a tothom'), 'tothom']);
          op.push([tn('Esborra per a mi'), 'mi']);
          const v = await dialeg({ titol: tn('Missatge'), icona: 'icones/missatges.svg', opcions: op });
          if (v === 'respon') posaResposta(m);
          if (v === 'reacciona') {
            const r = await dialeg({ titol: tn('Reacciona'), icona: 'icones/missatges.svg', opcions: [...REACCIONS.map(e => [e, e]), ...((m.reaccions || {}).jo ? [['✕', 'treu']] : [])] });
            if (!r) return; m.reaccions = m.reaccions || {}; if (r === 'treu') delete m.reaccions.jo; else m.reaccions.jo = r; desa(); pintaFil();
            enviaNaan(k, { accio: 'reacciona', ref: uid, emoji: r === 'treu' ? null : r });
          }
          if (v === 'copia') { try { await navigator.clipboard.writeText(m.text); toast(tn('Text copiat.')); } catch (e) { toast(tn('No s’ha pogut copiar.')); } }
          if (v === 'fixa') { c.fixats = fixat ? (c.fixats || []).filter(x => x !== uid) : [...(c.fixats || []), uid].slice(-5); desa(); pintaFil(); }
          if (v === 'edita') {
            const r = await dialeg({ titol: tn('Edita el missatge'), icona: 'icones/notes.svg', camps: [{ nom: 't', etiqueta: tn('Missatge'), valor: m.text }], botons: [[tn('Desa'), true], [tn('Cancel·la'), null]] });
            const t = r && r.valors.t.trim(); if (!t || t === m.text) return; m.text = t.slice(0, 4000); m.editat = true; desa(); pintaFil(); enviaNaan(k, { accio: 'edita', ref: uid, text: m.text });
          }
          if (v === 'tothom' && await confirma(tn('Esborra per a tothom'), tn('Vols esborrar aquest missatge per a tothom?'), tn('Esborra'))) {
            Object.assign(m, { esborrat: true, text: '', foto: null, audio: null, enquesta: null, llista: null, resposta: null, reaccions: {} }); desa(); pintaFil(); enviaNaan(k, { accio: 'esborra', ref: uid });
          }
          if (v === 'mi') { c.msgs = c.msgs.filter(x => x !== m); desa(); pintaFil(); }
        }
        async function adjunta() {
          const v = await dialeg({ titol: tn('Missatge'), icona: 'icones/afegeix.svg', opcions: [['📊 ' + tn('Enquesta'), 'enquesta'], ['☑ ' + tn('Llista compartida'), 'llista']] });
          if (v === 'enquesta') {
            const r = await dialeg({ titol: tn('Enquesta nova'), icona: 'icones/missatges.svg', camps: [{ nom: 'p', etiqueta: tn('Pregunta') }, { nom: 'o', etiqueta: tn('Opcions (una per línia)'), tipus: 'textarea' }], botons: [[tn('Envia'), true], [tn('Cancel·la'), null]] });
            if (!r) return; const p = r.valors.p.trim().slice(0, 200), o = r.valors.o.split('\n').map(x => x.trim().slice(0, 80)).filter(Boolean).slice(0, 10);
            if (!p || o.length < 2) return toast(tn('Calen una pregunta i dues opcions com a mínim.'));
            await enviaMissatge(k, '', null, null, { enquesta: { pregunta: p, opcions: o, vots: {} } });
          }
          if (v === 'llista') {
            const r = await dialeg({ titol: tn('Llista compartida nova'), icona: 'icones/tasques.svg', camps: [{ nom: 't', etiqueta: tn('Títol') }, { nom: 'i', etiqueta: tn('Coses de la llista (una per línia)'), tipus: 'textarea' }], botons: [[tn('Envia'), true], [tn('Cancel·la'), null]] });
            if (!r) return; const t = r.valors.t.trim().slice(0, 80), it = r.valors.i.split('\n').map(x => x.trim().slice(0, 80)).filter(Boolean).slice(0, 30);
            if (!t || !it.length) return toast(tn('Cal un títol i una cosa com a mínim.'));
            await enviaMissatge(k, '', null, null, { llista: { titol: t, items: it.map(x => ({ t: x, fet: false })) } });
          }
        }
        const camp = el('input', { class: 'camp', type: 'text', placeholder: tn('Escriu per redactar'), 'aria-label': tn('Missatge'), maxlength: 1000 });
        const envia = async () => { const t = camp.value.trim(); if (!t) return; camp.value = ''; so(1400, 0.05, 'sine', 0.04); const r = responent; posaResposta(null); await enviaMissatge(k, t, null, null, r ? { resposta: r } : {}); };
        camp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); envia(); } });
        let ultimEscriu = 0;
        camp.addEventListener('input', () => { if (esPersona && enLinia() && Date.now() - ultimEscriu > 3000) { ultimEscriu = Date.now(); X().senyal(k, { tipus: 'escriu' }); } });
        const inpFoto = el('input', { type: 'file', accept: 'image/*', hidden: true });
        inpFoto.onchange = async () => { const f = inpFoto.files[0]; inpFoto.value = ''; if (!f) return; try { const d = await redueixFoto(f); await enviaMissatge(k, camp.value.trim(), null, d); camp.value = ''; } catch (e) { toast(tn('No s’ha pogut llegir la foto.')); } };
        const bFoto = el('button', { type: 'button', class: 'boto', 'aria-label': tn('Envia una foto'), title: tn('Foto'), text: '📷', onclick: () => inpFoto.click() });
        const panell = el('div', { class: 'emojis', hidden: true });
        EMOJIS.forEach(e => panell.append(el('button', { type: 'button', text: e, 'aria-label': e, onclick: () => { camp.value += e; camp.focus(); } })));
        const bEmoji = el('button', { type: 'button', class: 'boto', 'aria-label': tn('Emojis'), title: tn('Emojis'), text: '😊', onclick: () => { panell.hidden = !panell.hidden; } });
        const micro = el('button', { type: 'button', class: 'boto', 'aria-label': tn('Grava una nota de veu'), title: tn('Nota de veu'), text: '🎤' });
        micro.onclick = async () => {
          if (rec) { rec.stop(); return; }
          flux = await demanaMicro(); if (!flux) return;
          const tipus = tipusAudio(), trossos = [], inici = Date.now();
          rec = new MediaRecorder(flux, tipus ? { mimeType: tipus, audioBitsPerSecond: 32000 } : {});
          rec.ondataavailable = e => e.data.size && trossos.push(e.data);
          rec.onstop = async () => {
            flux.getTracks().forEach(t => t.stop()); micro.textContent = '🎤'; micro.classList.remove('vermell'); camp.placeholder = tn('Escriu per redactar');
            const durada = Math.max(1, Math.round((Date.now() - inici) / 1000)), mime = rec.mimeType; rec = null;
            const blob = new Blob(trossos, { type: mime }); if (blob.size < 500) return;
            await enviaMissatge(k, '', { data: await llegeixDataUrl(blob), durada, tipus: mime });
          };
          rec.start(); micro.textContent = '■'; micro.classList.add('vermell'); camp.placeholder = 'S’està gravant… prem ■ per enviar';
          setTimeout(() => rec && rec.state === 'recording' && rec.stop(), 60000);
        };
        cos.append(el('div', { class: 'ple' }, area, panell, barraResp, el('div', { class: 'barra-baix' }, el('button', { type: 'button', class: 'boto', 'aria-label': tn('Enquesta') + ' / ' + tn('Llista compartida'), title: tn('Enquesta'), text: '＋', onclick: adjunta }), bEmoji, camp, bFoto, micro, el('button', { type: 'button', class: 'boto', text: tn('Envia'), onclick: envia }), inpFoto)));
        pintaFil(); setTimeout(() => camp.focus(), 30);
      }
      if (args != null) fil(args); else llista();
      return {
        rep: a => { if (a != null) fil(a); },
        tanca() { treu(); MehOS.filActiu = null; avisaFil = () => {}; if (rec) rec.stop(); if (sonant) sonant.pause(); },
        enrere() { if (actiu) { llista(); return true; } return false; },
        menu: () => actiu ? [
          ...(actiu.startsWith('grup:') ? [] : [[tn('Truca'), 'icones/telefon.svg', () => obre('telefon', { truca: actiu })]]),
          ...(!MehOS.perTel(actiu) && !actiu.startsWith('grup:') ? [[tn('Afegeix als contactes'), 'icones/afegeix.svg', () => obre('contactes', { nou: actiu })]] : []),
          [tn('Esborra la conversa'), 'icones/esborra.svg', async () => { if (await confirma(tn('Esborra la conversa'), tn('Vols esborrar tots els missatges d’aquesta conversa?'), tn('Esborra'))) { delete pref.converses[actiu]; desa(); llista(); } }]]
          : [[tn('Missatge nou'), 'icones/afegeix.svg', nou], [tn('Grup nou'), 'icones/contactes.svg', grupNou], [tn('El meu número'), 'icones/contactes.svg', comparteixNumero]],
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
    id: 'navegador', nom: 'Internet', icona: 'icones/navegador.svg',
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
        if (!items.length) { cos.append(el('img', { src: 'il/galeria-buida.webp', alt: '', class: 'il-buit' }), el('p', { class: 'buit', text: 'Encara no hi ha fotos. Fes-ne amb l’app Càmera.' })); return; }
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
  // melodies de domini públic. Cada nota: nom:durada (en temps)
  const N = { '-': 0 }; ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'].forEach((n, i) => { for (let o = 2; o <= 6; o++) N[n + o] = Math.round(440 * Math.pow(2, (i - 9) / 12 + (o - 4))); });
  const CANCONS = [
    ['Himne de l’alegria', 'Ludwig van Beethoven', 150, 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:.5 D4:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2 D4 D4 E4 C4 D4 E4:.5 F4:.5 E4 C4 D4 E4:.5 F4:.5 E4 D4 C4 D4 G3:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2'],
    ['Per a Elisa', 'Ludwig van Beethoven', 260, 'E5 D#5 E5 D#5 E5 B4 D5 C5 A4:2 -:1 C4 E4 A4 B4:2 -:1 E4 G#4 B4 C5:2 -:1 E4 E5 D#5 E5 D#5 E5 B4 D5 C5 A4:2 -:1 C4 E4 A4 B4:2 -:1 E4 C5 B4 A4:3'],
    ['Minuet en sol', 'Christian Petzold', 150, 'D5 G4:.5 A4:.5 B4:.5 C5:.5 D5 G4 G4 E5 C5:.5 D5:.5 E5:.5 F#5:.5 G5 G4 G4 C5 D5:.5 C5:.5 B4:.5 A4:.5 B4 C5:.5 B4:.5 A4:.5 G4:.5 F#4 G4:.5 A4:.5 B4:.5 G4:.5 A4:3'],
    ['Greensleeves', 'Popular anglesa', 170, 'A4 C5:2 D5 E5:1.5 F5:.5 E5 D5:2 B4 G4:1.5 A4:.5 B4 C5:2 A4 A4:1.5 G#4:.5 A4 B4:2 G#4 E4:2 A4 C5:2 D5 E5:1.5 F5:.5 E5 D5:2 B4 G4:1.5 A4:.5 B4 C5:1.5 B4:.5 A4 G#4:1.5 F#4:.5 G#4 A4:3'],
    ['Cançó de bressol', 'Johannes Brahms', 130, 'E4:.5 E4:.5 G4:2 E4:.5 E4:.5 G4:2 E4:.5 G4:.5 C5 B4:1.5 A4:.5 A4 G4 D4:.5 E4:.5 F4 D4 D4:.5 E4:.5 F4:2 D4:.5 F4:.5 B4:.5 A4:.5 G4 B4 C5:2'],
    ['Jingle Bells', 'James Lord Pierpont', 200, 'E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:.5 E4:4 F4 F4 F4:1.5 F4:.5 F4 E4 E4 E4:.5 E4:.5 E4 D4 D4 E4 D4:2 G4:2 E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:.5 E4:4 F4 F4 F4:1.5 F4:.5 F4 E4 E4 E4:.5 E4:.5 G4 G4 F4 D4 C4:4'],
    ['Moltes felicitats', 'Popular', 150, 'G4:.75 G4:.25 A4 G4 C5 B4:2 G4:.75 G4:.25 A4 G4 D5 C5:2 G4:.75 G4:.25 G5 E5 C5 B4 A4:2 F5:.75 F5:.25 E5 C5 D5 C5:2'],
    ['Germà Jaume', 'Popular', 140, 'C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4 F4 G4:2 G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 C4 G3 C4:2 C4 G3 C4:2'],
    ['Au clair de la lune', 'Popular francesa', 120, 'C4 C4 C4 D4 E4:2 D4:2 C4 E4 D4 D4 C4:4 C4 C4 C4 D4 E4:2 D4:2 C4 E4 D4 D4 C4:4 D4 D4 D4 D4 A3:2 A3:2 D4 C4 B3 A3 G3:4 C4 C4 C4 D4 E4:2 D4:2 C4 E4 D4 D4 C4:4'],
    ['La Marieta (Mary had a little lamb)', 'Popular', 140, 'E4 D4 C4 D4 E4 E4 E4:2 D4 D4 D4:2 E4 G4 G4:2 E4 D4 C4 D4 E4 E4 E4 E4 D4 D4 E4 D4 C4:4'],
    ['El pont de Londres', 'Popular anglesa', 140, 'G4:1.5 A4:.5 G4 F4 E4 F4 G4:2 D4 E4 F4:2 E4 F4 G4:2 G4:1.5 A4:.5 G4 F4 E4 F4 G4:2 D4:2 G4:2 E4 C4:3'],
    ['Quan els sants marxen', 'Espiritual tradicional', 170, 'C4 E4 F4 G4:4 -:1 C4 E4 F4 G4:4 -:1 C4 E4 F4 G4:2 E4:2 C4:2 E4:2 D4:4 -:1 E4 E4 D4 C4:3 C4 E4:2 G4:2 G4 F4:3 -:1 E4 F4 G4:2 E4:2 C4:2 D4:2 C4:4'],
    ['Cànon', 'Johann Pachelbel', 90, 'F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2 D5 C#5 B4 A4 G4 F#4 G4 E4 D4 F#4 A4 G4 F#4 D4 F#4 E4 D4 B3 D4 A4 G4 B4 A4 G4 F#4:4'],
    ['Marxa turca', 'Wolfgang Amadeus Mozart', 230, 'B4:.5 A4:.5 G#4:.5 A4:.5 C5:2 D5:.5 C5:.5 B4:.5 C5:.5 E5:2 F5:.5 E5:.5 D#5:.5 E5:.5 B5:.5 A5:.5 G#5:.5 A5:.5 B5:.5 A5:.5 G#5:.5 A5:.5 C6:2 A5 C6 B5 A5 G5 A5 B5 A5 G5 A5 B5 A5 G5 F#5 E5:2'],
    ['El Danubi blau', 'Johann Strauss fill', 180, 'D4 D4 F#4 A4 A4:2 A5 A5:2 F#5 F#5:2 D4 D4 F#4 A4 A4:2 A5 A5:2 G5 G5:2 C#4 C#4 E4 B4 B4:2 B5 B5:2 G5 G5:2 C#4 C#4 E4 B4 B4:2 B5 B5:2 F#5 F#5:2 D4 D4 F#4 A4 D5:2 D6 D6:2 A5 A5:2'],
    ['El matí', 'Edvard Grieg', 110, 'G5 E5 D5 C5 D5 E5 G5 E5 D5 C5 D5:.5 E5:.5 D5:.5 E5:.5 G5 E5 G5 A5 E5 A5 G5 E5 D5 C5:3'],
    ['La cucaracha', 'Popular mexicana', 190, 'C4:.5 C4:.5 C4:.5 F4:1.5 A4 C4:.5 C4:.5 C4:.5 F4:1.5 A4:2 F4 F4 E4 E4 D4 D4 C4:3 C4:.5 C4:.5 C4:.5 E4:1.5 G4 C4:.5 C4:.5 C4:.5 E4:1.5 G4:2 C5 D5 C5 A#4 A4 G4 F4:3'],
    ['Yankee Doodle', 'Popular nord-americana', 180, 'C4 C4 D4 E4 C4 E4 D4 G3 C4 C4 D4 E4 C4:2 B3:2 C4 C4 D4 E4 F4 E4 D4 C4 B3 G3 A3 B3 C4:2 C4:2'],
    ['Cançó de bressol d’en Meh', 'Meh OS (melodia original)', 110, 'G4 E4 G4 E4 G4 A4 G4:2 F4 D4 F4 D4 F4 G4 F4:2 E4 C4 E4 G4 C5:2 B4 A4 G4:4'],
    ['Habanera', 'Georges Bizet', 140, 'D5:1.5 C#5:.5 C5 C5 B4:1.5 A#4:.5 A4 G#4 G4:1.5 F#4:.5 F4 E4:3 D5:1.5 C#5:.5 C5 C5 B4:1.5 A#4:.5 A4 G#4 G4:1.5 F#4:.5 F4 E4:3'],
    ['Estrelleta, on ets?', 'Popular', 130, 'C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2 G4 G4 F4 F4 E4 E4 D4:2 G4 G4 F4 F4 E4 E4 D4:2 C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2'],
  ].map(([nom, autor, bpm, n]) => ({ nom, autor, bpm, notes: n.split(' ').map(x => { const [a, d] = x.split(':'); return [N[a] || 0, +(d || 1)]; }) }));
  registra({
    id: 'musica', nom: 'Música', icona: 'icones/musica.svg',
    obre(cos) {
      const R = MehOS.reproductor;
      const tNom = el('h2'), tAutor = el('p'), barra = el('i'), play = el('button', { type: 'button', 'aria-label': 'Reprodueix', text: '▶' });
      let llistaActual = [], idx = 0, raf = null, fitxers = [];
      const actual = () => llistaActual[idx];
      function toca(i) {
        idx = i; const it = actual(); if (!it) return;
        if (!pref.so && it.tipus === 'notes') toast('El so està desactivat. Activa’l al giny de control.');
        it.tipus === 'notes' ? R.notes(it.c, () => seguent(true)) : R.url(it.src, it.nom, () => seguent(true));
        pinta();
      }
      const seguent = auto => { if (!llistaActual.length) return; if (auto && llistaActual[idx] && llistaActual[idx].tipus === 'radio') return; toca((idx + 1) % llistaActual.length); };
      const anterior = () => { if (llistaActual.length) toca((idx + llistaActual.length - 1) % llistaActual.length); };
      play.onclick = () => { if (R.estat()) R.atura(); else if (actual()) toca(idx); else if (llistaActual.length) toca(0); };
      function pinta() {
        const e = R.estat(), it = actual();
        tNom.textContent = e ? e.titol : it ? it.nom : 'Tria una cançó'; tAutor.textContent = it ? it.autor || '' : '';
        play.textContent = e ? '■' : '▶'; play.setAttribute('aria-label', e ? 'Atura' : 'Reprodueix');
        cos.querySelectorAll('.fila[data-i]').forEach(f => { const on = e && llistaActual === f._llista && +f.dataset.i === idx; f.toggleAttribute('aria-current', !!on); });
      }
      const pr = () => { const e = R.estat(); barra.style.width = e && e.tipus === 'notes' ? Math.min(100, (performance.now() - e.inici) / 10 / e.durada) + '%' : e && R.audio.duration ? (R.audio.currentTime / R.audio.duration * 100) + '%' : e ? '100%' : '0'; raf = requestAnimationFrame(pr); };
      const treu = R.escolta(pinta);
      const cap = el('div', { class: 'reproductor' }, el('div', { class: 'caratula' }, el('img', { src: 'icones/musica.svg', alt: '' })), tNom, tAutor, el('div', { class: 'progres' }, barra),
        el('div', { class: 'controls-musica' }, el('button', { type: 'button', 'aria-label': 'Anterior', text: '⏮', onclick: anterior }), play, el('button', { type: 'button', 'aria-label': 'Següent', text: '⏭', onclick: () => seguent() })));
      const area = el('div', { class: 'desplaca' });
      const filaCanco = (llista, it, i) => { const f = fila({ icona: it.icona || 'icones/musica.svg', titol: it.nom, sub: it.autor, onclick: () => { llistaActual = llista; toca(i); } }); f.dataset.i = i; f._llista = llista; return f; };
      const pestanyes_ = el('div', { class: 'pestanyes', role: 'tablist' });
      const tria = id => {
        pestanyes_.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.id === id))); area.innerHTML = '';
        if (id === 'cancons') { const ll = CANCONS.map(c => ({ tipus: 'notes', c, nom: c.nom, autor: c.autor })); ll.forEach((it, i) => area.append(filaCanco(ll, it, i))); area.append(el('p', { class: 'buit', style: 'padding:12px', text: 'Melodies de domini públic (i una d’en Meh), tocades pel mateix telèfon.' })); if (!llistaActual.length) llistaActual = ll; }
        if (id === 'fitxers') {
          const inp = el('input', { type: 'file', accept: 'audio/*', multiple: true, hidden: true });
          inp.onchange = () => { [...inp.files].forEach(f => fitxers.push({ tipus: 'fitxer', src: URL.createObjectURL(f), nom: f.name.replace(/\.[^.]+$/, ''), autor: 'Fitxer de l’aparell' })); tria('fitxers'); };
          area.append(fila({ icona: 'icones/afegeix.svg', titol: 'Afegeix música de l’aparell', sub: 'Tria cançons (MP3, OGG, M4A…) per escoltar-les aquí', onclick: () => inp.click() }), inp);
          if (!fitxers.length) area.append(el('p', { class: 'buit', text: 'Les cançons que triïs només s’escolten mentre tinguis Meh OS obert: no es copien enlloc.' }));
          fitxers.forEach((it, i) => area.append(filaCanco(fitxers, it, i)));
        }
        if (id === 'radio') {
          area.append(el('div', { class: 'carregant', style: 'position:relative;height:160px' }, el('span', { text: 'S’estan buscant emissores en català…' })));
          fetch('https://all.api.radio-browser.info/json/stations/search?language=catalan&order=votes&reverse=true&limit=60&hidebroken=true')
            .then(r => r.json()).then(ll => {
              area.innerHTML = '';
              const bones = ll.filter(s => (s.url_resolved || '').startsWith('https://')).filter((s, i, a) => a.findIndex(x => x.name.trim() === s.name.trim()) === i).slice(0, 30)
                .map(s => ({ tipus: 'radio', src: s.url_resolved, nom: s.name.trim(), autor: [s.state, s.country].filter(Boolean).join(' · ') || 'Ràdio', icona: 'icones/radio.svg' }));
              if (!bones.length) area.append(el('p', { class: 'buit', text: 'No s’ha trobat cap emissora.' }));
              bones.forEach((it, i) => area.append(filaCanco(bones, it, i)));
              area.append(el('p', { class: 'avis-web', html: 'Emissores: <a href="https://www.radio-browser.info/" target="_blank" rel="noopener">Radio Browser</a>, un directori lliure.' }));
              pinta();
            }).catch(() => { area.innerHTML = ''; area.append(el('p', { class: 'buit', text: 'No s’ha pogut carregar la llista de ràdios. Comprova la connexió.' })); });
        }
        pinta();
      };
      [['cancons', 'Cançons', 'icones/musica.svg'], ['fitxers', 'Els meus fitxers', 'icones/carpeta.svg'], ['radio', 'Ràdio', 'icones/radio.svg']].forEach(([id, n, ic]) => pestanyes_.append(el('button', { type: 'button', role: 'tab', 'data-id': id, onclick: () => { clic(); tria(id); } }, el('img', { src: ic, alt: '' }), n)));
      cos.append(el('div', { class: 'ple' }, cap, pestanyes_, area));
      tria('cancons'); pr(); setTimeout(() => play.focus(), 30);
      return { tanca() { cancelAnimationFrame(raf); treu(); }, tecla(e) { if (e.key === ' ') { play.click(); return true; } return false; }, menu: () => [['Atura la música', 'icones/esborra.svg', () => R.atura()]] };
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

  /* ================= MAPES I NAVEGACIÓ ================= */
  let leafletP = null;
  const carregaLeaflet = () => leafletP || (leafletP = new Promise((ok, ko) => {
    if (window.L) return ok(window.L);
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'vendor/leaflet/leaflet.css'; document.head.append(css);
    const s = document.createElement('script'); s.src = 'vendor/leaflet/leaflet.js';
    s.onload = () => ok(window.L); s.onerror = () => { leafletP = null; ko(); }; document.head.append(s);
  }));
  const metres = m => m >= 1000 ? `${(m / 1000).toFixed(m >= 10000 ? 0 : 1).replace('.', ',')} km` : `${Math.round(m / 10) * 10} m`;
  const minuts = s => s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.round(s % 3600 / 60)} min` : `${Math.max(1, Math.round(s / 60))} min`;
  const DIR = { left: 'a l’esquerra', right: 'a la dreta', 'slight left': 'lleugerament a l’esquerra', 'slight right': 'lleugerament a la dreta', 'sharp left': 'molt a l’esquerra', 'sharp right': 'molt a la dreta', straight: 'recte', uturn: 'mitja volta' };
  function instruccio(st) {
    const m = st.maneuver, nom = st.name ? ` per ${st.name}` : '', d = DIR[m.modifier] || '';
    switch (m.type) {
      case 'depart': return `Surt${nom}`;
      case 'arrive': return 'Has arribat a la destinació';
      case 'roundabout': case 'rotary': return `A la rotonda, pren la ${m.exit || 1}a sortida${nom}`;
      case 'exit roundabout': case 'exit rotary': return `Surt de la rotonda${nom}`;
      case 'fork': return `A la bifurcació, ves ${d}${nom}`;
      case 'merge': return `Incorpora’t${nom}`;
      case 'end of road': return `Al final del carrer, gira ${d}${nom}`;
      case 'new name': case 'continue': return m.modifier === 'uturn' ? `Fes mitja volta${nom}` : `Continua ${d === 'recte' || !d ? 'recte' : d}${nom}`;
      default: return m.modifier === 'uturn' ? 'Fes mitja volta' : m.modifier === 'straight' ? `Continua recte${nom}` : `Gira ${d}${nom}`;
    }
  }
  const distancia = (a, b) => { const R = 6371000, r = x => x * Math.PI / 180, dl = r(b[0] - a[0]), dn = r(b[1] - a[1]); const h = Math.sin(dl / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
  registra({
    id: 'mapes', nom: 'Mapes', icona: 'icones/mapes.svg',
    obre(cos, args) {
      let L = null, mapa = null, jo = null, joMarca = null, desti = null, destiMarca = null, ruta = null, rutaCapa = null, mode = 'foot', vigila = null, navegant = false, pasActual = 0, dit = new Set();
      const contenidor = el('div', { class: 'mapa-leaflet' });
      const cerca = el('input', { type: 'search', placeholder: 'Cerca un lloc o una adreça', 'aria-label': 'Cerca un lloc', autocomplete: 'off' });
      const resultats = el('div', { class: 'resultats-mapa', hidden: true });
      const bandera = el('div', { class: 'bandera-nav', hidden: true });
      const peu = el('div', { class: 'peu-mapa' });
      cos.append(el('div', { class: 'ple' },
        el('form', { class: 'barra-url', onsubmit: e => { e.preventDefault(); busca(cerca.value); } }, cerca, el('button', { type: 'submit', text: 'Cerca' })),
        el('div', { style: 'position:relative;flex:1;min-height:0;display:flex;flex-direction:column' }, contenidor, resultats, bandera), peu));
      const posaPeu = (...f) => { peu.innerHTML = ''; peu.append(...f); };
      function peuInicial() {
        posaPeu(el('button', { type: 'button', class: 'boto verd', text: 'On sóc?', onclick: () => localitza(true) }),
          el('span', { class: 'ajuda-mapa', text: 'Cerca un lloc o mantén premut el mapa per triar una destinació.' }));
      }
      function localitza(centra) {
        if (!pref.gps) return toast('La ubicació està desactivada. Activa-la al giny de control.');
        if (!navigator.geolocation) return toast('Aquest navegador no sap on ets.');
        navigator.geolocation.getCurrentPosition(p => { posaJo([p.coords.latitude, p.coords.longitude]); if (centra) mapa.setView(jo, 16); }, () => toast('No s’ha pogut saber on ets. Cal donar permís d’ubicació.'), { enableHighAccuracy: true, timeout: 12000 });
      }
      function posaJo(ll) {
        jo = ll;
        if (!joMarca) joMarca = L.circleMarker(ll, { radius: 9, color: '#fff', weight: 3, fillColor: '#1a73e8', fillOpacity: 1 }).addTo(mapa).bindTooltip('Ets aquí');
        else joMarca.setLatLng(ll);
      }
      function posaDesti(ll, nom) {
        desti = { ll, nom };
        if (destiMarca) destiMarca.remove();
        destiMarca = L.marker(ll).addTo(mapa).bindPopup(nom).openPopup();
        mapa.setView(ll, Math.max(mapa.getZoom(), 15));
        posaPeu(el('div', { class: 'info-desti' }, el('b', { text: nom.split(',')[0] }), el('small', { text: nom.split(',').slice(1, 3).join(',') })),
          el('button', { type: 'button', class: 'boto verd', text: 'Com hi vaig', onclick: calculaRuta }));
      }
      async function busca(q) {
        q = q.trim(); if (!q) return;
        resultats.hidden = false; resultats.innerHTML = ''; resultats.append(el('p', { class: 'buit', text: 'S’està cercant…' }));
        try {
          const c = mapa.getCenter();
          const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=8&accept-language=ca&q=${encodeURIComponent(q)}&viewbox=${c.lng - 1},${c.lat + 1},${c.lng + 1},${c.lat - 1}`);
          const ll = await r.json(); resultats.innerHTML = '';
          if (!ll.length) resultats.append(el('p', { class: 'buit', text: 'No s’ha trobat cap lloc.' }));
          ll.forEach(x => resultats.append(fila({ icona: 'icones/mapes.svg', titol: x.display_name.split(',')[0], sub: x.display_name.split(',').slice(1, 4).join(','), onclick: () => { resultats.hidden = true; posaDesti([+x.lat, +x.lon], x.display_name); } })));
          const f = resultats.querySelector('.fila'); if (f) f.focus();
        } catch (e) { resultats.innerHTML = ''; resultats.append(el('p', { class: 'buit', text: 'No s’ha pogut cercar. Comprova la connexió.' })); }
      }
      async function calculaRuta() {
        if (!jo) { toast('Primer cal saber on ets…'); localitza(false); setTimeout(() => jo && calculaRuta(), 4000); return; }
        posaPeu(el('span', { class: 'ajuda-mapa', text: 'S’està calculant la ruta…' }));
        try {
          const perfil = { foot: 'routed-foot', car: 'routed-car', bike: 'routed-bike' }[mode];
          const r = await fetch(`https://routing.openstreetmap.de/${perfil}/route/v1/driving/${jo[1]},${jo[0]};${desti.ll[1]},${desti.ll[0]}?overview=full&geometries=geojson&steps=true`);
          const d = await r.json(); if (!d.routes || !d.routes.length) throw 0;
          ruta = d.routes[0];
          if (rutaCapa) rutaCapa.remove();
          rutaCapa = L.geoJSON(ruta.geometry, { style: { color: '#1a73e8', weight: 6, opacity: .85 } }).addTo(mapa);
          mapa.fitBounds(rutaCapa.getBounds(), { padding: [30, 30] });
          const modes = el('div', { class: 'modes' });
          [['foot', 'A peu'], ['bike', 'Bici'], ['car', 'Cotxe']].forEach(([k, n]) => modes.append(el('button', { type: 'button', class: 'boto' + (k === mode ? ' verd' : ''), text: n, onclick: () => { mode = k; calculaRuta(); } })));
          posaPeu(el('div', { class: 'info-desti' }, el('b', { text: `${minuts(ruta.duration)} · ${metres(ruta.distance)}` }), el('small', { text: 'fins a ' + desti.nom.split(',')[0] })), modes,
            el('button', { type: 'button', class: 'boto', text: 'Indicacions', onclick: mostraPassos }), el('button', { type: 'button', class: 'boto verd', text: 'Comença', onclick: comencaNav }));
        } catch (e) { toast('No s’ha pogut calcular la ruta.'); posaDesti(desti.ll, desti.nom); }
      }
      const passos = () => ruta.legs[0].steps;
      function mostraPassos() {
        dialeg({ titol: 'Indicacions', icona: 'icones/navegacio.svg', html: '', text: passos().map((s, i) => `${i + 1}. ${instruccio(s)}${s.distance ? ` (${metres(s.distance)})` : ''}`).join('\n') });
      }
      function comencaNav() {
        if (!navigator.geolocation) return;
        navegant = true; pasActual = 1; dit = new Set();
        bandera.hidden = false; posaPeu(el('button', { type: 'button', class: 'boto vermell', text: 'Atura la navegació', onclick: aturaNav }));
        anuncia(true);
        vigila = navigator.geolocation.watchPosition(p => {
          const ll = [p.coords.latitude, p.coords.longitude]; posaJo(ll); mapa.setView(ll, 17, { animate: true });
          const st = passos(); if (!st[pasActual]) return;
          const loc = st[pasActual].maneuver.location, dist = distancia(ll, [loc[1], loc[0]]);
          if (dist < 18 && pasActual < st.length - 1) { pasActual++; anuncia(true); return; }
          if (distancia(ll, [desti.ll[0], desti.ll[1]]) < 20) { parla('Has arribat a la destinació.', 'llana'); bandera.textContent = 'Has arribat!'; aturaNav(true); return; }
          // fora de la ruta: es torna a calcular
          const coords = ruta.geometry.coordinates; let min = Infinity; for (let i = 0; i < coords.length; i += 2) min = Math.min(min, distancia(ll, [coords[i][1], coords[i][0]]));
          if (min > 70) { toast('T’has desviat: es recalcula la ruta.'); aturaNav(true); calculaRuta().then(() => ruta && comencaNav()); return; }
          if (dist < 80 && !dit.has(pasActual)) { dit.add(pasActual); parla(`D’aquí a ${metres(dist)}, ${instruccio(st[pasActual]).toLowerCase()}`, 'llana'); }
          bandera.innerHTML = ''; bandera.append(el('b', { text: metres(dist) }), ' ', instruccio(st[pasActual]));
        }, () => toast('S’ha perdut la ubicació.'), { enableHighAccuracy: true, maximumAge: 2000 });
      }
      function anuncia(diu) {
        const st = passos()[pasActual]; if (!st) return;
        bandera.innerHTML = ''; bandera.append(el('b', { text: metres(st.distance ? passos()[pasActual - 1].distance : 0) }), ' ', instruccio(st));
        if (diu) parla(instruccio(st), 'llana');
      }
      function aturaNav(silenci) { if (vigila != null) navigator.geolocation.clearWatch(vigila); vigila = null; navegant = false; if (!silenci) bandera.hidden = true; if (desti) posaDesti(desti.ll, desti.nom); }
      carregaLeaflet().then(Lf => {
        L = Lf; mapa = L.map(contenidor, { zoomControl: true, attributionControl: true }).setView([41.4722, 2.0861], 14);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(mapa);
        mapa.on('contextmenu', e => posaDesti([e.latlng.lat, e.latlng.lng], `Punt triat, ${e.latlng.lat.toFixed(5)}, ${e.latlng.lng.toFixed(5)}`));
        peuInicial(); if (pref.gps) localitza(true);
        if (args && args.cerca) { cerca.value = args.cerca; busca(args.cerca); }
      }).catch(() => { contenidor.append(el('p', { class: 'buit', text: 'No s’ha pogut carregar el mapa. Comprova la connexió a internet.' })); });
      return {
        tanca() { if (vigila != null) navigator.geolocation.clearWatch(vigila); if (mapa) mapa.remove(); },
        enrere() { if (!resultats.hidden) { resultats.hidden = true; return true; } if (navegant) { aturaNav(); return true; } return false; },
        cerca() { cerca.focus(); return true; },
        menu: () => [['On sóc', 'icones/gps.svg', () => localitza(true)], ['Cerca', 'icones/cerca.svg', () => cerca.focus()]],
      };
    },
  });

  /* ================= EL TEMPS ================= */
  MehOS.LLOCS = LLOCS;
  const WMO = c => c === 0 ? ['Cel serè', 'clear'] : c <= 2 ? ['Poc ennuvolat', 'few-clouds'] : c === 3 ? ['Ennuvolat', 'overcast'] : c <= 48 ? ['Boira', 'overcast'] : c <= 57 ? ['Plugim', 'showers-scattered'] : c <= 67 ? ['Pluja', 'showers'] : c <= 77 ? ['Neu', 'snow'] : c <= 82 ? ['Ruixats', 'showers-scattered'] : c <= 86 ? ['Neu', 'snow'] : ['Tempesta', 'storm'];
  MehOS.WMO = WMO;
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
          fila({ icona: 'icones/llum.svg', titol: 'Tema de color', sub: (MehOS.TEMES && (MehOS.TEMES[pref.tema || 'taronja'] || {}).nom) || 'Taronja', onclick: async () => { const v = await dialeg({ titol: 'Tema de color', icona: 'icones/llum.svg', opcions: Object.entries(MehOS.TEMES).map(([k, t]) => [t.nom, k]) }); if (v) { pref.tema = v; desa(); MehOS.aplicaTema(); llista(); } } }),
          fila({ icona: 'icones/bloqueja.svg', titol: 'Notificacions al bloqueig', sub: { mostra: 'Es veuen amb el text', amaga: 'Es veuen sense el text', no: 'No es veuen' }[pref.notifBloqueig || 'mostra'], onclick: async () => { const v = await dialeg({ titol: 'Notificacions al bloqueig', icona: 'icones/bloqueja.svg', opcions: [['Mostra-les amb el text', 'mostra'], ['Mostra-les sense el text', 'amaga'], ['No les mostris', 'no']] }); if (v) { pref.notifBloqueig = v; desa(); llista(); } } }),
          fila({ icona: 'icones/fons.svg', titol: 'Fons de pantalla', sub: 'Tria el fons de la pantalla d’inici', onclick: fons }),
          fila({ icona: 'icones/inici.svg', titol: 'Restableix la pantalla d’inici', sub: 'Torna a posar les icones i les carpetes de fàbrica', onclick: async () => { if (await confirma('Pantalla d’inici', 'Vols tornar a la pantalla d’inici de fàbrica?', 'Restableix')) { pref.inici = null; desa(); MehOS.pintaInici(); toast('Pantalla d’inici restablerta.'); } } }),
          el('p', { class: 'separador', text: 'Telèfon i xarxa' }),
          fila({ icona: 'icones/contactes.svg', titol: 'El meu número', sub: pref.jo ? `${pref.jo.nom} · ${MehOS.formataNum(pref.jo.num)}` : '', onclick: comparteixNumero }),
          fila({ icona: 'icones/avio.svg', titol: 'Xarxa i seguretat', sub: pref.avio ? 'Mode avió activat' : { connectat: 'Connectat · xifrat de punta a punta', connectant: 'S’està connectant…', desconnectat: 'Sense connexió' }[window.MehXarxa ? MehXarxa.estat() : 'desconnectat'] || '', onclick: () => dialeg({ titol: 'Com funciona la xarxa', icona: 'icones/bloqueja.svg', text: 'Els missatges i les trucades viatgen pels mateixos servidors públics que fa servir Naan, però xifrats de punta a punta: només el telèfon que els rep els pot llegir.\n\nAquest telèfon té unes claus secretes que no surten mai del navegador, i el teu número surt d’aquestes claus. Quan algú t’escriu, Meh OS comprova que la clau i el número van junts, i si la clau d’un contacte canvia, t’avisa i no l’accepta.\n\nPer estar-ne del tot segur, compara el codi de seguretat amb els teus contactes en persona (a Contactes).' }) }),
          fila({ icona: 'icones/notes.svg', titol: 'Canvia el meu nom', sub: pref.jo ? pref.jo.nom : '', onclick: async () => { const r = await dialeg({ titol: 'El teu nom', icona: 'icones/contactes.svg', camps: [{ nom: 'n', etiqueta: 'Nom', valor: pref.jo.nom }], botons: [['Desa', true], ['Cancel·la', null]] }); if (r && r.valors.n.trim()) { pref.jo.nom = r.valors.n.trim().slice(0, 30); desa(); llista(); } } }),
          fila({ icona: 'icones/restableix.svg', titol: 'Fes una còpia de seguretat', sub: 'El teu número, els contactes i els missatges, xifrats amb una contrasenya', onclick: copia }),
          fila({ icona: 'icones/carpeta-oberta.svg', titol: 'Recupera una còpia', sub: 'Per tenir el teu número en un altre aparell o navegador', onclick: recupera }),
          (() => { const f = fila({ icona: 'icones/navegador.svg', titol: 'Només la xarxa bàsica', sub: pref.xarxaBasica ? 'Fas servir només els servidors públics, sense la Raspberry Pi de /mehillana' : 'Si el servidor de la Raspberry Pi hi és, guarda els missatges mentre tens Meh OS tancat. Si no hi és, tot va per la xarxa bàsica igualment', onclick: () => { pref.xarxaBasica = !pref.xarxaBasica; if (pref.xarxaBasica) pref.push = false; desa(); llista(); toast(pref.xarxaBasica ? 'Ara només fas servir la xarxa bàsica.' : 'S’ha tornat a activar el servidor de la Pi.'); } }); f.append(el('span', { class: 'casella', text: pref.xarxaBasica ? '✓' : '' })); return f; })(),
          fila({ icona: 'icones/info.svg', titol: 'Avisos amb Meh OS tancat', sub: pref.push ? 'Activats' : 'Necessita el servidor de la Raspberry Pi', onclick: activaPush }),
          el('p', { class: 'separador', text: 'So i vibració' }),
          fila({ icona: 'icones/telefon.svg', titol: 'So de trucada', sub: (MehOS.TONS[pref.to] || MehOS.TONS.classic).nom, onclick: async () => {
            const v = await dialeg({ titol: 'So de trucada', icona: 'icones/so.svg', opcions: Object.entries(MehOS.TONS).map(([k, t]) => [t.nom, k]) });
            if (v) { pref.to = v; desa(); MehOS.TONS[v].toca(); llista(); } } }),
          commuta('so', 'So', 'Tecles, notificacions, alarmes i música', 'icones/so.svg'),
          commuta('vibra', 'Vibració', 'Si l’aparell pot vibrar', 'icones/so.svg'),
          el('p', { class: 'separador', text: 'Pantalla d’inici i text' }),
          fila({ icona: 'icones/notes.svg', titol: 'Mida del text', sub: { 0.9: 'Petita', 1: 'Normal', 1.15: 'Gran', 1.3: 'Molt gran' }[pref.lletra || 1], onclick: async () => {
            const v = await dialeg({ titol: 'Mida del text', icona: 'icones/notes.svg', opcions: [['Petita', 0.9], ['Normal', 1], ['Gran', 1.15], ['Molt gran', 1.3]] });
            if (v != null) { pref.lletra = v; desa(); MehOS.aplicaFons(); llista(); } } }),
          ...[['cerca', 'Giny de cerca'], ['energia', 'Giny de control ràpid'], ['rellotge', 'Rellotge d’agulles'], ['temps', 'Giny del temps'], ['musica', 'Giny de la música que sona'], ['alarma', 'Giny de la propera alarma']].map(([k, n]) => { const f = fila({ icona: 'icones/inici.svg', titol: n, onclick: () => { pref.ginys = pref.ginys || {}; pref.ginys[k] = pref.ginys[k] === false; desa(); MehOS.pintaInici(); MehOS.pintaGinys && MehOS.pintaGinys(); llista(); } }); f.append(el('span', { class: 'casella', text: (pref.ginys || {})[k] === false ? '' : '✓' })); return f; }),
          (() => { const f = fila({ icona: 'icones/llana.png', titol: 'Llana avançada', sub: navigator.gpu ? 'Respon qualsevol pregunta amb el model de Tiramisú (1,9 GB, dins del navegador)' : 'Aquest navegador no té WebGPU', onclick: async () => {
            if (!navigator.gpu) return toast('Cal un navegador amb WebGPU, com Chrome o Edge.');
            if (!pref.llanaIA && !await confirma('Llana avançada', 'La Llana farà servir el mateix model que Tiramisú per respondre les preguntes que no sap. La primera vegada es descarrega (1,9 GB) i després funciona sense connexió. Si ja l’havies descarregat a Tiramisú, no cal tornar-ho a fer.', 'Activa-la')) return;
            pref.llanaIA = !pref.llanaIA; desa(); llista(); } }); f.append(el('span', { class: 'casella', text: pref.llanaIA ? '✓' : '' })); return f; })(),
          el('p', { class: 'separador', text: 'Seguretat' }),
          fila({ icona: 'icones/bloqueja.svg', titol: 'Bloqueja la pantalla', onclick: MehOS.bloqueja }),
          el('p', { class: 'separador', text: 'Emmagatzematge' }),
          fila({ icona: 'icones/restableix.svg', titol: 'Restableix el telèfon', sub: 'Esborra contactes, missatges, notes, fotos, gravacions, ajustos i el teu número', onclick: async () => {
            if (!await confirma('Restableix el telèfon', 'S’esborrarà tot el que has desat a Meh OS en aquest navegador: contactes, missatges, notes, fotos, gravacions i les claus. Tindràs un número nou. No es pot desfer.', 'Esborra-ho tot')) return;
            try { await db.buida('fotos'); await db.buida('veus'); await db.buida('adjunts'); await MehXarxa.esborraClaus(); } catch (e) {}
            localStorage.removeItem('meh-os-3'); location.reload();
          } }),
          el('p', { class: 'separador', text: 'Quant a' }),
          fila({ icona: 'icones/info.svg', titol: 'Quant a Meh OS', sub: 'Versió, autor i llicències', onclick: quant }));
        cos.append(l); setTimeout(() => l.querySelector('button').focus(), 30);
      }
      const FONS = { 1: ['Android clàssic', 'radial-gradient(ellipse at 50% 120%, #2f6a14, #0d2607 45%, #030803 80%)'], 2: ['Herba i cel', '#5d9ad6 url("fons-herba.svg") center bottom / cover'], 5: ['Un dibuix', '#fff url("../ilustracio1.webp") center / cover'], 6: ['Negre', '#111'] };
      function fons() {
        sub = 'fons'; titol('Fons de pantalla'); cos.innerHTML = '';
        const inp = el('input', { type: 'file', accept: 'image/*', hidden: true });
        inp.onchange = async () => { const f = inp.files[0]; if (!f) return; try { const d = await redueixFoto(f, 1600); await MehOS.db.posa('adjunts', { id: 'fons-propi', data: d }); pref.fons = 'propi'; desa(); MehOS.aplicaFons(); toast('Fons: la teva foto'); fons(); } catch (e) { toast('No s’ha pogut llegir la foto.'); } };
        cos.append(fila({ icona: 'icones/galeria.svg', titol: 'Una foto teva', sub: pref.fons === 'propi' ? 'Ara tens una foto teva de fons' : 'Tria una foto de l’aparell', onclick: () => inp.click() }), inp);
        const tria = (k, n) => { pref.fons = k; desa(); MehOS.aplicaFons(); toast(`Fons: ${n}`); fons(); };
        const g1 = el('div', { class: 'fons-tria' }), g2 = el('div', { class: 'fons-tria' });
        Object.entries(MehFons.TIPUS).forEach(([k, t]) => { const b = el('button', { type: 'button', 'aria-label': t.nom + (t.anima ? ' (animat)' : ''), title: t.nom, 'aria-pressed': String(pref.fons === k), onclick: () => tria(k, t.nom) }, t.anima ? el('span', { class: 'etiqueta-fons', text: 'animat' }) : null); b.style.background = `url(${MehFons.miniatura(k, pref.llavor)}) center / cover`; g1.append(b); });
        Object.entries(FONS).forEach(([k, [n, bg]]) => { const b = el('button', { type: 'button', 'aria-label': n, title: n, 'aria-pressed': String(pref.fons === k), onclick: () => tria(k, n) }); b.style.background = bg; g2.append(b); });
        cos.append(el('p', { class: 'separador', text: 'Fets per l’ordinador, a la mida de la teva pantalla' }), g1,
          el('div', { class: 'fila-botons', style: 'padding-bottom:10px' }, el('button', { type: 'button', class: 'boto', text: 'Genera’n de nous', onclick: () => { pref.llavor = Math.floor(Math.random() * 1e9); desa(); MehOS.aplicaFons(); fons(); } })),
          el('p', { class: 'separador', text: 'Clàssics' }), g2);
        setTimeout(() => (cos.querySelector('[aria-pressed="true"]') || cos.querySelector('.fons-tria button')).focus(), 30);
      }
      async function copia() {
        const r = await dialeg({ titol: 'Còpia de seguretat', icona: 'icones/restableix.svg', text: 'Tria una contrasenya. Sense ella ningú no podrà obrir la còpia, ni tu tampoc: no l’oblidis.', camps: [{ nom: 'a', etiqueta: 'Contrasenya (mínim 8 caràcters)', tipus: 'password' }, { nom: 'b', etiqueta: 'Torna-la a escriure', tipus: 'password' }], botons: [['Fes la còpia', true], ['Cancel·la', null]] });
        if (!r) return; if (r.valors.a.length < 8) return toast('La contrasenya ha de tenir 8 caràcters com a mínim.'); if (r.valors.a !== r.valors.b) return toast('Les contrasenyes no coincideixen.');
        toast('S’està preparant la còpia…');
        try {
          const text = await MehXarxa.exporta(r.valors.a, localStorage.getItem('meh-os-3'));
          const a = el('a', { href: URL.createObjectURL(new Blob([text], { type: 'application/json' })), download: `meh-os-copia-${pref.jo.num}.mehos` }); document.body.append(a); a.click(); a.remove();
          toast('Còpia descarregada. Guarda-la en un lloc segur.');
        } catch (e) { toast('No s’ha pogut fer la còpia.'); }
      }
      function recupera() {
        const inp = el('input', { type: 'file', accept: '.mehos,application/json' });
        inp.onchange = async () => {
          const f = inp.files[0]; if (!f) return;
          const r = await dialeg({ titol: 'Recupera una còpia', icona: 'icones/carpeta-oberta.svg', text: 'Es substituirà tot el que hi ha ara en aquest telèfon pel contingut de la còpia.', camps: [{ nom: 'c', etiqueta: 'Contrasenya de la còpia', tipus: 'password' }], botons: [['Recupera', true], ['Cancel·la', null]] });
          if (!r) return;
          try { const dades = await MehXarxa.importa(await f.text(), r.valors.c); if (dades) localStorage.setItem('meh-os-3', dades); toast('Còpia recuperada. Meh OS es torna a engegar…'); setTimeout(() => location.reload(), 1200); }
          catch (e) { toast(String(e.message) === 'contrasenya' ? 'La contrasenya no és correcta.' : 'Aquest fitxer no és una còpia vàlida de Meh OS.'); }
        };
        inp.click();
      }
      async function activaPush() {
        if (pref.push) { pref.push = false; desa(); llista(); return toast('Avisos desactivats.'); }
        if (pref.xarxaBasica) return toast('Amb només la xarxa bàsica no hi ha avisos amb Meh OS tancat.');
        const ok = await MehOS.activaAvisos();
        if (ok === 'sense-servidor') return dialeg({ titol: 'Avisos amb Meh OS tancat', icona: 'icones/info.svg', text: 'Perquè t’arribin els missatges i les trucades amb Meh OS tancat cal el servidor de la Raspberry Pi de /mehillana. Quan estigui en marxa, això es podrà activar. Mentrestant, els missatges t’arriben quan obres Meh OS si el servidor els ha guardat.' });
        if (ok) { pref.push = true; desa(); llista(); toast('Avisos activats.'); } else toast('No s’han pogut activar els avisos.');
      }
      function quant() {
        sub = 'quant'; titol('Quant a Meh OS'); cos.innerHTML = '';
        cos.append(el('img', { src: 'il/tots.webp', alt: 'En Meh, la Llana, en Tano, en Rocky, la Lola, en Dolçet i en Zamboni', class: 'il-quant' }), el('div', { class: 'text-app', html: `<h2>Meh OS 4</h2>
          <p>Un mòbil complet a l’estil del primer Android, en català, que funciona al navegador. Té telèfon amb trucades i videotrucades en directe, missatges amb fotos, grups i confirmació de lectura, contactes, navegador, càmera, galeria, música, gravadora, rellotge amb alarmes, calendari, calculadora, notes, mapes, el temps, llanterna, jocs i una botiga d’apps.</p>
          <p>L’inici té tres pàgines: llisca per canviar-ne. Mantén premuda una icona i arrossega-la per moure-la, deixar-la en una carpeta o portar-la a una altra pàgina; si la deixes anar sense moure-la, surten les opcions. La tecla <b>Menú</b> mostra les opcions de cada pantalla.</p>
          <p>Les trucades i els missatges van xifrats d’extrem a extrem. Amb una còpia de seguretat (a Ajustos) pots tenir el mateix número en un altre aparell.</p>
          <p>Al teclat: <b>F1</b> és Menú, <b>Esc</b> és Enrere, <b>Inici</b> torna a l’inici, <b>F3</b> obre el telèfon i <b>F4</b> penja o bloqueja.</p>
          <p>Naan és l’app de xats, trucades i contactes de Meh OS (abans era una web a part). Les trucades i els missatges van de veritat entre telèfons amb Meh OS, xifrats de punta a punta, i Naan es pot posar en català, anglès o castellà. La veu de les trucades viatja a trossos de dos segons. La Llana (100) és l’assistent; en Meh (101) és un amic per xerrar. Tots dos parlen en català amb les veus Ona i Pau de Piper (projecte FestCat de la UPC).</p>
          <p>Icones: Tango Desktop Project (domini públic). Mapes: col·laboradors d’OpenStreetMap, amb Leaflet; cerca de Nominatim i rutes de FOSSGIS. El temps: Open-Meteo. Ràdio: Radio Browser. Les cançons són melodies de domini públic. Dibuixos d’en Meh, la Llana i els seus amics: Etienne González Zárate.</p>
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
