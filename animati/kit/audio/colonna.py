# Colonna sonora fatta di calcoli (nessun campione, nessun diritto): musica a sezioni agganciate ai tagli, effetti sulle parole, voce davanti.
import numpy as np,soundfile as sf
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
SR=48000;rs=np.random.default_rng(7)
f_=lambda x,a,t,o=2:sosfilt(butter(o,a,t,fs=SR,output='sos'),x)
lp=lambda x,f:f_(x,f,'low');hp=lambda x,f:f_(x,f,'high');bp=lambda x,a,b:f_(x,[a,b],'band');T=lambda d:np.arange(int(d*SR))/SR;hz=lambda m:440*2**((m-69)/12);nz=lambda d:rs.normal(size=int(d*SR))
def put(b,x,t,g=1.):
    i=int(t*SR)
    if i<0:x=x[-i:];i=0
    x=x[:max(0,len(b)-i)];b[i:i+len(x)]+=x*g
# ---------- strumenti
def pizz(m,d=.55,b=1.):t=T(1.6);f=hz(m);x=sum(a*np.sin(2*np.pi*f*k*t*(1+.0004*k*k))*np.exp(-t/(d/k**.8)) for k,a in[(1,1),(2,.45*b),(3,.2*b),(4,.1*b),(5,.05*b)]);x*=np.minimum(1,t/.004);return x+.05*lp(nz(1.6),2500)*np.exp(-t/.012)
def piano(m,d=1.6):return lp(pizz(m,d,.55),2600)
def mando(m,d=.5):   # tremolo di mandolino
    o=np.zeros(int((d+.6)*SR));n=max(1,int(d/.075))
    for k in range(n):put(o,pizz(m+12,.16,1.8)[:int(.35*SR)],k*.075,.55+.25*np.sin(np.pi*(k+.5)/n))
    return o
def tappeto(ms,d):
    t=T(d);x=np.zeros(len(t))
    for m in ms:
        for q in(-.05,.04):x+=sum(np.sin(2*np.pi*hz(m+q)*k*t+rs.random()*6)/k**1.7 for k in range(1,6))
    return lp(x,1500)*np.minimum(1,t/.4)*np.minimum(1,np.maximum(0,d-t)/.45)/len(ms)
def bordone(ms,d):
    t=T(d);x=np.zeros(len(t))
    for m in ms:
        for q in(-.07,.05):
            p=rs.random()*6;x+=sum(np.sin(2*np.pi*hz(m+q)*k*t+p*k)/k**1.3 for k in range(1,9))
    return lp(x,900)*np.minimum(1,t/.35)*np.minimum(1,np.maximum(0,d-t)/.5)/len(ms)
def tamburo(f=62,d=.55,h=1.):t=T(d*2.2);ph=2*np.pi*(f*t+f*.55*.03*(1-np.exp(-t/.03)));return np.sin(ph)*np.exp(-t/d*2.2)+.5*np.sin(ph*1.6)*np.exp(-t/.09)+.5*h*lp(nz(d*2.2),900)[:len(t)]*np.exp(-t/.022)
def bordo():t=T(.12);return bp(nz(.12),900,3800)*np.exp(-t/.012)
def spazzola():n=4000;return hp(rs.normal(size=n),6000)*np.exp(-np.arange(n)/500)
def koto(m,d=1.1):t=T(2.4);f=hz(m)*(1+.012*np.exp(-t/.03));ph=2*np.pi*np.cumsum(f)/SR;x=sum(a*np.sin(ph*k)*np.exp(-t/(d/k**.75)) for k,a in[(1,1),(2,.62),(3,.42),(4,.26),(5,.2),(6,.12),(7,.08)]);return x*np.minimum(1,t/.002)
def flauto(m,d):t=T(d);v=1+.007*np.sin(2*np.pi*5.1*t)*np.clip((t-.25)/.5,0,1);f=hz(m)*v;ph=2*np.pi*np.cumsum(f)/SR;e=np.minimum(1,t/.09)*np.minimum(1,np.maximum(0,d-t)/.18);br=bp(nz(d),hz(m)*.9,min(hz(m)*3,20000))*.5;return e*(np.sin(ph)+.28*np.sin(2*ph)+.1*np.sin(3*ph)+.22*br[:len(t)])
# ---------- atmosfere: accordi (basso, 4 note), battiti al minuto, disegno
MIN=[(45,[57,60,64,69]),(41,[57,60,65,69]),(48,[55,60,64,67]),(43,[55,59,62,67])];MAG=[(48,[60,64,67,72]),(43,[59,62,67,71]),(41,[60,65,69,72]),(43,[59,62,67,74])]
def curiosa(b,t,q,i,A):r,c=A;put(b,tappeto([r+12]+c[:3],4*q+.4),t,.10);put(b,pizz(r,.9),t,.42);put(b,pizz(r+7,.6),t+2*q,.26);[put(b,pizz(c[j]+(12 if k in(3,6) else 0),.42),t+k*q/2+rs.normal()*.004,.17+.05*(k%4==0)) for k,j in enumerate([0,2,1,3,2,1,3,2])]
def solare(b,t,q,i,A):r,c=A;put(b,tappeto([r+12]+c[:3],4*q+.5),t,.13);put(b,pizz(r,1.),t,.5);put(b,pizz(r+7),t+2*q,.32);[put(b,pizz(c[j]+12,.4),t+k*q/2,.2) for k,j in enumerate([0,1,2,3,2,1,2,3])];[put(b,spazzola(),t+k*q+q/2,.035) for k in range(4)]
def serena(b,t,q,i,A):r,c=A;put(b,tappeto([r+12]+c[:3],4*q+.8),t,.16);put(b,piano(r,2.),t,.35);[put(b,piano(c[j]+12,1.4),t+k*q,.2) for k,j in enumerate([1,3,2,0]) if (i+k)%4!=3]
def mediterranea(b,t,q,i,A):r,c=A;put(b,pizz(r,.9),t,.45);put(b,pizz(r+7,.5),t+q*2,.3);[put(b,pizz(c[j],.3),t+k*q*2/3,.17) for k,j in enumerate([0,2,3,1,2,3])];put(b,mando([c[3],c[2],c[3]+2,c[1]+12][i%4],q*1.6),t,.16);put(b,mando([c[2],c[3],c[2]+12-12,c[0]+12][i%4],q*1.5),t+2*q,.14);[put(b,bordo(),t+k*q*2/3,.10 if k%3 else .22) for k in range(6)]
def tesa(b,t,q,i,A):r,c=A;put(b,bordone([r-7+7*(i%2),r+12],4*q+.4),t,.15);[put(b,tamburo(52,.4),t+k*q,g) for k,g in((0,.7),(1.5,.35),(2,.5))];put(b,pizz(c[i%4]+12,.5),t+3*q,.14)
def epica(b,t,q,i,A):r,c=A;put(b,bordone([r-5,r+2,r+7],4*q+.4),t,.16);[put(b,tamburo(f),t+k*q,g) for k,g,f in((0,1.2,46),(1,.5,64),(1.5,.5,64),(2,.9,52),(3,.5,64),(3.5,.6,60))];[put(b,koto(c[j]+12,.6),t+k*q/2,.15) for k,j in enumerate([0,1,2,3,2,1,2,3])];put(b,flauto(c[3]+12,q*2.6),t+q,.2)
ATM={'curiosa':(curiosa,104,MIN),'solare':(solare,116,MAG),'serena':(serena,76,MAG),'mediterranea':(mediterranea,112,MIN),'mediterranea-allegra':(mediterranea,120,MAG),'tesa':(tesa,92,MIN),'epica':(epica,132,MIN)}
# ---------- effetti
def _seq(xs,d):
    o=np.zeros(int(d*SR))
    for x,t,g in xs:put(o,x,t,g)
    return o
soffio=lambda d,a,b:bp(nz(d),a,b)*np.sin(np.pi*np.linspace(0,1,int(d*SR)))**2
FX={'pop':lambda:(lambda t:np.sin(2*np.pi*(520*t+1660*t*t))*np.minimum(1,t/.002)*np.exp(-t/.03))(T(.12)),'pop-basso':lambda:(lambda t:np.sin(2*np.pi*(260*t+830*t*t))*np.minimum(1,t/.002)*np.exp(-t/.035))(T(.14)),
'tonfo':lambda:(lambda t:np.sin(2*np.pi*(95*t-60*t*t))*np.exp(-t/.09)+.4*lp(nz(.4),500)*np.exp(-t/.04))(T(.4)),'fruscio':lambda:soffio(.45,300,2600),'fruscio-lungo':lambda:soffio(1.,200,1800),'click':lambda:hp(nz(.03),1800)*np.exp(-T(.03)/.0023),
'brillio':lambda:_seq([(pizz(m,.35,.4),i*.055,.3) for i,m in enumerate([84,88,91,96,100])],1.4),'campanella':lambda:_seq([(np.sin(2*np.pi*2350*T(.9))*np.exp(-T(.9)/.22)+.5*np.sin(2*np.pi*3710*T(.9))*np.exp(-T(.9)/.12),0,.5),(np.sin(2*np.pi*2350*T(.7))*np.exp(-T(.7)/.18),.14,.35)],1.2),
'notifica':lambda:_seq([(pizz(88,.25,.2),0,.6),(pizz(93,.3,.2),.09,.6)],.7),'errore':lambda:(lambda t:lp(np.sign(np.sin(2*np.pi*155*t))+np.sign(np.sin(2*np.pi*147*t)),1400)*np.minimum(1,(.38-t)/.03)*.5)(T(.38)),
'tastiera':lambda:_seq([(FX['click'](),k*.085+rs.random()*.02,.6) for k in range(7)],.8),'cassa':lambda:_seq([(FX['click'](),0,1.),(FX['campanella'](),.06,.9)],1.3),'schiocco':lambda:_seq([(bp(nz(.18),400,5000)*np.exp(-T(.18)/.03),0,1.),(tamburo(90,.2),0,.5)],.6),
'onde':lambda:lp(nz(4.),900)*(.35+.65*np.sin(np.pi*np.linspace(0,1,4*SR))**2)*.6*np.minimum(1,np.minimum(T(4.),4-T(4.))/.6),'spruzzo':lambda:bp(nz(.6),700,6000)*np.exp(-T(.6)/.13)*np.minimum(1,T(.6)/.01),'gabbiano':lambda:_seq([((lambda t:np.sin(2*np.pi*(1500*t+420*np.sin(np.pi*t/.22)*.1))*np.sin(np.pi*t/.22)**.7*(1+.4*np.sin(2*np.pi*52*t)))(T(.22)),k*.3,.35-.08*k) for k in range(3)],1.1),
'folla':lambda:bp(nz(2.5),260,1500)*(1+.5*np.sin(2*np.pi*3.1*T(2.5)))*np.minimum(1,np.minimum(T(2.5),2.5-T(2.5))/.5)*.6,'padella':lambda:hp(nz(2.),2200)*(.6+.4*np.abs(np.sin(2*np.pi*7*T(2.)+np.sin(T(2.)*31))))*np.minimum(1,np.minimum(T(2.),2-T(2.))/.25)*.35,'bicchieri':lambda:_seq([(np.sin(2*np.pi*f*T(1.))*np.exp(-T(1.)/.2),d,.3) for f,d in((3100,0),(4180,.012),(5230,.02))],1.1),
'pioggia':lambda:(bp(nz(3.),900,7500)*.5+lp(nz(3.),500)*.35)*np.minimum(1,np.minimum(T(3.),3-T(3.))/.5)*.5,'fuoco':lambda:(lp(nz(3.),420)*.8+bp(nz(3.),500,2600)*.25)*np.minimum(1,np.minimum(T(3.),3-T(3.))/.5),'vento':lambda:bp(nz(3.),220,900)*np.sin(np.pi*np.linspace(0,1,3*SR)),
'carta':lambda:hp(nz(.2),1800)*np.sin(np.pi*np.linspace(0,1,int(.2*SR)))**.6*(.6+.4*np.sin(2*np.pi*38*T(.2))),'tamburo':lambda:tamburo(46),'porta':lambda:_seq([(bp(nz(.5),180,1500)*np.sin(np.pi*np.linspace(0,1,int(.5*SR)))**.7,0,.6),(lp(tamburo(80,.2),600),.48,.8)],1.),'passi':lambda:_seq([(lp(FX['tonfo'](),420),k*.25,.5) for k in range(5)],1.5),'motore':lambda:(lambda t:lp(np.sign(np.sin(2*np.pi*(46+3*np.sin(3*t))*t)),260)*np.minimum(1,np.minimum(t,2-t)/.4)*.4)(T(2.)),'scatto':lambda:_seq([(FX['click'](),0,1.),(FX['click'](),.07,.8)],.3),'forbici':lambda:_seq([(hp(nz(.16),3000)*np.linspace(.2,1,int(.16*SR)),0,.5),(bordo(),.16,1.)],.5),'timbro':lambda:_seq([(FX['tonfo'](),0,1.),(bordo(),0,.8)],.5)}
def componi(F,piani,linee,D,cart):
    N=int(D*SR);mus=np.zeros(N);fx=np.zeros(N);vo=np.zeros(N);base=F.get('musica','curiosa' if F['stile']=='ritagli' else 'epica');sez=[];cur=None
    for q in piani:   # sezioni di musica: cambiano sul taglio
        m=q['p'].get('musica',cur if cur and cur!='muta' else base);t=q['f0']/24
        if m!=cur:sez.append([m,t,D]);cur=m
        if len(sez)>1:sez[-2][2]=sez[-1][1]
    for m,a,z in sez:
        if m=='muta':continue
        fn,bpm,acc=ATM[m];b=np.zeros(N);n=max(1,round((z-a)*bpm/60));q=(z-a)/n;t=a;i=0   # un numero intero di battiti: la musica arriva a tempo sul taglio
        while t<z-.05:fn(b,t,q,i,acc[i%len(acc)]);t+=4*q;i+=1
        ult=z>=D-.01;w=np.ones(N);A,Z=int(a*SR),int(z*SR);w[:A]=0;k=int((.5 if ult else .09)*SR);w[max(0,Z-k):Z]=np.linspace(1,0,len(w[max(0,Z-k):Z]));w[Z:]=0
        if ult and linee and D-linee[-1]['start']-linee[-1]['len']>.2:
            e=min(D-.9,linee[-1]['start']+linee[-1]['len']-.35)
            for x in acc[0][1]:put(b,pizz(x+12,1.5),e,.24)
        mus+=b*w
    ir=nz(1.4)*np.exp(-T(1.4)/.34);ir=lp(ir,3500);ir/=np.sqrt((ir**2).sum());mus=mus*.85+fftconvolve(mus,ir)[:N]*.24
    plain=lambda s:''.join(c for c in __import__('unicodedata').normalize('NFD',s.lower()) if c.isalnum())
    for i,q in enumerate(piani):
        T0=q['f0']/24
        if q['tr'] and q['tr']['type'] in('whip','zoom'):put(fx,soffio(.7,180,2600),T0-.35,.8);put(fx,tamburo(50),T0+.02,.35)
        if q['tr'] and q['tr']['type']=='dissolve':put(fx,FX['fruscio-lungo'](),T0-.4,.4)
        for s in q['p'].get('suoni',[]):
            nome,dove,g=(s+[1.])[:3]
            if nome not in FX:raise SystemExit(f'suono sconosciuto: {nome}. Disponibili: '+', '.join(sorted(FX)))
            if isinstance(dove,str):
                w=[l['start']+x[1] for l in q['linee'] for x in l['parole'] if plain(x[0]).startswith(plain(dove)) or any(plain(z).startswith(plain(dove)) for z in x[0].replace('’',"'").split("'")[1:])]
                if not w:raise SystemExit(f'piano {i+1}: la parola "{dove}" non e\' nel testo')
                t=w[0]
            else:t=T0+dove
            x=FX[nome]();put(fx,x/np.abs(x).max(),t-.02,.62*g)
    for l in linee:
        if l.get('x48') is not None:   # registrazione ElevenLabs: gia' calda e nitida, si livella e basta
            x=hp(l['x48'].astype(float),65);r=np.sqrt((x[np.abs(x)>.02*np.abs(x).max()]**2).mean());put(vo,np.tanh(x/r*.17/.75)*.75,l['start']);continue
        x=resample_poly(l['x'],2,1);x=hp(x,65 if l['v']=='G' else 78);x=x+.24*bp(x,140,280)+.19*hp(x,3400)
        if l['v']=='G':x=x+.35*np.tanh(3*bp(x,90,420))
        put(vo,np.tanh(x/np.abs(x).max()*1.55)*.63,l['start'])
    rm=nz(.3)*np.exp(-T(.3)/.06);rm=lp(rm,4800);rm/=np.sqrt((rm**2).sum());vo=vo+.055*fftconvolve(vo,rm)[:N]
    e=np.convolve(np.abs(vo),np.ones(5000)/5000,'same');duck=1-.47*np.clip(e/.08,0,1)
    if np.abs(mus).max()>0:mus/=np.abs(mus).max()
    fx=np.tanh(fx*1.1);fade=np.ones(N);k=int(.4*SR);fade[-k:]=np.linspace(1,0,k)
    def largo(x,w):d=int(.012*SR);y=np.roll(x,d);y[:d]=0;return np.stack([x+w*y,x-w*y],1)
    gm,gf=(.30,.40) if F['stile']=='ritagli' else(.24,.52);m=(vo[:,None]+largo(mus*duck,.26)*gm*F.get('volume_musica',1.)+largo(fx*(.55+.45*duck),.15)*gf)*fade[:,None]
    import pyloudnorm as pl
    try:m=m*10**((-13.7-pl.Meter(SR).integrated_loudness(m))/20)
    except Exception:pass
    m=np.tanh(m*1.02)*.96;sf.write(cart+'/mix.wav',m,SR);sf.write(cart+'/mono16.wav',resample_poly(m.mean(1),1,3),16000);print(f'colonna sonora: {len(sez)} sezioni ({", ".join(s[0] for s in sez)}), picco {np.abs(m).max():.2f}')
