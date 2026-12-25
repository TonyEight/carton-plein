// Carton plein, © 2026 TonyEight. Licence GNU GPL 3, voir LICENSE
// Garde une copie du jeu pour jouer sans reseau.
// Le reseau passe en premier. S'il ne repond pas en 2,5 secondes, la copie s'affiche et la mise a jour se fait en arriere-plan.
// La page est toujours verifiee aupres du site : un navigateur ne ressert pas une ancienne version de lui-meme.
// Une reponse en erreur ou une page incomplete ne remplace jamais la copie.
const C = 'carton-plein', FICHIERS = ['./', 'carton.webmanifest'];
const estJeu = async r => { const t = await r.text(); return t.includes('id="donnees"') && t.trimEnd().endsWith('</html>'); };
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FICHIERS))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), racine = new URL('./', self.registration.scope).pathname;
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const page = e.request.mode === 'navigate';
  if (page && u.pathname !== racine && u.pathname !== racine + 'index.html') return;
  const cle = page ? './' : e.request; // une seule copie de la page, quelle que soit la fin de l'adresse
  const copie = () => caches.open(C).then(c => c.match(cle, { ignoreSearch: true })).catch(() => undefined);
  let range; const reseau = fetch(page ? new Request(u.href, { cache: 'no-cache' }) : e.request).then(async r => {
    if (!r.ok || r.redirected && page || page && !await estJeu(r.clone())) throw new Error('reponse inutilisable');
    const k = r.clone(); range = caches.open(C).then(c => c.put(cle, k));
    return r;
  });
  e.waitUntil(reseau.then(() => range).catch(() => {}));
  e.respondWith((async () => {
    const lent = new Promise(ok => setTimeout(ok, 2500)).then(copie);
    try { return await Promise.race([reseau, lent.then(r => r || reseau)]); }
    catch (x) { return (await copie()) || fetch(e.request).catch(() => Response.error()); }
  })());
});
