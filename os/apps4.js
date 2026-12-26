/* Meh OS · Dibuixa, Diari, Vídeo, Escàner de codis QR i Notícies */
(() => {
  'use strict';
  const { el, pref, desa, db, so, vibra, toast, dialeg, confirma, registra, obre, titol } = MehOS;
  const fila = ({ icona, titol: t, sub, onclick, context }) => {
    const b = el('button', { type: 'button', class: 'fila', onclick }, icona ? el('img', { src: icona, alt: '' }) : null, el('span', { class: 'txt' }, el('b', { text: t }), sub ? el('small', { text: sub }) : null));
    if (context) b.addEventListener('contextmenu', e => { e.preventDefault(); context(); });
    return b;
  };
  const avui = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const dataLlarga = k => new Date(k + 'T12:00').toLocaleDateString('ca', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  async function triaContacte(titolD) {
    const ops = (pref.contactes || []).filter(c => c.tel).map(c => [c.nom, c.tel.replace(/\D/g, '')]);
    if (!ops.length) { toast('Primer afegeix algú als contactes de Naan.'); return null; }
    return dialeg({ titol: titolD, icona: '../logos/naan.webp', opcions: ops });
  }

  /* ================= DIBUIXA ================= */
  registra({
    id: 'dibuixa', nom: 'Dibuixa', icona: 'icones/dibuixa.svg', extra: true, desc: 'Un bloc de dibuix amb pinzell gruixut',
    obre(cos) {
      const canvas = el('canvas', { class: 'dib-tela', width: 900, height: 1200, 'aria-label': 'Full de dibuix' }), ctx = canvas.getContext('2d');
      const COLORS = ['#2e3436', '#ffffff', '#7a4535', '#6f6a69', '#b5a8a2', '#ef2929', '#f57900', '#fce94f', '#73d216', '#3465a4', '#ad7fa8', '#ff8ac6'];
      let color = '#2e3436', gruix = 28, goma = false, desfer = [], ultim = null, dibuixant = false;
      const fons = () => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); };
      fons();
      const guarda = () => { desfer.push(ctx.getImageData(0, 0, canvas.width, canvas.height)); if (desfer.length > 25) desfer.shift(); };
      const punt = e => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * canvas.width / r.width, y: (e.clientY - r.top) * canvas.height / r.height, p: e.pressure || .5 }; };
      // pinzell de traç gruixut i una mica irregular, com un retolador
      function traca(a, b) {
        const d = Math.hypot(b.x - a.x, b.y - a.y), passos = Math.max(1, Math.ceil(d / 3));
        ctx.fillStyle = goma ? '#fff' : color;
        for (let i = 0; i <= passos; i++) {
          const t = i / passos, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t, r = gruix / 2 * (0.85 + Math.random() * 0.3);
          ctx.beginPath(); ctx.arc(x + (Math.random() - .5) * 2, y + (Math.random() - .5) * 2, r, 0, 7); ctx.fill();
        }
      }
      canvas.addEventListener('pointerdown', e => { e.preventDefault(); guarda(); dibuixant = true; ultim = punt(e); canvas.setPointerCapture(e.pointerId); traca(ultim, ultim); });
      canvas.addEventListener('pointermove', e => { if (!dibuixant) return; const p = punt(e); traca(ultim, p); ultim = p; });
      ['pointerup', 'pointercancel'].forEach(t => canvas.addEventListener(t, () => { dibuixant = false; }));
      const paleta = el('div', { class: 'dib-paleta' });
      const pintaPaleta = () => {
        paleta.innerHTML = '';
        COLORS.forEach(c => paleta.append(el('button', { type: 'button', 'aria-label': 'Color ' + c, 'aria-pressed': String(!goma && c === color), style: 'background:' + c, onclick: () => { color = c; goma = false; pintaPaleta(); } })));
        paleta.append(el('button', { type: 'button', class: 'dib-goma', 'aria-pressed': String(goma), text: 'Goma', onclick: () => { goma = !goma; pintaPaleta(); } }));
      };
      const mida = el('input', { type: 'range', min: 6, max: 90, value: gruix, 'aria-label': 'Gruix del pinzell' }); mida.oninput = () => { gruix = +mida.value; };
      async function desa_() {
        const data = canvas.toDataURL('image/jpeg', .9);
        const v = await dialeg({ titol: 'Desa el dibuix', icona: 'icones/dibuixa.svg', opcions: [['A la Galeria', 'g'], ['Envia’l per Naan', 'n'], ['Edita’l amb MOIME', 'm']] });
        if (v === 'g') { await db.afegeix('fotos', { data, quan: Date.now() }); toast('Desat a la Galeria.'); }
        if (v === 'n') { const k = await triaContacte('Envia el dibuix a…'); if (k) { await MehOS.enviaMissatge(k, '', null, data); toast('Dibuix enviat.'); } }
        if (v === 'm') { if (!MehOS.instal('moime')) return toast('Instal·la MOIME des de la Botiga.'); obre('moime', { data, nom: 'dibuix' }); }
      }
      pintaPaleta();
      cos.append(el('div', { class: 'dib' }, el('div', { class: 'dib-area' }, canvas), paleta,
        el('div', { class: 'barra-baix' }, el('label', { class: 'dib-mida' }, 'Gruix', mida), el('button', { type: 'button', class: 'boto', text: '↶', 'aria-label': 'Desfés', onclick: () => { const d = desfer.pop(); if (d) ctx.putImageData(d, 0, 0); } }), el('button', { type: 'button', class: 'boto verd', text: 'Desa', onclick: desa_ }))));
      return { menu: [['Full nou', 'icones/afegeix.svg', async () => { if (await confirma('Full nou', 'Vols començar un dibuix nou? Es perdrà el que no hagis desat.', 'Full nou')) { guarda(); fons(); } }], ['Desa', 'icones/galeria.svg', desa_]] };
    },
  });

  /* ================= DIARI ================= */
  const ANIMS = [['😄', 'Molt bé'], ['🙂', 'Bé'], ['😐', 'Meh'], ['😕', 'No gaire'], ['😢', 'Malament']];
  registra({
    id: 'diari', nom: 'Diari', icona: 'icones/diari.svg', extra: true, desc: 'Una pàgina per a cada dia',
    obre(cos) {
      if (!pref.diari) pref.diari = {};
      let obert = null;
      function llista() {
        obert = null; titol('Diari'); cos.innerHTML = '';
        const l = el('div', { class: 'llista' }, fila({ icona: 'icones/afegeix.svg', titol: pref.diari[avui()] ? 'Continua la pàgina d’avui' : 'Escriu la pàgina d’avui', sub: dataLlarga(avui()), onclick: () => pagina(avui()) }));
        const dies = Object.keys(pref.diari).filter(k => k !== avui() || pref.diari[k].text).sort().reverse();
        if (!dies.length) l.append(el('p', { class: 'buit', text: 'Encara no has escrit res. Només es guarda en aquest telèfon.' }));
        dies.forEach(k => { const p = pref.diari[k]; l.append(fila({ titol: `${p.anim || '📔'}  ${dataLlarga(k)}`, sub: (p.text || '').slice(0, 80) || (p.foto ? 'Una foto' : ''), onclick: () => pagina(k) })); });
        cos.append(l); setTimeout(() => { const f = l.querySelector('.fila'); if (f) f.focus(); }, 30);
      }
      async function pagina(k) {
        obert = k; titol(dataLlarga(k)); cos.innerHTML = '';
        const p = pref.diari[k] || (pref.diari[k] = { text: '', anim: null, foto: null });
        const anims = el('div', { class: 'diari-anims', role: 'radiogroup', 'aria-label': 'Com ha anat el dia?' });
        const pintaAnims = () => { anims.innerHTML = ''; ANIMS.forEach(([e, n]) => anims.append(el('button', { type: 'button', role: 'radio', 'aria-checked': String(p.anim === e), 'aria-label': n, title: n, text: e, onclick: () => { p.anim = p.anim === e ? null : e; desa(); pintaAnims(); } }))); };
        const t = el('textarea', { class: 'diari-text', placeholder: 'Què ha passat avui?', 'aria-label': 'Text del diari' }); t.value = p.text || '';
        t.oninput = () => { p.text = t.value; desa(); };
        const foto = el('div', { class: 'diari-foto' });
        const pintaFoto = async () => { foto.innerHTML = ''; if (p.foto) { const a = await db.agafa('adjunts', p.foto).catch(() => null); if (a) foto.append(el('img', { src: a.data, alt: 'Foto del dia' }), el('button', { type: 'button', class: 'boto', text: 'Treu la foto', onclick: async () => { await db.esborra('adjunts', p.foto).catch(() => {}); p.foto = null; desa(); pintaFoto(); } })); } };
        const inp = el('input', { type: 'file', accept: 'image/*', hidden: true });
        inp.onchange = async () => { const f = inp.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { const img = new Image(); img.onload = async () => { const e = Math.min(1, 1000 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = img.width * e; c.height = img.height * e; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); const id = 'diari:' + k; await db.posa('adjunts', { id, data: c.toDataURL('image/jpeg', .82) }); p.foto = id; desa(); pintaFoto(); }; img.src = r.result; }; r.readAsDataURL(f); };
        cos.append(el('div', { class: 'diari' }, el('p', { class: 'separador', text: 'Com ha anat el dia?' }), anims, t, foto, inp, el('button', { type: 'button', class: 'boto', text: '📷 Afegeix una foto', onclick: () => inp.click() })));
        pintaAnims(); pintaFoto(); setTimeout(() => t.focus(), 30);
      }
      llista();
      return {
        enrere() { if (obert) { llista(); return true; } return false; },
        menu: () => obert ? [['Esborra aquesta pàgina', 'icones/esborra.svg', async () => { if (await confirma('Esborra la pàgina', 'Vols esborrar la pàgina d’aquest dia?', 'Esborra')) { const p = pref.diari[obert]; if (p && p.foto) await db.esborra('adjunts', p.foto).catch(() => {}); delete pref.diari[obert]; desa(); llista(); } }]] : [],
      };
    },
  });

  /* ================= VÍDEO ================= */
  registra({
    id: 'video', nom: 'Vídeo', icona: 'icones/video.svg', extra: true, desc: 'Mira vídeos de l’aparell',
    obre(cos) {
      const llista_ = []; let actiu = null;
      const v = el('video', { class: 'video-pantalla', controls: true, playsinline: true });
      const l = el('div', { class: 'llista' });
      const inp = el('input', { type: 'file', accept: 'video/*', multiple: true, hidden: true });
      inp.onchange = () => { [...inp.files].forEach(f => llista_.push({ nom: f.name.replace(/\.[^.]+$/, ''), url: URL.createObjectURL(f), mida: f.size })); pinta(); if (!actiu && llista_.length) toca(0); };
      const toca = i => { actiu = llista_[i]; v.src = actiu.url; v.play().catch(() => {}); titol(actiu.nom); pinta(); };
      function pinta() {
        l.innerHTML = '';
        l.append(fila({ icona: 'icones/afegeix.svg', titol: 'Obre vídeos de l’aparell', sub: 'MP4, WebM… Només es veuen aquí: no es copien enlloc', onclick: () => inp.click() }));
        llista_.forEach((x, i) => l.append(fila({ icona: 'icones/video.svg', titol: (x === actiu ? '▶ ' : '') + x.nom, sub: `${(x.mida / 1048576).toFixed(1).replace('.', ',')} MB`, onclick: () => toca(i) })));
      }
      pinta();
      cos.append(el('div', { class: 'ple' }, v, el('div', { class: 'desplaca' }, l, inp)));
      return { tanca() { v.pause(); llista_.forEach(x => URL.revokeObjectURL(x.url)); }, tecla(e) { if (e.key === ' ' && actiu) { v.paused ? v.play() : v.pause(); return true; } return false; } };
    },
  });

  /* ================= ESCÀNER DE CODIS QR ================= */
  let jsqr = null;
  const carregaJsQR = () => jsqr || (jsqr = new Promise((ok, ko) => { if (window.jsQR) return ok(window.jsQR); const s = el('script', { src: 'lib/jsQR.js' }); s.onload = () => ok(window.jsQR); s.onerror = ko; document.head.append(s); }));
  registra({
    id: 'qr', nom: 'Escàner QR', icona: 'icones/qr.svg', extra: true, desc: 'Llegeix codis QR amb la càmera',
    obre(cos) {
      const video = el('video', { class: 'qr-video', playsinline: true, muted: true }), marc = el('div', { class: 'qr-marc' });
      const res = el('div', { class: 'qr-res', 'aria-live': 'polite' }, el('p', { text: 'Apunta la càmera a un codi QR.' }));
      const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d', { willReadFrequently: true });
      let flux = null, raf = null, viu = true, ultim = '';
      const det = 'BarcodeDetector' in window ? new BarcodeDetector({ formats: ['qr_code'] }) : null;
      function mostra(text) {
        if (text === ultim) return; ultim = text; vibra(60); so(1500, .08, 'sine', .05);
        res.innerHTML = '';
        const esWeb = /^https?:\/\//i.test(text);
        res.append(el('b', { text: esWeb ? 'Enllaç' : 'Text' }), el('p', { class: 'qr-text', text }));
        const bs = el('div', { class: 'fila-botons' });
        if (esWeb) bs.append(el('a', { class: 'boto verd', href: text, target: '_blank', rel: 'noopener noreferrer', text: 'Obre l’enllaç' }));
        bs.append(el('button', { type: 'button', class: 'boto', text: 'Copia', onclick: async () => { try { await navigator.clipboard.writeText(text); toast('Copiat.'); } catch (e) { toast('No s’ha pogut copiar.'); } } }));
        res.append(bs);
        if (esWeb) res.append(el('p', { class: 'eina-avis', text: 'Abans d’obrir-lo, mira que l’adreça sigui la que esperaves.' }));
      }
      async function llegeix() {
        if (!viu) return;
        if (video.readyState >= 2) {
          try {
            if (det) { const r = await det.detect(video); if (r[0]) mostra(r[0].rawValue); }
            else { const J = await carregaJsQR(); const w = canvas.width = Math.min(640, video.videoWidth), h = canvas.height = Math.round(video.videoHeight * w / video.videoWidth); ctx.drawImage(video, 0, 0, w, h); const c = J(ctx.getImageData(0, 0, w, h).data, w, h); if (c) mostra(c.data); }
          } catch (e) {}
        }
        raf = setTimeout(llegeix, 250);
      }
      async function engega() {
        try { flux = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); video.srcObject = flux; await video.play(); llegeix(); }
        catch (e) { res.innerHTML = ''; res.append(el('p', { text: 'Cal donar permís per fer servir la càmera. També pots llegir un QR d’una foto.' })); }
      }
      const inp = el('input', { type: 'file', accept: 'image/*', hidden: true });
      inp.onchange = async () => { const f = inp.files[0]; if (!f) return; const img = new Image(); img.onload = async () => { const w = canvas.width = Math.min(1200, img.width), h = canvas.height = Math.round(img.height * w / img.width); ctx.drawImage(img, 0, 0, w, h); const J = await carregaJsQR(); const c = J(ctx.getImageData(0, 0, w, h).data, w, h); ultim = ''; if (c) mostra(c.data); else toast('No he trobat cap codi QR a la foto.'); }; img.src = URL.createObjectURL(f); };
      cos.append(el('div', { class: 'qr' }, el('div', { class: 'qr-camera' }, video, marc), res, el('div', { class: 'barra-baix' }, el('button', { type: 'button', class: 'boto', text: 'Llegeix d’una foto', onclick: () => inp.click() }), inp)));
      engega();
      return { tanca() { viu = false; clearTimeout(raf); if (flux) flux.getTracks().forEach(t => t.stop()); } };
    },
  });

  /* ================= NOTÍCIES EN CATALÀ ================= */
  const MITJANS = [['VilaWeb', 'https://www.vilaweb.cat/feed/'], ['Ara', 'https://www.ara.cat/rss/']];
  const netejaHTML = h => { const d = new DOMParser().parseFromString(h || '', 'text/html'); return (d.body.textContent || '').replace(/\s+/g, ' ').trim(); };
  registra({
    id: 'noticies', nom: 'Notícies', icona: 'icones/noticies.svg', extra: true, desc: 'Titulars de mitjans en català',
    obre(cos) {
      let mitja = pref.mitja || 0, obert = null, cache = {};
      const barra = el('div', { class: 'pestanyes', role: 'tablist' }), area = el('div', { class: 'desplaca' });
      async function carrega() {
        barra.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-selected', String(i === mitja)));
        area.innerHTML = ''; area.append(el('p', { class: 'buit', text: 'S’estan carregant les notícies…' }));
        const [nom, url] = MITJANS[mitja];
        try {
          if (!cache[url]) {
            const r = await fetch('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(url)); const j = await r.json();
            if (j.status !== 'ok') throw new Error();
            cache[url] = j.items.slice(0, 30).map(x => ({ titol: netejaHTML(x.title), link: x.link, quan: x.pubDate, resum: netejaHTML(x.description).slice(0, 400), imatge: x.thumbnail || (x.enclosure && x.enclosure.link) || '' }));
          }
          pintaLlista(nom, cache[url]);
        } catch (e) { area.innerHTML = ''; area.append(el('p', { class: 'buit', text: 'No s’han pogut carregar les notícies. Comprova la connexió i torna-ho a provar.' })); }
      }
      function pintaLlista(nom, items) {
        obert = null; titol('Notícies · ' + nom); area.innerHTML = '';
        const l = el('div', { class: 'llista' });
        items.forEach(it => l.append(fila({ titol: it.titol, sub: it.quan ? new Date(it.quan.replace(' ', 'T') + 'Z').toLocaleString('ca', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '', onclick: () => noticia(nom, it) })));
        l.append(el('p', { class: 'avis-web', text: `Titulars de ${nom}, a través del seu canal RSS. Cada notícia s’obre a la web del mitjà.` }));
        area.append(l); area.scrollTop = 0;
      }
      function noticia(nom, it) {
        obert = it; area.innerHTML = '';
        const a = el('article', { class: 'noticia' });
        if (it.imatge && /^https:\/\//.test(it.imatge)) a.append(el('img', { src: it.imatge, alt: '', referrerpolicy: 'no-referrer', loading: 'lazy' }));
        a.append(el('h2', { text: it.titol }), el('p', { text: it.resum }), el('a', { class: 'boto verd', href: it.link, target: '_blank', rel: 'noopener noreferrer', text: `Llegeix-la sencera a ${nom}` }));
        area.append(a); area.scrollTop = 0;
      }
      MITJANS.forEach(([nom], i) => barra.append(el('button', { type: 'button', role: 'tab', text: nom, onclick: () => { mitja = i; pref.mitja = i; desa(); carrega(); } })));
      cos.append(el('div', { class: 'ple' }, barra, area));
      carrega();
      return { enrere() { if (obert) { carrega(); return true; } return false; }, menu: [['Actualitza', 'icones/restableix.svg', () => { cache = {}; carrega(); }]] };
    },
  });
})();
