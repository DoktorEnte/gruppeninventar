"""Baut regeln-2014.json und regeln-2024.json: die offiziellen Regeln aus SRD 5.1 und 5.2.1 (CC-BY-4.0) zum Nachschlagen.
Aufruf: python3 -I quelle/srdregeln.py <Ordner srd-5.1-2014> <Ordner SRD 5.2.1 mit 01_Die_Spielregeln …>
Aufbau: [[Kapitel, 1 = nur Spielleitung, [[Regel, gehört zu, Text], …]], …]. Text in der Schreibweise der Hausregeln (siehe blks)."""
import re,json,sys,pathlib
W=pathlib.Path(__file__).resolve().parent.parent;A,B=map(pathlib.Path,sys.argv[1:3])
def links(t):
    L=r'\[\[(?:[^\[\]]|\[[^\[\]]*\])*\]\]'
    def n(m):
        x=m[0][2:-2];x=x.split('|')[-1] if '|' in x else x.split('#')[-1].split('/')[-1].replace('_',' ');return re.sub(r' \[[^\]]+\]$','',x)
    # „Siehe auch Die Spielregeln (Aktionen)“ wird zu „Siehe auch Aktionen“
    t=re.sub(r'\[\[[^\[\]|]*\|[^\[\]]+\]\] \((\[\[(?:[^\[\]]|\[[^\[\]]*\])*\]\](?:(?:, | und )\[\[(?:[^\[\]]|\[[^\[\]]*\])*\]\])*)\)',r'\1',t)
    t=re.sub(L,n,t);return re.sub(r'\[([^\[\]]+)\]\([^)]*\)',r'\1',t)
def sauber(z):
    z=z.replace('\u00a0',' ').replace('\\','');z=re.sub(r'\*\*\*(.+?)\*\*\*',r'**\1**',z);z=re.sub(r'(?<![*\w])\*(?![*\s])([^*\n]+?)\*(?!\*)',r'\1',z);z=re.sub(r'<br ?/?>',', ',z)
    z=re.sub(r'„([^"“\n]+)"',r'„\1“',z);z=re.sub(r'"([^"\n]+)"',r'„\1“',z);z=re.sub(r'(?<=\S) - (?=\S)',' – ',z);z=re.sub(r'(?<=\d)-(?=\d)','–',z);return re.sub(r'(?<![\w–-])-(?=\d)','−',z)
def txt(t):
    o=[]
    for z in links(t).split('\n'):
        z=z.rstrip()
        if not z or re.fullmatch(r'[-|: ]+',z):continue
        if z.startswith('|'):
            c=[re.sub(r'\*','',sauber(x)).strip() for x in z.strip().strip('|').split('|')]
            if any(c):o.append('|'+'|'.join(c))
            continue
        z=z.lstrip('> ') if z.startswith('>') else z
        z=re.sub(r'^#{2,} +(.*)$',lambda m:'## '+m[1].strip('* '),z)
        z=re.sub(r'^\s{2,}[-*•] +','-- ',z);z=re.sub(r'^[*•-] +','- ',z);z=re.sub(r'^\d+\. +','- ',z) if not z.startswith('## ') else z
        k=re.match(r'(## |--? )?',z)[0];o.append(k+sauber(z[len(k):]))
    # Überschrift direkt über nichts weglassen
    return '\n'.join(x for i,x in enumerate(o) if not(x.startswith('## ') and (i+1==len(o) or o[i+1].startswith('## ')))).strip()
def teile(t,n):
    m=list(re.finditer(r'^#{%d} (.+)$'%n,t,re.M));return t[:m[0].start()] if m else t,[(x[1].strip('* '),t[x.end():(m[i+1].start() if i+1<len(m) else len(t))]) for i,x in enumerate(m)]
titel=lambda n:re.sub(r'^Schritt (\d+): ',r'Schritt \1: ',re.sub(r' \[([^\]]+)\]$',r' (\1)',sauber(n)))
def baum(n,eltern,t,lev,aus):
    """Lange Abschnitte werden in ihre Unterabschnitte geteilt, damit man beim Suchen gleich richtig landet"""
    tief=next((i for i in range(lev+1,6) if re.search(r'^#{%d} '%i,t,re.M)),0)
    if tief and len(t)>(6000 if tief==5 else 2600):
        vor,T=teile(t,tief);v=txt(vor)
        if v:aus.append([titel(n),eltern,v])
        for a,b in T:baum(a,titel(n),b,tief,aus)
    else:
        v=txt(t)
        if v:aus.append([titel(n),eltern,v])
def kap(t,lev,nur=None,ohne=()):
    """Abschnitte der Ebene lev ab einer Überschrift bis vor eine andere"""
    vor,T=teile(t,lev);N=[a for a,_ in T]
    if nur:
        i=N.index(nur[0]);j=N.index(nur[1]) if nur[1] else len(N);T=T[i:j]
    o=[]
    for a,b in T:
        if a not in ohne:baum(a,'',b,lev,o)
    return o
# Wichtige Tabellen stehen im SRD mitten in anderen Abschnitten und bekommen einen eigenen Eintrag
TAB={'Schwere Rüstung':'Rüstung (Tabelle)','Jeweils nur eine Rüstung':'Rüstung (Tabelle)','Meisterschaftseigenschaften':'Waffen (Tabelle)','Abenteurerausrüstung':'Abenteurerausrüstung (Preise)','Werkzeuge':'Werkzeuge (Preise)','Gifte':'Gifte (Preise)'}
def nebeneinander(t):
    """Zwei Tabellenhälften nebeneinander (leere Spalte dazwischen) untereinander setzen"""
    o=[];L=t.split('\n');i=0
    while i<len(L):
        j=i
        while j<len(L) and L[j].startswith('|'):j+=1
        if j==i:o.append(L[i]);i+=1;continue
        R=[z[1:].split('|') for z in L[i:j]];h=R[0]
        if len(h)>3 and len(h)%2 and h[len(h)//2]=='' and h[0]==h[len(h)//2+1]:
            m=len(h)//2;R=[x[:m] for x in R]+[x[m+1:] for x in R[1:] if any(x[m+1:])]
        o+=['|'+'|'.join(x) for x in R];i=j
    return '\n'.join(o)
def fertig(name,K):
    for k in K:
        # Doppelte Einträge (Tabellenüberschriften, die wie ihr Abschnitt heißen) zusammenlegen
        o=[]
        for n,e,t in k[2]:
            if o and o[-1][0]==n:o[-1][2]+='\n'+t
            elif o and n==o[-1][1] and t.startswith('|'):o[-1][2]+=f'\n## {n}\n{t}'
            else:o.append([n,e,t])
        P=[]
        for n,e,t in o:
            t=nebeneinander(t)
            if n=='Waffen' and t.startswith('|'):n='Waffen (Tabelle)'
            m=re.search(r'(?:^(?:\*\*[^*\n]+\*\*|## .+)\n)?((?:^\|.*(?:\n|$)){8,})',t,re.M) if n in TAB else None
            if m and (k[0]=='Ausrüstung' or n=='Gifte'):P+=[[n,e,(t[:m.start()]+t[m.end():]).strip()],[TAB[n],e if e and n!='Gifte' else n,m[1].strip()]]
            else:P.append([n,e,t])
        k[2]=P
    s=json.dumps(K,ensure_ascii=False,separators=(',',':'));assert '[[' not in re.sub(r'^\[\[|,\[\[','',s) and '](' not in s
    (W/name).write_text(s);print(name,len(s.encode())//1000,'KB',[(k[0],len(k[2])) for k in K])
a=lambda n:(next(A.glob(n+'_*.md'))).read_text();b=lambda p:(B/p).read_text()
g=a('17');z=a('18')
fertig('regeln-2014.json',[
 ['Würfe und Attribute',0,kap(g,3,('Attributswerte und Modifikatoren','Zeit'))+[x for x in kap(a('14'),3) if 'Inspiration' in x[0]+x[1]]],
 ['Kampf',0,kap(g,3,('Der Kampfablauf',None))],
 ['Abenteuer und Rasten',0,kap(g,3,('Zeit','Der Kampfablauf'))],
 ['Zustände',0,kap(re.sub(r'^#### Erschöpfung','### Erschöpfung',a('21'),flags=re.M),3)],
 ['Zauber wirken',0,kap(z,3,('Was ist ein Zauber?','Zauberlisten'))],
 ['Ausrüstung',0,kap(a('15'),3)],
 ['Magische Gegenstände',0,kap(a('19'),3,('Einstimmung','Das A bis Z magischer Gegenstände'))],
 ['Stufenaufstieg und Klassenkombination',0,kap(a('14'),3,('Charakterentwicklung','Gesinnung'))],
 ['Für die Spielleitung',1,kap(z,3,('Fallen',None))]])
w=b('09_Werkzeugkasten_fürs_Spiel/Werkzeugkasten_fürs_Spiel.md');s=b('01_Die_Spielregeln/Die_Spielregeln.md');c=b('02_Charaktererstellung/Charaktererstellung.md')
fertig('regeln-2024.json',[
 ['Würfe und Attribute',0,kap(s,2,('Spielrhythmus','Aktionen'))],
 ['Kampf',0,kap(s,2,('Aktionen','Soziale Interaktion'))+kap(s,2,('Kampf',None))],
 ['Abenteuer und Erkundung',0,kap(s,2,('Soziale Interaktion','Kampf'))+kap(w,2,('Reisegeschwindigkeit','Einen Hintergrund erschaffen'))],
 ['Regeln von A bis Z',0,kap(b('08_Regelglossar/Rules_Glossary_All.md'),1)],
 ['Zauber wirken',0,kap(b('07_Zauber/Spells_Header.md'),2)],
 ['Ausrüstung',0,kap(b('06_Ausrüstung/Equipment_All.md'),2)],
 ['Magische Gegenstände',0,kap(b('10_Magische_Gegenstände/Magic_Items_Header.md'),2,None,('Magische Gegenstände A-Z',))],
 ['Stufenaufstieg und Klassenkombination',0,kap(c,2,('Stufenaufstiege','Requisiten'))],
 ['Für die Spielleitung',1,kap(w,2,('Flüche und magische Krankheiten',None))]])
