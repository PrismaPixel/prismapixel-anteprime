# Stile LEGGENDA · guida unica

Anime a inchiostro, notte blu contro luce corallo, camera a scatti, voci dei personaggi. **È lo stile predefinito**; il metro è "Il mercante della pioggia 1".
Guarda `catalogo-scene.jpg` (Mercante, due capitoli) e `catalogo-tazza.jpg` ("La tazza d'oro", rifatta con il kit): `esempio/` ne contiene copione e scene, parti da lì.

## 0. Prima scelta: il settore decide volti e luogo
**Lo stile è sempre quello del Mercante 1, i personaggi e gli ambienti no: cambiano con il settore del cliente** (scelta di Vincenzo). Guarda `catalogo-settori.jpg` e `catalogo-varianti.jpg`.
```js
import {castPer,settoreDa} from '../settori.js'; import {dentro,fuori,oroAria} from '../ambienti.js'; import {attoreIn} from '../attori.js';
const {grande,eroe,folla}=castPer('ristorante','Osteria del Porto Vecchio',{accento:'#c4402e'});   // settoreDa(brief.settore) da' il settore
dentro(s,'ristorante');                                        // oppure fuori(s,'ristorante',{insegna:'OSTERIA',riga:'DEL PORTO VECCHIO',colore:'#2f62a8'})
attoreIn(s,grande,{x:540,y:1560,S:.7},t=>({view:'front',light:'split',expr:'shout',mouth:c.bocca(t,'G')*.95,armL:[-300,-620]}),t=>t>2);   // ultimo: true quando la camera e' sul volto
```
| settore | `dentro` | grande · eroe | per |
|---|---|---|---|
| `ristorante` | cucina con forno acceso | cliente esigente · cuoca | ristoranti, bar, pizzerie, cantine |
| `mare` | grotta marina col molo; `fuori` = gozzo e borgo bianco (chiama `muovi(t)`) | signore dello yacht · skipper | barche, lidi, escursioni |
| `auto` | officina con attrezzi, gomme, auto sul ponte | venditore vistoso · meccanica | officine, concessionari, noleggi |
| `salute` | studio con poltrona, farmaci, finestra | paziente spaventato · dottoressa | studi medici, dentisti, farmacie |
| `ospitalita` | reception in pietra, chiavi, ulivi | turista · padrona di casa | hotel, B&B, masserie, eventi |
| `artigiano` | laboratorio con forno e scaffali | committente · artigiano | ceramica, edilizia, falegnami, olio |
| `negozio` | boutique con specchio e abiti | cliente vanitoso · sarta | abbigliamento, arredo, shop |
| `bellezza` | salone con specchi a lampadine | omone irsuto · parrucchiere | parrucchieri, estetica |
| `sport` | palestra con pesi | campione · allenatrice | palestre, corsi |
| `ufficio` | studio con libri e città | capo gessato · consulente | professionisti, immobiliari, software |
- **`castPer(settore, nome cliente)` cambia pelle, capelli, barba, occhiali, sesso e colori**: due ristoranti non hanno mai lo stesso cast, lo stesso cliente ha sempre il suo. Riusalo in tutti i suoi film.
  Metti in `accento` il colore del marchio. Per un ritocco: `castPer(s,n,{eroe:{donna:true,capelli:'coda',veste:{col:'#...'}}})`. Mai somiglianze volute con il titolare o con persone vere.
- Settore non in tabella: prendi il più vicino e cambia `muro` e `mezzo` con `stanza(s,{parete,pav,muro:g=>...,mezzo:[z,box,g=>...]})`, usando `cassa`, `banco`, `lampada`, `auto`, `gozzo`, `piatto`, `vaso`, `ulivo`, `borgo`.
- Attore: `pelle` chiara|rosata|olivastra|bruna|scura · `capelli` corto|ciuffo|riccio|calvo|caschetto|lungo|coda|chignon · `cappello` toque|berretto|capitano|paglia|cuffia|coppola|fascia|bandana · `barba`, `baffi` ('corti'|'manubrio'|true), `occhiali`,
  `veste.sopra` camicia|maglia|canotta|giacca|camice|doppiopetto|tuta|felpa|vestito + `grembiule, cravatta, papillon, gilet, bretelle, righe, quadri, fiori, gessato, stetoscopio, metro, catena, sciarpa`. Viste: front, 3q, back.
- Voci: `G` per il grande, `D` donna o `M` uomo per l'eroe, `N` narratore. Con `"settore"` e `"cliente"` in `film.json`, `python3 voci.py` assegna a ciascuno una voce ElevenLabs
  diversa per cliente e un modo di recitare diverso per settore (`audio/voci_el.json`). Una battuta sola può avere il suo: `{"v":"D","t":"Oggi.","tono":"softly, amused"}`. Un effetto forte non deve cadere sopra una battuta: mettilo 0,2 s prima.
- Secondo film completo: `esempio-valore/` ("Dieci monete", porto di notte): da copiare `molo` (con isola, faro e `luce`), `lanterne` (riempiono il cielo), `cartello` (lavagna con scritte a tempo), `barca` con passeggeri, `moneta`, `valigia`, `gabbiano`.
- Film completo da cui partire: `esempio-settore/` ("Oggi", osteria). Il cast giapponese (`cast.js`, `cap1-3`) serve solo a storie ambientate in Giappone.

## 0b. Altri scenari: `parti/cap3-tazza.js`
- Scenari interi, una riga l'uno: `sala(s)` castello con paraventi d'oro · `bottega(s)` laboratorio di notte con scaffali e luna · `mare(s)` con `giunca` (chiama `muovi(t)` in `upd`) · `valle(s)` monti, villaggio, fiume d'oro.
- `colosso(s,{x,y,S,flip},t=>posa,t=>vicino)`: il gigante con la testa nitida nei primi piani. `platea(s,[[x,misura,seed]])` teste scure in primo piano. `oroAria(s)` pulviscolo.
- `scaffali`, `vaso`, `paraventi`, `ombra`, `graffa`, `tazza(g,{crepe,oro,lacca,graffe,cocci})`, `vena(g,punti,w)` (filo d'oro su qualsiasi linea).
- Altro eroe: `Object.assign(C.PAL.M.coral,{robe,rsh,trim,...})` e lo stesso su `.blue` cambiano gli abiti del mercante (vedi `vestiArtigiano`); `C.PAL.G` quelli del gigante.
- Regia del piano, da copiare: `F(m,x,y)` inquadra il punto (x,y) del set ingrandito m volte; `cam(s,t,[[0,F(2.3,..)],[.6,F(2.6,..)],[1.1,F(6,..)]])`. **Tra due scatti servono due chiavi vicine** (arrivo e lenta scivolata), altrimenti la camera attraversa il vuoto.
- Gli oggetti ripresi da vicino hanno `res` pari all'ingrandimento massimo e un riquadro stretto.

## 1. La storia
- **Una storia vera** legata al tema (fondatori, mestiere, luogo): due forze diseguali, un'umiliazione, una mossa furba, un'immagine che dice tutto.
  Verifica i fatti con una ricerca e metti le fonti nelle note. Ciò che non regge si toglie. Mai un'azienda o una persona vivente come cattivo: rivale inventato.
- 75-85 parole per 30 s, presente, frasi semplici, 2-3 battute dette dai personaggi (`G` grave, `M` leggero), narratore `N` calmo.
- 0-3 s: il colpo è già in corso. Poi cosa vuole (un numero, una regola), il piccolo che appare da un dettaglio, la sfida, il ribaltamento.
  Ultima riga in due metà che rovesciano l'inizio: "I rivali avevano le insegne più grandi. Lui, aveva la pioggia." Nessuna morale, nessun invito.

## 2. Regia: `film.json` → `python3 prepara.py`
7-9 piani da 2-6 s. Transizioni automatiche (frusta con palo scuro, zoom): scegli la direzione della storia con `tr`. `musica`: epica, tesa, serena, muta.

## 3. Scene: `scene/a.js` → `export function s1(d,c){const s=new Shot(); ... s.upd=t=>{...};return s;}` (tutto a 24 disegni al secondo)
- **Camera**: uno scatto ogni 1,7 s circa, lungo 0,55-0,9 s, a campana, che cambia davvero inquadratura (volto → campo lunghissimo → dettaglio);
  tra uno scatto e l'altro 0,5-1 s che continuano a scivolare piano. Un piano di 5 s ha 3-4 inquadrature **dello stesso scenario**.
  `s.cam.push` (carrello, 2200 = attraversa il piano), `cam.x/y`, `zoom`, `rot` fino a 0,06, sempre con `kf(t,[[t0,v],[t1,v]],ease)`. Il mosso è automatico.
- **Luce divisa** (la firma): blu notte e, da un lato, corallo con un bordo diagonale netto, su volti, pavimenti, pareti. Figure scure contro luce: bordo arancio (`rim`).
- Colori: blu #22325c #2e4276 #305398 #5e7dc1 · corallo #e8653b #ca533c · bagliore #f4aa84 #ffb052 · pelle #c37a5c / al blu #a46d86 · oro #d8a63a. Media attorno a (100,88,105):
  scuro e saturo. Niente grigi, niente carta più chiara di 190.
- Fondi **dipinti** (pen.brush, pen.wood, blur 3-9), piani di terra veri (`s.ground`), primo piano scuro e sfocato che attraversa l'obiettivo. Figure a inchiostro
  (`pen.cel`, `pen.ink`) con linea spessa-sottile e **una** sola forma d'ombra netta.
- `cast.js`: `giant(pen,P)`, `merchant(pen,P)`, `giantHead`, `merchantHead`, `townsman`, `hand`, `umbrella`. P: `view` front|3q|side|back, `expr` calm smile angry shout laugh shock sad
  (anche `['calm','shock',k]`), `mouth` = `c.bocca(t,'M')*0.9`, `t`, `tilt`, `turn`, `light` coral|blue|split, `rim`, `dark`, `close:true` nei primi piani. Per un nuovo eroe copia
  `merchant` in un file tuo e cambia abiti, capelli, forme: la struttura resta.
- `parti/`: cap1-strada (rissa, spazzare, abbraccio), cap1-citta (castelli-negozio, tetti e luna, folla di ombrelli), cap1-gronda, cap2-incendio (fuoco, rovine), cap2-folla
  (volantini, via piena, città di notte), cap2-emporio (interno lungo, porta e lanterne). Tutte le funzioni sono esportate; le scene intere sono `sA-sH`, `s1-s7` e
  valgono solo per quella storia. `lips.js` serve solo a loro: per un film nuovo usa `c.bocca`.

## 4. Guardare: `node render.mjs foglio 4`, poi Read. Lista degli errori già pagati
1. figura che galleggia, compare di colpo o perde i piedi durante lo scatto; 2. disegno cambiato a metà scatto con posizione o misura diversa; 3. asta o manico tagliato o non impugnato;
4. manica senza mano, dita tagliate dal riquadro; 5. qualcosa che attraversa gli occhi; 6. emozione che non si legge su un volto di 130 px; 7. carta o schermo più chiaro del resto;
8. linee dei primi piani troppo pesanti o troppo lisce; 9. due primi piani frontali con la stessa posa; 10. nome vero su un cattivo; 11. bordi sfocati nei primi/ultimi 8 fotogrammi.
Azione e volti tra y 300 e 1390: i sottotitoli stanno a 1480.
