// Chaque controle repond a un vrai appui du doigt, une seule fois, et reste assez grand
const { ouvre, touche, centre, bilan } = require('./outils');
const ECRANS = {
  accueil: 'T.accueil()', ecole: 'T.ecole()', album: 'T.album()', vitrine: 'T.vitrine()', reglages: 'T.reglages()', ...Object.fromEntries(['profil', 'partie', 'son', 'prog', 'inst', 'auto', 'zero'].map(z => ['reglages ' + z, `T.reglages("${z}")`])), competitions: 'T.competitions()', championnats: 'T.competitions();document.querySelector("[data-oa=champ]").click()', quiz: 'T.quiz()', themes: 'T.quiz();document.querySelector("[data-oa=themes]").click()', arbitrage: 'T.ecole();document.querySelector("[data-oa=arbitrage]").click()', tactique: 'T.ecole();document.querySelector("[data-oa=tactique]").click()', consigne: 'T.ouvreJeu("blason")', resultat: 'T.quiz();T.lance("match");while(T.sess.i<T.sess.liste.length&&T.q&&!document.querySelector(".bil")){T.fin(true);document.querySelector("#suite").click()}', attente: 'T.commence("cm","France");T.commence("bleus",null);T.choisit("c1")', partage: 'T.partage()', regles: 'T.infos()',
  equipes: 'T.choisit("c1")', carriere: 'T.lance("carriere")', gestes: 'T.lance("geste")', lecture: 'T.lance("lecture")', tirs: 'T.tirs(null)', tableau: 'T.commence("cm","France")', defi: 'T.commence("bleus",null)',
  fort: 'T.commence("cm","France");T.M.coupe.fort=[0];T.joue()', choix: 'T.commence("cm","France");T.M.coupe.nq=3;T.joue()', contre: 'T.commence("cm","France");T.M.coupe.att="contre";T.joue()'
};
const MEMOIRE = { prenom: 'Test', xp: 9000, album: { 'j:Zinédine Zidane': 3, 'j:Pelé': 1 }, stat: { carriere: [5, 9], tirs: [2, 9] }, hist: { '2026-12-22': [100, 3, 5] } };
const LISTE = 'button,select,summary,input,textarea';

async function morts(largeur) {
  const { nav, onglet, erreurs } = await ouvre({ largeur, memoire: MEMOIRE }), pb = []; let n = 0;
  await Promise.all(Object.entries(ECRANS).map(async ([nom, js]) => {
    const p = await onglet(), url = p.url(); let premier = true; const vus = {};
    const va = async () => { if (!premier) await p.goto(url); premier = false; await p.evaluate(js); await p.waitForTimeout(370); };
    await va();
    const nb = await p.evaluate(l => [...document.querySelectorAll(l)].filter(e => e.checkVisibility() && !e.disabled).length, LISTE);
    for (let i = 0; i < nb; i++) {
      const id = await p.evaluate(([l, i]) => { const e = [...document.querySelectorAll(l)].filter(e => e.checkVisibility() && !e.disabled)[i]; return e && Object.keys(e.dataset).filter(k => ['e', 'c', 'm', 'f', 'ch', 'z', 'r', 'i'].includes(k)).join(); }, [LISTE, i]);
      if (id) { vus[id] = (vus[id] || 0) + 1; if (vus[id] > 3) continue; }
      if (i) await va();
      const t = await p.evaluate(([l, i]) => {
        const e = [...document.querySelectorAll(l)].filter(e => e.checkVisibility() && !e.disabled)[i]; if (!e) return null;
        e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, h = document.elementFromPoint(x, y);
        window.__e = e; window.__m = 0; window.__c = 0; e.addEventListener('click', () => window.__c++);
        new MutationObserver(l => { window.__m += l.filter(m => !(m.target.closest && m.target.closest('#jauge,#pts,.gst'))).length; }).observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
        return { nom: (e.textContent || e.id).trim().slice(0, 30), x, y, w: r.width, h: r.height, couvert: !(h && (e.contains(h) || h.contains(e))) };
      }, [LISTE, i]);
      if (!t) continue; n++;
      if (t.couvert) pb.push(`${nom} ${largeur}px, recouvert : ${t.nom}`);
      if (Math.min(t.w, t.h) < 43.5) pb.push(`${nom} ${largeur}px, trop petit : ${t.nom} ${Math.round(t.w)}x${Math.round(t.h)}`);
      await p.touchscreen.tap(t.x, t.y); await p.waitForTimeout(50);
      const ok = await p.evaluate(() => window.__m || document.activeElement === window.__e || ['charge'].includes(window.__e.id));
      if (!ok) pb.push(`${nom} ${largeur}px, sans effet : ${t.nom}`);
    }
    await p.close();
  }));
  await nav.close(); bilan(`controles ${largeur} px`, [...pb, ...erreurs], `${n} appuis`);
}

/* un second appui au meme endroit ne doit rien declencher sur le nouvel ecran */
async function doubles() {
  const { nav, onglet, erreurs } = await ouvre(), pb = [];
  const cas = [
    ['le cadeau commence par la plage', '', '#pas', '!!document.querySelector(".nuit.vu #pas[hidden]")', { accueilli: false }, '#pour=Test'],
    ['la coupe ne choisit pas une equipe', 'T.competitions()', '[data-c=c1]', '!T.M.coupe'],
    ['le championnat ne choisit pas une equipe', 'T.competitions();document.querySelector("[data-oa=champ]").click()', '[data-c=POR]', '!T.M.coupe'],
    ['tout effacer demande une confirmation', 'T.reglages("zero")', '[data-zero=tout]', 'T.M.xp===500', { xp: 500 }],
    ['le tir ne part pas seul', 'T.competitions()', '#tirs', '!document.querySelector("[data-z]:disabled")'],
    ['la vignette reste ouverte', 'T.album()', '[data-f]', 'document.querySelector("#fic").open', { album: { 'j:Pelé': 3, 'j:Zinédine Zidane': 3 } }],
    ['la reponse reste affichee', 'T.lance("carriere")', '#passe', '!!document.querySelector(".verdict")'],
    ['le choix tout ou rien ne repond pas a la question', 'T.commence("cm","France");T.M.coupe.nq=3;T.joue()', '#non', '!!T.q&&!T.q.fini&&T.q.err===0'],
    ['la question eclair attend', 'T.commence("cm","France");T.M.coupe.att="contre";T.tableau()', '#go', 'T.M.coupe.att==="contre"']
  ];
  for (const [nom, js, sel, ok, m, ancre] of cas) {
    const p = await onglet(m || {}, ancre); if (js) await p.evaluate(js); await p.waitForTimeout(400);
    const c = await touche(p, sel); await p.waitForTimeout(50); await p.touchscreen.tap(...c); await p.waitForTimeout(80);
    if (!await p.evaluate(ok)) pb.push(nom);
    await p.close();
  }
  await nav.close(); bilan('double appui', [...pb, ...erreurs], `${cas.length} cas`);
}

/* la bonne reponse, touchee du doigt, est prise en compte dans tous les jeux, meme avec une horloge decalee */
async function reponses(niv, modes, n) {
  const { nav, onglet, erreurs } = await ouvre({ decalage: 12 }), pb = []; let total = 0;
  await Promise.all(modes.map(async liste => {
    const p = await onglet();
    for (const m of liste) for (let i = 0; i < n; i++) {
      await p.evaluate(([m, niv]) => { T.M.niv = niv; T.lance(m); }, [m, niv]); await p.waitForTimeout(60);
      const k = await p.evaluate(() => T.q.choix ? T.q.choix.indexOf(T.q.rep) : -1); if (k < 0) continue; total++;
      await touche(p, `[data-r="${k}"]`); // une machine chargee peut mettre un instant a repondre
      if (!await p.waitForSelector('.verdict:not(.non)', { timeout: 5000 }).catch(() => null)) pb.push(`${m} ${niv} : ${await p.evaluate(() => T.q && (T.q.titre || T.q.m))}`);
      await p.waitForTimeout(520); // au-dela du garde contre le double appui
    }
  }));
  await nav.close(); bilan(`bonnes reponses ${niv}`, [...pb, ...erreurs], `${total} appuis`);
}

/* clavier, retour du telephone, indice qui tombe pendant un appui, fiche de l'album */
async function divers() {
  const { nav, onglet, erreurs } = await ouvre(), pb = [], dit = (ok, t) => { if (!ok) pb.push(t); };
  let p = await onglet({ niv: 'pro' });
  await p.evaluate(() => T.lance('carriere')); const rep = await p.evaluate(() => T.q.rep);
  await p.fill('#rep', rep); await p.focus('#rep'); await p.keyboard.down('Enter'); await p.keyboard.down('Enter'); await p.keyboard.up('Enter'); await p.waitForTimeout(60);
  dit(await p.evaluate(() => !!document.querySelector('.verdict:not(.non)')), 'Entree au clavier saute l\'explication');
  p = await onglet(); await p.waitForTimeout(400); await touche(p, '#mix'); await p.waitForTimeout(400); await p.goBack().catch(() => {}); await p.waitForTimeout(150);
  dit(await p.evaluate(() => !!document.querySelector('.hero')), 'le retour du telephone ne ramene pas a l\'accueil');
  await touche(p, '.portes [data-v=competitions]'); await p.waitForTimeout(450); await touche(p, '[data-c=eu]'); await p.waitForTimeout(450); await p.goBack().catch(() => {}); await p.waitForTimeout(450);
  dit(await p.evaluate(() => !!document.querySelector('.espace [data-c=eu]')), 'le retour du telephone ne ramene pas a l\'espace'); await touche(p, '.haut [data-v=accueil]'); await p.waitForTimeout(250);
  dit(await p.evaluate(() => !!document.querySelector('.hero') && !(history.state && history.state.cp)), 'l\'historique garde une etape de trop');
  p = await onglet(); await p.evaluate(() => { do T.lance('geste'); while (T.q.etapes !== 4); document.querySelector('[data-ral=r]').marque = 1; document.querySelector('#ind').click(); });
  dit(await p.evaluate(() => document.querySelector('[data-ral=r]').marque === 1), 'un indice remplace le bouton Ralenti');
  p = await onglet({ album: { 'j:Pelé': 3 } }); await p.evaluate(() => T.album()); await p.waitForTimeout(400); await touche(p, '[data-f]'); await p.waitForTimeout(450);
  const c = await p.evaluate(() => { const r = document.querySelector('#fic').getBoundingClientRect(); return [r.x + 8, r.y + 8]; }); await p.touchscreen.tap(...c); await p.waitForTimeout(60);
  dit(await p.evaluate(() => document.querySelector('#fic').open), 'toucher le bord de la fiche la ferme');
  await p.touchscreen.tap(5, 5); await p.waitForTimeout(60); dit(await p.evaluate(() => !document.querySelector('#fic').open), 'toucher a cote ne ferme pas la fiche');
  /* reglages : liste, petit ecran, retour du telephone cran par cran */
  p = await onglet({ xp: 50 }); await p.waitForTimeout(400); await touche(p, '.pied [data-v=reglages]'); await p.waitForTimeout(450); await touche(p, '[data-va=partie]'); await p.waitForTimeout(450); await touche(p, '[data-k=niv][data-x=pro]'); await p.waitForTimeout(100);
  dit(await p.evaluate(() => T.M.niv === 'pro' && /Mes parties/.test(document.querySelector('.gt').textContent)), 'changer un reglage quitte sa zone');
  await p.goBack().catch(() => {}); await p.waitForTimeout(450); dit(await p.evaluate(() => /Pro, chrono/.test((document.querySelector('[data-va=partie]') || document.body).textContent) && document.activeElement.dataset.va === 'partie'), 'le retour du telephone ne ramene pas a la liste des reglages');
  await touche(p, '[data-va=infos]'); await p.waitForTimeout(450); await touche(p, '.retz'); await p.waitForTimeout(450); dit(await p.evaluate(() => !!document.querySelector('[data-va=infos]')), 'les regles ne ramenent pas aux reglages');
  await p.goBack().catch(() => {}); await p.waitForTimeout(450); dit(await p.evaluate(() => !!document.querySelector('.hero')), 'la liste des reglages ne ramene pas a l\'accueil');
  /* accueil : l'onglet choisi est retenu, l'action en jaune est la bonne */
  const jaune = () => p.evaluate(() => [...document.querySelectorAll('.hero .btn:not(.sec)')].map(b => b.id).join()); dit(await jaune() === 'jour', 'le defi du jour n\'est pas mis en avant');
  /* chaque ligne des reglages ouvre le bon ecran, et le bouton comme le telephone ramenent a la liste */
  { const g = await onglet({ xp: 900 }), liste = () => g.evaluate(() => [...document.querySelectorAll('[data-va]')].map(b => [b.dataset.va, b.querySelector('b').textContent])); await g.evaluate(() => T.reglages()); await g.waitForTimeout(400);
    for (const [k, nom] of await liste()) for (const par of k === 'par' ? ['tel'] : ['bouton', 'tel']) {
      await touche(g, `[data-va=${k}]`); await g.waitForTimeout(400); dit(await g.evaluate(n => [...document.querySelectorAll('h2')].some(h => h.checkVisibility() && h.textContent.trim() === n), nom), `reglages : "${nom}" n'ouvre pas son ecran`);
      if (par === 'bouton') await touche(g, '.retz').catch(() => dit(false, `reglages : "${nom}" sans bouton de retour`)); else await g.goBack().catch(() => {}); await g.waitForTimeout(400);
      if (!(await liste()).length) { dit(false, `reglages : "${nom}" ne ramene pas a la liste (${par})`); await g.evaluate(() => T.reglages()); await g.waitForTimeout(400); }
    }
    await g.evaluate(() => T.infos()); dit(await g.evaluate(() => { const l = [...document.querySelectorAll('#app a[href^=http]')]; return l.length > 5 && l.every(a => a.target === '_blank' && /noopener/.test(a.rel)); }), 'un lien des sources remplace le jeu'); }
  /* un espace : l'onglet est retenu, la consigne ne vient qu'au premier essai, et Quitter ramene d'ou l'on vient */
  await touche(p, '.portes [data-v=quiz]'); await p.waitForTimeout(450); await touche(p, '[data-oa=matchs]'); await p.waitForTimeout(450); await touche(p, '[data-m=match]'); await p.waitForTimeout(450);
  dit(await p.evaluate(() => !!document.querySelector('.regle') && !T.q), 'le premier essai ne montre pas la consigne'); await touche(p, '#go'); await p.waitForTimeout(450); await p.evaluate(() => T.fin(true)); await p.waitForTimeout(450); await touche(p, '.haut [data-v=retour]'); await p.waitForTimeout(450);
  dit(await p.evaluate(() => document.querySelector('[data-pa=matchs]').checkVisibility() && !document.querySelector('[data-pa=joueurs]').checkVisibility() && !!document.querySelector('#reprendP')), 'Quitter ne ramene pas a l\'onglet d\'ou l\'on vient');
  await p.goBack().catch(() => {}); await p.waitForTimeout(450); dit(await p.evaluate(() => !!document.querySelector('.hero')), 'un espace ne ramene pas a l\'accueil'); dit(await jaune() === 'reprendP', 'la partie a reprendre n\'est pas mise en avant : ' + await jaune());
  dit(await p.evaluate(() => { const r = document.querySelector('#reprendP').getBoundingClientRect(); return r.bottom < innerHeight - 70; }), 'le bouton Reprendre n\'est pas visible sans defiler');
  p = await onglet({ club: 'Paris SG' }); await p.evaluate(() => { T.commence('cm', 'France'); T.commence('bleus', null); T.accueil(); }); await p.waitForTimeout(400);
  dit(await p.evaluate(() => document.querySelectorAll('[data-rep]').length === 2), 'une epreuve efface la coupe en cours'); await touche(p, '[data-rep=cote]'); await p.waitForTimeout(450);
  dit(await p.evaluate(() => T.M.coupe.id === 'cm' && T.M.cote.id === 'bleus'), 'la coupe en attente ne reprend pas');
  await p.evaluate(() => T.choisit('c1')); await p.waitForTimeout(450); await touche(p, '#nv'); await p.waitForTimeout(450); await p.fill('#che', 'munchen'); dit(await p.evaluate(() => /Paris SG/.test(document.querySelector('.monclub').textContent) && [...document.querySelectorAll('.equipes button')].filter(b => b.checkVisibility()).length < 3 && T.M.cote.id === 'bleus'), 'la recherche d\'equipe ne filtre pas');
  await nav.close(); bilan('clavier, retour, indices, fiche', [...pb, ...erreurs]);
}
(async () => {
  const G = [['lecture'], ['geste'], ['arbitre'], ['oeil', 'horsjeu'], ['ecole', 'carriere', 'palmares'], ['tactique', 'onze', 'match', 'vestiaire', 'champion'], ['finale', 'edition', 'ballon', 'pepite'], ['blason', 'buteur', 'heros', 'extreme']];
  await doubles(); // seul : la mesure depend du rythme des appuis
  await Promise.all([divers(), reponses('espoir', G, 6)]);
  await Promise.all([morts(360), reponses('legende', G.slice(0, 5), 5)]);
})();
