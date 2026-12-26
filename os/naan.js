/* Meh OS · Naan: xats, trucades i contactes en una sola app.
   Naan era una web a part; ara viu dins de Meh OS i fa servir la mateixa xarxa xifrada. */
(() => {
  'use strict';
  const { el, pref, desa, registra, toast, dialeg, clic } = MehOS;
  const tn = t => MehOS.tn(t);
  const PESTANYES = [['xats', 'Xats', 'missatges', 'icones/missatges.svg'], ['trucades', 'Trucades', 'telefon', 'icones/telefon.svg'], ['contactes', 'Contactes', 'contactes', 'icones/contactes.svg']];
  registra({
    id: 'naan', nom: 'Naan', logo: '../logos/naan.webp', desc: 'Xats, trucades i contactes',
    obre(cos, args) {
      let actual = null, sub = null;
      const barra = el('div', { class: 'pestanyes naan-pestanyes', role: 'tablist' });
      const area = el('div', { class: 'naan-area' });
      function pintaBarra() {
        barra.innerHTML = '';
        PESTANYES.forEach(([k, nom, , ic]) => {
          const n = k === 'xats' ? Object.values(pref.converses || {}).reduce((s, c) => s + (c.noLlegits || 0), 0) : 0;
          barra.append(el('button', { type: 'button', role: 'tab', 'data-id': k, 'aria-selected': String(k === actual), onclick: () => { clic(); tria(k); } }, el('img', { src: ic, alt: '' }), tn(nom) + (n ? ` (${n})` : '')));
        });
      }
      function tria(k, a) {
        if (sub && sub.tanca) try { sub.tanca(); } catch (e) {}
        actual = k; pintaBarra(); area.innerHTML = '';
        const p = PESTANYES.find(x => x[0] === k), app = MehOS.app(p[2]);
        MehOS.titol('Naan · ' + tn(p[1]));
        sub = app.obre(area, a) || {};
      }
      cos.append(el('div', { class: 'ple naan' }, barra, area));
      tria((args && args.pestanya) || pref.naanPestanya || 'xats', args && args.args);
      const menu = () => {
        const m = typeof sub.menu === 'function' ? sub.menu() : (sub.menu || []);
        return [...m, [tn('Idioma de Naan'), 'icones/navegador.svg', idioma]];
      };
      async function idioma() {
        const v = await dialeg({ titol: tn('Idioma de Naan'), icona: 'icones/navegador.svg', opcions: [['Català', 'ca'], ['English', 'en'], ['Español', 'es']] });
        if (!v) return; pref.idiomaNaan = v === 'ca' ? null : v; desa(); tria(actual);
        toast(v === 'en' ? 'Naan is now in English.' : v === 'es' ? 'Naan ahora está en castellano.' : 'Naan ara és en català.');
      }
      return {
        rep(a) { if (!a) return; if (a.pestanya && a.pestanya !== actual) tria(a.pestanya, a.args); else if (sub.rep) sub.rep(a.args); else tria(a.pestanya || actual, a.args); },
        enrere() { return !!(sub.enrere && sub.enrere()); },
        tecla(e) { return !!(sub.tecla && sub.tecla(e)); },
        penja() { return !!(sub.penja && sub.penja()); },
        trucada() { if (sub.trucada) return sub.trucada(); if (actual !== 'trucades') { tria('trucades'); return true; } return false; },
        tanca() { pref.naanPestanya = actual; desa(); if (sub.tanca) sub.tanca(); },
        menu,
      };
    },
  });
  // el comptador de la pestanya Xats es posa al dia quan arriba un missatge
  MehOS.escoltaXarxa && MehOS.escoltaXarxa(e => { if (e.tipus === 'missatge') document.querySelectorAll('.naan-pestanyes').forEach(b => { const x = b.querySelector('[data-id=xats]'); if (x) { const n = Object.values(pref.converses || {}).reduce((s, c) => s + (c.noLlegits || 0), 0); x.lastChild.textContent = tn('Xats') + (n ? ` (${n})` : ''); } }); });
})();
