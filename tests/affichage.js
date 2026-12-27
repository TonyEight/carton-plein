// Aucun debordement de 320 a 1280 px, et controle d'accessibilite automatique (axe-core)
const fs = require('fs');
const { ouvre, bilan } = require('./outils');
let axe = null; try { axe = fs.readFileSync(process.env.AXE || require.resolve('axe-core/axe.min.js'), 'utf8'); } catch (e) { console.log('axe-core absent : seuls les debordements sont controles'); }
const FILM = 'frise:[{m:"14\'",c:0,n:1,t:""},{m:"33\'",c:1,n:2,t:"fort"},{m:"60\'",c:0,n:1,t:""}]';
const ECRANS = {
  accueil: 'T.accueil()', ecole: 'T.ecole()', album: 'T.album()', palmares: 'T.vitrine()', progression: 'T.vitrine();document.querySelector("[data-o=pro]").click()', reglages: 'T.reglages()', ...Object.fromEntries(['profil', 'partie', 'son', 'prog', 'temps', 'inst', 'auto', 'zero'].map(z => ['reglages ' + z, `T.reglages("${z}")`])), competitions: 'T.competitions()', championnats: 'T.competitions();document.querySelector("[data-oa=champ]").click()', quiz: 'T.quiz()', themes: 'T.quiz();document.querySelector("[data-oa=themes]").click()', arbitrage: 'T.ecole();document.querySelector("[data-oa=arbitrage]").click()', tactique: 'T.ecole();document.querySelector("[data-oa=tactique]").click()', consigne: 'T.ouvreJeu("blason")', resultat: 'T.quiz();T.lance("match");while(T.sess.i<T.sess.liste.length&&T.q&&!document.querySelector(".bil")){T.fin(true);document.querySelector("#suite").click()}', attente: 'T.commence("cm","France");T.commence("bleus",null);T.choisit("c1")', reprise: 'T.commence("c1","Borussia Mönchengladbach");T.accueil()', partage: 'T.partage()', regles: 'T.infos()', equipes: 'T.choisit("c1")',
  ...Object.fromEntries(['carriere', 'palmares', 'onze', 'match', 'geste', 'arbitre', 'oeil', 'lecture', 'ecole', 'extreme', 'blason', 'champion'].map(m => ['jeu ' + m, `T.lance("${m}")`])),
  reponse: 'T.lance("carriere");T.fin(true)', erreur: 'T.lance("onze");T.fin(false,"Raté")', tirs: 'T.tirs(null)', tableau: 'T.commence("cm","France")',
  fort: 'T.commence("c1","Borussia Mönchengladbach");T.M.coupe.fort=[0];T.joue()', choix: `T.commence("cm","France");Object.assign(T.M.coupe,{nq:3,sc:[2,2],${FILM}});T.joue()`, contre: `T.commence("cm","France");Object.assign(T.M.coupe,{nq:3,att:"contre",sc:[2,2],${FILM}});T.joue()`,
  temps: `T.commence("cm","France");Object.assign(T.M.coupe,{nq:4,vu:4,sc:[3,2],${FILM}});T.joue()`, championnat: 'T.commence("FRA","Lens");T.joue()', defi: 'T.commence("sifflet",null)',
  victoire: `T.commence("cm","France");Object.assign(T.M.coupe,{nq:5,sc:[4,2],${FILM}});T.joue()`, trophee: 'T.commence("bleus",null);Object.assign(T.M.coupe,{j:10,ok:11,bons:9});T.joue()',
  duelGagne: 'T.lance("carriere");T.sess.face=Array(8).fill(40);for(let i=0;i<8;i++){T.fin(true);document.querySelector("#suite").click()}', duelPerdu: 'T.lance("match");T.sess.face=Array(8).fill(300);for(let i=0;i<8;i++){T.fin(i<4,"Raté");document.querySelector("#suite").click()}',
  zone: 'T.lance("carriere");for(let i=0;i<5;i++){T.fin(true);document.querySelector("#suite").click()}', ...Object.fromEntries([0, 1, 2, 3, 4].map(i => ['page ' + (i + 1), `T.vitrine();T.M.jg=30;T.vitrine();document.querySelector('[data-o=tro]').click();document.querySelectorAll("[data-pj]")[${i}].click()`])),
  nuit: 'T.cadeau("Test","")', nuitFin: 'T.cadeau("Test","Test",{noel:true});document.querySelector("#passe").click()', souvenir: 'T.M.noel="Test||1";T.vitrine();document.querySelector("[data-o=tro]").click()',
  /* l'espace parent passe par-dessus le jeu : a garder en dernier */
  compteur: 'T.passe(1);localStorage.setItem("carton-plein-parent",JSON.stringify({h:"x",sel:"x",lim:45,we:false,u:{d:T.isoJ(),s:2200,m:0}}));T.lance("carriere")', codeParent: 'T.parent()', panneauParent: 'T.panneauP("Enregistré.")', codeOublie: 'document.querySelector("#verrou [data-p=sort]").click();T.parent();document.querySelector("#verrou [data-p=oubli]").click()',
  tempsFini: 'T.passe(3000);document.querySelector("#verrou [data-p=entre]").click();document.querySelector("#verrou [data-p=sort]").click()', activation: 'localStorage.removeItem("carton-plein-parent");T.parent()'
};
const M = { prenom: 'Test', anim: false, vit: 'sans', xp: 2600, tro: { 'cm-espoir': 1 }, suc: { but: 1 }, album: { 'j:Pelé': 3, 'j:Zinédine Zidane': 1, 'j:Lionel Messi': 2, 'j:Zico': 4, 'j:Kylian Mbappé': 5, 'j:Jens Lehmann': 4, 'j:Achraf Hakimi': 5, 'j:Joelinton': 2 }, stat: { carriere: [5, 9], onze: [1, 6] }, hist: { '2026-12-22': [100, 3, 5] } };
(async () => {
  const L = [[320, true], [360, true], [412, true], [1280, false]], pb = [], a11y = new Set();
  await Promise.all(L.map(async ([largeur, mobile], i) => {
    const { nav, onglet, erreurs } = await ouvre({ largeur, mobile, hauteur: 800, memoire: { ...M, grand: i === 1, club: ['', 'Paris SG', 'Marseille', 'Borussia Dortmund'][i] } }), p = await onglet();
    if (axe && i > 1) await p.evaluate(axe);
    for (const [nom, js] of Object.entries(ECRANS)) {
      await p.evaluate(js); await p.waitForTimeout(40);
      const w = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, [...document.querySelectorAll('button,h2,h3,.affiche span')].filter(e => {
        if (!e.checkVisibility()) return false; // on mesure le texte, pas les fonds inclines
        const b = e.getBoundingClientRect(), w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
        for (let n; n = w.nextNode();) { if (!n.data.trim() || n.parentNode.closest('svg')) continue; const t = document.createRange(); t.selectNodeContents(n); const a = t.getBoundingClientRect(); if (a.right > b.right + 2 || a.left < b.left - 2) return true; }
        return false;
      }).map(e => e.textContent.trim().slice(0, 30))]);
      const lv = await p.evaluate(() => innerWidth); if (lv > largeur + 1) pb.push(`${nom} ${largeur}px : un element elargit la page a ${lv}px`); if (w[0] > 1) pb.push(`${nom} ${largeur}px deborde de ${w[0]}px`); w[1].forEach(t => pb.push(`${nom} ${largeur}px, texte trop large : ${t}`));
      if (axe && i > 1) (await p.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'] }).then(r => r.violations.flatMap(v => v.nodes.map(n => v.id + ' : ' + n.target.join(' ') + ' ' + (n.any[0] ? n.any[0].message : '').slice(0, 130)))))).forEach(v => a11y.add(v));
    }
    pb.push(...erreurs); await nav.close();
  }));
  bilan('affichage', pb, `${Object.keys(ECRANS).length} ecrans, 4 largeurs`); if (axe) bilan('accessibilite', [...a11y]);
})();
