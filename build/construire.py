"""Construit donnees.json puis la page autonome. Usage : python3 -I construire.py <dossier des sources clonees>"""
import sys,os,re,csv,json,base64,unicodedata,collections
B=os.path.dirname(os.path.abspath(__file__))+'/'; sys.path.insert(0,B)
S=sys.argv[1].rstrip('/')+'/'
import titres as T
from pays import P,VILLES
from clubs_fr import FR
csv.field_size_limit(10**8)
def n(s): return re.sub('[^a-z0-9]','',unicodedata.normalize('NFKD',s.replace('ø','o').replace('ł','l').replace('Ø','O').replace('Ł','L').replace('ı','i').replace('đ','d').replace('æ','ae').replace('œ','oe')).encode('ascii','ignore').decode().lower())
def rd(f): return list(csv.DictReader(open(S+f,encoding='utf8')))
manq=collections.Counter()
def pays(x):
    if x in P: return P[x]
    manq[x]+=1; return x
# --- Coupe du monde (Fjelstul)
JF='jfjelstul_worldcup/data-csv/'
men=lambda r:"Women" not in r['tournament_name']
def nomj(r): return (r['family_name'] if r['given_name'] in('not applicable','') else r['given_name']+' '+r['family_name'])
app=[r for r in rd(JF+'player_appearances.csv') if men(r) and int(r['match_date'][:4])>=1970]
squads=[r for r in rd(JF+'squads.csv') if men(r) and int(r['tournament_id'][3:])>=1970]
buts=[r for r in rd(JF+'goals.csv') if men(r) and int(r['match_date'][:4])>=1970 and r['own_goal']=='0']
cdm=collections.defaultdict(lambda:{'ans':set(),'m':0,'b':0,'pays':''})
for r in squads: d=cdm[n(nomj(r))]; d['ans'].add(int(r['tournament_id'][3:])); d['pays']=pays(r['team_name'])
for r in app: cdm[n(nomj(r))]['m']+=1
for r in buts: cdm[n(nomj(r))]['b']+=1
RES=rd('martj42_international_results/results.csv'); GO=rd('martj42_international_results/goalscorers.csv'); SH={(r['date'],r['home_team'],r['away_team']):r['winner'] for r in rd('martj42_international_results/shootouts.csv')}
gm=collections.defaultdict(list)
for g in GO: gm[(g['date'],g['home_team'],g['away_team'])].append(g)
b26=collections.Counter()
for r in RES:
    if r['tournament']=='FIFA World Cup' and r['date'][:4]=='2026':
        for g in gm[(r['date'],r['home_team'],r['away_team'])]:
            if g['own_goal']!='TRUE': b26[(n(g['scorer']),pays(g['team']),g['scorer'])]+=1
# --- Ballon d'Or
bo=collections.defaultdict(list)
for r in rd('SpoicyCurri_ballon-d-ata/data/ballon_dor_all_years.csv'):
    k=n(r['player']); k='ronaldobresil' if k=='ronaldo' else k
    try: bo[k].append((int(r['year']),int(float(r['rank']))))
    except ValueError: pass
bo['harrykane'].append((2026,1)); bo['kylianmbappe'].append((2026,2)); bo['lamineyamal'].append((2026,3))
ALIAS={'andriychevtchenko':'andriyshevchenko','hristostoitchkov':'hristostoichkov','olegblokhine':'olegblokhin','ronaldobresil':'ronaldo','juninho':'juninhopernambucano'}
# --- Carrieres
RESV=re.compile(r' (B|C|II|III|2|3|U21)$|^Jong |^x B$| II ')
J=[]; vus=set()
def fusion(sp):
    """Regroupe les passages consecutifs dans un meme club (prolongation, pret transforme)."""
    out=[]
    for c,s,e,p in sp:
        if out and out[-1][0]==c: out[-1][2]=max(out[-1][2],e); out[-1][3]=out[-1][3] and p
        else: out.append([c,s,e,p])
    return out
for l in open(B+'legendes.txt',encoding='utf8'):
    if l[0]=='#' or not l.strip(): continue
    a,b,c,d=l.strip().split('|'); sp=[]
    for x in d.split(';'):
        m=re.match(r'(.+) (\d{4})(?:(-)(\d{4})?)?( p)?$',x); s=int(m[2])
        sp.append([m[1],s,int(m[4]) if m[4] else (9999 if m[3] else s),bool(m[5])])
    J.append(dict(nom=a,nat=b,pos=c,c=fusion(sp),leg=1)); vus.add(n(a)); vus.add(ALIAS.get(n(a),n(a)))
fg=json.load(open(S+'HaimiRich99_footguess/player_dict.json',encoding='utf8'))
rej=[]
for p,v in fg.items():
    if n(p) in vus or n(p) in('juninhopernambucano','xavihernandez'): continue
    sp=[];ok=True
    for c in v['career']:
        cl=FR.get(c['club'],c['club'])
        if RESV.search(c['club']) or RESV.search(cl): continue
        y=[int(q) for q in re.findall(r'\d{4}',c['years'])]
        if not y: ok=False;break
        ouvert=bool(re.search('[–-]\\s*$',c['years']))
        s,e=y[0],(9999 if ouvert else y[-1])
        if e<s or s<1970 or (e!=9999 and e>2026): ok=False;break
        pret=any(q[1]<=s and e<q[2] and q[0]!=cl for q in sp)
        sp.append([cl,s,e,pret])
    sp=fusion(sp)
    if not ok or len(sp)<1: rej.append(p); continue
    J.append(dict(nom=p,c=sp,leg=0))
# --- Identites (reep)
want=collections.defaultdict(list)
for j in J: want[ALIAS.get(n(j['nom']),n(j['nom']))].append(j)
cand=collections.defaultdict(list)
for r in csv.DictReader(open(S+'withqwerty_reep/data/people.csv',encoding='utf8')):
    if r['type']!='player': continue
    for k in {n(r['name']),n(r['full_name'])}:
        if k in want: cand[k].append(r)
def POS(p):
    p=p.lower()
    return '' if not p else 'G' if 'goal' in p else 'M' if 'midfield' in p else 'D' if 'defen' in p or 'back' in p or 'sweeper' in p else 'A'
SELEC={}
for g in GO:
    if g['date']>='1998' and g['own_goal']!='TRUE': SELEC.setdefault(n(g['scorer']),pays(g['team']))
AN=dict(x.split(':') for x in "Lothar Matthäus:1961|Xavi:1980|Frank Lampard:1978|Oleg Blokhine:1952|Paulo Futre:1966|Harald Schumacher:1954|Djibril Cissé:1981|Falcão:1953|Mark Hughes:1963".split('|'))
sansid=[]; uk=[]; diff=[]; UK={}
NATC=dict(x.split(':') for x in "Destiny Udogie:Italie|Boubacar Kamara:France|Josuha Guilavogui:France|Maxime Lopez:France|Ihlas Bebou:Togo|Vincenzo Grifo:Italie|Jordan Amavi:France|Ethan Pinnock:Jamaïque|Josh Maja:Nigeria|Ignacio Pussetto:Argentine|Wes Morgan:Jamaïque|Nuri Şahin:Turquie".split('|'))
MANU=dict(x.split(':') for x in "Henrikh Mkhitaryan:Arménie,M,1989|Allan Saint-Maximin:France,A,1997|João Moutinho:Portugal,M,1986|José Giménez:Uruguay,D,1995|Mario Hermoso:Espagne,D,1995|José Gayà:Espagne,D,1995|Sergio Canales:Espagne,M,1991|Alfred Finnbogason:Islande,A,1989|Anthony Lopes:Portugal,G,1990|Radamel Falcao:Colombie,A,1986|Sven Botman:Pays-Bas,D,2000|Hamari Traoré:Mali,D,1992|Jean Michaël Seri:Côte d'Ivoire,M,1991|Max-Alain Gradel:Côte d'Ivoire,A,1987|Habib Diallo:Sénégal,A,1995".split('|'))
for k,js in want.items():
    for j in js:
        deb=min(c[1] for c in j['c']); best=None
        for r in cand[k]:
            y=int(r['date_of_birth'][:4]) if r['date_of_birth'][:4].isdigit() else 0
            if not y or not 14<=deb-y<=26: continue
            na=pays(r['nationality']) if r['nationality'] else ''
            if j['leg'] and na and na!=j['nat'] and not (y and len(cand[k])==1): continue
            sc=sum(1 for v in r.values() if v)
            if not best or sc>best[0]: best=(sc,y,na,POS(r['position']))
        if best: j['ne']=best[1]; j.setdefault('nat',best[2]); j.setdefault('pos',best[3])
        if not j['leg']:
            w=cdm.get(k); w=w['pays'] if w and max(w['ans'],default=0)>=2002 else None
            w=w or SELEC.get(k)
            if w and j.get('nat')and w!=j['nat'] and j['nat']!='Royaume-Uni': diff.append((j['nom'],j['nat'],w,j.get('ne')))
            if w: j['nat']=w
            j['nat']=NATC.get(j['nom'],j.get('nat'))
            if j.get('nat')=='Royaume-Uni': uk.append(j['nom']); j['nat']=UK.get(j['nom'],'Angleterre')
        if j['nom'] in AN: j['ne']=int(AN[j['nom']])
        if j['nom'] in MANU:
            q=MANU[j['nom']].split(','); j['nat'],j['pos'],j['ne']=q[0],q[1],int(q[2])
        if not j.get('nat') or not j.get('pos'): sansid.append(j['nom'])
J=[j for j in J if j.get('nat') and j.get('pos')]
for j in J:
    k=n(j['nom']); ka=ALIAS.get(k,k)
    b=bo.get(k) or bo.get(ka) or []
    if k=='juninho': b=bo.get('juninhopernambucano') or bo.get('juninho') or []
    if k=='adriano': b=[x for x in b if x[0]<2010]
    b=[x for x in b if min(c[1] for c in j['c'])<=x[0]<=max(min(c[2],2026) for c in j['c'])+1]  # ecarte les homonymes d'une autre epoque
    w=cdm.get(ka)
    if w and w['pays']!=j['nat'] and not (j['nom'] in('Davor Šuker','Zvonimir Boban')): w=None
    if w and not any(min(c[1] for c in j['c'])-3<=a<=max(min(c[2],2026) for c in j['c'])+3 for a in w['ans']): w=None
    j['bo']=[len(b),min((x[1] for x in b),default=0),min((x[0] for x in b if x[1]==min(q[1] for q in b)),default=0)]
    g26=sum(v for (kk,pp,_),v in b26.items() if kk in(k,ka) and pp==j['nat'])
    j['cm']=[sorted(w['ans']) if w else [],(w['b'] if w else 0),g26]
    j['f']=len(b)*4+(12 if b and j['bo'][1]<=3 else 0)+(w['m']*.7 if w else 0)+g26*2+(9 if j['leg'] else 0)
    if j['nom'] in('Pelé','Zico','Sócrates','Romário','Diego Maradona',"N'Golo Kanté",'Olivier Giroud','Raphaël Varane','Robert Pirès','Kingsley Coman','Dominique Rocheteau','Lamine Yamal','Jude Bellingham','Javier Zanetti'): j['f']+=60
# homonymes affiches : unicite
dup=[k for k,v in collections.Counter(j['nom'] for j in J).items() if v>1]; assert not dup,dup
J.sort(key=lambda j:-j['f'])
joueurs=[dict(n=j['nom'],p=j['nat'],o=j['pos'],a=j.get('ne',0),t=1 if i<170 else 2 if i<430 else 3,b=j['bo'] if j['bo'][0] else 0,m=j['cm'] if j['cm'][0] or j['cm'][2] else 0,c=[[c[0],c[1],0 if c[2]==9999 else c[2]]+([1] if c[3] else []) for c in j['c']]) for i,j in enumerate(J) if len(j['c'])>=2 or j['leg']]
print('divergences',diff)
print('UK par defaut',uk)
print('joueurs',len(joueurs),'rejets',len(rej),rej[:10],'sans identite',len(sansid),sansid[:60])
print('niveau 1:',[j['n'] for j in joueurs if j['t']==1])
# --- Clubs
C={}
for l in open(B+'clubs.txt',encoding='utf8'):
    if l[0]!='#' and l.strip():
        a=l.strip().split('|'); C[a[0]]=a[1:]
PN={'FRA':'France','ENG':'Angleterre','ESP':'Espagne','ITA':'Italie','GER':'Allemagne','POR':'Portugal','NED':'Pays-Bas'}
clubs=[]
for c,i in C.items():
    li=[y for q in T.L.values() for y in q if q[y]==c]; e=lambda d:[y for y in d if d[y]==c]
    pal=dict(l=li,c1=e(T.C1),c2=e(T.C2),c3=e(T.C3),c4=e(T.C4),cf=e(T.CDF))
    q=sum(map(len,pal.values()))
    if i[0] in PN.values() and len([1 for v in pal.values() if v])>=1 and q>=2 :
        clubs.append(dict(n=c,p=i[0],co=i[1],s=i[2],su=i[3],t=1 if q>=8 or i[0]=='France' and q>=5 else 2 if q>=4 else 3,**{k:v for k,v in pal.items() if v}))
print('clubs',len(clubs),[(c['n'],c['t']) for c in clubs])
tous={v for d in list(T.L.values())+[T.C1,T.C2,T.C3,T.C4,T.CDF] for v in d.values()}
print('clubs titres sans fiche',sorted(tous-set(C)))
# --- Selections
st=rd(JF+'tournament_standings.csv'); pod=collections.defaultdict(lambda:collections.defaultdict(list))
for r in st:
    y=int(r['tournament_id'][3:])
    if men(r) and y>=1970: pod[pays(r['team_name'])][int(r['position'])].append(y)
for i,x in enumerate(('Espagne','Argentine','Angleterre','France')): pod[x][i+1].append(2026)
bt=collections.defaultdict(collections.Counter)
nomb={}
for r in buts: k=(n(nomj(r))); bt[pays(r['team_name'])][k]+=1; nomb[k]=nomj(r)
for (k,p,s),v in b26.items(): bt[p][k]+=v; nomb.setdefault(k,s)
CONF={}
for z,l in {'Europe':'France|Allemagne|Italie|Espagne|Angleterre|Pays-Bas|Portugal|Belgique|Croatie|Pologne|Suède|Danemark|Bulgarie|Grèce|Turquie|Tchécoslovaquie','Amérique du Sud':'Brésil|Argentine|Uruguay|Chili|Colombie|Pérou|Paraguay','Afrique':"Maroc|Algérie|Tunisie|Égypte|Sénégal|Côte d'Ivoire|Cameroun|Nigeria|Ghana|RD Congo|Afrique du Sud|Zambie",'Asie':'Corée du Sud'}.items():
    for x in l.split('|'): CONF[x]=z
MAIL={'France':'bleu','Allemagne':'blanc et noir','Italie':'bleu azur','Espagne':'rouge','Angleterre':'blanc','Pays-Bas':'orange','Portugal':'rouge et vert','Belgique':'rouge','Croatie':'damier rouge et blanc','Pologne':'blanc et rouge','Suède':'jaune et bleu','Danemark':'rouge','Bulgarie':'blanc, vert et rouge','Grèce':'bleu et blanc','Turquie':'rouge et blanc','Brésil':'jaune','Argentine':'rayé bleu ciel et blanc','Uruguay':'bleu ciel','Chili':'rouge','Colombie':'jaune','Pérou':'blanc barré de rouge','Paraguay':'rayé rouge et blanc','Maroc':'rouge et vert','Algérie':'blanc et vert','Tunisie':'rouge et blanc','Égypte':'rouge','Sénégal':'blanc ou vert','Côte d\'Ivoire':'orange','Cameroun':'vert','Nigeria':'vert','Ghana':'blanc à étoile noire','Zambie':'vert, orange ou cuivre','Afrique du Sud':'jaune et vert','Corée du Sud':'rouge','RD Congo':'bleu ou rouge','Tchécoslovaquie':'rouge'}
sel=[]
for x,z in CONF.items():
    e=lambda d:[y for y in d if d[y]==x]
    s=dict(n=x,z=z,co=MAIL[x],w=e(T.CM),eu=e(T.EURO),ca=e(T.COPA),af=e(T.CAN),f=sorted(pod[x][2]),d=sorted(pod[x][3]+pod[x][4]))
    top=bt[x].most_common(2)
    if top and top[0][1]>=3 and (len(top)==1 or top[0][1]>top[1][1]): s['bt']=[nomb[top[0][0]],top[0][1]]
    s={k:v for k,v in s.items() if v}
    nb=sum(len(s.get(k,[])) for k in('w','eu','ca','af','f','d'))
    if nb: s['t']=1 if nb>=4 else 2 if nb>=2 else 3; sel.append(s)
for s in sel: print('  ',s)
# --- Onze : demi-finales et finales
notes={k:max([4*len(v)+(10 if min(x[1] for x in v)<=3 else 0)],default=0) for k,v in bo.items()}
M={r['match_id']:r for r in rd(JF+'matches.csv') if men(r) and int(r['match_date'][:4])>=1970}
lu=collections.defaultdict(list)
for r in app:
    if r['starter']=='1' and r['match_id'] in M and M[r['match_id']]['stage_name'] in('final','semi-finals'): lu[(r['match_id'],r['team_name'])].append(r)
class _PO(dict):
    def __missing__(s,k): return 'G' if 'keeper' in k else 'D' if 'back' in k or 'defender' in k or 'sweeper' in k else 'M' if 'midfield' in k else 'A'
PO=_PO()
STG={'final':'finale','semi-finals':'demi-finale','quarter-finals':'quart de finale','third-place match':'match pour la 3e place'}
onze=[];anom=[]
sq=collections.defaultdict(list)
for r in squads: sq[(r['tournament_id'],r['team_name'])].append(r)
for (mid,t),L in lu.items():
    m=M[mid]
    if len(L)!=11 or sum(PO[r['position_name']]=='G' for r in L)!=1: anom.append((mid,t,len(L))); continue
    dom=m['home_team_name']==t; adv=m['away_team_name'] if dom else m['home_team_name']
    sc=[m['home_team_score'],m['away_team_score']]; pe=[m['home_team_score_penalties'],m['away_team_score_penalties']]
    if not dom: sc.reverse();pe.reverse()
    L.sort(key=lambda r:'GDMA'.index(PO[r['position_name']]))
    ids={r['player_id'] for r in L}
    an=int(m['match_date'][:4]); jo=[]
    for r in L:
        c=n(nomj(r)); c='ronaldobresil' if c=='ronaldo' and pays(t)=='Brésil' else c
        v=[x for x in bo.get(c,[]) if abs(x[0]-an)<=16]  # ecarte les homonymes d'une autre epoque
        jo.append([nomj(r),int(r['shirt_number']),PO[r['position_name']],4*len(v)+(10 if v and min(x[1] for x in v)<=3 else 0),len(v)])
    banc=[[nomj(r),PO[r['position_name']]] for r in sq[(m['tournament_id'],t)] if r['player_id'] not in ids]
    onze.append(dict(e=pays(t),v=pays(adv),y=int(m['match_date'][:4]),s=STG[m['stage_name']],r='-'.join(sc)+(f" ({pe[0]}-{pe[1]} aux tirs au but)" if m['penalty_shootout']=='1' else ''),j=jo,b=banc))
print('onze',len(onze),'ecartes',anom)
# --- Matchs
LIB={'FIFA World Cup':'Coupe du monde','UEFA Euro':"Championnat d'Europe"}
matchs=[]
jfm={}
for m in M.values(): jfm[(m['match_date'],frozenset((pays(m['home_team_name']),pays(m['away_team_name']))))]=m['stage_name']
def etape_euro(y,i,N):
    if y<1980: return ('demi-finale','demi-finale','match pour la 3e place','finale')[i-(N-4)]
    if i==N-1: return 'finale'
    if y==1980: return 'match pour la 3e place'
    if i>=N-3: return 'demi-finale'
    return 'quart de finale'
for tn in LIB:
    ed=collections.defaultdict(list)
    for r in RES:
        if r['tournament']==tn and r['date']>='1970': ed[int(r['date'][:4])].append(r)
    for y,L in ed.items():
        N=len(L)
        k={'UEFA Euro':4 if y<1980 else 1 if y==1980 else 3 if y<1996 else 7}.get(tn,99)
        for i,r in enumerate(L):
            if i<N-k: continue
            a,b=pays(r['home_team']),pays(r['away_team'])
            if tn=='FIFA World Cup':
                if y==2026: e=('quart de finale',)*4+('demi-finale',)*2+('match pour la 3e place','finale'); e=e[i-(N-8)] if i>=N-8 else None
                else: e=STG.get(jfm.get((r['date'],frozenset((a,b)))))
                if not e: continue
            else: e=etape_euro(y,i,N)
            g=gm[(r['date'],r['home_team'],r['away_team'])]
            tot=int(r['home_score'])+int(r['away_score'])
            if len(g)!=tot or any(not q['minute'].isdigit() for q in g): anom.append((r['date'],a,b,tot,len(g))); continue
            g.sort(key=lambda q:int(q['minute'])); w=SH.get((r['date'],r['home_team'],r['away_team']))
            if tot==0 and not w: continue
            matchs.append(dict(c=LIB[tn],y=2020 if (tn=='UEFA Euro' and y==2021) else y,s=e,a=a,b=b,r=[int(r['home_score']),int(r['away_score'])],w=pays(w) if w else 0,h=pays(r['country']),v=VILLES.get(r['city'],r['city']),g=[[q['scorer'],int(q['minute']),0 if q['team']==r['home_team'] else 1,('p' if q['penalty']=='TRUE' else '')+('c' if q['own_goal']=='TRUE' else '')] for q in g],t=1 if e=='finale' or a=='France' or b=='France' else 2 if e=='demi-finale' else 3))
assert all([sum(1 for q in m['g'] if q[2]==i) for i in(0,1)]==m['r'] for m in matchs)
print('matchs',len(matchs),collections.Counter((m['c'],m['s']) for m in matchs),'ecartes',[a for a in anom if len(a)==5])
print('pays non traduits',manq); print('villes',sorted({m['v'] for m in matchs}))
D=dict(joueurs=joueurs,clubs=clubs,sel=sel,tac=json.load(open(B+'tactiques.json',encoding='utf8')),onze=onze,matchs=matchs,coul={k:v[4:6] for k,v in C.items()})
js=json.dumps(D,ensure_ascii=False,separators=(',',':')); open(B+'donnees.json','w',encoding='utf8').write(js); print('taille',len(js.encode()))
g=B+'gabarit.html'
if os.path.exists(g):
    h=open(g,encoding='utf8').read()
    f=''
    for fam,pk,w in(('Barlow','barlow',400),('Barlow','barlow',600),('Barlow Condensed','barlow-condensed',700)):
        for sub,rg in(('latin-ext','U+0100-02BA,U+1E00-1E9F,U+20A0-20C0'),('latin','U+0000-00FF,U+0131,U+0152-0153,U+02C6,U+2000-206F,U+20AC')):
            d=base64.b64encode(open(f'{B}polices/{pk}-{sub}-{w}-normal.woff2','rb').read()).decode()
            f+=f"@font-face{{font-family:'{fam}';font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{d}) format('woff2');unicode-range:{rg}}}\n"
    h=h.replace('/*POLICES*/',f).replace('"__DONNEES__"',js.replace('</','<\\/'))
    import datetime,glob
    j=datetime.date.today(); h=h.replace('__DATE__',j.strftime('%d/%m/%Y'))
    for v in glob.glob(B+'../carton-plein-*.html'): os.remove(v)
    open(B+'../index.html','w',encoding='utf8').write(f'<!DOCTYPE html>\n<html lang="fr"><meta charset="utf-8"><title>Carton plein</title><meta http-equiv="refresh" content="0;url=carton-plein-{j}.html"><a href="carton-plein-{j}.html">Ouvrir le jeu</a></html>\n')
    open(f'{B}../carton-plein-{j}.html','w',encoding='utf8').write(h); print('page',len(h.encode()))
