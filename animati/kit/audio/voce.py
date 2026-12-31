# Voci (Kokoro, aperto) + tempi delle parole. Usato da prepara.py. Le frasi gia' fatte restano in cache: si rifa' solo cio' che cambia.
import numpy as np,soundfile as sf,os,hashlib,re,json
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));M=os.environ.get('VOCI',R+'/voci')+'/kokoro-multi-lang-v1_0/';SR=24000
_=None
def _carica():
    global _
    if _:return _
    import onnxruntime as ort,espeakng_loader
    from phonemizer.backend.espeak.wrapper import EspeakWrapper
    EspeakWrapper.set_library(espeakng_loader.get_library_path());EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
    tok={}
    for l in open(M+'tokens.txt',encoding='utf8'):
        k,v=l.rstrip('\n').rsplit(' ',1);tok[k if k else ' ']=int(v)
    _=(ort.InferenceSession(M+'model.onnx'),np.fromfile(M+'voices.bin',dtype=np.float32).reshape(-1,510,1,256),tok);return _
def fonemi(t,lingua='it'):
    _carica();from phonemizer import phonemize
    p=phonemize(t,language={'it':'it','fr':'fr-fr','es':'es','en':'en-us'}[lingua],backend='espeak',preserve_punctuation=True,with_stress=True).strip()
    for a,b in [('ʲ','j'),('x','k'),('ɬ','l'),('dʒ','ʤ'),('tʃ','ʧ'),('dz','ʣ'),('ts','ʦ'),('^','')]:p=p.replace(a,b)
    return p
# ricette: (miscela di voci, velocita', altezza: >1 piu' grave)
UOMO={'it':36,'es':29,'en':16,'fr':30};DONNA={'it':35,'es':28,'en':3,'fr':30}
def ricetta(v,stile,lingua):
    u,d=UOMO[lingua],DONNA[lingua]
    B={'ritagli':{'N':([(u,1.)],1.14,1.),'D':([(d,1.)],1.12,1.),'G':([(u,.6),(16,.4)],1.05,1.14),'M':([(u,.6),(34,.4)],1.08,.95)},
       'leggenda':{'N':([(u,1.)],1.06,1.),'D':([(d,1.)],1.04,1.),'G':([(u,.55),(16,.45)],1.,1.24),'M':([(u,.6),(34,.4)],.98,.95)}}[stile]
    if isinstance(v,dict):return([tuple(x) for x in v['voci']],v.get('velocita',1.),v.get('altezza',1.))
    return B[v]
def parla(testo,v,stile='ritagli',lingua='it',velocita=1.):
    from scipy.signal import resample
    w,s,p=ricetta(v,stile,lingua);k=hashlib.sha1(json.dumps([testo,w,s,p,velocita,lingua,3]).encode()).hexdigest()[:14];f=f'{R}/audio/cache/{k}.wav'
    if os.path.exists(f):return sf.read(f,dtype='float32')[0]
    net,V,tok=_carica();ids=[tok[c] for c in fonemi(testo,lingua) if c in tok];n=[i.name for i in net.get_inputs()]
    a=net.run(None,{n[0]:np.array([[0]+ids+[0]],np.int64),n[1]:sum(V[i]*q for i,q in w)[len(ids)].astype(np.float32),n[2]:np.array([s*p*velocita],np.float32)})[0].reshape(-1)
    if p!=1:a=resample(a,int(len(a)*p))
    q=np.where(np.abs(a)>.01)[0];a=a[max(0,q[0]-300):q[-1]+2600].astype(np.float32);os.makedirs(R+'/audio/cache',exist_ok=True);sf.write(f,a,SR);return a
def pause(x,minimo=.07):
    e=np.sqrt(np.convolve(x**2,np.ones(480)/480,'same'));z=e<max(.012,.07*np.percentile(e,95));out=[];i=0
    while i<len(z):
        if z[i]:
            j=i
            while j<len(z) and z[j]:j+=1
            if (j-i)/SR>=minimo and i>1200 and j<len(z)-2600:out.append((i/SR,j/SR))
            i=j
        else:i+=1
    return out
def parole(testo,dire,x,lingua='it'):
    """[[parola, inizio, fine]] dentro la frase: peso dei fonemi, agganciato alle pause vere della voce sulla punteggiatura"""
    P=testo.split();Q=(dire or testo).split()
    if len(P)!=len(Q):Q=P
    peso=[max(1.2,sum(1.5 if c in 'aeiouɛɔəɪʊyøœɑãõ' else 1.1 if c in 'ː' else .8 for c in fonemi(q,lingua) if c.isalpha() or c=='ː')) for q in Q]
    n=np.where(np.abs(x)>.01)[0];A,B=n[0]/SR,n[-1]/SR;S=pause(x);cut=[i for i,p in enumerate(P[:-1]) if re.search(r'[,.;:!?…]$',p)];anc=[]
    tot=sum(peso);dur=B-A-sum(b-a for a,b in S)
    for i in cut:   # la pausa piu' vicina a dove la punteggiatura dovrebbe cadere
        t=A+dur*sum(peso[:i+1])/tot+sum(b-a for a,b in S if any(z[1]==a for z in anc))
        c=[s for s in S if s[0]>(anc[-1][2] if anc else A)]
        if c:
            s=min(c,key=lambda s:abs((s[0]+s[1])/2-t))
            if abs((s[0]+s[1])/2-t)<.55:anc.append((i,s[0],s[1]))
    out=[];i0,t0=0,A
    for i,a,b in anc+[(len(P)-1,B,B)]:
        w=sum(peso[i0:i+1]);t=t0
        for j in range(i0,i+1):d=(a-t0)*peso[j]/w;out.append([P[j],round(t,3),round(t+d,3)]);t+=d
        i0,t0=i+1,b
    return out
def bocca(x):
    n=SR//24;e=np.array([np.sqrt(np.mean(x[i:i+n]**2)) for i in range(0,len(x),n)]);return [round(float(v),2) for v in np.clip(e/(np.percentile(e,92)+1e-6),0,1)]
