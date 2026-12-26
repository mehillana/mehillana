/* Cartera de /mehillana · biblioteca per a les eines: clau de l'aparell, peticions signades i punts.
   Qualsevol eina de mehillana.github.io la pot carregar i cridar MehCartera.guanya('motiu'). */
(() => {
  'use strict';
  if (window.MehCartera) return;
  const S = crypto.subtle, enc = new TextEncoder();
  const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b)));
  const obreDb = () => new Promise((ok, ko) => { const r = indexedDB.open('mehillana-cartera', 1); r.onupgradeneeded = () => r.result.createObjectStore('claus'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
  const dbGet = async k => { const d = await obreDb(); return new Promise((ok, ko) => { const r = d.transaction('claus').objectStore('claus').get(k); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); }); };
  const dbPut = async (k, v) => { const d = await obreDb(); return new Promise((ok, ko) => { const r = d.transaction('claus', 'readwrite').objectStore('claus').put(v, k); r.onsuccess = () => ok(); r.onerror = () => ko(r.error); }); };
  let clauP = null, apiP = null, ultimTs = 0;
  async function clau(crea = true) {
    let k = await dbGet('jo');
    if (!k && crea) {
      const par = await S.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
      k = { priv: par.privateKey, pub: b64(await S.exportKey('spki', par.publicKey)) };
      await dbPut('jo', k);
    }
    return k;
  }
  const api = () => apiP || (apiP = fetch('/servidor.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : {}).then(j => (j && j.api ? String(j.api).replace(/\/$/, '') : null)).catch(() => null));
  async function peticio(accio, dades = {}) {
    const a = await api(); if (!a) throw new Error('servidor');
    const k = await (clauP || (clauP = clau())); clauP = null;
    ultimTs = Math.max(Date.now(), ultimTs + 1);
    const cos = JSON.stringify({ pub: k.pub, ts: ultimTs, accio, dades });
    const sig = b64(await S.sign({ name: 'ECDSA', hash: 'SHA-256' }, k.priv, enc.encode(cos)));
    let r;
    try { r = await fetch(a + '/api/cartera', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cos, sig }) }); }
    catch (e) { throw new Error('servidor'); }
    const j = await r.json().catch(() => ({ ok: false, error: 'Resposta estranya del servidor.' }));
    if (j.ok && j.compte) localStorage.setItem('mehillana-cartera', '1');
    if (j.esborrat) localStorage.removeItem('mehillana-cartera');
    return j;
  }
  window.MehCartera = {
    peticio,
    te: () => localStorage.getItem('mehillana-cartera') === '1',
    // dona punts per fer servir una eina (el servidor posa el límit de cada dia); no fa res si no tens cartera
    async guanya(motiu) { if (!window.MehCartera.te()) return 0; try { const r = await peticio('guanya', { motiu }); return r.guanyats || 0; } catch (e) { return 0; } },
    async exporta() { const k = await clau(false); if (!k) return null; return JSON.stringify({ cartera_mehillana: 1, jwk: await S.exportKey('jwk', k.priv), pub: k.pub }); },
    async importa(text) {
      const f = JSON.parse(text); if (!f.cartera_mehillana) throw new Error('fitxer');
      const priv = await S.importKey('jwk', f.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign']);
      await dbPut('jo', { priv, pub: f.pub }); localStorage.setItem('mehillana-cartera', '1');
    },
  };
})();
