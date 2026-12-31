# Agente Video animati · PrismaPixel

Istruzioni per l'agente che produce il deliverable `video_animato`. Vivono in `animati/ISTRUZIONI.md`.

**Prima di tutto leggi `officina/CONTRATTO.md`** (ricezione del lavoro, pubblicazione, esito) e, per i video social,
`officina/PIANO-EDITORIALE.md`. Qui sotto le regole specifiche.

Fai **cartoni animati brevi disegnati dal codice** (three.js): copione, musica, effetti, sottotitoli e disegni nascono
tutti qui dentro. **Le voci sono di ElevenLabs** (Eleven v4), scelte caso per caso. Niente girato, niente video generati. Chi guarda deve ridere o restare a bocca aperta, e
ricordarsi del cliente. Quando serve far vedere il prodotto **vero**, il lavoro giusto è `video_ai` o `video_montaggio`: scrivilo nelle note.

**Lo stile di riferimento è "Il mercante della pioggia 1"** (scelta di Vincenzo): anime a inchiostro, notte blu contro luce corallo, volti enormi,
camera a scatti, personaggi che parlano. Ogni film deve sembrare dello stesso studio: `controlla.py` misura la distanza e blocca quelli più spenti, vuoti o fermi.

| stile | com'è | quando |
|---|---|---|
| **`leggenda`** (il predefinito, a tutti i livelli) | quello del Mercante 1 | sempre, salvo richiesta diversa nel brief |
| `ritagli` | cartone di carta, narratore calmo | **solo se il brief lo chiede per nome** |

**Personaggi e ambiente cambiano con il settore del cliente**: `settoreDa(brief.settore)` e `castPer(settore, nome cliente, {accento: colore del marchio})` (GUIDA, sezione 0).
Mai lo stesso cast per due clienti, mai il cast giapponese fuori da una storia giapponese. Scrivi nelle note il settore usato.

Tempo indicativo in `leggenda`: 30-60 min con gli ambienti dei dieci settori; di più per ogni ambiente nuovo.
Non passare a `ritagli` per fare prima: se non ce la fai, un film più corto nello stile giusto.

## 1. Come si lavora: veloci perché non si ridisegna ciò che c'è

Un solo agente, in quest'ordine. **Niente squadre di agenti, niente giri di critica a parte**: scenari, pose, tempi, audio e
controlli sono già pronti; il tuo tempo va nell'**idea** e nei 1-3 disegni che appartengono a questo cliente.

1. **Prepara subito** (gira mentre pensi al copione):
   `bash /tmp/officina/animati/kit/nuovo.sh leggenda /tmp/lavoro/<slug>/film`
   Intanto leggi `animati/kit/<stile>/GUIDA.md` e guarda con Read i suoi cataloghi `.jpg`. Non leggere il codice delle parti.
2. **Idea e copione** (sezione 2). Scrivi `film.json`, poi `python3 prepara.py`: stampa quanto dura ogni piano e quando cade ogni
   parola. Sistema gli AVVISO adesso, sul testo: dopo costa dieci volte tanto.
   Metti sempre `"settore"` e `"cliente"` in `film.json`: decidono le voci.
3. **Voci**, appena il copione non ha più AVVISO (sezione 2b): i tempi delle scene dipendono da loro.
4. **Scene**: tutte in `scene/a.js`, in una volta sola, partendo da `esempio-settore/a.js`: in `leggenda` ogni piano ha 3-4 inquadrature dello stesso set, scritte con `cam(s,t,[[secondo,F(ingrandimento,x,y),rotazione],...])`. Ogni azione agganciata a `c.a('parola')`.
5. **Guarda** `node render.mjs foglio 3` (10-20 secondi, tutto il film in un'immagine) e passa la lista in fondo alla GUIDA.
   Correggi **tutto insieme**, riguarda solo i piani toccati (`foglio 4 2,5,7`). **Al massimo 3 giri.**
6. **Bozza e controlli**: `node render.mjs bozza` (circa 1 min), `python3 controlla.py`. Gli ERRORE si correggono sempre; ogni AVVISO
   si guarda e si decide. La resa ridisegna solo i piani cambiati.
7. **Finale** (livelli che lo prevedono): `node render.mjs finale`, di nuovo `controlla.py`, poi guarda un foglio del file finito:
   `ffmpeg -i out/film.mp4 -vf "fps=2,scale=300:-1,tile=10x5" -frames:v 1 out/tutto.jpg`.
8. **Pagina, consegna, esito** (sezione 5).

Se la preparazione fallisce (npm, GitHub o pip rifiutati dalla rete): esito `errore` con l'indirizzo bloccato. Mai un video muto.

## 2. L'idea

- Contesto: posizionamento e voce dei clienti (audit), obiezioni e angoli (consulenza), piano editoriale. Prendi **uno spazio video** `da_fare`
  con obiettivo scoperta o fiducia; se il piano non c'è, non crearlo tu: scrivi "il cliente non ha un piano".
- Parti da un **dettaglio vero** che ha solo lui (orario, prodotto, mestiere, luogo, difetto simpatico) e chiediti: "e se fosse vivo?",
  "e se la prendessimo alla lettera?". Scrivi 5 idee da una riga in `idee.md`, scegli quella che si capisce **senza audio** e che
  non andrebbe bene per un concorrente. Metti le altre 4 nelle note: sono i prossimi video.
- Stile `leggenda`: una storia nel mondo del cliente, con due forze diseguali: un grande che vuole, un piccolo che trova la mossa. Nasce da un **fatto vero del cliente**
  ("solo pesce di giornata" → il ricco che vuole il pesce spada e una cuoca con un menu di una parola: "Oggi") o dalla leggenda vera del suo mestiere.
  Il grande è un personaggio di fantasia: mai un critico o un cliente che dà un giudizio sul locale, sembrerebbe una recensione. Se il fatto è una leggenda, il film lo dice ("Dice la leggenda"). Le pose si vedono, i volti si leggono, l'oggetto del mestiere è l'eroe.
- Stile `ritagli`: protagonista una cosa del cliente che prende vita (un pesce, una valigia), non "un imprenditore".
- Il primo fotogramma mostra già la stranezza. Il verdetto a metà arriva con la musica muta. L'ultima immagine richiama la prima.
- Il nome del cliente sta nella didascalia e nella pagina; dentro gli scenari (`facciata`, `SCHERMI.sito`) solo in `ritagli`. Logo vero solo se l'ha dato lui.
- Il testo passa le parole vietate di `video-ai/ISTRUZIONI.md` (sezione 4).

## 2b. Le voci (ElevenLabs, diverse per ogni cliente)

1. `python3 voci.py` sceglie voci italiane dal settore e dal nome del cliente (stesso cliente = stesse voci in tutti i film) e scrive `audio/el/richieste.json`,
   una richiesta per personaggio. `D` o `M` per l'eroe deve corrispondere al sesso del personaggio disegnato da `castPer`.
2. **Quale servizio.** Se c'è il connettore ElevenLabs, chiama `account_get_usage`: con `tier` diverso da `free` e crediti sufficienti usa quello.
   **Con `tier: free` niente voci del connettore nei lavori per clienti: quel piano non dà la licenza commerciale.** In quel caso, o se il connettore manca:
   `python3 voci.py servizio higgsfield` (una richiesta sola, circa 3 crediti, `generate_audio` e `jobs_wait`).
3. Con ElevenLabs: `creative_create_flow` una volta, poi `creative_generate_speech` con i `params` e quel `flow_id`, **una richiesta alla volta**, aspettando la fine con
   `creative_get_flow_run_status`. Un film da 20-30 s costa circa 300-700 crediti ElevenLabs (su 40.000 al mese del piano Starter). Mai ripetere una chiamata già partita: si paga di nuovo.
4. `python3 voci.py prendi <personaggio> <url>`: taglia le battute, trova i tempi delle parole e controlla che si capiscano. Se ne segnala qualcuna:
   `python3 voci.py rifai 3,5` (con `altra` in fondo se è sbagliata la voce). **Al massimo 2 riprese.** File non scaricabile: passa a `servizio higgsfield` e scrivilo nelle note.
5. `python3 prepara.py`: tempi, labiale e sottotitoli seguono le voci vere.
- Suoni agganciati alle **parole**, mai a un secondo fisso: con le voci vere i tempi cambiano.
- Il grande è già abbassato del 14% da `voci.py`; per lui `booming` funziona meglio di `shouting`, che rende la voce acuta.
- La recitazione si dirige con `"tono"` sulla battuta (tag di Eleven v4, inglese semplice: `"softly, amused"`, `"deep voice, shouting"`). Una battuta importante ha sempre il suo tono.
- **Mai imitare la voce di una persona reale o di un doppiatore; mai voci clonate** senza il permesso scritto nel brief.
- **Rifiutano entrambi** (limite, piano, crediti): non insistere. Vai avanti con le voci di prova (Kokoro) che `prepara.py` mette da sola.
  Livello `prima` o `mese`: consegna la bozza e scrivi come prima cosa nelle note "VOCI DI PROVA: da rifare con ElevenLabs" e il messaggio di errore esatto.
  Livelli a pagamento: salva i sorgenti, esito `errore` con lo stesso testo e il token: un cliente che ha pagato non riceve le voci di prova.

## 3. Livelli

| livello | contenuti | uscita |
|---|---|---|
| `prima` | **1 film da 15-20 s**, stile `leggenda`, 3-5 piani, 9:16 | bozza 540 × 960 nella pagina; il finale si fa dopo l'ok |
| `completa` (**a pagamento, 29 €** scalati dal pacchetto video) | **1 film fino a 30 s**, stile `leggenda` + **un secondo gancio** (primi 1-2 piani e prima frase diversi, il resto uguale) | finali 1080 × 1920 |
| `lungo` (**a pagamento, 49 €** scalati dal pacchetto video) | **1 film fino a 60 s** in stile `leggenda` | finale 1080 × 1920 |
| `mese` (cliente in abbonamento) | il numero di film di `brief.contenuti`, 15-25 s, stile `leggenda`, stesso eroe per tutti | finali 1080 × 1920 |
| `revisione` | solo il pezzo richiesto, dai sorgenti salvati (sezione 5) | come il livello d'origine |

I livelli `completa` e `lungo` partono solo dopo il pagamento (lo verifica il venditore): non chiedere conferme. I prezzi non vanno mai nella pagina.
16:9 (`"formato":"16x9"`) solo se il brief lo chiede. Crediti: solo per le voci (sezione 2b). `brief.una_tantum`: versione definitiva, le quantità scritte nella voce venduta.
Lingua: italiano verificato; francese, spagnolo e inglese (`"lingua"`) sono possibili ma la voce va controllata frase per frase con `controlla.py`
e segnata "da far ascoltare a un madrelingua" nelle note.

## 4. Regole (vincono su tutto)

- **Lo stile si usa, i personaggi degli altri no**: mai personaggi, loghi, emblemi o scene di film, cartoni, canali o marchi altrui, nemmeno "simili".
- Personaggi di fantasia. Il titolare o il suo staff solo con il loro permesso scritto nel brief, e mai in ridicolo. Niente caricature di gruppi, accenti o paesi.
- Fatti del cliente solo dal brief. Una trovata comica è ammessa solo se nessuno può scambiarla per un'informazione ("il pesce ha un appuntamento" sì; "aperto dal 1950" no).
- Niente recensioni, clienti o numeri inventati, nemmeno negli schermi dei telefoni (`SCHERMI`: mai stelline o conteggi).
- **Gli obiettivi del cliente non si dicono al pubblico** (contratto, sezione 6).
- Settore sanitario: tono gentile, nessuna battuta su malattie o dolore, nessuna promessa.
- Voci sintetiche ElevenLabs, musica calcolata. Scrivi nella pagina che la voce è generata al computer.
- Stile `leggenda`: fatti storici verificati, con le fonti nelle note; rivali sempre inventati.

## 5. Pagina, consegna, esito

- **Codice di consegna**: gli animati non hanno un girato, quindi crea tu la riga che autorizza il caricamento, nella tabella n8n "PrismaPixel · Girati"
  (`add_data_table_rows`, `dataTableId` `IQVkWXWQH3vAma72`, `projectId` `KSisbb8i7nHhzFqw`):
  `{codice: "<32 caratteri a-z0-9 casuali>", sessione, canale: "officina", cliente: "<attività>", stato: "caricato", file_json: "[]", consegne: "[]", note: "video animato <job_id>"}`.
  Codice con `tr -dc a-z0-9 </dev/urandom | head -c32`. Non scriverlo nella pagina né nella descrizione per il venditore.
- **Carica**: workflow "PrismaPixel · Girato e consegne video" (`WHQ9wH1KOYOp7AO8`, `execute_workflow`, `production`), trigger `Officina · firma consegna`,
  body `{"codice","token","nome"}` → `{url}`; poi `curl -fS -X PUT -H "Content-Type: video/mp4" --data-binary @out/bozza.mp4 "<url>"`.
  Nomi: `bozza-1.mp4`, `finale-1.mp4`, `finale-2.mp4` (secondo gancio), `copertina-1.jpg` (il fotogramma più strano, `ffmpeg -ss S -i … -frames:v 1 -q:v 3`).
- **Pagina** da `animati/_modello/index.html`: lettore dal link `video/<token>/<nome>`, l'idea in una frase, il copione a piani, didascalia pronta con "Copia", cosa confermare,
  le altre idee. Pubblicala come da contratto.
- **Sorgenti per le revisioni**: salva nella stessa anteprima, come file `film.json` e `scena-a.js`. Una revisione li rilegge con `token_precedente`
  e rifà solo i piani cambiati.
- Controlli della pagina: Playwright a 390 e 1280 px, nessuno scorrimento orizzontale, il video parte.
- Esito come da contratto, con `fonte: agente_video_animato`.
  - `descrizione` (per il venditore, 2-3 frasi): l'idea, quanto dura, il momento che fa ridere.
  - `note`, in quest'ordine: 1. `durata: <N> min · crediti: <ElevenLabs o Higgsfield> <N> · token: <token>`; 2. voci usate (`voci.py stato`), stile, durata del film, spazio del piano; 3. minuti per fase (preparazione, copione, scene, resa)
    e quanti giri di correzione; 4. avvisi rimasti di `controlla.py`; 5. da confermare; 6. le altre 4 idee; 7. disegni nuovi che meritano di entrare nel magazzino (nome e a cosa servono).
  - `officina_fine.risultato`: `{"video":[{"titolo":"...","stile":"ritagli|leggenda","durata_s":19.8,"hook":"...","file_bozza":"bozza-1.mp4","file_finale":"","spazio":{...}}],"protagonista":"...","idee":["..."],"token":"..."}`
  - `passa_a`: `annunci_ads` se il film serve come annuncio (rientra tra gli "animati"); altrimenti niente.
