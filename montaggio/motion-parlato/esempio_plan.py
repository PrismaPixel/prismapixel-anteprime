# Esempio approvato da Vincenzo (29/12/2026): video PrismaPixel '3 abitudini dei negozi su Instagram'.
# Da usare come riferimento di ritmo e scelte, non da copiare: ogni video ha le sue scene.
from kit.scenes import *
P = Plan(); T = P.T
C = dict(dark=True, size=74)

def two(s, cut, f1, w1, f2, w2, side1='right', side2='right'):
    a = s.shot(face=f1, width=w1, push=1.04, t1=cut); s_ = s.shot(face=f2, width=w2, push=1.04, t0=cut)
    return a, s_

# hook: close, already moving, title on 'negozio'
s = P.scene('negozio non cresce', 0, T('il', after=60))
a = s.shot(face=(540, 860), width=520, push=[(0, 1.3), (30, 1.0)])
s.title([('Il tuo negozio', 'negozio')], [('non cresce', 'cresce')], behind=a)
s.captions(a, **C)

s = P.scene("non è l'algoritmo", T('il', after=60), T('Sono'))
a = s.shot(face=(430, 900), width=430, push=1.05)
s.title(['Non', 'è'], ["l'algoritmo"], behind=a)
s.captions(a, **C)

s = P.scene('tre abitudini', T('Sono'), T('1'))
a = s.shot(face=(660, 960), width=600, push=1.06)
s.title([('3', 'tre')], ['abitudini'], behind=a, size=260, low_size=130, y=330)
s.captions(a, side='left', **C)

s = P.scene('regola 1', T('1'), T('Ma'))
a = s.shot(face=(420, 900), width=460, push=1.05)
s.title([('1', '1')], [('30 hashtag', 'hashtag')], behind=a, size=330, low_size=150)
s.captions(a, **C)

# 30 winds down to 5, then a closer cut on 'Instagram ha detto'
s = P.scene('da 30 a 5', T('Ma'), T('Quindi'))
a, b = two(s, T('Instagram', after=400), (640, 900), 560, (480, 880), 700)
s.roll(30, 5, T('massimo'), T('5'), behind=a, out=T('Instagram', after=400))
s.title([('Non servono', 'detto')], behind=b, says='ha detto che non funzionano più')
s.captions(a, t1=T('Instagram', after=400), **C); s.captions(b, t0=T('Instagram', after=400), **C)

s = P.scene('prima riga', T('Quindi'), T('2'))
a, b = two(s, T('è', after=520), (540, 880), 680, (420, 900), 470)
s.title([('Prima riga', 'riga')], behind=a, out=T('è', after=520))
s.title(['Cercata'], behind=b)
s.captions(a, t1=T('è', after=520), **C); s.captions(b, t0=T('è', after=520), **C)

s = P.scene('regola 2', T('2'), T('Instagram', after=700))
a = s.shot(face=(420, 900), width=460, push=1.05)
s.title([('2', '2')], [('prodotto fermo', 'fermo')], behind=a, size=330, low_size=150)
s.captions(a, **C)

s = P.scene('tre secondi', T('Instagram', after=700), T('Se', after=880))
a = s.shot(face=(650, 880), width=560, push=1.05)
s.counter(['0 s', '1 s', '2 s', '3 s'], t0=T('primi'), t1=T('secondi'), behind=a)
s.captions(a, side='left', **C)

s = P.scene('nessuno', T('Se', after=880), T('3'))
a, b = two(s, T('e', after=900), (540, 900), 440, (620, 880), 640)
s.title([('Niente', 'niente')], behind=a, out=T('e', after=900))
s.title([('Nessuno', 'nessuno')], behind=b, leave=T('3') - 4)
s.captions(a, t1=T('e', after=900), **C); s.captions(b, t0=T('e', after=900), **C)

s = P.scene('regola 3', T('3'), T('Ripubblicare'))
a = s.shot(face=(420, 900), width=460, push=1.05)
s.title([('3', '3')], [('il peggiore', 'peggiore')], behind=a, size=330, low_size=150)
s.captions(a, **C)

s = P.scene('foto del fornitore', T('Ripubblicare'), T('Da', after=1100))
a = s.shot(face=(660, 880), width=620, push=1.05)
s.title([('Foto', 'foto')], [('del fornitore', 'fornitore')], behind=a)
s.captions(a, side='left', **C)

# the big moment
s = P.scene('da aprile', T('Da', after=1100), T('5', after=1300))
a, b = two(s, T('Instagram', after=1150), (540, 900), 430, (520, 880), 620)
s.title(['Da', 'aprile'], [('non tuoi', 'tuoi')], behind=a, says='non sono tuoi', out=T('Instagram', after=1150))
s.title([('Sparisci', 'mostrarti')], behind=b, says='smette di mostrarti')
s.captions(a, t1=T('Instagram', after=1150), **C); s.captions(b, t0=T('Instagram', after=1150), **C)

s = P.scene('ricapitolo', T('5', after=1300), T('Salva'))
s.steps([('5 hashtag', T('hashtag', after=1300), None), ('3 secondi', T('secondi', after=1350), None), ('Foto tue', T('tue'), None)], enter=T('5', after=1300), leave=T('Salva') - 2)
s.captions(s.shots[-1])

s = P.scene('salva', T('Salva'), P.dur)
a, b = two(s, T('controlla'), (540, 880), 520, (440, 900), 660)
s.title(['Salva'], [('il video', 'video')], behind=a, out=T('controlla'))
s.title([('Stasera', 'stasera')], behind=b)
s.captions(a, t1=T('controlla'), **C); s.captions(b, t0=T('controlla'), **C)

P.done()
