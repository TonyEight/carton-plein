# Carton plein, © 2026 TonyEight. Licence GNU GPL 3, voir LICENSE
"""Cree les codes de secours de l'espace parent.
python3 -I build/secours.py PAGE.html    tire 400 codes, garde leurs empreintes dans secours.json et ecrit la page privee qui donne les codes
La page contient les codes en clair : la garder pour soi, hors du depot. Relancer la commande remplace tous les codes."""
import sys,os,json,base64,hashlib,secrets
B=os.path.dirname(os.path.abspath(__file__))+'/'; N0,N,LETTRES=100,400,'0123456789ABCDEFGHJKMNPQRSTVWXYZ'
PAGE='''<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Codes de secours, Carton plein</title>
<style>*{box-sizing:border-box}body{margin:0;min-height:100vh;background:#0b1026;color:#0b1026;font:18px/1.45 system-ui,sans-serif;padding:24px 16px}main{max-width:520px;margin:auto;background:#fff;padding:24px;border-top:8px solid #ffde3b}h1{font-size:30px;line-height:1.1;margin:0 0 12px}label{font-weight:700;display:block;margin:18px 0 6px}input{font:700 34px/1 ui-monospace,monospace;width:100%;padding:12px;border:3px solid #0b1026;letter-spacing:.15em}#c{font:700 clamp(23px,7.5vw,34px)/1.2 ui-monospace,monospace;margin:18px 0 8px;white-space:nowrap}textarea{width:100%;font:inherit;padding:10px;border:2px solid #8b93b5}button{font:700 19px system-ui,sans-serif;padding:13px 22px;border:0;background:#ffde3b;color:#0b1026;margin:10px 10px 0 0}#z{color:#c1121f;font-weight:700}small{display:block;margin-top:18px;color:#4a5276}</style>
<main><h1>Code de secours</h1><p>Le parent ouvre l'espace parent du jeu, touche "Code oublié ?" et te donne le numéro affiché.</p><label for="n">Numéro de la demande</label><input id="n" inputmode="numeric" maxlength="3" autocomplete="off" placeholder="000"><p id="z" role="status"></p>
<div id="r" hidden><p id="c"></p><label for="t">Message à envoyer</label><textarea id="t" rows="5" readonly></textarea><button id="e">Envoyer</button><button id="k">Copier</button><p id="s" role="status"></p></div>
<small>Chaque code marche une seule fois, pour ce numéro. Garde cette page pour toi : elle contient tous les codes.</small></main>
<script>const C=__CODES__,$=i=>document.getElementById(i);$('n').oninput=()=>{const n=$('n').value.trim(),c=/^\\d{3}$/.test(n)?C[n-__N0__]:null;$('s').textContent='';$('z').textContent=n.length===3&&!c?'Ce numéro n\\'existe pas. Il va de __N0__ à __N1__.':'';$('r').hidden=!c;if(c){$('c').textContent=c;$('t').value='Carton plein, code de secours pour la demande '+n+' : '+c+'\\nIl marche une seule fois. Le jeu te demandera ensuite de choisir un nouveau code parental.'}};
$('k').onclick=()=>{$('t').select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}$('s').textContent=ok?'Copié.':'Appuie longuement sur le message pour le copier.'};$('e').onclick=()=>{if(navigator.share)navigator.share({text:$('t').value}).catch(()=>{});else $('k').click()};</script></html>
'''
if __name__=='__main__':
    if len(sys.argv)!=2: sys.exit(__doc__)
    dest=os.path.abspath(sys.argv[1])
    if dest.startswith(os.path.dirname(os.path.dirname(B))+os.sep): sys.exit('Choisir un dossier hors du depot : cette page contient les codes en clair.')
    codes=[''.join(secrets.choice(LETTRES) for _ in range(12)) for _ in range(N)]
    vus=[base64.b64encode(hashlib.pbkdf2_hmac('sha256',c.encode(),f'carton-plein-secours-{N0+i}'.encode(),100000,15)).decode() for i,c in enumerate(codes)]
    open(B+'secours.json','w',encoding='utf8').write(json.dumps(''.join(vus))+'\n')
    beau=[f'{c[:4]}-{c[4:8]}-{c[8:]}' for c in codes]
    open(dest,'w',encoding='utf8').write(PAGE.replace('__CODES__',json.dumps(beau)).replace('__N0__',str(N0)).replace('__N1__',str(N0+N-1))); os.chmod(dest,0o600)
    print(N,'codes, page privee :',dest)
