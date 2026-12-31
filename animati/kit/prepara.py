#!/usr/bin/env python3
"""python3 prepara.py  : film.json (il copione, scritto da te) -> story.json (tempi, parole, sottotitoli) + audio/mix.wav
film.json: {"titolo","stile":"ritagli|leggenda","formato":"9x16|16x9","lingua":"it","musica":"curiosa","sottotitoli":true,"subY":1560,
  "piani":[{"fn":"s1","mod":"a","testo":"Una frase." | [{"v":"M","t":"Battuta.","dire":"pronuncia"}],"voce":"N",
            "aria":0.12,      pausa prima della frase (s)
            "durata":1.2,     durata minima del piano (obbligatoria se il piano non ha testo)
            "coda":0.4,       tempo in piu' dopo l'ultima parola
            "tr":"taglio|dissolvenza|frusta-su|frusta-giu|frusta-sx|frusta-dx|zoom",
            "suoni":[["pop","parola"],["onde",0.0,0.6]],   nome, parola detta o secondo nel piano, volume
            "musica":"solare|muta", "arg":{}}]}"""
import json,sys,os,re,statistics as st
R=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,R+'/audio');import voce;sys.path.insert(0,R);import voci
F=json.load(open(R+'/film.json'));KV=voci.cast(F);prova=[];S=F['stile'];L=F.get('lingua','it');fps=24
aria0={'ritagli':.12,'leggenda':.30}[S];tr0={'ritagli':'taglio','leggenda':None}[S]
TR={'taglio':None,'dissolvenza':{'type':'dissolve','n':8},'frusta-giu':{'type':'whip','dx':0,'dy':1,'n':16},'frusta-su':{'type':'whip','dx':0,'dy':-1,'n':16},'frusta-dx':{'type':'whip','dx':1,'dy':0,'n':16},'frusta-sx':{'type':'whip','dx':-1,'dy':0,'n':16},'zoom':{'type':'zoom','dx':0,'dy':0,'n':16}}
giro=['frusta-giu','zoom','frusta-dx','frusta-su','zoom','frusta-sx'];avvisi=[];linee=[];piani=[];t=0.;fine=0.
for i,p in enumerate(F['piani']):
    B=p.get('testo') or [];B=[{'t':B}] if isinstance(B,str) else [{'t':b} if isinstance(b,str) else b for b in B];mie=[]
    for k,b in enumerate(B):
        v=b.get('v',p.get('voce','N'));rec=voci.registrata(F,KV,v,b['t'],b.get('tono','')) if isinstance(v,str) else None
        if rec:x48,x,W=rec
        else:x48=None;prova.append(b['t']);x=voce.parla(b.get('dire',b['t']),(F.get('voci',{}).get(v,v) if 'voci' in (F.get('voci',{}).get(v) or {}) else v) if isinstance(v,str) else v,S,L,b.get('velocita',p.get('velocita',1.)))
        a=b.get('aria',p.get('aria',aria0) if k==0 else aria0);ini=max(fine+a,t+(p.get('attacco',0) if k==0 else 0)) if linee or i else .12+p.get('attacco',0)
        if not rec:W=voce.parole(b['t'],b.get('dire'),x,L)
        linee.append({'v':v if isinstance(v,str) else 'X','text':b['t'],'start':ini,'len':len(x)/voce.SR,'parole':W,'env':voce.bocca(x),'x':x,'x48':x48});mie.append(linee[-1]);fine=ini+W[-1][2]
    # il taglio cade 2 fotogrammi prima della prima parola (4 con frusta e zoom)
    tr=p.get('tr',tr0) or (giro[(i-1)%len(giro)] if i else 'taglio');tr=TR[tr] if i else None;ant=(4 if tr and tr['type']!='dissolve' else 2)/fps
    ini=0. if i==0 else (max(t,mie[0]['start']-ant) if mie else t);f0=round(ini*fps)
    if piani:piani[-1]['frames']=f0-piani[-1]['f0']
    piani.append({'mod':p.get('mod','a'),'fn':p['fn'],'f0':f0,'tr':tr,'arg':p.get('arg',{}),'linee':mie,'p':p});
    if not mie and not p.get('durata'):sys.exit(f'piano {i+1}: senza testo serve "durata"')
    fine=max(fine+p.get('coda',0),f0/fps+p.get('durata',0));t=fine
piani[-1]['frames']=round((fine+(.55 if S=='ritagli' else .8) if not F['piani'][-1].get('coda') else fine)*fps)-piani[-1]['f0']
# ---------- sottotitoli: 2-5 parole, mai spezzare dopo un articolo o una preposizione
corte={'il','lo','la','i','gli','le','un','uno','una','di','a','da','in','con','su','per','tra','fra','e','ma','o','che','del','della','dei','delle','al','alla','ai','nel','nella','dal','dalla','sul','sulla','si','non','è','ha','suo','sua','più','ci','se'}
largo=(22 if F.get('formato','9x16')=='9x16' else 38) if S=='ritagli' else 19;cap=[]
import itertools
for l in linee:
    seg=[[]]
    for w in l['parole']:
        seg[-1].append(w)
        if re.search(r'[.!?…]$',w[0]) or (re.search(r'[,;:]$',w[0]) and len(' '.join(q[0] for q in seg[-1]))>=6):seg.append([])
    for P in filter(None,seg):   # ogni pezzo tra due segni si divide in righe di lunghezza simile, senza parole orfane
        tx=lambda g:' '.join(q[0] for q in g);n=1
        while True:
            best=None
            for c in itertools.combinations(range(1,len(P)),n-1):
                g=[P[i:j] for i,j in zip((0,)+c,c+(len(P),))];q=[len(tx(x)) for x in g]
                if max(q)>largo and n<len(P):continue
                costo=max(q)-min(q)+sum(15 for x in g[:-1] if x[-1][0].lower() in corte)+sum(6 for x in g if x[-1][2]-x[0][1]<.38)
                if best is None or costo<best[0]:best=(costo,g)
            if best or n>=len(P):break
            n+=1
        cap+=[[l['start']+g[0][1],l['start']+g[-1][2],tx(g)] for g in (best[1] if best else [P])]
if F.get('sottotitoli',True)==False:cap=[]
for k,c in enumerate(cap):c[1]=min(cap[k+1][0] if k+1<len(cap) else 1e9,c[1]+.45)
for c in cap:   # un sottotitolo non passa mai oltre il taglio
    z=[q['f0']/fps for q in piani if q['f0']/fps>c[0]+.05]+[1e9];c[1]=max(min(c[1],z[0]+.02),min(c[1],c[0]+.35))
cap=[{'t':round(a-.02,3),'e':round(b-.02,3),'x':x} for a,b,x in cap]
# ---------- story.json
shots=[]
for q in piani:
    T0=q['f0']/fps;shots.append({'mod':q['mod'],'fn':q['fn'],'frames':q['frames'],**({'tr':q['tr']} if q['tr'] else {}),'arg':q['arg'],'parole':[[w[0],round(l['start']+w[1]-T0,3)] for l in q['linee'] for w in l['parole']],'voci':[{'v':l['v'],'t':round(l['start']-T0,3),'env':l['env']} for l in q['linee']]})
json.dump({'titolo':F.get('titolo',''),'stile':S,'formato':F.get('formato','9x16'),'font':F.get('font',[]),**({'subY':F['subY']} if 'subY' in F else {}),'voci_prova':len(prova),'lines':[{'v':l['v'],'text':l['text'],'start':round(l['start'],3),'end':round(l['start']+l['parole'][-1][2],3)} for l in linee],'shots':shots,'captions':cap},open(R+'/story.json','w'),ensure_ascii=False,indent=1)
# ---------- tabella e avvisi di stile
D=sum(s['frames'] for s in shots)/fps;print(f"{F.get('titolo','')}  ·  {S} {F.get('formato','9x16')}  ·  {D:.1f} s  ·  {len(shots)} piani")
for i,(q,s) in enumerate(zip(piani,shots)):
    print(f"{i+1:2} {q['mod']}.{q['fn']:<8} {q['f0']/fps:6.2f}s  {s['frames']/fps:4.2f}s  {(q['tr'] or {}).get('type','taglio'):<8} "+' '.join(f"{w}@{a:.2f}" for w,a in s['parole']))
d=[s['frames']/fps for s in shots];par=sum(len(l['parole']) for l in linee)
if S=='ritagli':
    if st.median(d)>2.6:avvisi.append(f'mediana dei piani {st.median(d):.1f} s: il riferimento e\' 2,0. Dividi le frasi lunghe in due immagini')
    for i,x in enumerate(d):
        if x>4.2:avvisi.append(f'piano {i+1}: {x:.1f} s sono troppi per una sola immagine')
        if x<.9:avvisi.append(f'piano {i+1}: {x:.1f} s, non si legge')
else:
    for i,x in enumerate(d):
        if x>1.7:avvisi.append(f'piano {i+1} ({x:.1f} s): servono almeno {int(x//1.7)+1} inquadrature con scatto di camera')
for l in linee:
    if len(l['parole'])>16:avvisi.append('frase oltre 16 parole: '+l['text'])
if par/D>3.6:avvisi.append(f'{par/D:.1f} parole al secondo: troppo fitto')
if prova:avvisi.append(f'{len(prova)} battute su {len(linee)} hanno la voce di prova: va bene per montare, non per consegnare (python3 voci.py)')
for a in avvisi:print('AVVISO',a)
import colonna;colonna.componi(F,piani,linee,D,R+'/audio')
