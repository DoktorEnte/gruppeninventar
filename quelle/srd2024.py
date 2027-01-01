"""Baut zauber-2024.json (Regeln 2024) aus einer deutschen Markdown-Fassung des SRD 5.2.1 (CC-BY-4.0).
Aufruf: python3 -I quelle/srd2024.py <Ordner mit 03_Klassen, 04_Charakterherkunft …>
Gleicher Aufbau wie zauber.json: z Zauber, c Zustände, k Klassentabellen, m Klassenmerkmale, v Völker, g Übung und Sprachen, t Talente.
Dazu h Hintergründe, b Meisterschaftseigenschaften, er Erschöpfung. In k: v vorbereitete Zauber, t Zaubertricks, w gemeisterte Waffen."""
import re,json,sys,pathlib
W=pathlib.Path(__file__).resolve().parent.parent;Q=pathlib.Path(sys.argv[1]);ALT=json.loads((W/'zauber.json').read_text())
lies=lambda p:(Q/p).read_text()
def slug(s):
    s=s.lower()
    for a,b in(('ä','ae'),('ö','oe'),('ü','ue'),('ß','ss')):s=s.replace(a,b)
    return re.sub(r'[^a-z0-9]+','-',s).strip('-')
def links(t):
    t=t.replace('(Talente siehe [[05_Talente/Feats_All+Header|Talente]])','');L=r'\[\[(?:[^\[\]]|\[[^\[\]]*\])*\]\]'
    t=re.sub(r' ?\(siehe '+L+r'(?:[^()\n]|\([^()\n]*\))*\)','',t);t=re.sub(r' ?Siehe auch [^\n]*?'+L+r'[^\n]*','',t)
    def n(m):
        x=m[0][2:-2];x=x.split('|')[-1] if '|' in x else x.split('#')[-1].split('/')[-1].replace('_',' ')
        return re.sub(r' \[Zustand\]','',x)
    return re.sub(L,n,t)
def txt(t):
    o=[]
    for z in links(t).replace(' (Talente siehe Talente)','').replace('\u00a0',' ').split('\n'):
        z=z.rstrip()
        if not z or re.fullmatch(r'[-|: ]+',z) and '-' in z:continue
        if z.startswith('|'):
            c=[re.sub(r'\*','',x).strip().replace('\\','') for x in z.strip().strip('|').split('|')]
            if '' in c[1:-1] and len(c)==5:o+=['|'+'|'.join(c[:2])] if 'Drache' in c[:1] else ['|'+'|'.join(c[:2]),'|'+'|'.join(c[3:])];continue
            if any(c):o.append('|'+'|'.join(c))
            continue
        z=re.sub(r'^#{2,} +(.*)$',lambda m:'## '+m[1].strip('* '),z)
        z=re.sub(r'\*\*\*(.+?)\*\*\*',r'**\1**',z);z=re.sub(r'(?<!\*)\*(?!\*)([^*\n]+?)\*(?!\*)',r'\1',z)
        z=re.sub(r'^\s{2,}[-*•] +','-- ',z);z=re.sub(r'^[*•] +','- ',z)
        o.append(z)
    return '\n'.join(o).strip()
def teile(t,rx):
    """[(Überschrift, Text)]"""
    m=list(re.finditer(rx,t,re.M));return[(x,t[x.end():(m[i+1].start() if i+1<len(m) else len(t))]) for i,x in enumerate(m)]
tab=lambda t:[[c.strip() for c in z.strip().strip('|').split('|')] for z in t.split('\n') if z.startswith('|') and not re.fullmatch(r'[-|: ]+',z)]
KL={'Barbar':'barbar','Barde':'barde','Druide':'druide','Hexenmeister':'hexenmeister','Kämpfer':'kaempfer','Kleriker':'kleriker','Magier':'magier','Mönch':'moench','Paladin':'paladin','Schurke':'schurke','Waldläufer':'waldlaeufer','Zauberer':'zauberer'}
# Umbenannte Zauber behalten ihre frühere Kennung, damit Bögen in beiden Regelwerken dieselben Zauber finden
NEU={'wasserwandeln':'auf-wasser-gehen','strahlendes-niederstrecken':'brandmarkendes-niederstrecken','flug':'fliegen','baumwandeln':'hoelzerner-weg','spinnennetz':'netz','duerre':'plage','wort-des-rueckrufs':'rueckruf','wirrnis':'schwachsinn','sprung':'springen','schauriger-strahl':'unheimlicher-strahl','schutzgeister':'waechtergeister'}
# Zauber
Z=[];meter=lambda x:re.sub(r'(\d) Meter[n]?\b',r'\1 m',x)
for m,b in teile(lies('07_Zauber/Spells_All.md'),r'^# (.+)$'):
    n={'Leicht':'Licht'}.get(m[1].strip(),m[1].strip());k=re.search(r'^\*(.+?)\*$',b,re.M);f=k[1];g=re.match(r'(\w+)zauber (\d)\. Grades \((.+)\)$',f);c=re.match(r'Zaubertrick de[rs] (\w+?)(?:smagie|magie)? \((.+)\)$',f) or re.match(r'(\w+?)(?:s)?zaubertrick \((.+)\)$',f)
    assert g or c,(n,f)
    w=lambda x:links(re.search(r'^\*\*'+x+r':\*\* *(.+)$',b,re.M)[1]).strip()
    s,gr,kk=(g[1],int(g[2]),g[3]) if g else (c[1],0,c[2]);za=w('Zeitaufwand');r='ritual' in za.lower();za=re.sub(r',? (?:oder|oder als) Ritual','',za)
    za=re.sub(r'^(Aktion|Bonusaktion|Reaktion)\b',r'1 \1',za);rest=b[b.index('\n',b.index('**Wirkungsdauer:**')):]
    s={'Hervorrufungs':'Hervorrufung','Verwandlungs':'Verwandlung','Beschwörungs':'Beschwörung','Verzauberungs':'Verzauberung','Erkenntnis':'Erkenntnis','Illusions':'Illusion','Nekromantie':'Nekromantie','Bann':'Bann','Banns':'Bann'}.get(s,s)
    Z.append({'id':NEU.get(slug(n),slug(n)),'n':n,'g':gr,'s':s,**({'r':1} if r else {}),'k':sorted(KL[x.strip()] for x in kk.split(',')),'za':meter(za),'re':meter(w('Reichweite')),'ko':w('Komponenten'),'wd':w('Wirkungsdauer'),'t':txt(rest).replace('**Verwenden von Zauberplätzen höheren Grades.**','**Auf höheren Graden:**').replace('**Verbesserung für Zaubertricks.**','**Auf höheren Stufen:**')})
IDS={z['id'] for z in Z};ZN=lambda x:(lambda y:NEU.get(y,y))(slug(re.sub(r'\*','',x)))
# Klassen
M={};K={};hinw=[]
def merkmale(t):
    o=[]
    for m,b in teile(t,r'^### (\d+)\. Stufe: (.+)$'):
        n=m[2].strip()
        if n.endswith('Unterklasse') or n=='Unterklassenmerkmal':continue
        o.append({'n':n,'s':int(m[1]),'t':txt(re.split(r'^## ',b,flags=re.M)[0])})
    return o
def zauberL(x):
    l=[ZN(y) for y in re.split(r',(?![^()]*\))',x) if y.strip()]
    for y in l:
        if y not in IDS:hinw.append('Unterklasse: '+y)
    return l
for n,k in KL.items():
    t=lies(f'03_Klassen/Character_Classes_Each/{n}.md');i=re.search(r'^## .*-Unterklasse: (.+)$',t,re.M);kopf=re.sub(r'^\|.*$',lambda m:m[0].replace('**',''),t[:i.start()],flags=re.M);ub=t[i.end():];un=i[1].strip()
    T=next(x for x in re.findall(r'(?:^\|.*\n)+',kopf,re.M) if x.startswith('| Stufe | Übungsbonus'));R=tab(T);H=R[0];zz=[]
    for r in R[1:]:
        r=dict(zip(H,r));z=lambda x:int(re.sub(r'\D','',r.get(x,'')) or 0)
        p=[0]*(z('Grad der Plätze')-1)+[z('Zauberplätze')] if k=='hexenmeister' else [z(str(g)) for g in range(1,10) if str(g) in r]
        mm=', '.join(x for x in re.split(r', (?![^()]*\))',links(r['Klassenmerkmale'])) if x not in('—','–','-','Unterklassenmerkmal'))
        e={'m':mm,'p':p if any(p) else []}
        for a,b in(('v','Vorbereitete Zauber'),('t','Zaubertricks'),('w','Waffenbeherrschung')):
            if z(b):e[a]=z(b)
        if k in('paladin','schurke','waldlaeufer'):e['w']=2
        zz.append(e)
    assert len(zz)==20,(k,len(zz));K[k]=zz;g=merkmale(re.split(r'^## Zauberliste',kopf,flags=re.M)[0])
    for ziel,ueb in(('Schauerliche Anrufungen','Schauerliche-Anrufung-Optionen'),('Metamagie','Metamagie')):
        o=re.search(r'^## ('+ueb+r'[^\n]*)\n(.*?)(?=^## |\Z)',kopf,re.M|re.S)
        if o and k in('hexenmeister','zauberer'):
            x=next(x for x in g if x['n']==ziel);x['t']+='\n'+txt(o[2])
    u={};ms=merkmale(ub);zt={}
    for m,b in teile(ub,r'^### (\d+)\. Stufe: (.+)$'):
        for tb in re.findall(r'(?:^\*\*(.+?)\*\*\n\n)?((?:^\|.*\n?)+)',b,re.M):
            R=tab(tb[1])
            if re.search(r'stufe',R[0][0]) and re.search(r'auber',R[0][1]):zt[tb[0] or m[2]]={r[0].strip('. '):zauberL(r[1]) for r in R[1:]}
    if k=='druide':
        for a,z in zt.items():u[f"{un} ({re.sub(r'^.*?(Gemäßigt|Polar|Trocken|Tropisch).*$',lambda m:m[1],a)})"]={'m':ms,'z':z}
    else:u[un]={'m':ms,**({'z':next(iter(zt.values()))} if zt else {})}
    M[k]={'g':g,'u':u}
# Spezies
V=[]
for p in sorted((Q/'04_Charakterherkunft/Species/Species_Each').glob('*.md')):
    t=p.read_text();n=re.match(r'# (.+)',t)[1].strip();m=[]
    for x,b in teile(t,r'^\*\*\*(.+?)\.\*\*\* *'):m.append({'n':x[1],'t':txt(b)})
    for f in('Bewegungsrate','Größe'):m.append({'n':f,'t':links(re.search(r'\*\*'+f+r':\*\* *(.+)',t)[1])})
    alt=next((v for v in ALT['v'] if v['n']==n),{});e={'n':n,'k':alt.get('k') or [slug(n)],'m':m}
    L=next((R for R in map(tab,re.findall(r'(?:^\|.*\n)+',t,re.M)) if R[0][1:]==['1. Stufe','3. Stufe','5. Stufe']),None)
    if L:
        e['u']=[{'n':(r[0] if n=='Elf' else f'{n} ({r[0]})'),'k':slug(r[0]),'m':[{'n':'Abstammung: '+r[0] if n=='Elf' else 'Erbe: '+r[0],'t':f"{links(r[1])}\nAb Stufe 3 kannst du den Zauber {r[2]}, ab Stufe 5 den Zauber {r[3]}."}]} for r in L[1:]]
    if n=='Gnom':e['u']=[{'n':x,'k':slug(x),'m':[{'n':x,'t':txt(re.search(r'^\*\*'+x+r'\.\*\* *(.*?)(?=^\*\*|\Z)',t,re.M|re.S)[1])}]} for x in('Felsengnom','Waldgnom')]
    V.append(e)
# Ältere Völker dürfen weiter gespielt werden. Merkmale aus dem SRD 5.1
for v in ALT['v']:
    if v['n'] in('Halbelf','Halbork'):V.insert(0,v)
# Talente, Hintergründe, Zustände
tal=lambda p:[{'n':m[1].strip(),'t':txt(b)} for m,b in teile(lies(p),r'^# (.+)$')]
Ta=tal('05_Talente/Feats_All.md');Hg=tal('04_Charakterherkunft/Backgrounds/Backgrounds_All.md')
G_=lies('08_Regelglossar/Rules_Glossary_All.md');C=[{'n':m[1].replace(' [Zustand]',''),'t':txt(b)} for m,b in teile(G_,r'^# (.+)$') if '[Zustand]' in m[1] and 'Erschöpfung' not in m[1]]
Er=next(txt(b) for m,b in teile(G_,r'^# (.+)$') if m[1]=='Erschöpfung [Zustand]')
# Werkzeuge: Erklärungen neu, Sprachen bleiben
E=lies('06_Ausrüstung/Equipment_All.md');we=E[E.index('\n## Werkzeug'):E.index('\n## Abenteurerausrüstung')];WZ={re.sub(r' \(.*','',m[1]).strip():txt(re.split(r'^#{2,4} ',b,flags=re.M)[0]) for m,b in teile(we,r'^##### (.+)$')}
Gg=[dict(x) for x in ALT['g']];NA={'Navigationswerkzeuge':'Navigationswerkzeug','Giftpaket':'Giftmischerausrüstung','Spiel':'Spielset'}
for x in Gg:
    y=NA.get(x['n'],x['n'])
    if y in WZ:x['n']=y;x['t']=WZ[y]
hand=[{'n':n,'k':slug(n),'t':t} for n,t in WZ.items() if not any(x['n']==n for x in Gg)];i=next(i for i,x in enumerate(Gg) if x['n']=='Handwerkszeug');Gg[i:i]=hand
Gg.insert(0,{'n':'Gebärden-Gemeinsprache','k':'gebaerden-gemeinsprache|gebaerdensprache','t':'Verbreitete Sprache, die mit Gesten gesprochen wird.'})
# Waffenmeisterschaft
bt=E[E.index('##### Auslaugen'):];bt=bt[:re.search(r'^## ',bt,re.M).start()];B={m[1].strip():txt(b) for m,b in teile(bt,r'^##### (.+)$')}
aus={'z':Z,'c':sorted(C,key=lambda x:x['n'].replace('Ä','A').replace('ä','a')),'k':K,'m':M,'v':V,'g':Gg,'t':Ta,'h':Hg,'b':B,'er':Er}
al={z['id'] for z in ALT['z']}
(W/'zauber-2024.json').write_text(json.dumps(aus,ensure_ascii=False,separators=(',',':')))
print(len(Z),'Zauber',len(Ta),'Talente',len(C),'Zustände',len(V),'Völker',len(B),'Meisterschaften');print('Hinweise',sorted(set(hinw)))
print('früher, jetzt nicht:',sorted((z['n'],z['g']) for z in ALT['z'] if z['id'] not in IDS));print('neu:',sorted((z['n'],z['g']) for z in Z if z['id'] not in al))
