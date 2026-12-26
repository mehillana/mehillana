/* Meh OS · xarxa segura (versió 2)
   Els missatges i les trucades viatgen pels servidors MQTT públics, com Naan, però xifrats de punta a punta:
   - Cada telèfon té una parella de claus (ECDH P-256). La clau privada no surt mai del navegador.
   - El número de 7 xifres surt de la clau pública amb PBKDF2 (150.000 voltes): no es pot triar un número
     sense calcular milions de claus, i qui rep un missatge comprova que la clau i el número van junts.
   - Cada missatge es xifra dues vegades: per fora amb una clau d'un sol ús (així no es veu qui l'envia),
     i per dins amb la clau compartida entre els dos telèfons (així se sap que l'envia qui diu).
   - La primera clau que es veu d'un número es desa. Si mai canvia, Meh OS avisa i no l'accepta.
   - Opcionalment, un pont amb Naan: una sala de Naan amb un codi secret a l'atzar. */
(() => {
  'use strict';
  const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
  const ALFABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const enc = new TextEncoder(), dec = new TextDecoder(), S = crypto.subtle;
  const net = n => String(n || '').replace(/\D/g, '');
  const b64 = u => { let s = ''; u.forEach(b => { s += String.fromCharCode(b); }); return btoa(s); };
  const deb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const hex = (u, n) => [...u.slice(0, n)].map(b => b.toString(16).padStart(2, '0')).join('');
  const sha = async s => new Uint8Array(await S.digest('SHA-256', typeof s === 'string' ? enc.encode(s) : s));

  /* ----- claus ----- */
  let dbP = null;
  const db = () => dbP || (dbP = new Promise((ok, ko) => { const r = indexedDB.open('meh-os-claus', 1); r.onupgradeneeded = () => r.result.createObjectStore('claus'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); }));
  const dbGet = async k => { const d = await db(); return new Promise(ok => { const r = d.transaction('claus').objectStore('claus').get(k); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); }); };
  const dbPut = async (k, v) => { const d = await db(); return new Promise(ok => { const r = d.transaction('claus', 'readwrite').objectStore('claus').put(v, k); r.onsuccess = () => ok(); r.onerror = () => ok(); }); };
  const importaPub = raw => S.importKey('raw', raw, { name: 'ECDH', namedCurve: 'P-256' }, true, []);
  async function numeroDe(pubRaw) {
    const k = await S.importKey('raw', pubRaw, 'PBKDF2', false, ['deriveBits']);
    const bits = new Uint8Array(await S.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('meh-os-numero-v2'), iterations: 150000 }, k, 64));
    const x = ((bits[0] << 24) >>> 0) + (bits[1] << 16) + (bits[2] << 8) + bits[3];
    return String(1000000 + (x % 9000000));
  }
  const verificats = new Map(); // clau pública -> número
  async function comprovaNumero(pubB64, num) {
    if (verificats.has(pubB64)) return verificats.get(pubB64) === num;
    try { const n = await numeroDe(deb64(pubB64)); verificats.set(pubB64, n); return n === num; } catch (e) { return false; }
  }
  async function clauCompartida(priv, pubRaw, info) {
    const bits = await S.deriveBits({ name: 'ECDH', public: await importaPub(pubRaw) }, priv, 256);
    const hk = await S.importKey('raw', bits, 'HKDF', false, ['deriveKey']);
    return S.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode('meh-os-v2'), info: enc.encode(info) }, hk, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  const aesXifra = async (k, obj) => { const iv = crypto.getRandomValues(new Uint8Array(12)); return { iv: b64(iv), ct: b64(new Uint8Array(await S.encrypt({ name: 'AES-GCM', iv }, k, enc.encode(JSON.stringify(obj))))) }; };
  const aesDesxifra = async (k, iv, ct) => JSON.parse(dec.decode(await S.decrypt({ name: 'AES-GCM', iv: deb64(iv) }, k, deb64(ct))));

  /* ----- temes ----- */
  const temaBustia = async num => 'mehos/v2/' + hex(await sha('meh-os-bustia-v2:' + net(num)), 12);
  const temaClau = async num => (await temaBustia(num)) + '/clau';
  // pont amb Naan: els mateixos temes i la mateixa clau que fa servir Naan
  const temaNaan = async codi => 'naan/r1/' + hex(await sha('naan-relay-topic-v1:' + codi.toUpperCase()), 12) + '/ev';
  const clauNaan = codi => sha('naan-relay-aes-v1:' + codi.toUpperCase()).then(r => S.importKey('raw', r, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']));
  async function naanXifra(codi, obj) { const iv = crypto.getRandomValues(new Uint8Array(12)); const c = new Uint8Array(await S.encrypt({ name: 'AES-GCM', iv }, await clauNaan(codi), enc.encode(JSON.stringify(obj)))); const o = new Uint8Array(13 + c.length); o[0] = 1; o.set(iv, 1); o.set(c, 13); return o; }
  async function naanDesxifra(codi, b) { if (b.length < 14 || b[0] !== 1) throw 0; return JSON.parse(dec.decode(await S.decrypt({ name: 'AES-GCM', iv: b.slice(1, 13) }, await clauNaan(codi), b.slice(13)))); }

  /* ----- MQTT 3.1.1 mínim ----- */
  const cat = (...a) => { const t = a.reduce((s, x) => s + x.length, 0), o = new Uint8Array(t); let p = 0; a.forEach(x => { o.set(x, p); p += x.length; }); return o; };
  const llarg = n => { const b = []; do { let x = n % 128; n = Math.floor(n / 128); if (n) x |= 128; b.push(x); } while (n); return new Uint8Array(b); };
  const cadena = s => { const u = enc.encode(s), o = new Uint8Array(2 + u.length); o[0] = u.length >> 8; o[1] = u.length & 255; o.set(u, 2); return o; };
  const paquet = (cap, cos) => cat(new Uint8Array([cap]), llarg(cos.length), cos);
  const pConnecta = id => paquet(0x10, cat(cadena('MQTT'), new Uint8Array([4, 2, 0, 30]), cadena(id)));
  const pSubscriu = (pid, temes) => paquet(0x82, cat(new Uint8Array([pid >> 8, pid & 255]), ...temes.map(t => cat(cadena(t), new Uint8Array([0])))));
  const pDesubscriu = (pid, temes) => paquet(0xa2, cat(new Uint8Array([pid >> 8, pid & 255]), ...temes.map(cadena)));
  const pPublica = (tema, dades, retain) => paquet(retain ? 0x31 : 0x30, cat(cadena(tema), dades));

  const clientId = 'mehos_' + Math.random().toString(36).slice(2, 10);
  let pid = 1, apagat = true;
  let jo = null, priv = null, pubB64 = null, meuTema = null, codiNaan = null, temaN = null;
  let fixades = {}; // número -> la clau pública que s'hi va veure la primera vegada
  const oients = new Set(), oientsEstat = new Set(), esperaClau = new Map();
  let estat = 'apagat';
  const posaEstat = e => { if (estat === e) return; estat = e; oientsEstat.forEach(f => { try { f(e); } catch (er) {} }); };
  const emet = e => oients.forEach(f => { try { f(e); } catch (er) { console.error(er); } });
  const nouPid = () => { pid = (pid % 65000) + 1; return pid; };

  /* Es connecta a TOTS els servidors alhora: així dos telèfons sempre coincideixen en algun,
     encara que un servidor falli o cada navegador n'hagi triat un de diferent. */
  const conns = BROKERS.map(url => ({ url, ws: null, buffer: new Uint8Array(0), connectat: false, ping: null, reconnecta: null, espera: 2000 }));
  const algunConnectat = () => conns.some(c => c.connectat);
  const refesEstat = () => posaEstat(apagat ? 'apagat' : algunConnectat() ? 'connectat' : conns.some(c => c.ws) ? 'connectant' : 'desconnectat');
  // envia a tots els servidors connectats; torna cert si n'hi ha almenys un
  const envia = b => { let ok = false; conns.forEach(c => { if (c.ws && c.ws.readyState === 1 && c.connectat) { try { c.ws.send(b); ok = true; } catch (e) {} } }); return ok; };
  const esperaConnexio = (ms = 9000) => algunConnectat() ? Promise.resolve(true) : new Promise(ok => {
    const t = setTimeout(() => { treu(); ok(false); }, ms);
    const treu = MehXarxaEstat(e => { if (e === 'connectat') { clearTimeout(t); treu(); ok(true); } });
  });
  function MehXarxaEstat(f) { oientsEstat.add(f); return () => oientsEstat.delete(f); }

  function obre(c) {
    if (apagat || !jo || (c.ws && c.ws.readyState <= 1)) return;
    let s; try { s = new WebSocket(c.url, 'mqtt'); } catch (e) { return falla(c); }
    s.binaryType = 'arraybuffer'; c.ws = s; c.buffer = new Uint8Array(0); c.connectat = false; refesEstat();
    const temps = setTimeout(() => { if (!c.connectat && c.ws === s) s.close(); }, 8000);
    s.onopen = () => s.send(pConnecta(clientId));
    s.onmessage = ev => { if (typeof ev.data !== 'string') llegeix(c, new Uint8Array(ev.data)); };
    s.onclose = () => { clearTimeout(temps); clearInterval(c.ping); if (c.ws === s) c.ws = null; c.connectat = false; refesEstat(); if (!apagat) falla(c); };
    s.onerror = () => {};
  }
  function falla(c) {
    if (c.reconnecta || apagat) return;
    c.reconnecta = setTimeout(() => { c.reconnecta = null; obre(c); }, c.espera);
    c.espera = Math.min(c.espera * 2, 60000); // si un servidor no va, s'hi torna a provar cada cop més espaiat
  }
  async function enConnectar(c) {
    c.connectat = true; c.espera = 2000; refesEstat();
    c.ping = setInterval(() => c.ws && c.ws.readyState === 1 && c.ws.send(new Uint8Array([0xc0, 0])), 20000);
    const temes = [meuTema]; if (temaN) temes.push(temaN);
    c.ws.send(pSubscriu(nouPid(), temes));
    // la clau pública es publica al directori de cada servidor, com a missatge retingut
    c.ws.send(pPublica(await temaClau(jo.num), enc.encode(JSON.stringify({ v: 2, num: jo.num, pub: pubB64 })), true));
    esperaClau.forEach((_, tema) => c.ws && c.ws.send(pSubscriu(nouPid(), [tema])));
  }
  function llegeix(c, chunk) {
    c.buffer = cat(c.buffer, chunk);
    while (c.buffer.length >= 2) {
      let mult = 1, len = 0, i = 1, ok = false;
      for (; i < c.buffer.length && i <= 4; i++) { len += (c.buffer[i] & 127) * mult; if (!(c.buffer[i] & 128)) { ok = true; break; } mult *= 128; }
      if (!ok) return;
      const total = 1 + i + len; if (c.buffer.length < total) return;
      const tipus = c.buffer[0] >> 4, flags = c.buffer[0] & 15, cos = c.buffer.slice(1 + i, total); c.buffer = c.buffer.slice(total);
      if (tipus === 2) { if (cos[1] === 0) enConnectar(c); else c.ws.close(); }
      else if (tipus === 3) { const tl = (cos[0] << 8) | cos[1], tema = dec.decode(cos.slice(2, 2 + tl)), qos = (flags >> 1) & 3; rep(tema, cos.slice(2 + tl + (qos ? 2 : 0))); }
    }
  }
  const vistos = new Set();
  async function rep(tema, dades) {
    if (esperaClau.has(tema)) { let j = null; try { j = JSON.parse(dec.decode(dades)); } catch (e) {} if (!j || !j.pub) return; esperaClau.get(tema).forEach(f => f(j)); esperaClau.delete(tema); envia(pDesubscriu(nouPid(), [tema])); return; }
    if (tema.endsWith('/clau')) return;
    if (tema === meuTema) return repSegur(dades);
    if (temaN && tema === temaN) return repNaan(dades);
  }
  async function repSegur(dades) {
    let ext; try { ext = JSON.parse(dec.decode(dades)); } catch (e) { return; }
    if (!ext || ext.v !== 2 || !ext.epub) return;
    let mig; try { mig = await aesDesxifra(await clauCompartida(priv, deb64(ext.epub), 'sobre'), ext.iv, ext.ct); } catch (e) { return; }
    if (!mig || !mig.de || !mig.pub || mig.de === jo.num) return;
    if (!await comprovaNumero(mig.pub, mig.de)) return; // la clau no és d'aquest número: és fals
    if (fixades[mig.de] && fixades[mig.de] !== mig.pub) { emet({ tipus: 'alerta', de: mig.de }); return; }
    let m; try { m = await aesDesxifra(await clauCompartida(priv, deb64(mig.pub), 'missatge:' + [mig.de, jo.num].sort().join('-')), mig.iv, mig.ct); } catch (e) { return; }
    if (!m || m.a !== jo.num || Math.abs(Date.now() - m.ts) > 7 * 864e5 || vistos.has(m.id)) return;
    vistos.add(m.id); if (vistos.size > 800) vistos.clear();
    if (!fixades[mig.de]) { fixades[mig.de] = mig.pub; await dbPut('fixades', fixades); }
    if (m.tipus === 'trucada' && Date.now() - m.ts > 60000) return; // senyals de trucada massa vells
    emet({ ...m, de: mig.de });
  }
  async function repNaan(dades) {
    let env; try { env = await naanDesxifra(codiNaan, dades); } catch (e) { return; }
    if (!env || env.clientId === clientId || env.kind !== 'message:send' || !env.message) return;
    const u = env.user || {}, m = env.message; if (vistos.has(m.id)) return; vistos.add(m.id);
    const audio = (m.attachments || []).find(a => a.mimeType && a.mimeType.startsWith('audio/'));
    emet({ tipus: 'missatge', de: 'naan:' + (u.id || 'desconegut'), naan: true, nom: u.name || 'Algú de Naan', text: m.content || '', audio: audio && audio.dataUrl, id: m.id, quan: m.createdAt || Date.now() });
  }

  /* ----- busca al directori la clau pública d'un número ----- */
  async function clauDe(num, forca) {
    if (fixades[num] && !forca) return fixades[num];
    const tema = await temaClau(num);
    await esperaConnexio();
    const j = await new Promise(ok => {
      const t = setTimeout(() => ok(null), 8000);
      const llista = esperaClau.get(tema) || []; llista.push(v => { clearTimeout(t); ok(v); }); esperaClau.set(tema, llista);
      envia(pSubscriu(nouPid(), [tema]));
    });
    if (!j || !j.pub || j.num !== num || !await comprovaNumero(j.pub, num)) return null;
    if (fixades[num] && fixades[num] !== j.pub) return fixades[num];
    fixades[num] = j.pub; await dbPut('fixades', fixades); return j.pub;
  }
  async function enviaSegur(num, cos) {
    num = net(num); if (!algunConnectat()) return false;
    const pubDest = await clauDe(num); if (!pubDest) return 'sense-clau';
    const id = cos.id || ('m' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7));
    const dins = await aesXifra(await clauCompartida(priv, deb64(pubDest), 'missatge:' + [jo.num, num].sort().join('-')), { ...cos, id, a: num, nom: jo.nom, ts: Date.now() });
    const efimera = await S.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
    const epub = b64(new Uint8Array(await S.exportKey('raw', efimera.publicKey)));
    const fora = await aesXifra(await clauCompartida(efimera.privateKey, deb64(pubDest), 'sobre'), { de: jo.num, pub: pubB64, ...dins });
    // «av»: l'única pista sense xifrar, perquè el servidor de la Pi sàpiga si cal avisar (missatge o trucada nova) sense saber res més
    const av = cos.tipus === 'missatge' || (cos.tipus === 'trucada' && cos.accio === 'ring') ? 1 : 0;
    const dades = enc.encode(JSON.stringify({ v: 2, epub, av, ...fora }));
    if (dades.length > 900000) return false;
    return envia(pPublica(await temaBustia(num), dades)) ? id : false;
  }

  window.MehXarxa = {
    net,
    // crea les claus i el número la primera vegada; després els torna a llegir
    async prepara() {
      let k = await dbGet('jo');
      // les claus d'abans no es podien copiar: es fan de noves perquè es pugui fer còpia de seguretat
      if (k && k.priv && !k.priv.extractable) k = null;
      if (!k) {
        const par = await S.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
        const raw = new Uint8Array(await S.exportKey('raw', par.publicKey));
        k = { priv: par.privateKey, pub: b64(raw), num: await numeroDe(raw) };
        await dbPut('jo', k);
      }
      priv = k.priv; pubB64 = k.pub;
      fixades = (await dbGet('fixades')) || {};
      return k.num;
    },
    // còpia de seguretat xifrada amb una contrasenya
    async exporta(contrasenya, dades) {
      const k = await dbGet('jo'); if (!k) throw new Error('sense claus');
      const jwk = await S.exportKey('jwk', k.priv);
      const sal = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
      const base = await S.importKey('raw', enc.encode(contrasenya), 'PBKDF2', false, ['deriveKey']);
      const clau = await S.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: 250000 }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
      const ct = new Uint8Array(await S.encrypt({ name: 'AES-GCM', iv }, clau, enc.encode(JSON.stringify({ jwk, pub: k.pub, num: k.num, fixades, dades }))));
      return JSON.stringify({ meh_os_copia: 1, sal: b64(sal), iv: b64(iv), ct: b64(ct) });
    },
    async importa(text, contrasenya) {
      const f = JSON.parse(text); if (!f.meh_os_copia) throw new Error('no és una còpia de Meh OS');
      const base = await S.importKey('raw', enc.encode(contrasenya), 'PBKDF2', false, ['deriveKey']);
      const clau = await S.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: deb64(f.sal), iterations: 250000 }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      let c; try { c = JSON.parse(dec.decode(await S.decrypt({ name: 'AES-GCM', iv: deb64(f.iv) }, clau, deb64(f.ct)))); } catch (e) { throw new Error('contrasenya'); }
      const priv = await S.importKey('jwk', c.jwk, { name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
      if (await numeroDe(deb64(c.pub)) !== c.num) throw new Error('còpia malmesa');
      await dbPut('jo', { priv, pub: c.pub, num: c.num }); await dbPut('fixades', c.fixades || {});
      return c.dades;
    },
    async esborraClaus() { await dbPut('jo', null); await dbPut('fixades', {}); },
    async engega(perfil, opcions = {}) {
      jo = perfil; await this.prepara(); meuTema = await temaBustia(jo.num);
      codiNaan = opcions.codiNaan || null; temaN = codiNaan ? await temaNaan(codiNaan) : null;
      apagat = false; conns.forEach(c => { if (c.ws) c.ws.close(); else obre(c); });
    },
    apaga() { apagat = true; conns.forEach(c => { clearTimeout(c.reconnecta); c.reconnecta = null; if (c.ws) c.ws.close(); }); posaEstat('apagat'); },
    torna() { if (!jo) return; apagat = false; conns.forEach(c => obre(c)); },
    servidors: () => conns.map(c => ({ url: c.url, connectat: c.connectat })),
    estat: () => estat,
    enEstat(f) { oientsEstat.add(f); return () => oientsEstat.delete(f); },
    escolta(f) { oients.add(f); return () => oients.delete(f); },
    async missatge(num, text, audio, extra = {}) {
      if (String(num).startsWith('naan:')) {
        if (!codiNaan || !algunConnectat()) return null;
        const id = 'mehos_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        const user = { id: 'mehos-' + jo.num, name: jo.nom || 'Meh OS', handle: jo.num, role: 'Meh OS', color: '#ff9a00' };
        const attachments = audio ? [{ id: 'veu_' + id, name: `nota-veu-${audio.durada || 1}s.webm`, mimeType: audio.tipus || 'audio/webm', size: 0, dataUrl: audio.data }] : [];
        const b = await naanXifra(codiNaan, { kind: 'message:send', clientId, message: { id, conversationId: 'mehos', senderId: user.id, content: text || '', createdAt: Date.now(), reactions: {}, attachments }, user, ts: Date.now() });
        return envia(pPublica(temaN, b)) ? id : null;
      }
      const r = await enviaSegur(num, { tipus: 'missatge', text: text || '', audio: audio ? audio.data : null, durada: audio ? audio.durada : 0, ...extra });
      return r || null;
    },
    senyal(num, cos) { return enviaSegur(num, cos); },
    tema: () => meuTema,
    // missatges guardats pel servidor de la Pi mentre aquest telèfon no hi era
    processa(b64text) { try { return repSegur(deb64(b64text)); } catch (e) { return null; } },
    trucada(num, accio, extra = {}) { return enviaSegur(num, { tipus: 'trucada', accio, ...extra }); },
    existeix: async num => !!(await clauDe(net(num))),
    // codi de seguretat per comparar en persona: és el mateix als dos telèfons
    async codiSeguretat(num) {
      const altra = fixades[net(num)]; if (!altra) return null;
      const h = await sha([pubB64, altra].sort().join('|'));
      let s = ''; for (let i = 0; i < 6; i++) s += String(((h[i * 2] << 8) | h[i * 2 + 1]) % 100).padStart(2, '0');
      return s.replace(/(\d{4})(?=\d)/g, '$1 ');
    },
    async oblidaClau(num) { delete fixades[net(num)]; await dbPut('fixades', fixades); },
    nouCodiNaan() { const b = crypto.getRandomValues(new Uint8Array(16)); let s = ''; b.forEach(x => { s += ALFABET[x & 31]; }); return s; },
    enllacNaan: codi => `https://mehillana.github.io/naan/?room=${codi}&relay=1`,
  };
})();
