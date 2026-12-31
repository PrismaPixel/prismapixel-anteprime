# Stile RITAGLI · guida unica (leggi questa e i due cataloghi, non il codice delle parti)

Cartone di carta ritagliata, umorismo asciutto. Guarda `catalogo-scenari.jpg` e `catalogo-pose-oggetti.jpg`, poi
`esempio/film.json` + `esempio/a.js`: un film finito di 20 s fatto con queste parti. **Copia l'ossatura, mai la storia.**

## 1. Copione (il 70% della qualità)
- Un narratore calmo, mai entusiasta. Frasi di 5-9 parole, al massimo 16; un quarto sotto le 5. Presente. Soggetto prima.
- **Una frase = una immagine = un piano di circa 2 s.** Se una frase non si può disegnare, si taglia.
- Ossatura dei 20 s (9-10 piani, 50-60 parole):
  1. un oggetto o un personaggio **in un posto impossibile** ("un pesce ha un appuntamento");
  2. dove; 3. il nome, da solo, con l'etichetta e la freccia; 4. cosa sa fare o chi ci prova;
  5. **verdetto di 2-4 parole, musica muta** ("Non entra."); 6-7. il ribaltamento, chi ci guadagna;
  8-9. ritorno alla prima immagine, cambiata.
- Il comico sta nel dettaglio preciso e nell'understatement. Niente aggettivi di lode, niente "in questo video", niente
  invito dentro la storia (l'invito sta nella didascalia o, se il brief lo chiede, in un piano finale da 1,5 s).
- Solo fatti del brief. Il gancio è un'idea nata da un **dettaglio vero** del cliente (orario, prodotto, luogo, mestiere).

## 2. Regia: `film.json` → `python3 prepara.py`
Schema in cima a `prepara.py`. I tempi non si scrivono mai: escono dalla voce. La tabella che stampa dice dove cade ogni parola.
- `musica`: curiosa · solare · serena · mediterranea · mediterranea-allegra · tesa · epica · muta. Si cambia sul piano della svolta.
- `suoni`: pop, pop-basso, tonfo, fruscio, fruscio-lungo, click, brillio, campanella, notifica, errore, tastiera, cassa, schiocco,
  onde, spruzzo, gabbiano, folla, padella, bicchieri, pioggia, fuoco, vento, carta, tamburo, porta, passi, motore, scatto,
  forbici, timbro. Uno o due per piano, sulla parola che li nomina.
- Voci: `N` narratore, `D` narratrice, `G` grave, `M` leggero. `"velocita":0.86` per il verdetto. `"dire"` = pronuncia diversa dallo scritto
  (stesso numero di parole). Sigle e nomi stranieri: scrivili in `dire` come si leggono.

## 3. Scene: `scene/a.js`, una funzione per piano `export const nome=(d,c)=>{const s=new Shot(); ... return s;}`
- `c.a('parola')` = secondo in cui si sente quella parola. **Ogni azione parte da lì**, meno 0,05-0,1 s.
- `s.upd=(t,t2)=>{}`: `t` (ogni fotogramma) solo per la camera, `t2` (a 12 disegni al secondo) per tutto il resto.
- Coordinate 1080 × 1920, y in giù. `z` negativo = lontano. Ordine di disegno = ordine di inserimento.
- **Zona utile**: azione e volti tra y 300 e 1360, sottotitoli a 1440, sotto i 1500 solo pavimento e primo piano (li coprono le app).

### Scenari (`parti/verticale.js`, 9:16) — riempiono tutto lo Shot e restituiscono `{y}` = dove stanno i piedi
| funzione | opzioni utili |
|---|---|
| `porto(s,{ora,barche,primo,molo})` | ora: giorno · tramonto · notte; `molo:1560` = più acqua per i primi piani |
| `facciata(s,{insegna,sotto,muro,legno,tenda:[c1,c2],ora,menu:[..],vetrina:(g)=>{},aperta,cx})` | qualsiasi negozio: cambia insegna, colori, vetrina |
| `interno(s,{volta,muro,accento,scaffale,finestra:'mare'|'citta'|false,ora,lampade})` | ristorante, bottega, casa; `scaffale:false` o righe tue |
| `tavola(s,{tovaglia,bordo,piano,muro,volta,scaffale,finestra})` + `tavolo(g,cx,y,w)` | piano da vicino per far cadere piatti e prodotti; dagli **gli stessi arredi** dell'`interno` in cui si trova |
| `telefono(s,{schermo})` + `SCHERMI.ricerca / mappa / sito` | inserti digitali |
| `studio(s,{accento,secondo,scritta})` + `banco(g,y)` | clinica, ufficio, agenzia, negozio moderno |
| `campagna(s,{ora,masseria})` | masserie, aziende agricole, B&B |

### Oggetti
`parti/oggetti.js`: pesce, gozzo, gabbiano, nuvola, piatto + CIBI (orecchiette, spaghetti, crudo, pescatoArrosto), calice, bottiglia,
pentola, valigia, cartello, orologio, lanterna, foglio, luna, sole, sbuffi, spruzzi, vapore, zzz.
`parti/forno.js`: loaf, baguette, jar, bottle, plate, sack, basket, crate, pan, garlic, peppers, peel, rollpin, scale, eggs, oven, flames, shelf,
board, lamp. `parti/interni.js`: skyline, books, leafPlant, mug, pencils. `parti/paese.js`: awning, signboard, wheel, house, olive, cypress,
trullo, bunting, pot, pigeon, planetGroup, space. Le firme: `grep -n "export function" parti/*.js | cut -c1-160`.
I film `s01-s10` dentro forno/interni/paese sono in 16:9: si usano solo con `"formato":"16x9"`.

### Personaggi e recitazione (`recita.js`)
`attore(s,SPEC,{x,y,k,pose:[[0,'fermo/serio'],[c.a('parola')-.05,'esulta/felice']],seme,guarda,voce:'M',ctx:c,cammina,tieni,flip})`
- `k` 1.3-1.5 a figura intera (650-750 px), 3+ per i primi piani. `seme` diverso per ognuno. **Ogni personaggio cambia posa 1-2 volte per piano.**
- Pose: fermo fianchi conserte esulta saluta indica-dx indica-sx indica-su pensa spalle disperato porge-dx porge-sx tiene vassoio telefono orecchio applaude bussa triste dorme corre.
- Facce: serio felice sorride annoiato deciso arrabbiato preoccupato stupito triste furbo dorme denti parla.
- SPEC: parti da `CAST` (pino, prisma, nonna, operaio, ragazza, signore, bimbo, signora) e cambia pelle, capelli, abiti, colori:
  `{...CAST.pino,hat:null,hair:'short',flour:false,apron:'#2f5f7c'}`. Personaggi di fantasia: mai la caricatura di una persona vera senza il suo permesso.
- `pop(layer,t2,t0)` compare con rimbalzo · `cade(layer,t2,t0,y)` cade e si schiaccia (con `sbuffi`) · `muovi(t2,L)` per chi cammina ·
  `cam(s,t,'avanti|indietro|destra|sinistra|sale|scende|colpo',forza)`: una per piano, **mai uguale alla precedente**.
- `s.label('testo',x,y,{arrow,col,size})` = il nome con la freccia: minuscolo, una volta per film, su un fondo calmo (cielo, muro o un velo di foschia). `arrow:'giu'` indica
  proprio sotto, a `dx` corpi dal centro del testo: controlla che la punta cada sul personaggio.

### Disegnare un oggetto nuovo (quello che rende il film del cliente)
Un film nuovo merita **1-3 disegni suoi**: il protagonista e il prodotto. Regole: 2-4 toni piatti, metà destra più scura con `dk(col,.14)`,
nessun contorno, ogni pezzo dentro `g.cut(p=>{...},{blur:9,dx:4,dy:6,a:.3})` per l'ombra di carta, ombra a terra con `g.soft`. Occhi grandi, bianchi e
attaccati, palpebre dritte: anche un oggetto diventa personaggio con due occhi (vedi `pesce`).

## 4. Guardare: `node render.mjs foglio 3`, poi Read di `out/foglio.jpg` (tutto il film in un'immagine)
Per ogni piano: si capisce **senza audio** cosa sta succedendo? Poi questa lista (sono errori veri già fatti):
1. un oggetto copre un volto o il muso; 2. la freccia dell'etichetta indica altro; 3. insegna o testo tagliato dal bordo;
4. gambe o pezzi che spuntano da dietro un mobile (usa `box` per tagliare il personaggio); 5. mano che attraversa il viso;
6. due piani di fila con la stessa inquadratura; 7. qualcuno fermo mentre gli altri reagiscono; 8. l'azione cade prima o dopo la parola, o arriva a ridosso del taglio e non si vede;
9. lo stesso oggetto disegnato in due modi, o la stessa stanza con mobili e finestra diversi da un piano all'altro; 10. un piano vuoto nella metà alta.
Un dettaglio piccolo si guarda grande: `node render.mjs guarda 4 0.2,0.9,1.4`.
