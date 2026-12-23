// Tire des milliers de questions : choix valides, bonne reponse presente, aucune fuite, album et generateurs coherents
const { ouvre, bilan } = require('./outils');
const parNiveau = ([niv, n]) => {
  const pb = {}, dit = (k, x) => (pb[k] = pb[k] || new Set()).add(x), CL = T.clesAlbum(), d = document.createElement('div'), txt = h => (d.innerHTML = h, d.textContent); let total = 0;
  const VISIBLE = ['tactique', 'ecole', 'arbitre', 'horsjeu', 'geste', 'oeil', 'lecture'];
  const un = (tag, m, f, comp, th) => {
    T.M.niv = niv; T.setSess({ niv, comp, th, mode: m });
    for (let i = 0; i < n; i++) {
      let q; try { q = T.MODES[m].cree(f); } catch (e) { dit(tag, 'plante : ' + e.message); continue; } total++;
      const c = [q.rep, ...q.faux];
      if (new Set(c).size !== (q.choix ? q.choix.length : m === 'horsjeu' ? 2 : 4) || q.choix && !q.choix.includes(q.rep)) dit(tag, 'choix : ' + c);
      if (q.cle && !CL.has(q.cle)) dit(tag, 'hors album : ' + q.cle);
      if (!q.choix && !T.MODES[m].noms().includes(q.rep)) dit(tag, 'impossible a saisir : ' + q.rep);
      for (let k = 1; k <= q.etapes; k++) { const h = q.vue(k); if (/undefined|null|NaN|\[object/.test(h)) dit(tag, 'vide : ' + q.rep); if (!VISIBLE.includes(m) && (' ' + T.N(txt(h)) + ' ').includes(' ' + T.N(q.rep.replace(/ \(.*/, '')) + ' ')) dit(tag, 'reponse visible : ' + q.rep); }
      if (/undefined|NaN|>null/.test(q.fiche() + q.vue(q.etapes, true))) dit(tag, 'fiche : ' + q.rep);
    }
  };
  for (const m in T.MODES) un(m, m);
  for (const [id, c] of Object.entries(T.COMPS)) new Map(c.q.map(x => [x[0], x])).forEach(x => un(id + ' ' + x[0], x[0], x[1], {}, id));
  return { total, pb: Object.entries(pb).flatMap(([k, v]) => [...v].slice(0, 4).map(x => `${k} ${niv}, ${x}`)) };
};
const reste = () => {
  const pb = new Set(), dz = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]); let n = 0;
  for (const niv of Object.keys(T.NIV)) {
    T.M.niv = niv; T.setSess({ niv });
    for (const th of [T.LIBE, ...Object.values(T.COMPS).map(c => c.e)]) for (let i = 0; i < 150; i++) { const x = T.eclair(th); n++; if (!x || new Set(x.ch).size !== 4 || !x.ch.includes(x.rep) || /undefined|NaN/.test(x.t + x.ch)) pb.add('eclair ' + (x && x.t)); }
    for (const k of Object.keys(T.LEC)) for (let i = 0; i < 200; i++) {
      const x = T.creeLec(k); n++;
      if (k === 'libre' || k === 'espace') { const l = x.o.map(p => Math.min(...x.r.map(r => dz(p, r)))); if (l.some((v, j) => j !== x.g && v >= l[x.g] * .75)) pb.add(k + ' ambigu ' + niv); }
      if (k === 'ligne' && x.o.some((p, j) => j !== x.g && p[1] > x.o[x.g][1] - 8)) pb.add('ligne ambigue ' + niv);
      if (k === 'presse') { const l = x.o.map(p => dz(p, x.r[0])); if (l.indexOf(Math.min(...l)) !== x.g) pb.add('presse fausse ' + niv); }
      if (k === 'surnombre') { const z = [0, 0, 0], w = p => p[0] < 91 ? 0 : p[0] < 169 ? 1 : 2; x.b.slice(0, -1).forEach(p => z[w(p)]++); x.r.forEach(p => z[w(p)]--); if (z.some((v, j) => j === x.g ? v < 1 : v > 0)) pb.add('surnombre faux ' + niv); }
      if (k !== 'surnombre') for (let a = 0; a < 4; a++) for (let c = a + 1; c < 4; c++) if (dz(x.o[a], x.o[c]) < 38) pb.add(k + ' : lettres trop proches');
    }
    for (let i = 0; i < 500; i++) { const o = T.creeOeil(); n++; if (!o.ch.includes(o.rep) || /NaN|undefined/.test(o.vue(false) + o.vue(true))) pb.add('oeil ' + o.cas); T.creeHJ(); }
  }
  for (const [k, c] of Object.entries(T.catalogue())) { if (new Set(c[1].map(x => x.k)).size !== c[1].length) pb.add('album, doublons : ' + k); for (const x of c[1]) if (/undefined|NaN|>null/.test(x.d() + x.f() + x.n + x.i) || ![1, 2, 3].includes(x.t)) pb.add('album : ' + x.k); }
  return { n, pb: [...pb] };
};
(async () => {
  const { nav, onglet, erreurs, reseau } = await ouvre();
  await Promise.all([...['espoir', 'pro', 'legende'].map(async niv => { const r = await (await onglet()).evaluate(parNiveau, [niv, 50]); bilan('questions ' + niv, r.pb, r.total + ' tirages'); }),
    (async () => { const r = await (await onglet()).evaluate(reste); bilan('generateurs et album', r.pb, r.n + ' tirages'); })()]);
  await nav.close(); bilan('aucune erreur, aucune requete reseau', [...erreurs, ...reseau]);
})();
