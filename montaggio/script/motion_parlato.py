"""Stile grafico: prepara il progetto talking-short-ae sul video già montato.

  python3 motion_parlato.py --lavoro DIR --skill /tmp/strumenti/talking-short-ae.zip \
      --titolo Outfit --testo Outfit --serif Fraunces --accento "#00888D" --nome <slug> [--lingua it-IT]

Prima: applica.py --alta (scrive DIR/montato_alto.mp4 e DIR/parole_montate.json, già corrette).
La skill talking-short-ae NON sta nel repository: si scarica col trigger n8n "Officina · scarica strumento"
(body {"codice": "<girato.codice>", "nome": "talking-short-ae.zip"} → {url}, valido 3 ore).

Cosa fa:
1. scompatta la skill in /tmp/strumenti/talking-short-ae e installa ciò che serve (opencv, scikit-image, fonttools);
2. scarica i font da Google Fonts (repository google/fonts su GitHub) e ne crea le versioni statiche:
   titolo in grassetto (700), testo medio (500), serif semi-grassetto (600) → PostScript PP-Titolo, PP-Testo, PP-Serif;
3. crea il progetto in DIR/motion (short.py start) senza trascrivere di nuovo: le parole sono quelle di
   parole_montate.json (stesse correzioni dei sottotitoli);
4. trova la testa ogni 3 fotogrammi (cascata LBP di scikit-image: su Linux la skill non ha il riconoscimento volti);
5. scrive font e colore d'accento nel progetto.
Poi scrivi tu DIR/motion/plan.py leggendo la skill (SKILL.md e references/) e lanci, con S=/tmp/strumenti/talking-short-ae/scripts/short.py:
  python3 $S plan DIR/motion → python3 $S check DIR/motion → python3 $S look DIR/motion → python3 $S video DIR/motion
Il video finale è DIR/motion/<nome>.mp4 (1080 × 1920).
Limite noto: su Linux la skill non ritaglia la persona, quindi i titoli stanno sopra la testa e non dietro.
"""
import argparse, glob, json, os, re, subprocess, sys, urllib.parse, urllib.request, zipfile

SK = "/tmp/strumenti/talking-short-ae"
FONTI = os.path.expanduser("~/.fonts")


def sh(cmd, **kw):
    print("  $", " ".join(cmd) if isinstance(cmd, list) else cmd)
    return subprocess.run(cmd, check=True, **kw)


def pip(*mod):
    manca = []
    for m, pkg in mod:
        try:
            __import__(m)
        except Exception:
            manca.append(pkg)
    if manca:
        sh([sys.executable, "-m", "pip", "install", "-q", "--break-system-packages", *manca])


def font_google(famiglia, peso, ps, cartella):
    """Scarica la famiglia dal repository google/fonts e ne crea un'istanza statica col nome PostScript ps."""
    from fontTools.ttLib import TTFont
    from fontTools.varLib.instancer import instantiateVariableFont
    slug = re.sub(r"[^a-z0-9]", "", famiglia.lower())
    base, nomi_file = None, []
    for lic in ("ofl", "apache", "ufl"):
        try:
            u = f"https://raw.githubusercontent.com/google/fonts/main/{lic}/{slug}"
            with urllib.request.urlopen(u + "/METADATA.pb", timeout=30) as r:
                meta = r.read().decode("utf-8")
            base, nomi_file = u, sorted(set(re.findall(r'filename:\s*"([^"]+\.ttf)"', meta)))
            break
        except Exception:
            continue
    if not nomi_file:
        raise SystemExit(f"✗ font {famiglia} non trovato su google/fonts: scegli un font Google")
    var = [f for f in nomi_file if "[" in f and "Italic" not in f]
    if var:
        nome = var[0]
    else:
        pesi = {700: "Bold", 600: "SemiBold", 500: "Medium", 400: "Regular"}
        nome = next((f for f in nomi_file if f.endswith(f"-{pesi.get(peso, 'Regular')}.ttf")), None) or nomi_file[0]
    scelto = {"name": nome, "download_url": base + "/" + urllib.parse.quote(nome)}
    dest = os.path.join(cartella, scelto["name"])
    if not os.path.exists(dest):
        urllib.request.urlretrieve(scelto["download_url"], dest)
    f = TTFont(dest)
    if "fvar" in f:
        assi = {a.axisTag: a for a in f["fvar"].axes}
        pos = {}
        for tag, ax in assi.items():
            if tag == "wght":
                pos[tag] = max(ax.minValue, min(ax.maxValue, peso))
            elif tag == "opsz":
                pos[tag] = ax.maxValue
            else:
                pos[tag] = ax.defaultValue
        instantiateVariableFont(f, pos, inplace=True)
    n = f["name"]
    for r in list(n.names):
        if r.nameID in (1, 2, 3, 4, 6, 16, 17):
            n.removeNames(nameID=r.nameID)
    for pid, eid, lid in ((3, 1, 0x409), (1, 0, 0)):
        n.setName(ps, 1, pid, eid, lid); n.setName("Regular", 2, pid, eid, lid)
        n.setName(ps, 3, pid, eid, lid); n.setName(ps, 4, pid, eid, lid); n.setName(ps, 6, pid, eid, lid)
    out = os.path.join(FONTI, ps + ".ttf")
    f.save(out)
    return out


def teste(video, uscita):
    """Centro e larghezza della testa (0-1) ogni 3 fotogrammi, come vuole la skill (work/heads_SRC.json)."""
    import cv2
    import skimage
    from skimage.feature import Cascade
    xml = os.path.join(os.path.dirname(skimage.__file__), "data", "lbpcascade_frontalface_opencv.xml")
    c = Cascade(xml)
    cap = cv2.VideoCapture(video)
    D, f, ultimo, trovate = {}, 0, None, 0
    while cap.grab():
        if f % 6 == 0:
            ok, img = cap.retrieve()
            h, w = img.shape[:2]
            gw, gh = 232, int(232 * h / w)
            g = cv2.cvtColor(cv2.resize(img, (gw, gh)), cv2.COLOR_BGR2GRAY)
            r = c.detect_multi_scale(img=g, scale_factor=1.15, step_ratio=1, min_size=(int(gw * .19), int(gw * .19)), max_size=(int(gw * .7), int(gw * .7)))
            if r:
                b = max(r, key=lambda b: b["width"])
                # il riquadro LBP è più largo della faccia: 0,68 lo riporta alla larghezza del volto
                ultimo = [round((b["c"] + b["width"] / 2) / gw, 4), round((b["r"] + b["height"] / 2) / gh - 0.01, 4), round(0.68 * b["width"] / gw, 4)]
                trovate += 1
            D[str(f)] = ultimo
            D[str(f + 3)] = ultimo
        f += 1
    # prima del primo volto trovato usa il primo che c'è
    primo = next((v for v in D.values() if v), None)
    D = {k: (v or primo) for k, v in D.items()}
    json.dump(D, open(uscita, "w"))
    print(f"✓ teste: trovate in {trovate} campioni su {f // 6 + 1}")
    if not primo:
        print("  ! nessun volto trovato: questo video non è da stile grafico con la persona in camera")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--lavoro", required=True)
    ap.add_argument("--skill", required=True, help="talking-short-ae.zip scaricato dal trigger n8n")
    ap.add_argument("--titolo", default="Outfit"); ap.add_argument("--testo", default="Outfit"); ap.add_argument("--serif", default="Fraunces")
    ap.add_argument("--accento", default="#00888D", help="colore della targhetta (esadecimale)")
    ap.add_argument("--parola", default="", help="colore della parola sulla targhetta (di base: quasi bianco tinto)")
    ap.add_argument("--nome", default="video")
    ap.add_argument("--lingua", default="it-IT")
    a = ap.parse_args()
    d = os.path.abspath(a.lavoro)
    video = os.path.join(d, "montato_alto.mp4")
    if not os.path.exists(video):
        video = os.path.join(d, "montato.mp4")
    parole = json.load(open(os.path.join(d, "parole_montate.json")))
    if not os.path.exists(video) or not parole:
        raise SystemExit("✗ servono montato_alto.mp4 (applica.py --alta) e parole_montate.json")

    print("1. skill e pacchetti")
    os.makedirs("/tmp/strumenti", exist_ok=True)
    if not os.path.exists(os.path.join(SK, "SKILL.md")):
        zipfile.ZipFile(a.skill).extractall("/tmp/strumenti")
    pip(("cv2", "opencv-python-headless"), ("skimage", "scikit-image"), ("fontTools", "fonttools"))

    print("2. font")
    os.makedirs(FONTI, exist_ok=True)
    cart = os.path.join("/tmp/strumenti", "font"); os.makedirs(cart, exist_ok=True)
    font_google(a.titolo, 700, "PP-Titolo", cart)
    font_google(a.testo, 500, "PP-Testo", cart)
    font_google(a.serif, 600, "PP-Serif", cart)
    sh(["fc-cache", "-f"], stdout=subprocess.DEVNULL)

    print("3. progetto")
    prog = os.path.join(d, "motion")
    S = os.path.join(SK, "scripts", "short.py")
    # niente trascrizione nuova: le parole sono già corrette in parole_montate.json
    finto = "/tmp/strumenti/senza_whisper/faster_whisper"
    os.makedirs(finto, exist_ok=True)
    open(os.path.join(finto, "__init__.py"), "w").write('raise ImportError("parole date da motion_parlato.py")\n')
    env = dict(os.environ, PYTHONPATH=os.path.dirname(finto))
    if not os.path.exists(os.path.join(prog, "project.json")):
        subprocess.run([sys.executable, S, "start", video, prog, "--name", a.nome, "--lang", a.lingua], env=env)
    parole_json = os.path.join(prog, "parole_skill.json")
    json.dump([{"w": p["w"], "start": p["s"], "end": p["e"]} for p in parole], open(parole_json, "w"), ensure_ascii=False)
    sh([sys.executable, S, "words", prog, "--from", parole_json])

    print("4. teste")
    teste(video, os.path.join(prog, "work", "heads_SRC.json"))

    print("5. font e colori nel progetto")
    c = json.load(open(os.path.join(prog, "project.json")))
    hx = a.accento.lstrip("#")
    rgb = [round(int(hx[i:i + 2], 16) / 255, 3) for i in (0, 2, 4)]
    if a.parola:
        hp = a.parola.lstrip("#"); par = [round(int(hp[i:i + 2], 16) / 255, 3) for i in (0, 2, 4)]
    else:
        par = [round(0.86 + 0.14 * v, 3) for v in rgb]
    c["fonts"] = {"title": "PP-Titolo", "small": "PP-Testo", "serif": "PP-Serif"}
    c["accent"] = {"plate": rgb, "word": par}
    json.dump(c, open(os.path.join(prog, "project.json"), "w"), indent=1)
    print(f"✓ progetto pronto in {prog}. Ora leggi {SK}/SKILL.md e references/, scrivi {prog}/plan.py e lancia plan → check → look → video.")


if __name__ == "__main__":
    main()
