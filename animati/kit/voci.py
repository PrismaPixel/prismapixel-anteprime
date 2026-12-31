#!/usr/bin/env python3
"""Voci ElevenLabs del film (Eleven v4). Prima il copione (film.json), poi:
  python3 voci.py                          sceglie le voci per QUESTO cliente e scrive audio/el/richieste.json: una richiesta per personaggio
  python3 voci.py prendi N <url o file>    N = personaggio della richiesta (N, G, D, M) o TUTTI: taglia le battute, trova i tempi, controlla che si capiscano
  python3 voci.py rifai 3,5 [altra]        nuove richieste solo per le battute 3 e 5 ('altra' = cambia anche la voce di quei personaggi); poi di nuovo 'prendi'
  python3 voci.py stato                    tabella: battuta, voce, registrata o di prova
  python3 voci.py servizio higgsfield      passa alla riserva (una richiesta sola, 'prendi TUTTI') o torna con 'servizio elevenlabs'
film.json: "settore":"ristorante", "cliente":"Osteria del Porto Vecchio" decidono le voci; per fissarle: "voci":{"G":{"el":"Perseo","tono":"deep voice, angry"}}. Il grande viene abbassato del 14% ("grave":1.14; 1 = voce originale).
Una battuta puo' avere il suo tono: {"v":"D","t":"Oggi.","tono":"softly, amused"} (tag di Eleven v4: parole inglesi semplici)."""
import json,sys,os,subprocess,numpy as np,soundfile as sf
R=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,R+'/audio');import voce
C=json.load(open(R+'/audio/voci_el.json'));EL=R+'/audio/el';FILM=R+'/film.json'
def battute(F):
    out=[]
    for p in F['piani']:
        B=p.get('testo') or [];B=[B] if isinstance(B,str) else B
        for b in B:b={'t':b} if isinstance(b,str) else b;v=b.get('v',p.get('voce','N'));out.append((v if isinstance(v,str) else 'X',b['t'],b.get('tono','')))
    return out
def dado(t):
    h=2166136261
    for c in t.lower():h=((h^ord(c))*16777619)&0xffffffff
    h^=h>>15;return (h*2246822519&0xffffffff)>>8
def catalogo(F):return C[F.get('servizio_voci','elevenlabs')]
def cast(F):
    """personaggio -> {el, tono}. Stesso cliente = stesse voci in tutti i film; due personaggi non condividono mai la voce"""
    S=C['settori'].get(F.get('settore','')) or C['settori']['ufficio'];K=catalogo(F);fis=F.get('voci',{});out={};usate={v['el'] for v in fis.values() if isinstance(v,dict) and v.get('el')}
    for r in ('G','D','M','N'):
        if not any(b[0]==r for b in battute(F)):continue
        f=fis.get(r) if isinstance(fis.get(r),dict) else {};nome=f.get('el')
        if nome and nome not in K['voci']:nome=None
        if not nome:L=[n for n in rosa(F,r) if n not in usate] or [n for n,v in K['voci'].items() if v['s']==('D' if r=='D' else 'M') and n not in usate];nome=L[dado(F.get('cliente',F.get('titolo',''))+r)%len(L)]
        usate.add(nome);out[r]={'el':nome,'tono':f.get('tono',S['E' if r in 'DM' else r])}
    return out
def rosa(F,r):K=catalogo(F);return K['ruoli'][r] if 'ruoli' in K else (C['settori'].get(F.get('settore','')) or C['settori']['ufficio'])['voci'][r]
def tag(t):return ' '.join(f'[{x.strip()}]' for x in t.split(',') if x.strip())
def cerca(F,K,v,t,tono):
    if v not in K:return None
    f=f"{EL}/{voce.chiave(t,K[v]['el'],tono or K[v]['tono'])}";return f if os.path.exists(f+'.json') else None
def registrata(F,K,v,t,tono=''):
    f=cerca(F,K,v,t,tono)
    if not f:return None
    x,_=sf.read(f+'.wav',dtype='float32');from scipy.signal import resample_poly
    return x,resample_poly(x,1,2).astype(np.float32),json.load(open(f+'.json'))['parole']
def richiesta(F,K,quali,titolo):
    B=battute(F);V=catalogo(F)['voci'];os.makedirs(EL,exist_ok=True);R_=[];ult={}
    riga=lambda i:(tag(B[i][2] or K[B[i][0]]['tono'])+' '+B[i][1]).strip()
    if F.get('servizio_voci')=='higgsfield':
        R_=[{'personaggio':'TUTTI','strumento':'Higgsfield generate_audio','params':{'model':'elevenlabs_v4','use_case':'scene','prompt':titolo,'stability':.45,'dialogue':[{'text':riga(i),'voice_type':'preset','voice_id':V[K[B[i][0]]['el']]['id']} for i in quali]}}];ult={'TUTTI':list(quali)}
    else:
        for r in dict.fromkeys(B[i][0] for i in quali):
            q=[i for i in quali if B[i][0]==r];ult[r]=q;R_.append({'personaggio':r,'strumento':'ElevenLabs creative_generate_speech','params':{'model_id':'eleven_v4','voice_id':V[K[r]['el']]['id'],'generations_count':1,'prompt':'\n\n[long pause] '.join(riga(i) for i in q)}})
    json.dump(R_,open(EL+'/richieste.json','w'),ensure_ascii=False,indent=1);json.dump(ult,open(EL+'/ultima.json','w'))
    print(f"\n{len(R_)} richieste in audio/el/richieste.json, {sum(len(json.dumps(r['params'],ensure_ascii=False)) for r in R_)} caratteri in tutto. Una alla volta: invia 'params', attendi il risultato, poi")
    for r in R_:print(f"  python3 voci.py prendi {r['personaggio']} <url>")
def leggi(f,sr):return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
def altezza(x):
    F=[]
    for k in range(0,len(x)-1024,320):
        w=x[k:k+1024]-x[k:k+1024].mean()
        if np.sqrt((w**2).mean())<.03:continue
        c=np.correlate(w,w,'full')[1023:];p=40+int(np.argmax(c[40:267]))
        if c[p]>.5*c[0]:F.append(16000/p)
    return float(np.median(F)) if len(F)>8 else None
def prendi(F,K,chi,f):
    if f.startswith('http'):
        g=EL+'/scaricata.mp3';
        if subprocess.run(['curl','-fsSL','--retry','2','-o',g,f]).returncode:sys.exit('ERRORE file non scaricabile: la rete non fa passare questo sito. Non cercare altre strade: python3 voci.py servizio higgsfield')
        f=g
    B=battute(F);Q=json.load(open(EL+'/ultima.json'))[chi];x48=leggi(f,48000);x16=leggi(f,16000);d=len(x16)/16000;W=voce.trascrivi(x16);testo=' '.join(B[i][1] for i in Q);T,ok=voce.tempi_lettere(testo,W,d)
    print(f'{d:.1f} s, testo riconosciuto al {ok:.0%}')
    if ok<.7:sys.exit('ERRORE la registrazione non corrisponde al copione: '+' '.join(w for w,_ in W))
    # taglio: nel punto piu' silenzioso tra l'ultima parola di una battuta e la prima della successiva
    e=np.convolve(x16**2,np.ones(640)/640,'same');cut=[0.];i=0
    for k in Q[:-1]:
        i+=len(B[k][1].split());b=T[i] if T[i] is not None else next((t for t in T[i:] if t is not None),d);a=next((t for t in T[i-1::-1] if t is not None),0.);A,Z=int((a+.08)*16000),int(max(a+.12,b)*16000);cut.append((A+int(np.argmin(e[A:Z])))/16000)
    cut.append(d);male=[]
    for k,a,b in zip(Q,cut,cut[1:]):
        v,t,tono=B[k];x=x48[int(a*48000):int(b*48000)];n=np.where(np.abs(x)>.012*max(.3,np.abs(x).max()))[0]
        if not len(n):male.append(k+1);print(f'ERRORE battuta {k+1}: vuota');continue
        x=x[max(0,n[0]-600):n[-1]+5200];z=min(240,len(x)//4);x[:z]*=np.linspace(0,1,z);z=min(2400,len(x)//4);x[-z:]*=np.linspace(1,0,z)
        from scipy.signal import resample_poly
        g=float((F.get('voci',{}).get(v) or {}).get('grave',1.14 if v=='G' else 1.)) if isinstance(F.get('voci',{}).get(v) or {},dict) else 1.   # il grande ha piu' corpo: tutto piu' basso e un filo piu' lento
        if g!=1:x=resample_poly(x,round(g*100),100)
        y16=resample_poly(x,1,3).astype(np.float32);P,q,H=voce.allinea(t,resample_poly(x,1,2).astype(np.float32),y16,F.get('lingua','it'));hz=altezza(y16);no=''
        if q<.8:no=f'si capisce al {q:.0%}: sentito "{" ".join(w for w,_ in H)}"'
        elif hz and v=='D' and hz<150:no=f'voce da uomo ({hz:.0f} Hz) su un personaggio donna'
        elif hz and v=='G' and hz>240:no=f'troppo acuta per il personaggio grande ({hz:.0f} Hz): togli shouting o usa altra'
        elif hz and v=='M' and hz>205:no=f'voce da donna ({hz:.0f} Hz) su un personaggio uomo'
        if no:male.append(k+1)
        g=f"{EL}/{voce.chiave(t,K[v]['el'],tono or K[v]['tono'])}";sf.write(g+'.wav',x,48000,subtype='PCM_16');json.dump({'v':v,'voce':K[v]['el'],'testo':t,'hz':hz and round(hz),'capito':round(q,2),'parole':P},open(g+'.json','w'),ensure_ascii=False)
        print(f"{k+1:2} {v} {K[v]['el']:<9} {len(x)/48000:4.1f}s {(f'{hz:.0f} Hz' if hz else '-'):>7} {q:4.0%}  {t}"+(f'\n   AVVISO {no}' if no else ''))
    print('ora: python3 prepara.py' if not male else f"da rifare: python3 voci.py rifai {','.join(map(str,male))}   (con 'altra' in fondo se il problema e' la voce)")
if __name__=='__main__':
    F=json.load(open(FILM));K=cast(F);a=sys.argv[1:]
    if not a or a[0]=='stato':
        if F.get('settore') not in C['settori']:print('AVVISO in film.json manca "settore": le voci non sono scelte sul mestiere del cliente')
        if not F.get('cliente'):print('AVVISO in film.json manca "cliente": due clienti dello stesso settore avrebbero le stesse voci')
        for r,k in K.items():print(f"{r}  {k['el']:<9} [{k['tono']}]"+('' if catalogo(F)['voci'][k['el']]['provata'] else '   mai provata in italiano: guarda bene i controlli'))
        L=[(i,b,cerca(F,K,*b)) for i,b in enumerate(battute(F))]
        for i,b,g in L:print(f"{i+1:2} {b[0]} {'registrata' if g else 'DI PROVA  '} {b[1]}")
        m=[i for i,_,g in L if not g]
        if m and not a:richiesta(F,K,m,F.get('titolo','film'))
        elif not m:print('tutte le battute sono registrate')
    elif a[0]=='prendi':prendi(F,K,a[1],a[2])
    elif a[0]=='servizio':F['servizio_voci']=a[1];catalogo(F);json.dump(F,open(FILM,'w'),ensure_ascii=False,indent=1);print('servizio voci:',a[1]);m=list(range(len(battute(F))));richiesta(F,cast(F),m,F.get('titolo','film'))
    elif a[0]=='rifai':
        q=[int(n)-1 for n in a[1].split(',')]
        if a[-1]=='altra':
            for r in {battute(F)[i][0] for i in q}:
                L=[n for n in rosa(F,r) if n==K[r]['el'] or n not in {k['el'] for k in K.values()}];n=L[(L.index(K[r]['el'])+1)%len(L)] if K[r]['el'] in L else L[0];F.setdefault('voci',{})[r]={**(F.get('voci',{}).get(r) or {}),'el':n};print(f"{r}: {K[r]['el']} -> {n} (scritto in film.json; vale per tutte le sue battute)")
                q=sorted(set(q)|{i for i,b in enumerate(battute(F)) if b[0]==r})
            json.dump(F,open(FILM,'w'),ensure_ascii=False,indent=1);K=cast(F)
        else:
            for i in q:
                g=cerca(F,K,*battute(F)[i])
                if g:os.remove(g+'.json')
        richiesta(F,K,q,F.get('titolo','film')+' (riprese)')
    else:sys.exit(__doc__)
