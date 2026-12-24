/* Meh OS · veus en català
   La Llana i en Meh parlen amb veus de Piper fetes en català (Ona i Pau, de la UPC),
   que funcionen dins del navegador. La primera vegada es descarrega la veu (uns 20 MB) i queda desada.
   Si no es pot fer servir, només es fa servir una veu catalana del sistema; mai una veu d'un altre idioma. */
(() => {
  'use strict';
  const VEUS = { llana: { id: 'ca_ES-upc_ona-x_low', nom: 'la Llana', velocitat: 1 }, meh: { id: 'ca_ES-upc_pau-x_low', nom: 'en Meh', velocitat: 1.12 } };
  let tts = null, carregant = null, sonant = null, torn = Promise.resolve(), avisat = {};
  const caSistema = () => ('speechSynthesis' in window) && speechSynthesis.getVoices().find(v => v.lang && v.lang.toLowerCase().replace('_', '-').startsWith('ca'));
  const lib = () => carregant || (carregant = import('./vendor/vits/vits-web.js').then(m => (tts = m)));
  async function sintetitza(text, qui) {
    const v = VEUS[qui] || VEUS.llana; await lib();
    const desades = await tts.stored().catch(() => []);
    if (!desades.includes(v.id) && !avisat[v.id]) { avisat[v.id] = true; MehOS.toast(`S’està descarregant la veu de ${v.nom}… (només la primera vegada)`); }
    return tts.predict({ text, voiceId: v.id });
  }
  function atura() { if (sonant) { sonant.pause(); sonant = null; } try { speechSynthesis.cancel(); } catch (e) {} }
  // parla(text, 'llana' | 'meh', quanAcabi)
  function parla(text, qui = 'llana', fi) {
    const acaba = () => { if (fi) { const f = fi; fi = null; f(); } };
    if (!MehOS.pref.so || !text) { setTimeout(acaba, 300); return; }
    atura();
    torn = torn.then(async () => {
      try {
        const wav = await sintetitza(text.replace(/[*_#]/g, ''), qui);
        await new Promise(ok => {
          const a = new Audio(URL.createObjectURL(wav)); sonant = a;
          a.preservesPitch = false; a.playbackRate = (VEUS[qui] || VEUS.llana).velocitat;
          a.onended = a.onerror = () => { URL.revokeObjectURL(a.src); if (sonant === a) sonant = null; ok(); };
          a.play().catch(ok);
        });
      } catch (e) {
        const v = caSistema();
        if (v) await new Promise(ok => { const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.onend = u.onerror = ok; speechSynthesis.speak(u); });
      }
      acaba();
    });
  }
  window.MehVeu = { parla, atura, prepara: qui => sintetitza('Hola', qui).catch(() => null), VEUS };
})();
