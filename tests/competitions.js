// Joue des competitions entieres a plusieurs niveaux de reussite et controle chaque changement de score
const { ouvre, bilan } = require('./outils');
const joue = ([P, N]) => {
  const st = {}, pb = new Set(), inc = k => st[k] = (st[k] || 0) + 1, $ = s => document.querySelector(s);
  const partie = (id, niv, eq) => {
    T.M.niv = niv; T.M.coupe = null; T.commence(id, eq);
    for (let i = 0; i < 400; i++) {
      const S = T.M.coupe, h = $('#app').textContent;
      if (/undefined|NaN|\[object/.test(h)) pb.add('texte casse dans ' + id);
      if (!S) return;
      if ($('.moment')) { inc($('.carte h2').textContent); if ($('#oui')) $(Math.random() < .5 ? '#oui' : '#non').click(); else $('#go').click(); continue; }
      if ($('.verdict')) { $('#suite').click(); continue; }
      const z = [...document.querySelectorAll('[data-z]:not(:disabled)')];
      if (z.length) {
        const att = S.att, av = JSON.stringify([S.sc, S.pts]); z[Math.floor(Math.random() * z.length)].click();
        if (att) { inc('eclair ' + att); if (!!$('.msg.oui') === (av === JSON.stringify([S.sc, S.pts]))) pb.add('question eclair sans effet'); } else inc('tir au but');
        $('#suite').click(); continue;
      }
      if (T.q && !T.q.fini) {
        const e = T.enjeu(S), sc = S.sc && [...S.sc], nq = S.nq, ok0 = S.ok, pts = S.pts, ok = Math.random() < P;
        T.fin(ok, 'test');
        if (sc) { if (S.sc[ok ? 0 : 1] - sc[ok ? 0 : 1] !== e.n) pb.add('but mal compte : ' + e.t); if (nq > 4) pb.add('action en trop'); }
        else if (S.riv) {
          const g = S.pts - pts, c = S.riv.find(r => r.n === S.adv[S.j - 1]); if (![0, 1, 3].includes(g) || !ok && g) pb.add('points de championnat ' + g);
          if (c && c.pts - (c.h[c.h.length - 2] || 0) !== { 3: 0, 1: 1, 0: 3 }[g]) pb.add('le rival du choc a de mauvais points');
        } else if (S.ok - ok0 !== (ok ? e.n : 0)) pb.add('points de defi');
        continue;
      }
      if ($('#go')) { $('#go').click(); continue; }
      pb.add('bloque dans ' + id); return;
    }
    pb.add('sans fin : ' + id);
  };
  let n = 0;
  for (const id of Object.keys(T.COMPS)) { const c = T.COMPS[id], l = c.eq && c.eq(); for (const niv of Object.keys(T.NIV)) for (let k = 0; k < N; k++) { partie(id, niv, l && l[Math.floor(Math.random() * l.length)]); n++; } }
  return { n, st, pb: [...pb] };
};
(async () => {
  const { nav, onglet, erreurs } = await ouvre();
  await Promise.all([.3, .7, .95].map(async P => {
    const p = await onglet({ anim: false, vit: 'sans', son: false }), r = await p.evaluate(joue, [P, 3]);
    bilan(`competitions, ${P * 100} % de reussite`, [...r.pb, ...erreurs], `${r.n} parties, ${JSON.stringify(r.st)}`);
  }));
  await nav.close();
})();
