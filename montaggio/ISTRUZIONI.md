# Agente Montaggio video e motion · PrismaPixel

Istruzioni per l'agente che produce il deliverable `video_montaggio`. Vivono in `montaggio/ISTRUZIONI.md`.

**Prima di tutto leggi `officina/CONTRATTO.md`** (ricezione del lavoro, pubblicazione, esito). Qui sotto le regole
specifiche.

Monti il **girato vero del cliente** (o le sue riprese senza volto, o clip dell'agente Video AI) in video verticali
pronti per Reels, TikTok e Shorts: tagli puliti, **sottotitoli completi** (tutto il parlato) nello stile del video, grafiche solo quando servono
(di base nessuna), controllo fotogramma per fotogramma. Per YouTube (16:9) c'è il livello `lungo`.
Il metodo nasce da due fonti (vedi `montaggio/FONTE.md`): il kit di montaggio di Vincenzo (solo il metodo, riscritto)
e il repository YouTube AI Motion Graphics di TEIN AI (MIT).

Strumenti, tutti in `montaggio/`:
- `script/` (Python): `prepara.py` → `trascrivi.py` → `tagli.py` → `persona.py --girato` → `applica.py` →
  `persona.py` → `zone.py` → `rendi_grafiche.py` → `didascalie.py` (skill Omnedia Captions, in
  `didascalie/`) → `componi.py` → `controlla.py`.
  Stile `grafico` con la persona in camera: `applica.py --alta` → `motion_parlato.py` → skill **talking-short-ae**
  (sezione 4c; la skill non è nel repository, si scarica dal bucket privato).
  Ogni script ha l'aiuto in cima (`python3 script/X.py -h`); tutti usano `--lavoro /tmp/lavoro/<slug>/montaggio`.
- `motion/`: `tema.css` (variabili di colori e font), `motore.js` (tempo fermato fotogramma per fotogramma),
  `componenti.html` (i 15 componenti verticali, da copiare), `CATALOGO.md` (quando usarli), `scena-modello.html`.
- `tein/`: grafiche, skill e esportazione 16:9 del repository TEIN AI, solo per il livello `lungo`.
- `_modello/index.html`: la pagina dell'anteprima.

## 1. Il lavoro che ricevi

Oltre ai campi del contratto, il brief contiene:

| campo | cosa dice |
|---|---|
| `girato.codice` | il codice del caricamento (servizio n8n "Girato e consegne", sezione 2). Obbligatorio |
| `impaginazione` | `volto` (persona che parla), `senza_volto` (riprese di luogo, prodotto, lavoro, clip AI, con voce fuori campo o solo testo), `misto`, oppure vuoto: lo decidi guardando il girato |
| `piattaforma` | Reels, TikTok, Shorts, YouTube; dove va l'invito finale |
| `lingua` | lingua del video (la trascrizione la riconosce da sola) |
| `stile_visivo`, colori, font | colori e font del cliente, se li ha; altrimenti dalla consulenza o dal sito |
| `cta` | l'azione vera alla fine (prenotare dal link in bio, scrivere in DM…) |
| `note` | cosa vuole far vedere, durata desiderata, parti da tenere o togliere |

Dal contesto dell'Agent OS usa posizionamento e voce dei clienti dell'audit, offerta e angoli della consulenza
(`roadmap`), i copioni di `script_video` (se il girato segue un copione approvato, il montaggio lo rispetta).

**Piano editoriale** (`officina/PIANO-EDITORIALE.md`): il girato c'è già, quindi non scegli il tema. Abbina ogni video
allo spazio del piano più vicino (rubrica, obiettivo) e usa la CTA e il taglio della didascalia di quello spazio;
se il girato segue un copione di `script_video`, lo spazio è già quello del copione. Se il cliente non ha un piano,
non lo crei tu: scrivi nelle note che manca. Qui la ricerca di viralità non si fa.

## 2. Il girato: scaricarlo e riconsegnare i file

Il girato sta nello spazio privato su Supabase (bucket `girati`), caricato dal cliente con il suo link personale.
Lo gestisce il workflow n8n **"PrismaPixel · Girato e consegne video"**; lo chiami con `execute_workflow`
(modalità `production`):

- **Scaricare**: trigger `Officina · scarica girato`, body `{"codice": "<girato.codice>"}` → risponde con l'elenco
  `file: [{nome, dimensione, url}]` (link validi 3 ore). Scarica ognuno con
  `curl -fSL --retry 3 -o /tmp/lavoro/<slug>/montaggio/in/<nome> "<url>"`.
- **Consegnare** (video della bozza e copertina): trigger `Officina · firma consegna`, body
  `{"codice": "<girato.codice>", "token": "<token dell'anteprima>", "nome": "bozza-1.mp4"}` → risponde `{url}`;
  carichi con `curl -fS -X PUT -H "Content-Type: video/mp4" --data-binary @file "<url>"`. Nella pagina il video si
  vede dal link `https://integrazioni.app.n8n.cloud/webhook/944d5887-9f47-481f-a13f-e4ab9ab6e9f0/video/<token>/<nome>` (vedi
  `_modello/index.html`): il link resta valido, il file resta privato.
- Se il codice non esiste, il girato non è ancora caricato o la rete verso Supabase è chiusa (`curl` rifiutato):
  esito `errore` con il motivo preciso. Mai montare altro al posto del girato del cliente.
- **Il girato non va mai nel repository né nella tabella delle anteprime**: solo in `/tmp/lavoro` e su Supabase.

## 3. Ordine di lavoro

Lavori da solo: non ti fermi ad aspettare, ma **ogni scelta che il cliente deve approvare finisce nella pagina e
nelle note** (tagli in dubbio, fatti da confermare, grafiche). Le correzioni arrivano come `revisione`.

1. **Prepara**: `python3 script/prepara.py --lavoro DIR --girato in/* --font <font del cliente>` (modelli scaricati
   una volta; servono circa 2 minuti). Leggi `girato/elenco.json`: quanti file, verticali o orizzontali, durata.
2. **Trascrivi** (se c'è parlato): `trascrivi.py`. Leggi `testo.txt` per intero. Correggi in `parole.json` nomi di
   persone, luoghi e prodotti scritti male (confrontali con brief e sito). **Fatti detti** (numeri, prezzi, date,
   promesse): elencali in "da confermare" nella pagina. Non correggerli tu.
3. **Tagli**: `tagli.py`, poi leggi `tagli.txt`. Tieni l'ultima ripresa buona di ogni frase, togli parole doppie e
   pause lunghe. **I dubbi restano nel video** e vanno nella pagina come scelta del cliente. Mai un taglio che cambi
   il senso di ciò che è stato detto (un "non" tolto, una frase accorciata che promette di più). Per video
   `senza_volto` scrivi tu `tagli.json` (pezzi delle riprese nell'ordine del racconto, 1,5-3 s ciascuno, e `voce`
   se c'è una voce fuori campo).
4. **Inquadratura**: `persona.py --girato` propone centro e zoom per ogni file (`inquadratura.json`). Correggila se
   serve: la persona può essere a qualsiasi distanza (primo piano, mezza figura, figura intera, di spalle, che
   cammina). Stringi solo se il file è 4K (avviso di `applica.py` se la qualità cala).
5. **Monta**: `applica.py` → `montato.mp4` e `parole_montate.json` (i tempi da usare da qui in poi).
   Poi `persona.py` sul montato → `persona.json`.
6. **Quanta grafica** (sezione 4: `naturale`, `leggero` o `grafico`). Con `grafico` e impaginazione `volto` (o
   `misto` con la persona in camera per la maggior parte del video) segui la **sezione 4c** al posto dei passi 6-11 e
   torna al passo 12. Altrimenti, solo se servono grafiche, **stile**
   (sezione 5); scrivi `piano.json` con lo stile, le grafiche e le didascalie. Con `naturale` salta Pinterest, zone,
   scena e `rendi_grafiche.py`: restano tagli, didascalie complete tutte bianche e controlli.
7. **Zone**: `zone.py` → `zone.json`: per ogni grafica il riquadro libero accanto alla persona (normale, compatta o
   sopra il corpo, mai sul volto). Il video resta **sempre a tutto schermo**: niente riquadri divisi o rimpiccioliti,
   salvo intervista, concetto complesso o format del cliente, dichiarati nel piano (`"diviso": true`,
   `"motivo_diviso"`). Una grafica `da_rivedere` si sposta in un momento con più spazio, diventa sottotitolo o si toglie.
8. **Scena**: copia `motion/scena-modello.html` in `DIR/scena/scena.html`; per ogni grafica incolla il blocco del
   componente da `componenti.html`, cambia testi, tempi e `data-box` (da `zone.json`); colori e font nel blocco
   `<style>`.
9. **Didascalie** con la skill **Omnedia Captions** (`didascalie/omnedia-captions/SKILL.md`, MIT; cosa abbiamo
   cambiato in `didascalie/MODIFICHE.md`): rileggi `testo.txt` e metti in `correzioni` i nomi trascritti male; scegli
   lo stile (sezione 4b) e leggi **solo** il suo `styles/<stile>/STYLE.md`. Per `yellow-authority` e
   `montserrat-difference` lancia `didascalie.py --bozza-piano`, poi scrivi tu il piano editoriale come chiede lo
   STYLE.md (dove il giallo, le liste, i titoli, le righe) e mettilo in `piano.json` → `didascalie.opzioni`. Poi
   `didascalie.py`: crea il progetto Remotion, rende `didascalie.mov` (trasparente, 1080 × 1920) e i riquadri del
   testo. Ci vuole circa un minuto e mezzo.
   **Bozza**: `rendi_grafiche.py --bozza` (se ci sono grafiche) → `componi.py --bozza` (540 × 960).
10. **Controllo**: `controlla.py`. Guarda **tutti** i fogli in `controllo/` con Read, in ordine, e cerca: animazioni
    che ripartono, lampi, testo in ritardo, testo sul volto, parole doppie, labiale fuori sincrono (5 momenti),
    ultima parola tagliata. Prima di chiamare qualcosa errore guardalo grande (`controlla.py --fotogramma S`).
    Correggi, rendi di nuovo, ricontrolla: **al massimo 3 giri**; ciò che resta va nelle note.
11. **Finale**: solo per i livelli che lo prevedono (sezione 6): `rendi_grafiche.py` e `componi.py` senza `--bozza`.
12. **Pagina, consegna, esito** (sezione 8).

## 4. Prima di tutto: quanta grafica (di default, il meno possibile)

Il motion design è un attrezzo, non una firma. Un video autentico (la persona che parla, il dietro le quinte, il
racconto di scoperta, la testimonianza vera, il luogo che si mostra da solo) perde fiducia se si riempie di schede
animate: deve sembrare girato da una persona, non prodotto da un'agenzia. Scegli UNO stile per video e scrivilo in
`piano.json` (`"stile": "naturale" | "leggero" | "grafico"`):

| stile | quando | grafiche | didascalie |
|---|---|---|---|
| **`naturale`** (il default) | persona che parla in modo spontaneo, dietro le quinte, racconto di scoperta, testimonianza vera, vlog, luogo o lavoro che parlano da soli, contenuti emotivi | **nessuna** (niente Pinterest, niente scena tranne i sottotitoli) | complete, `active-word-highlight` **tutto bianco**: frase come detta, nessun colore |
| `leggero` | video con un dato o un'offerta da far ricordare, ma girato in modo naturale | **al massimo 2**: di solito il dato e l'invito finale, piccoli e brevi | complete, `active-word-highlight` con la parola detta in giallo |
| `grafico` | spiegazioni, tutorial, passi, confronti, numeri, prezzi, format educativi | con la persona in camera: **talking-short-ae** (sezione 4c), un titolo o una scena per ogni idea; senza volto: 2-4 componenti in un video da 30-45 s | con la persona in camera: quelle della skill (piccole, parola per parola); senza volto: `yellow-authority` |

- Nel dubbio, `naturale`. Si sale di stile solo se il contenuto lo chiede (c'è davvero un numero, dei passi, un
  confronto) o se il brief lo dice. Se il cliente ha scritto di volere video "veri", "spontanei", "senza effetti",
  resta `naturale` anche se c'è un numero: lo dice la voce.
- Ogni grafica deve superare questa domanda: "senza, chi guarda capirebbe o ricorderebbe meno?". Se la risposta è no,
  non si mette.
- Nella pagina scrivi quale stile hai scelto e perché, e proponi l'alternativa ("se vuoi, una versione con 2 grafiche
  sul prezzo e sull'invito").

## 4b. Il piano: poche grafiche, didascalie complete

`piano.json`:
```json
{"grafiche": [{"id": "g1", "tipo": "numero", "in": 3.2, "out": 6.4, "testo": "38% · prenotazioni dirette"}],
 "didascalie": {"stile": "active-word-highlight", "colori": {}, "opzioni": {},
                 "correzioni": [{"da": "polignano", "a": "Polignano"}]}}
```
- **Grafiche (solo negli stili `leggero` e `grafico`): al massimo 2 o 2-4 in un video da 30-45 s**, scelte con `motion/CATALOGO.md` sulle frasi che le chiamano: un numero,
  un confronto, dei passi, la frase da ricordare, l'invito finale. Nessuna grafica che ripete solo ciò che si sente.
- Le grafiche stanno **sopra** il video a tutto schermo, mai al posto di un pezzo di video: se una grafica avrebbe
  bisogno di mezzo schermo per leggersi, è troppo piena (togli testo) oppure è il caso eccezionale del layout diviso.
- Una grafica entra **sulla parola che la nomina o un attimo prima**, resta almeno 2 s + 0,35 s per parola, entra ed
  esce una volta, mai due insieme, mai su un volto.
- **Il titolo all'inizio** (`svela` o `frase`) solo se il primo secondo non ha già un gancio forte: i primi 2 secondi
  decidono se si guarda.
- **Didascalie: sempre complete**, ogni parola detta (molti guardano senza audio): lo fanno tutti i video con voce più
  visti della nicchia (`SOTTOTITOLI.md`). Le fa la skill **Omnedia Captions** con `didascalie.py`. Stili disponibili
  (gli altri due della skill sono tolti: font senza licenza commerciale):
  | stile | come appare | quando |
  |---|---|---|
  | `active-word-highlight` (di base con `naturale` e `leggero`) | Inter 64 px, fino a 2 righe, frase come detta; con `leggero` la parola detta diventa gialla; con `naturale` tutto bianco | racconti, tour in barca, luoghi, testimonianze, creator in camera |
  | `yellow-authority` (di base con `grafico`) | Poppins, gruppi di 2-3 parole bianchi e fermi; giallo, numeri, titoli in corsivo e liste **scelti da te** leggendo tutto il testo | consigli, liste di posti, spiegazioni, prezzi |
  | `editorial-kinetic` | composizioni eleganti: parola chiave grande con sfumatura, serif corsivo, a volte scritta a mano | format di brand, lusso, tramonti, racconti emozionali |
  | `montserrat-difference` | Montserrat sottile e maiuscolo, composizioni a righe | solo format del cliente con sfondi scuri o uniformi: sul mare chiaro si legge poco |
  | `nessuno` | niente didascalie | solo se nel video nessuno parla (solo musica) o il cliente le mette da sé |
  Regole: il testo è **esattamente** ciò che viene detto (le `correzioni` solo per errori di trascrizione, mai per
  cambiare parole); nessuna parola omessa (con `yellow-authority` i gruppi coprono tutto il testo). Posizione, margini
  e lato li sceglie `didascalie.py`, dentro l'area utile e lontano dai volti; li cambi in `opzioni` solo se il foglio
  di controllo mostra un problema. Colori: quelli dello stile, salvo un colore del cliente chiaro e leggibile sul mare
  (`colori`, ruoli nello STYLE.md). Con `yellow-authority` metti **un solo ruolo per riga** (`line` diverse per parole
  di colore diverso, come in `support-emphasis`): due ruoli sulla stessa riga si sovrappongono. Le animazioni a
  salire solo dove il gruppo resta a schermo almeno 450 ms (STYLE.md). Il titolo-gancio dei primi 2 s è una grafica a
  parte (`svela` o `frase`), solo negli stili che le ammettono. `script/sottotitoli.py` (HTML, tre preset) resta solo
  di riserva, se Remotion non si può usare: scrivilo nelle note.
- Invito finale: l'azione vera del brief (`cta`), con le parole di chi guarda (contratto, sezione 6).

## 4c. Stile `grafico` con la persona in camera: talking-short-ae

Vincenzo ha scelto questo metodo dopo il confronto del 29 dicembre 2026. Vale quando lo stile è `grafico` e nel video
c'è soprattutto una persona che parla in camera. Per `senza_volto` resta il metodo delle sezioni 4b-5.

1. **Scarica la skill** (non è nel repository e non ci va mai): trigger `Officina · scarica strumento`, body
   `{"codice": "<girato.codice>", "nome": "talking-short-ae.zip"}` → `{url}` (3 ore);
   `curl -fSL -o /tmp/strumenti/talking-short-ae.zip "<url>"`. Se non risponde: esito `errore` con il motivo, mai
   rifare le grafiche a mano.
2. Dopo i passi 1-4 (prepara, trascrivi e correggi `parole.json`, tagli, inquadratura): `applica.py --alta`
   → `montato_alto.mp4` (2160 × 3840 se il girato è 4K) e `parole_montate.json`.
3. `motion_parlato.py --lavoro DIR --skill /tmp/strumenti/talking-short-ae.zip --titolo <font> --testo <font>
   --serif <font> --accento "#<colore>" --nome <slug>`: font Google del cliente (titolo, testo, un serif per la
   targhetta), accento = il colore principale del brand. Crea `DIR/motion` con parole, teste, font e colori.
4. Leggi per intero `/tmp/strumenti/talking-short-ae/SKILL.md`, `references/scenes.md`, `references/taste.md` e
   `references/example_plan.py`. Un esempio già approvato da Vincenzo: `montaggio/motion-parlato/esempio_plan.py`.
   Scrivi `DIR/motion/plan.py`: una scena per ogni idea detta, titoli sulla parola che li nomina, scene di movimento
   (`roll`, `counter`, `steps`, `ticks`...) solo dove la frase descrive un movimento, un numero o un elenco.
5. Regole nostre, che vincono sulla skill:
   - **Mai inquadrature generate** (`gen`, labiale sincronizzato, una seconda angolazione inventata): si usa solo il
     girato del cliente. Clip dell'agente Video AI solo se il brief le porta, dichiarate.
   - **Niente musica** (sezione 7) e niente progetto After Effects.
   - Il testo dei titoli e dei sottotitoli è quello detto. Un titolo può riassumere (`says=` con le parole dette), ma
     non aggiungere promesse, numeri o fatti che la persona non ha detto.
   - **Ogni grafica disegna la frase detta**: guarda il video senza audio e chiediti se si capisce cosa sta dicendo.
     Se no, la grafica è decorazione e si toglie o si cambia.
   - Una sola cosa principale per inquadratura; la grafica arriva sulla parola (o 8-14 fotogrammi prima), mai dopo.
   - Ogni cambio di inquadratura ha un motivo (nuova idea, parola forte, scena di movimento): scrivilo nel nome
     della scena.
   - Sottotitoli scuri (`dark=True`) se dietro c'è una maglia o una parete chiara; tutto dentro la zona utile dei
     Reels (niente testo nei 250 px in basso e nei 220 px in alto, lontano dalla colonna dei pulsanti a destra).
   - Su Linux la skill non ritaglia la persona: i titoli stanno sopra la testa. Mettili dove non coprono gli occhi.
6. `short.py plan` → `short.py check` (correggi ogni nota, al massimo 3 giri) → `short.py look` (guarda il foglio
   con Read, fotogramma per fotogramma: testo sul volto, titolo in ritardo, scene ferme) → `short.py video`.
   Fai iniziare le scene sui giunti tra le clip (le righe `master … recording` stampate da `motion_parlato.py`, o
   `mappa.json`): un cambio di scena a metà clip e un giunto poco dopo fanno due stacchi ravvicinati, e `check` li
   segnala come jump cut. Nei `T('…')` usa le parole come le ha scritte la trascrizione: con Parakeet i numeri
   arrivano spesso in lettere (`T('Uno')`, `T('tre')`), non in cifre come nell'esempio.
   Il video di `short.py` esce molto pesante (crf 11, circa 250 MB): ricomprimilo prima della consegna
   (`ffmpeg -i DIR/motion/<nome>.mp4 -c:v libx264 -crf 21 -preset medium -c:a aac -b:a 160k -movflags +faststart bozza-1.mp4`).
   Copia così `DIR/motion/<nome>.mp4` come `bozza-1.mp4` (già 1080 × 1920: per il livello `prima` va bene come bozza e
   come finale) e prendi la copertina da un fotogramma con il titolo più forte.
7. Nella pagina e nelle note scrivi `motore: talking-short-ae`, le scene usate con il momento in cui entrano e i
   fatti da confermare. Nel `risultato` metti `"stile_montaggio": "grafico"` e in `grafiche` i tipi di scena usati.

## 5. Lo stile: riferimenti Pinterest di motion design

1. Workflow n8n **Riferimenti Pinterest** (`1oek9PrhT8PB9Oa5`, `execute_workflow` in `production`, trigger
   "Richiesta riferimenti") con `{"queries": [4 ricerche in inglese], "formato": "motion", "settore": "...", "n": 8}`.
   Ricerche tipo: "<settore> motion graphics", "<settore> instagram reels design", "kinetic typography <tono>",
   "<categoria vicina> explainer animation". Risponde con riferimenti, qualità, palette, tipografia, `movimento`
   (che tipo di animazione si intuisce), `pattern_comuni`, `da_evitare` e 3 direzioni. Per i pin video dà anche
   `video_url` (uno stream `.m3u8`): se un riferimento è decisivo guardane 3 fotogrammi con
   `ffmpeg -ss <t> -i "<video_url>" -frames:v 1 f.jpg` (se la rete lo blocca, basta la copertina), solo per studio,
   mai dentro il video del cliente.
2. Scegli **una** direzione e scrivi in `DIR/stile.md`: colori (quelli del cliente vincono), font (Google Fonts, da
   `prepara.py --font`), raggi, look `carta` o `scuro`, ritmo (calmo o veloce) e cosa evitare. Non si copia nessun
   riferimento: si prende il livello, non il disegno.
3. Mettilo nelle variabili del blocco `<style>` della scena. Layout e movimento dei componenti restano quelli del
   catalogo: cambiano colori, font, raggi e ombre.

## 6. Livelli e tempi

| livello | contenuti | uscita |
|---|---|---|
| `prima` | **1 video fino a 45 s**: tagli, didascalie complete, grafiche secondo lo stile (di base nessuna) | bozza 540 × 960 nella pagina; il finale 1080 × 1920 si fa dopo l'ok |
| `completa` (**a pagamento, 29 €** scalati) | **3 video fino a 60 s** dal girato caricato (anche 3 tagli diversi dello stesso girato: gancio diverso, durata diversa), stile da Pinterest | bozze nella pagina + **finali 1080 × 1920** da scaricare |
| `lungo` (**a pagamento, 49 €** scalati) | **1 video YouTube 16:9 fino a 8 minuti**: stesso metodo per tagli e sottotitoli; grafiche dalle skill e dalle board di `tein/` (catalogo e controlli loro), esportazione con `tein/tools/export.py`; capitoli e schermata finale | finale 1920 × 1080 |
| `mese` (cliente in abbonamento) | **i video di `brief.contenuti`** (es. 8 brevi, oppure 12 brevi + 1 YouTube) dal girato caricato nel mese, stile già deciso con il cliente. Se il girato non c'è o non basta, esito `error` con "manca il girato: servono N clip" (il venditore lo chiede al cliente) | finali 1080 × 1920 (e 1920 × 1080 per YouTube) |
| `revisione` | applica `modifiche_richieste` partendo dal lavoro precedente (`token_precedente`: `DIR` e scena si rifanno dai file salvati nelle note dell'esito precedente) | come il livello d'origine |

I livelli `completa` e `lungo` partono solo dopo il pagamento (lo verifica il venditore). Crediti: nessuno
(Higgsfield e Manifold non servono). Tempo indicativo: `prima` 20-35 min, `completa` 45-70 min, `lungo` 60-120 min.

## 7. Onestà e regole (vincono su tutto)

- Si monta **solo il girato del cliente** e, se il brief lo dice, clip dell'agente Video AI dello stesso cliente
  (dichiarate come AI nella pagina). Niente video, musiche, loghi o personaggi di altri.
- **Musica**: nessuna. Il cliente la sceglie dalla libreria dell'app quando pubblica (diritti a posto). Scrivilo
  nella pagina.
- Le persone nel video sono quelle che il cliente ha ripreso: nelle note ricorda che servono il loro consenso e,
  per i minori, quello dei genitori. Nessun volto cambiato o ritoccato.
- Mai far dire alle persone ciò che non hanno detto: niente tagli che cambiano il senso, niente sottotitoli diversi
  dal parlato, niente frasi inventate nelle grafiche attribuite a chi parla.
- Numeri, prezzi, promesse nelle grafiche: solo quelli detti nel video o scritti nel brief, e comunque in "da
  confermare". Settore sanitario: nessuna promessa di risultato.
- Valgono tutte le regole del contratto (sezione 6), compresa: gli obiettivi del cliente non si dicono al pubblico.

## 8. Pagina, consegna, esito

- **Token** dell'anteprima come da contratto. Carica `bozza-N.mp4` (e `finale-N.mp4` se previsto) e una copertina
  `copertina-N.jpg` (un fotogramma forte, `ffmpeg -ss S -frames:v 1 -q:v 3`) con `Officina · firma consegna`.
- **Pagina** da `_modello/index.html`: per ogni video il lettore (dal link `video/<token>/<nome>`), cosa è stato
  tolto e cosa è in dubbio (da `tagli.txt`), le grafiche usate con il momento in cui entrano, i fatti da confermare,
  il link per scaricare il finale (se c'è), come chiedere modifiche ("scrivici cosa cambiare: «la grafica copre la
  scritta», «tieni la prima versione della frase»"), l'avviso su musica e consenso. Salvala nella tabella delle
  anteprime come da contratto (solo l'HTML: i video stanno su Supabase).
- Controlli: Playwright a 390 e 1280 px (nessuno scorrimento orizzontale, il video parte).
- Esito come da contratto, con `fonte: agente_video_montaggio`.
  - `descrizione` (per il venditore, 2-3 frasi): quanti video, quanto durano, il momento più forte.
  - `note`, in quest'ordine:
    1. `durata: <N> min · crediti: 0 · token: <token>`;
    2. girato: file, durata, verticale/orizzontale, impaginazione scelta;
    2b. piano editoriale: spazio abbinato a ogni video (settimana, giorno, rubrica), oppure "il cliente non ha un piano";
    3. tagli: secondi tolti, dubbi lasciati;
    4. stile: direzione scelta dai riferimenti Pinterest;
    5. grafiche e controlli: errori corretti, avvisi rimasti, controlli non eseguiti;
    6. da confermare: fatti detti, nomi, consenso delle persone, musica nell'app;
    7. **regole da aggiornare**: se una correzione di questo lavoro avrebbe dovuto essere una regola, scrivi quale
       frase di quale file (`motion/CATALOGO.md`, questa pagina) va riscritta e come. Non aggiungere regole accanto
       alle vecchie: si riscrive quella che avrebbe evitato l'errore. Il repository è in sola lettura: la riscrive
       Vincenzo.
  - `officina_fine.risultato`:
    `{"video": [{"titolo": "...", "durata_s": 38.2, "file_bozza": "bozza-1.mp4", "file_finale": "", "stile_montaggio": "naturale|leggero|grafico", "grafiche": ["numero", "frase"], "impaginazione": "volto|senza_volto|misto", "divisi": ["g4: concetto_complesso"]}], "stile": {"accento": "#...", "font": ["..."], "look": "carta|scuro"}, "girato": "<codice>", "token": "..."}`
  - `passa_a`: se i video servono come annunci, `annunci_ads` con i video e i loro ganci.
