#!/usr/bin/env python3
"""python3 controlla.py [out/bozza.mp4]  : controlli automatici di stile e tecnica (predefinito: out/film.mp4 se esiste, altrimenti la bozza).
ERRORE = va corretto. AVVISO = guardalo e decidi. Esce con 1 se ci sono errori."""
import json,subprocess,sys,os,re,difflib,unicodedata,statistics as st,numpy as np
R=os.path.dirname(os.path.abspath(__file__));S=json.load(open(R+'/story.json'));F=json.load(open(R+'/film.json'));f=sys.argv[1] if len(sys.argv)>1 else next(p for p in(R+'/out/film.mp4',R+'/out/bozza.mp4') if os.path.exists(p))
err=[];avv=[];sh=S['shots'];st0=np.cumsum([0]+[s['frames'] for s in sh]);rit=S['stile']=='ritagli';w,h=(90,160) if S['formato']!='16x9' else (160,90)
v=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-vf',f'scale={w}:{h}:flags=area','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout,np.uint8).reshape(-1,h,w,3).astype(np.float32)
if abs(len(v)-st0[-1])>2:err.append(f'il video ha {len(v)} fotogrammi, il copione {st0[-1]}: rifai la resa')
d=np.abs(np.diff(v,axis=0)).mean((1,2,3));lum=v@np.array([.3,.59,.11],np.float32)
for i,s in enumerate(sh):
    a,b=st0[i],min(st0[i+1],len(v));x=d[a:b-1];q=lum[a:b];n=i+1
    if not len(x):continue
    ferma=0;peg=0
    for z in x:ferma=ferma+1 if z<.16 else 0;peg=max(peg,ferma)
    if peg>=12:(err if peg>=20 else avv).append(f'piano {n} ({s["fn"]}): immagine ferma per {peg/24:.1f} s')
    m=float(q.mean());bianco=float((q>247).mean())
    if q.std()<9:err.append(f'piano {n}: quadro quasi vuoto')
    if rit and not 38<m<205:avv.append(f'piano {n}: luminosita\' media {m:.0f}')
    if not rit and m>132:avv.append(f'piano {n}: troppo chiaro per questo stile (media {m:.0f}, riferimento sotto 119)')
    if bianco>.18:avv.append(f'piano {n}: {bianco:.0%} di bianco pieno')
    y0,y1=(int(h*.13),int(h*.70));attivo=np.abs(np.diff(v[a:b],axis=0)).mean((0,3))
    if attivo[y0:y1].mean()<attivo.mean()*.55:avv.append(f'piano {n}: il movimento e\' quasi tutto fuori dalla zona utile')
    if i and np.abs(v[a+2]-v[a-1]).mean()<9 and (s.get('tr')or{}).get('type')!='dissolve':avv.append(f'piani {n-1}-{n}: inquadrature quasi uguali, il taglio non si vede')
# stile leggenda: distanza misurata dal riferimento "Il mercante della pioggia 1" (saturazione .49, movimento 12.6, scatti .54, contrasto 46, terzi 8.6/14.2/11.2)
if not rit and h>w:
    mx=v.max(3);sat=float(((mx-v.min(3))/np.maximum(mx,1)).mean());ter=[float(np.abs(np.diff(lum[:,p:q],axis=2)).mean()) for p,q in((0,53),(53,107),(107,160))];sca=float((d>7).mean());con=float(lum.std((1,2)).mean())
    print(f"confronto col Mercante 1: saturazione {sat:.2f}/.49 · movimento {d.mean():.1f}/12.6 · scatti {sca:.2f}/.54 · contrasto {con:.0f}/46 · dettaglio alto-centro-basso {'-'.join(f'{q:.1f}' for q in ter)}/8.6-14.2-11.2")
    if sat<.40:err.append(f'colori spenti (saturazione {sat:.2f}, minimo .40): piu\' blu notte e corallo, niente grigi')
    if d.mean()<8 or sca<.35:err.append(f'camera troppo ferma (movimento {d.mean():.1f}, minimo 8; scatti {sca:.2f}, minimo .35): 3-4 inquadrature per piano, con scatto vero')
    if con<38:err.append(f'immagine piatta (contrasto {con:.0f}, minimo 38): luce divisa netta, primo piano scuro')
    for nome,q,m in zip(('alto','centro','basso'),ter,(5.5,10,7)):
        if q<m:err.append(f'terzo in {nome} troppo vuoto ({q:.1f}, minimo {m}): aggiungi arredi, onde, assi, teste in primo piano')
# camera uguale due volte di fila
cod={};mosse=[]
for s in sh:
    c=cod.setdefault(s['mod'],open(f"{R}/scene/{s['mod']}.js").read());m=re.search(r'export (?:const|function) '+s['fn']+r'\b(.*?)(?=\nexport |\Z)',c,re.S);m=m and re.search(r"cam\(s,\s*\w+,\s*'(\w+)'",m[1]);mosse.append(m and m[1])
for i in range(1,len(mosse)):
    if mosse[i] and mosse[i]==mosse[i-1]:avv.append(f'piani {i}-{i+1}: stessa mossa di camera ({mosse[i]})')
D=[s['frames']/24 for s in sh];print(f'{os.path.basename(f)}: {len(v)/24:.1f} s, {len(sh)} piani, mediana {st.median(D):.2f} s, luminosita\' {lum.mean():.0f}')
# audio
import soundfile as sf
x,sr=sf.read(R+'/audio/mix.wav')
import pyloudnorm as pl
L=pl.Meter(sr).integrated_loudness(x);print(f'audio: {L:.1f} LUFS, picco {np.abs(x).max():.2f}')
if not -17<L<-12:err.append(f'volume {L:.1f} LUFS (serve circa -14)')
# la voce si capisce? il riconoscitore riscrive ogni frase dal mix finale
W=R+'/voci/sherpa-onnx-whisper-small/'
if os.path.exists(W+'small-tokens.txt'):
    import sherpa_onnx
    r=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=W+'small-encoder.int8.onnx',decoder=W+'small-decoder.int8.onnx',tokens=W+'small-tokens.txt',language=F.get('lingua','it'),num_threads=os.cpu_count());m,sm=sf.read(R+'/audio/mono16.wav',dtype='float32')
    pl_=lambda s:re.sub(r'[^a-z0-9 ]','',''.join(c for c in unicodedata.normalize('NFD',s.lower()) if not unicodedata.combining(c)))
    for l in S['lines']:
        q=r.create_stream();q.accept_waveform(sm,np.concatenate([np.zeros(3200,np.float32),m[int(max(0,l['start']-.12)*sm):int((l['end']+.22)*sm)],np.zeros(6400,np.float32)]));r.decode_stream(q);k=difflib.SequenceMatcher(None,pl_(l['text']).replace(' ',''),pl_(q.result.text).replace(' ','')).ratio()
        if k<.82:avv.append(f'voce poco chiara ({k:.0%}): "{l["text"]}" -> sentito "{q.result.text.strip()}". Prova "dire" con una grafia piu\' semplice')
    print(f'voce: {len(S["lines"])} frasi riascoltate')
else:avv.append('riconoscitore vocale non ancora scaricato: voce non ricontrollata')
# sottotitoli
for c in S['captions']:
    if c['e']-c['t']<.3:avv.append(f'sottotitolo troppo breve ({c["e"]-c["t"]:.2f} s): {c["x"]}')
for a in err:print('ERRORE',a)
for a in avv:print('AVVISO',a)
print('controlli superati' if not err and not avv else f'{len(err)} errori, {len(avv)} avvisi');sys.exit(1 if err else 0)
