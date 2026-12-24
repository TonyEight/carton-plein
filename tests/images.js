// Fabrique les images du README avec les dessins, les polices et les couleurs du jeu : node images.js
const fs = require('fs'), os = require('os'), path = require('path');
const { chromium, devices } = require('playwright'), { expose } = require('./outils');
const racine = path.join(__dirname, '..'), sortie = path.join(racine, 'docs', 'images'), page = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'carton-')), 'images.html');
const ECRANS = [['Retrouver un joueur', "T.M.niv='espoir';T.lance('carriere')", 9000], ['Reconnaître un geste', "T.M.niv='espoir';T.lance('geste')", 1500], ['Gagner une coupe', "T.commence('cm','France');T.M.coupe.fort=[0];T.joue()", 1800], ['Lire le jeu', "T.M.niv='espoir';T.lance('lecture')", 1200]];
const STYLE = `<style>body{margin:0;background:none}body::before,body::after{display:none}
.im{position:relative;overflow:hidden;color:#fff;background:linear-gradient(112deg,transparent 0 57%,var(--nuit) 57% 71%,transparent 71% 75%,var(--bleu) 75% 77.5%,transparent 77.5%),linear-gradient(112deg,var(--nuit) 0 13%,transparent 13%),var(--fond)}
.im::before{content:'';position:absolute;inset:0;background:radial-gradient(circle,var(--bleu) 0 2.2px,transparent 2.7px) 0 0/13px 13px;-webkit-mask:linear-gradient(200deg,#000,transparent 46%);opacity:.75}.im>*{position:relative}
#ban{width:1280px;height:560px;display:grid;grid-template-columns:564px 1fr;align-items:center;gap:20px;padding:0 48px;box-sizing:border-box;border-bottom:8px solid var(--jaune)}#ban .nom{display:flex;align-items:center;gap:18px}#ban .nom svg{width:104px;flex:none}#ban h1{font-size:128px;line-height:.86;text-wrap:initial}#ban p{font-size:29px;line-height:1.35;margin:26px 0 0}#ban .affiche1{width:600px}
#jou{display:inline-block;margin:16px;padding:6px 16px}#jou .btn{display:inline-block;font-size:34px;padding:16px 44px}
#chi{width:1280px;box-sizing:border-box;padding:30px 40px;display:grid;grid-template-columns:repeat(6,1fr);gap:20px}#chi div{background:var(--encre);border:2px solid var(--bleu);transform:skewX(-8deg);padding:18px 8px 16px;text-align:center}#chi div>*{display:block;transform:skewX(8deg)}#chi b{font:italic 800 62px/1 'Barlow Condensed';color:var(--jaune)}#chi span{font-size:21px;margin-top:6px}
#ecr{width:1280px;box-sizing:border-box;padding:40px 36px 34px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px}#ecr figure{margin:0;text-align:center}#ecr img{width:100%;display:block;border-radius:22px;border:4px solid #fff;box-sizing:border-box}#ecr figcaption{font:italic 800 32px/1.1 'Barlow Condensed';margin-top:18px}</style>`;
(async () => {
  fs.mkdirSync(sortie, { recursive: true }); fs.writeFileSync(page, expose(fs.readFileSync(path.join(racine, 'index.html'), 'utf8')));
  const nav = await chromium.launch(), ouvre = async o => { const p = await (await nav.newContext(o)).newPage(); await p.addInitScript(() => { let g = 7; Math.random = () => (g = g * 16807 % 2147483647) / 2147483647; localStorage.setItem('carton-plein', JSON.stringify({ accueilli: true, son: false, mus: 0 })); }); await p.goto('file://' + page); await p.waitForTimeout(500); return p; };
  const vues = [];
  for (const [nom, code, attente] of ECRANS) { const p = await ouvre({ ...devices['Pixel 7'], viewport: { width: 390, height: 780 }, deviceScaleFactor: 1.5 }); await p.evaluate(code); await p.waitForTimeout(attente); vues.push([nom, (await p.screenshot()).toString('base64')]); await p.context().close(); }
  const p = await ouvre({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1.5 });
  await p.evaluate(([style, vues]) => {
    const affiche = document.querySelector('.affiche1').outerHTML, logo = document.querySelector('.logo svg').outerHTML, n = x => x.toLocaleString('fr-FR').replace(/\s/g, ' '), D = T.D;
    const chiffres = [[Object.keys(T.MODES).length, 'jeux de questions'], [Object.keys(T.COMPS).length, 'compétitions'], [n(D.joueurs.length), 'joueurs'], [D.clubs.length + D.fiches.length, 'clubs'], [D.geste.length, 'gestes animés'], [n(Object.values(T.catalogue()).reduce((s, c) => s + c[1].length, 0)), 'vignettes']];
    document.body.className = ''; document.body.innerHTML = style + `<div class="im" id="ban"><div><div class="nom">${logo}<h1>Carton<br>plein</h1></div><p>Plus de 50 ans de football à deviner,<br>à arbitrer et à comprendre.</p></div>${affiche}</div><div id="jou"><span class="btn">Jouer maintenant</span></div><div class="im" id="chi">${chiffres.map(c => `<div><b>${c[0]}</b><span>${c[1]}</span></div>`).join('')}</div><div class="im" id="ecr">${vues.map(v => `<figure><img src="data:image/png;base64,${v[1]}"><figcaption>${v[0]}</figcaption></figure>`).join('')}</div>`;
  }, [STYLE, vues]);
  await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode())]));
  for (const [id, nom] of [['ban', 'banniere'], ['jou', 'jouer'], ['chi', 'chiffres'], ['ecr', 'ecrans']]) { await p.locator('#' + id).screenshot({ path: path.join(sortie, nom + '.png'), omitBackground: true }); console.log('image   ' + nom + '.png'); }
  /* les icones d'installation, tirees du dessin build/icone.svg */
  const dessin = fs.readFileSync(path.join(racine, 'build', 'icone.svg'), 'utf8'), adresse = x => 'data:image/svg+xml;base64,' + Buffer.from(x).toString('base64');
  // icone-ronde garde une marge : Android la decoupe en rond
  const svgs = nom => adresse(nom === 'icone-ronde' ? dessin.replace('viewBox="0 0 1000 1000"', 'viewBox="-90 -90 1180 1180"') : dessin);
  for (const [nom, t] of [['icone', 180], ['icone-192', 192], ['icone-512', 512], ['icone-ronde', 512]]) { const i = await nav.newPage({ viewport: { width: t, height: t } }); await i.setContent(`<body style="margin:0"><img src="${svgs(nom)}" width="${t}" height="${t}" style="display:block">`); await i.evaluate(() => document.images[0].decode()); await i.screenshot({ path: path.join(racine, nom + '.png') }); await i.close(); console.log('image   ' + nom + '.png'); }
  await nav.close();
})();
