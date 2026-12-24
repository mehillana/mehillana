/* Meh OS · xarxa
   Fa servir el mateix protocol que Naan: MQTT sobre WebSocket als servidors públics,
   amb el contingut xifrat amb AES-GCM. Cada telèfon escolta la seva «bústia»,
   una sala de Naan que surt del seu número. Per escriure o trucar a algú,
   s'envia a la bústia del seu número. */
(() => {
  'use strict';
  const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
  const ALFABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const enc = new TextEncoder(), dec = new TextDecoder();
  const sha = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s)));
  const net = n => String(n || '').replace(/\D/g, '');

  /* ----- el mateix codi de sala, tema i clau que Naan ----- */
  async function codiBustia(num) { const b = await sha('meh-os-bustia-v1:' + net(num)); let s = ''; for (let i = 0; i < 16; i++) s += ALFABET[b[i] & 31]; return s; }
  async function prefix(codi) { const b = await sha('naan-relay-topic-v1:' + codi.toUpperCase()); let h = ''; for (let i = 0; i < 12; i++) h += b[i].toString(16).padStart(2, '0'); return 'naan/r1/' + h; }
  const claus = new Map();
  const clau = codi => { codi = codi.toUpperCase(); if (!claus.has(codi)) claus.set(codi, sha('naan-relay-aes-v1:' + codi).then(r => crypto.subtle.importKey('raw', r, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']))); return claus.get(codi); };
  async function xifra(codi, obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await clau(codi), enc.encode(JSON.stringify(obj))));
    const out = new Uint8Array(13 + c.length); out[0] = 1; out.set(iv, 1); out.set(c, 13); return out;
  }
  async function desxifra(codi, b) {
    if (b.length < 14 || b[0] !== 1) throw new Error('trama');
    return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(1, 13) }, await clau(codi), b.slice(13))));
  }

  /* ----- MQTT 3.1.1 mínim ----- */
  const cat = (...a) => { const t = a.reduce((s, x) => s + x.length, 0), o = new Uint8Array(t); let p = 0; a.forEach(x => { o.set(x, p); p += x.length; }); return o; };
  const llarg = n => { const b = []; do { let x = n % 128; n = Math.floor(n / 128); if (n) x |= 128; b.push(x); } while (n); return new Uint8Array(b); };
  const cadena = s => { const u = enc.encode(s), o = new Uint8Array(2 + u.length); o[0] = u.length >> 8; o[1] = u.length & 255; o.set(u, 2); return o; };
  const paquet = (cap, cos) => cat(new Uint8Array([cap]), llarg(cos.length), cos);
  const connecta = id => paquet(0x10, cat(cadena('MQTT'), new Uint8Array([4, 2, 0, 30]), cadena(id)));
  const subscriu = (pid, temes) => paquet(0x82, cat(new Uint8Array([pid >> 8, pid & 255]), ...temes.map(t => cat(cadena(t), new Uint8Array([0])))));
  const publica = (tema, dades) => paquet(0x30, cat(cadena(tema), dades));

  const clientId = 'mehos_' + Math.random().toString(36).slice(2, 10);
  let ws = null, buffer = new Uint8Array(0), connectat = false, indexBroker = 0, errors = 0, pid = 1, ping = null, reconnecta = null, apagat = false;
  let jo = null, meuCodi = null, meuTema = null;
  const oients = new Set(), oientsEstat = new Set();
  let estat = 'desconnectat';
  const posaEstat = e => { if (estat === e) return; estat = e; oientsEstat.forEach(f => { try { f(e); } catch (er) {} }); };

  function obre() {
    if (apagat || !jo || (ws && ws.readyState <= 1)) return;
    posaEstat('connectant');
    let s;
    try { s = new WebSocket(BROKERS[indexBroker % BROKERS.length], 'mqtt'); } catch (e) { return falla(); }
    s.binaryType = 'arraybuffer'; ws = s; buffer = new Uint8Array(0); connectat = false;
    const temps = setTimeout(() => { if (!connectat && ws === s) s.close(); }, 8000);
    s.onopen = () => s.send(connecta(clientId));
    s.onmessage = ev => { if (typeof ev.data !== 'string') llegeix(new Uint8Array(ev.data)); };
    s.onclose = () => { clearTimeout(temps); clearInterval(ping); ws = null; connectat = false; posaEstat('desconnectat'); if (!apagat) falla(); };
    s.onerror = () => {};
  }
  function falla() {
    if (reconnecta || apagat) return;
    errors++; if (errors >= 2) { errors = 0; indexBroker++; }
    reconnecta = setTimeout(() => { reconnecta = null; obre(); }, 2000);
  }
  function llegeix(chunk) {
    buffer = cat(buffer, chunk);
    while (buffer.length >= 2) {
      let mult = 1, len = 0, i = 1, ok = false;
      for (; i < buffer.length && i <= 4; i++) { len += (buffer[i] & 127) * mult; if (!(buffer[i] & 128)) { ok = true; break; } mult *= 128; }
      if (!ok) return;
      const total = 1 + i + len; if (buffer.length < total) return;
      const tipus = buffer[0] >> 4, flags = buffer[0] & 15, cos = buffer.slice(1 + i, total); buffer = buffer.slice(total);
      if (tipus === 2) {
        if (cos[1] === 0) { connectat = true; errors = 0; posaEstat('connectat'); ping = setInterval(() => ws && ws.readyState === 1 && ws.send(new Uint8Array([0xc0, 0])), 20000); ws.send(subscriu(pid++, [meuTema + '/ev'])); }
        else ws.close();
      } else if (tipus === 3) {
        const tl = (cos[0] << 8) | cos[1], tema = dec.decode(cos.slice(2, 2 + tl)), qos = (flags >> 1) & 3;
        rep(tema, cos.slice(2 + tl + (qos ? 2 : 0)));
      }
    }
  }
  const vistos = new Set();
  async function rep(tema, dades) {
    if (tema !== meuTema + '/ev') return;
    let env; try { env = await desxifra(meuCodi, dades); } catch (e) { return; }
    if (!env || env.clientId === clientId) return;
    const clauVist = env.kind + ':' + (env.message ? env.message.id : env.id || env.ts);
    if (vistos.has(clauVist)) return; vistos.add(clauVist); if (vistos.size > 500) vistos.clear();
    // un missatge de Naan o d'un altre Meh OS
    if (env.kind === 'message:send' && env.message) {
      const u = env.user || {}, m = env.message;
      const audio = (m.attachments || []).find(a => a.mimeType && a.mimeType.startsWith('audio/'));
      const deMeh = String(u.id || '').startsWith('mehos-') && net(u.handle);
      emet({ tipus: 'missatge', de: deMeh ? net(u.handle) : 'naan:' + (u.id || 'desconegut'), naan: !deMeh, nom: u.name || 'Algú de Naan', text: m.content || '', audio: audio && audio.dataUrl, id: m.id, quan: m.createdAt || Date.now() });
    }
    if (env.kind === 'meh:trucada' && env.de) emet({ tipus: 'trucada', ...env });
  }
  const emet = e => oients.forEach(f => { try { f(e); } catch (er) { console.error(er); } });

  async function envia(num, env) {
    if (!ws || ws.readyState !== 1 || !connectat) return false;
    // als de Naan se'ls respon a la nostra bústia, que és la sala on són
    const codi = String(num).startsWith('naan:') ? meuCodi : await codiBustia(num), t = await prefix(codi);
    const dades = await xifra(codi, { ...env, clientId, ts: Date.now() });
    if (dades.length > 900000) return false;
    ws.send(publica(t + '/ev', dades)); return true;
  }
  const usuari = () => ({ id: 'mehos-' + jo.num, name: jo.nom || 'Meh OS', handle: jo.num, role: 'Meh OS', color: '#ff9a00' });

  window.MehXarxa = {
    net, codiBustia,
    async engega(perfil) {
      jo = perfil; meuCodi = await codiBustia(jo.num); meuTema = await prefix(meuCodi); apagat = false;
      if (ws) ws.close(); else obre();
    },
    apaga() { apagat = true; clearTimeout(reconnecta); reconnecta = null; if (ws) ws.close(); posaEstat('apagat'); },
    torna() { apagat = false; obre(); },
    estat: () => estat,
    enEstat(f) { oientsEstat.add(f); return () => oientsEstat.delete(f); },
    escolta(f) { oients.add(f); return () => oients.delete(f); },
    // missatge en format de Naan, perquè també es pugui llegir des de Naan
    async missatge(num, text, audio) {
      const id = 'mehos_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const attachments = audio ? [{ id: 'veu_' + id, name: `nota-veu-${audio.durada || 1}s.webm`, mimeType: audio.tipus || 'audio/webm', size: audio.mida || 0, dataUrl: audio.data }] : [];
      const ok = await envia(num, { kind: 'message:send', message: { id, conversationId: 'mehos', senderId: usuari().id, content: text || '', createdAt: Date.now(), reactions: {}, attachments }, user: usuari() });
      return ok ? id : null;
    },
    trucada(num, accio, extra = {}) { return envia(num, { kind: 'meh:trucada', de: jo.num, nom: jo.nom, accio, ...extra, id: Math.random().toString(36).slice(2) }); },
    enllacNaan: async () => `https://mehillana.github.io/naan/?room=${await codiBustia(jo.num)}&relay=1`,
  };
})();
