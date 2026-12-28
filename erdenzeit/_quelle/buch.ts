// Das Buch: gleiche Griffe und gleiche Reihenfolge wie im Video.
import { BILDER, REFRAIN, SCHLUSS, ENTSTEHUNG, HAND } from "./texte";
import { Greifen, type Angel } from "./greifen";
import { Zeichen, type Stelle } from "./zeichen";

export interface Zustand {
  um: number; band: number; klappe: number; deckel: number;
  hl: number; hr: number; tl: number; tr: number;
  k1: number; blatt: number; k2: number; fach: number; k3: number; mini: number;
}
export const ZU: Zustand = { um: 0, band: 0, klappe: 0, deckel: 0, hl: 0, hr: 0, tl: 0, tr: 0, k1: 0, blatt: 0, k2: 0, fach: 0, k3: 0, mini: 0 };
type Teil = keyof Zustand;
type Rahmen = [number, number, number, number];
interface Griff { tu: Partial<Zustand>; name: string }

export const GRIFFE: Griff[] = [
  { tu: { um: 1 }, name: "Buch umdrehen" },
  { tu: { um: 0 }, name: "Wieder nach vorn" },
  { tu: { band: 1 }, name: "Band lösen" },
  { tu: { klappe: 1 }, name: "Klappe öffnen" },
  { tu: { deckel: 1 }, name: "Buch aufschlagen" },
  { tu: { hl: 1 }, name: "Linkes Blatt hochklappen" },
  { tu: { hr: 1 }, name: "Rechtes Blatt hochklappen" },
  { tu: { tl: 1 }, name: "Chronos öffnen" },
  { tu: { tr: 1 }, name: "Kairos öffnen" },
  { tu: { k1: 1 }, name: "Karte ziehen" },
  { tu: { k1: 2 }, name: "Karte wenden" },
  { tu: { k1: 0, blatt: 1 }, name: "Heft aufschlagen" },
  ...[2, 3, 4, 5, 6, 7].map((n) => ({ tu: { blatt: n }, name: "Umblättern" })),
  { tu: { blatt: 8 }, name: "Heft umlegen" },
  { tu: { k2: 1 }, name: "Karte ziehen" },
  { tu: { k2: 2 }, name: "Karte wenden" },
  { tu: { k2: 0, tr: 0, fach: 1 }, name: "Geheimfach öffnen" },
  { tu: { k3: 1 }, name: "Aions Karte wenden" },
  { tu: { mini: 1 }, name: "Kleines Buch öffnen" },
  { tu: { mini: 2 }, name: "Weiterblättern" },
  { tu: { ...ZU }, name: "Buch schließen" },
];
// Zustand nach jedem Griff
export const STATIONEN: Zustand[] = [{ ...ZU }];
for (const g of GRIFFE) STATIONEN.push({ ...STATIONEN[STATIONEN.length - 1], ...g.tu });

const gleich = (a: Zustand, b: Zustand) => (Object.keys(ZU) as Teil[]).every((k) => a[k] === b[k]);
/** Räumt weg, was dem Griff im Weg liegt. */
function ordnen(z: Zustand, teil?: Teil): Zustand {
  const n = { ...z };
  if (teil === "k1" && n.k1) n.blatt = 0;
  if (n.blatt) n.k1 = 0;
  if (n.blatt < 8) { n.k2 = 0; n.fach = 0; }
  if (n.k2) n.fach = 0;
  if (!n.fach) { n.k3 = 0; n.mini = 0; }
  if (n.fach) n.k2 = 0;
  return n;
}

const seite = (inhalt: string) => {
  let html = "", liste = false;
  for (const zeile of inhalt.split("\n")) {
    if (zeile.startsWith("- ")) { if (!liste) { html += "<ul>"; liste = true; } html += `<li>${zeile.slice(2)}</li>`; continue; }
    if (liste) { html += "</ul>"; liste = false; }
    html += zeile.startsWith("# ") ? `<h4>${zeile.slice(2)}</h4>` : `<p>${zeile}</p>`;
  }
  return html + (liste ? "</ul>" : "");
};
const strophen = (von: number, bis: number) => BILDER.slice(von, bis).map((b) => `<p>${b.strophe}</p><p>${REFRAIN.join("<br>")}</p>`).join("");
const papier = (inhalt = "", art = "") => `<div class="f papier ${art}">${inhalt}</div>`;

const BLAETTER: [string, string][] = [
  [`<div class="f" style="background-image:url(buch/marmor.webp)"></div>`, `<div class="f" style="background-image:url(buch/marmor-innen.webp)"></div>`],
  [papier(), papier(`<h4>Erdenzeit</h4>${strophen(0, 3)}`, "gedicht")],
  [papier(strophen(3, 6), "gedicht"), papier(`<p>${SCHLUSS.join("<br>")}</p><span class="qr"></span>`, "gedicht")],
  [papier(), papier()],
  [papier(`<h3>Erdenzeit</h3><h4>Die Entstehungsgeschichte</h4><i class="faden"></i>`, "titelblatt"), papier(seite(ENTSTEHUNG[0].join("\n")))],
  [papier(seite(ENTSTEHUNG[1].join("\n"))), papier(seite(ENTSTEHUNG[2].join("\n")))],
  [papier(seite(ENTSTEHUNG[3].join("\n"))), papier(seite(ENTSTEHUNG[4].join("\n")), "schlussblatt")],
  [papier(), `<div class="f spiegel" style="background-image:url(buch/marmor.webp)"></div>`],
];
const bild = (datei: string, extra = "", attr = "") => `<div class="f ${extra}" style="background-image:url(buch/${datei}.webp)" ${attr}></div>`;
const bildtor = (datei: string, id: string, titel: string) => `<button type="button" class="f bildtor" style="background-image:url(buch/${datei}.webp)" data-bild="${id}" aria-label="${titel} ansehen"></button>`;
const knopf = (teil: string, label: string, inhalt: string, art = "") => `<button type="button" class="teil ${art}" data-teil="${teil}" aria-label="${label}">${inhalt}</button>`;

const BUCH = `
<div class="buch" id="buch">
  <div class="schatten"></div><div class="schnitt"></div><div class="schnitt bund"></div>
  ${knopf("um", "Buch wieder nach vorn drehen", `<div class="f" style="background-image:url(buch/ruecken.webp)"></div><div class="f band-hinten"></div>`, "ruecken")}
  <div class="rechts">
    ${bild("tasche-rechts", "seite")}
    <div class="karte k2">${knopf("k2", "Karte aus der rechten Tasche", bild("karte2") + bild("karte1-qr", "hinten"))}</div>
    ${bild("tasche-rechts", "tasche-r")}
    <div class="heft">${BLAETTER.map(([v, h], i) => `<div class="blatt" data-blatt="${i}" style="--i:${i}">${v}<div class="hinten">${h}</div></div>`).join("")}</div>
    <div class="halb hr">
      ${knopf("hr", "Rechtes Blatt hochklappen", bild("frage-rechts"), "voll")}
      <div class="unter">
        <div class="haelfte links">${bildtor("pflanzen", "pflanzenwelt", "Pflanzenwelt")}</div>
        <div class="haelfte rechts-h">${bildtor("urban", "urban", "Das urbane Zeitalter")}</div>
        <div class="tuer tr">${knopf("tr", "Kairos und Aion: Tafel öffnen", bild("kairos"), "voll")}<div class="hinten">${bildtor("stille", "stille", "Die kosmische Stille")}</div></div>
      </div>
    </div>
    <button type="button" class="fachgriff" data-teil="fach" aria-label="Geheimfach öffnen"></button>
  </div>
  <div class="klappe">
    ${bild("klappe-innen", "innen")}<div class="lose"></div>
    ${knopf("klappe", "Klappe öffnen", bild("klappe-aussen", "aussen"), "voll hinten")}
  </div>
  <div class="karte k3">${knopf("k3", "Aions Karte wenden", bild("karte3") + bild("karte3-zeit", "hinten"))}</div>
  <div class="mini">
    <div class="mb">${bild("mini-papier")}<button type="button" class="leerkarte" data-schreiben aria-label="Leeres Kärtchen: Woran wirst du dich erinnern?"><span id="mini-antwort"></span></button>${bild("mini-tasche", "mini-tasche")}</div>
    <div class="blatt m2">${knopf("mini", "Weiterblättern", bild("mini-papier"), "voll")}<div class="hinten">${bild("mini-papier2")}</div></div>
    <div class="blatt m1">${knopf("mini", "Kleines Buch öffnen", bild("mini-deckel"), "voll")}<div class="hinten">${bild("mini-frage")}</div></div>
  </div>
  <div class="deckel">
    ${knopf("deckel", "Buch aufschlagen", bild("deckel"), "voll")}
    <div class="hinten innenseite">
      ${bild("tasche-links", "seite")}
      <div class="karte k1">${knopf("k1", "Karte aus der linken Tasche", bild("karte1") + bild("karte1-qr", "hinten"))}</div>
      ${bild("tasche-links", "tasche-l")}
      <div class="halb hl">
        ${knopf("hl", "Linkes Blatt hochklappen", bild("frage-links"), "voll")}
        <div class="unter">
          <div class="haelfte links">${bildtor("junge-erde", "junge-erde", "Die glühende junge Erde")}</div>
          <div class="haelfte rechts-h">${bildtor("wasser", "wasser", "Wasser")}</div>
          <div class="tuer tl">${knopf("tl", "Chronos: Tafel öffnen", bild("chronos"), "voll")}<div class="hinten">${bildtor("urknall", "urknall", "Urknall")}</div></div>
        </div>
      </div>
    </div>
  </div>
  <div class="band">${knopf("band", "Gelbes Band lösen", "")}</div>
</div>`;

const warte = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Was man am geschlossenen Buch sieht, kommt schon, während man noch im Raum steht: erst vorn, dann hinten. */
const holeBild = (n: string) => { const b = new Image(); b.fetchPriority = "high"; b.src = `buch/${n}.webp`; return b.decode().catch(() => {}); };
let vorn: Promise<void> | undefined;
export const holen = () => (vorn ??= Promise.all(["deckel", "klappe-aussen", "band"].map(holeBild)).then(() => { void holeBild("ruecken"); }));

export class Buch {
  z: Zustand = { ...ZU };
  p = 0; // nächster Griff
  verlauf: { z: Zustand; p: number }[] = [];
  seit = 0; // wann sich zuletzt etwas bewegt hat
  private el: HTMLElement;
  private blaetter: HTMLElement[];
  private hand: Greifen;
  private zeichen: Zeichen;
  private sicht = { x: 0, y: 0, s: 1 };
  private lauf = 0;
  constructor(private kamera: HTMLElement, private buehne: HTMLElement, private melde: () => void) {
    kamera.innerHTML = BUCH;
    this.el = kamera.querySelector("#buch")!;
    this.blaetter = [...this.el.querySelectorAll<HTMLElement>(".heft .blatt")];
    this.hand = new Greifen(buehne, this);
    this.zeichen = new Zeichen(buehne, () => this.hand.lupf(this.zeichenziel), () => this.schritt());
    this.el.addEventListener("click", (e) => this.selbst(() => this.tipp(e)));
    new ResizeObserver(() => this.rahmen()).observe(buehne);
    this.zeigen();
  }
  /** Der nächste Griff, der noch etwas bewegt. */
  private offen(): number {
    let p = this.p % GRIFFE.length;
    while (p < GRIFFE.length - 1 && (Object.keys(GRIFFE[p].tu) as Teil[]).every((k) => this.z[k] === GRIFFE[p].tu[k])) p++;
    return p;
  }
  get naechster(): Griff { return GRIFFE[this.offen()]; }
  private get imHeft() { return this.z.blatt > 0 && this.z.blatt < 8; }
  private tipp(e: MouseEvent) {
    const bei = (s: string) => (e.target as Element).closest<HTMLElement>(s);
    if (bei("[data-bild],[data-schreiben]")) return; // führt aus dem Buch hinaus: ausstellung.ts
    const teil = bei("[data-teil]"), blatt = bei(".heft .blatt");
    if (teil) this.griff(teil.dataset.teil as Teil);
    else if (blatt) this.blaettern(blatt.classList.contains("um"));
    else if (bei(".m1,.m2")) this.setze({ ...this.z, mini: this.z.mini - 1 });
    else if (this.imHeft && this.ort(e).Y < 0) this.blaettern(true);
    else this.schritt();
  }
  private blaettern(zurueck: boolean) {
    const z = this.z;
    if (!z.hl || !z.hr) { this.setze({ ...z, hl: 1, hr: 1 }); return; } // erst wegklappen, was auf dem Heft liegt
    this.setze(ordnen({ ...z, blatt: Math.max(0, Math.min(8, z.blatt + (zurueck ? -1 : 1))) }));
  }
  /** Wischen, Trackpad, freie Stelle am Buch: weiter, aber nie aus Versehen das ganze Buch zu. */
  vor() { this.selbst(() => this.schritt()); }
  rueck() { this.selbst(() => { if (this.z.blatt && !this.z.k2 && !this.z.fach) this.blaettern(true); else this.zurueck(); }); }
  private schritt() { if (this.imHeft) this.blaettern(false); else if (this.offen() < GRIFFE.length - 1) this.weiter(); }

  /* ---------- Umblätterzeichen (zeichen.ts) ---------- */
  private get zeichenstelle(): Stelle | null {
    const z = this.z;
    if (this.wendbar && !z.um) return "um";
    if (z.klappe && !z.deckel) return "deckel";
    return z.blatt === 1 && z.hl && z.hr ? "blatt" : null;
  }
  private get zeichenziel() { return this.z.blatt ? this.blaetter[this.z.blatt] : this.z.klappe ? this.el.querySelector(".deckel") : this.el; }
  /** Wer am Buch selbst geblättert hat, braucht das Zeichen nicht mehr. */
  private selbst(tun: () => void) {
    const v = this.z; tun();
    if (v.um !== this.z.um || v.deckel !== this.z.deckel || v.blatt !== this.z.blatt) this.zeichen.lernt();
  }
  /** Die Szene geht auf. Das Buch erscheint, sobald es geladen ist, spätestens nach sechs Sekunden, und erst dann leuchtet das Zeichen. */
  betreten() {
    this.rahmen(true);
    void Promise.race([holen(), new Promise((r) => setTimeout(r, 6000))]).then(() => { this.buehne.classList.add("da"); this.zeichen.neu(this.zeichenstelle, false); });
  }

  /* ---------- Was sich greifen lässt (greifen.ts) ---------- */
  stand(el: HTMLElement): number {
    const z = this.z;
    if (el === this.el) return z.um;
    if (el.dataset.blatt) return +(+el.dataset.blatt < z.blatt);
    if (el.matches(".m1,.m2")) return +(z.mini >= (el.matches(".m1") ? 1 : 2));
    return z[(["klappe", "deckel", "hl", "hr", "tl", "tr"] as const).find((k) => el.classList.contains(k))!];
  }
  /** Geschlossen dreht sich das ganze Buch, solange es um vorn und hinten geht. */
  private get wendbar() { const z = this.z; return !!z.um || (!z.band && !z.klappe && !z.deckel && !this.offen()); }
  private wende(um: number, rueck: boolean): Angel {
    const r = rueck ? -1 : 1, ruhe = -180 * um, drueben = ruhe - 180 * r;
    return { el: this.el, achse: "Y", bei: 185, d: um === +rueck ? 1 : -1, w: um ? [drueben, ruhe] : [ruhe, drueben], z: [0, 0], stand: um, tu: { um: 1 - um }, ganz: true };
  }
  angel(ziel: Element | null, rueck = false): Angel | null {
    if (ziel?.closest(".zeichen")) ziel = this.zeichenziel;
    if (this.wendbar && ziel?.closest("#buch")) return this.wende(this.z.um, rueck);
    const z = this.z, el = ziel?.closest<HTMLElement>(".tuer,.halb,.heft .blatt,.m1,.m2,.klappe,.deckel");
    if (!el || z.um || !z.band) return null;
    const hat = (k: string) => el.classList.contains(k), karte = z.k1 || z.k2;
    if (el.dataset.blatt) {
      const um = hat("um"), i = um ? z.blatt - 1 : z.blatt;
      if (!this.blaetter[i] || karte || z.fach || !z.hl || !z.hr) return null;
      return { el: this.blaetter[i], achse: "Y", bei: 1, d: 1, w: [0, -180], z: [(9 - i) / 2 + 1, i / 2 + 3], stand: +um, tu: { blatt: um ? i : i + 1 } };
    }
    const stand = this.stand(el);
    if (hat("m1") || hat("m2")) {
      const n = hat("m1") ? 1 : 2;
      return { el, achse: "Y", bei: z.mini ? 100 : 62, d: 1, w: [0, -180], z: n === 1 ? [2, 1] : [1, 2], stand, tu: { mini: stand ? n - 1 : n } };
    }
    if (z.blatt || karte || z.fach) return null;
    const tu = (k: Teil) => ({ stand, tu: { [k]: 1 - stand } as Partial<Zustand> });
    if (hat("tl")) return { el, achse: "Y", bei: -362, d: 1, w: [0, -180], z: [1.5, 1], ...tu("tl") };
    if (hat("tr")) return { el, achse: "Y", bei: 362, d: -1, w: [0, 180], z: [1.5, 1], ...tu("tr") };
    if (hat("halb")) return stand && z[hat("hl") ? "tl" : "tr"] ? null : { el, achse: "X", bei: 7, d: 1, w: [0, 180], z: [7, 1], ...tu(hat("hl") ? "hl" : "hr") };
    if (hat("klappe")) return z.deckel ? null : { el, achse: "Y", bei: 370, d: -1, w: [-180, 0], z: [18, 0], ...tu("klappe") };
    return !z.klappe || z.hl || z.hr ? null : { el, achse: "Y", bei: 0, d: 1, w: [0, -180], z: [16, 0], ...tu("deckel") };
  }
  ort(e: { clientX: number; clientY: number }) {
    const r = this.buehne.getBoundingClientRect(), { x, y, s } = this.sicht;
    return { Y: (e.clientX - r.left - x) / s, X: (e.clientY - r.top - y) / s };
  }
  /** Ein Blatt wurde von Hand auf die andere Seite gelegt. */
  lege(a: Angel) {
    if (a.tu.blatt !== undefined) a.el.classList.toggle("um", !a.stand);
    else for (const [k, v] of Object.entries(a.tu)) this.el.dataset[k] = String(v);
    this.setze(ordnen({ ...this.z, ...a.tu }));
  }
  gegriffen() { this.zeichen.lernt(); }
  private griff(t: Teil) {
    const z = this.z, n = { ...z };
    if (t === "k1" || t === "k2") n[t] = (z[t] + 1) % 3;
    else if (t === "mini") n.mini = z.mini + 1;
    else if (t === "deckel" && !z.klappe) { n.klappe = 1; n.band = 1; }
    else if (t === "klappe" && !z.band) n.band = 1;
    else if (t === "fach") { n.fach = 1; n.tr = 0; }
    else n[t] = z[t] ? 0 : 1;
    this.setze(ordnen(n, t));
  }
  private setze(n: Zustand, p?: number) {
    this.verlauf.push({ z: { ...this.z }, p: this.p });
    this.p = p ?? this.stelle(n);
    this.z = n;
    this.zeigen();
  }
  /** Wo im Ablauf das Buch steht, auch wenn jemand Griffe ausgelassen hat. */
  private stelle(n: Zustand): number {
    const treffer = STATIONEN.flatMap((s, i) => (gleich(s, n) ? [i] : []));
    if (treffer.length) return treffer.sort((a, b) => Math.abs(a - this.p - 1) - Math.abs(b - this.p - 1))[0];
    for (const k of ["mini", "k3", "fach", "k2", "blatt", "k1"] as const) {
      const i = n[k] ? GRIFFE.findIndex((g) => g.tu[k] === n[k]) : -1;
      if (i >= 0) return i + 1;
    }
    return this.p;
  }
  weiter() {
    const p = this.offen();
    if (p === GRIFFE.length - 1) { this.setze({ ...ZU }, 0); this.verlauf = []; this.melde(); return; }
    this.setze(ordnen({ ...this.z, ...GRIFFE[p].tu }), p + 1);
  }
  /** Direktlink: Zustand nach dem n-ten Griff. */
  springe(n: number) {
    if (!STATIONEN[n]) return;
    this.verlauf.push({ z: { ...this.z }, p: this.p });
    this.z = { ...STATIONEN[n] }; this.p = n; this.zeigen();
  }
  zurueck() {
    const v = this.verlauf.pop();
    if (!v) return;
    this.z = v.z; this.p = v.p; this.zeigen(true);
  }
  /** Überträgt den Zustand. Karten nehmen den Umweg über die Taschenkante. */
  private async zeigen(rueck = false) {
    const el = this.el, z = this.z, lauf = ++this.lauf;
    const alt = { ...el.dataset };
    const stufe = (k: Teil) => { el.dataset[k] = String(z[k]); };
    // Beim Schließen zuerst alles Lose weg, dann Klappen, dann Umschlag, dann Band
    const schliesst = alt.deckel === "1" && z.deckel === 0;
    this.seit = performance.now();
    if (alt.deckel === "0" && !z.deckel && +alt.um! !== z.um) this.hand.nimm(this.wende(+alt.um!, rueck));
    this.melde(); this.rahmen(); this.hand.nach(); this.zeichen.neu(this.zeichenstelle, true);
    if (this.imHeft && matchMedia("(hover:none)").matches) this.hand.wink(() => this.blaetter[this.z.blatt]);
    for (const k of ["k1", "k2"] as const) {
      const vor = +(alt[k] ?? 0);
      if ((vor === 0) !== (z[k] === 0)) {
        el.dataset[k] = "hoch";
        await warte(320); if (lauf !== this.lauf) return;
      }
      stufe(k);
    }
    const fachVor = alt.fach === "1";
    if (fachVor !== !!z.fach) {
      if (fachVor) { el.dataset.mini = "0"; el.dataset.k3 = "0"; await warte(350); if (lauf !== this.lauf) return; }
      el.dataset.fach = "raus"; await warte(480); if (lauf !== this.lauf) return;
    }
    (["fach", "k3", "mini"] as const).forEach(stufe);
    el.dataset.blatt = String(z.blatt);
    this.blaetter.forEach((b, i) => b.classList.toggle("um", i < z.blatt));
    // Beim Öffnen liegt das Innere vom ersten Augenblick an da
    if (alt.deckel === "0" && z.deckel) { el.dataset.deckel = "hebt"; void el.offsetWidth; }
    if (schliesst) {
      const schritte: Teil[][] = [["tl", "tr"], ["hl", "hr"], ["deckel"], ["klappe"], ["band", "um"]];
      for (const s of schritte) { s.forEach(stufe); await warte(520); if (lauf !== this.lauf) return; }
    }
    (Object.keys(ZU) as Teil[]).forEach(stufe);
  }
  /** Kamera: rückt in den Blick, worum es gerade geht. */
  rahmen(sofort = false) {
    const b = this.buehne.clientWidth, h = this.buehne.clientHeight;
    if (!b || !h) return;
    const z = this.z, hoch = b / h < 0.9;
    let r: Rahmen;
    if (!z.deckel) r = z.klappe ? [-5, -5, 465, 520] : [-20, -10, 410, 560];
    else if (z.mini) r = [-222, 40, 660, 430];
    else if (z.fach) r = hoch ? [-372, 40, 744, 440] : [-375, 0, 830, 515];
    else if (z.k1 || z.k2) r = hoch ? [-180, 0, 360, 510] : [-375, -5, 830, 520];
    else if (z.blatt === 8) r = hoch ? [-20, 0, 480, 515] : [-375, -5, 830, 520];
    else if (z.blatt) r = [-352, 0, 704, 515];
    else if (z.tr && z.tl) r = hoch ? [-560, -335, 1120, 850] : [-560, -335, 1120, 850];
    else if (z.tl) r = hoch ? [-560, -335, 570, 340] : [-560, -335, 1040, 850];
    else if (z.tr) r = hoch ? [-10, -335, 570, 340] : [-375, -335, 940, 850];
    else if (z.hr && z.hl) r = hoch ? [-375, -335, 750, 700] : [-375, -335, 840, 850];
    else if (z.hr) r = hoch ? [-10, -335, 400, 850] : [-375, -335, 840, 850];
    else if (z.hl) r = hoch ? [-380, -335, 400, 850] : [-375, -335, 840, 850];
    else r = [-375, -5, 840, 520];
    const rand = hoch ? 14 : 34, s = Math.min((b - 2 * rand) / r[2], (h - 2 * rand) / r[3], 1.9);
    this.sicht = { x: b / 2 - (r[0] + r[2] / 2) * s, y: h / 2 - (r[1] + r[3] / 2) * s, s };
    for (const { style } of [this.kamera, this.zeichen.el]) {
      if (sofort) style.transition = "none";
      style.transform = `translate(${this.sicht.x}px, ${this.sicht.y}px) scale(${s})`;
      if (sofort) { void this.kamera.offsetWidth; style.transition = ""; }
    }
    this.zeichen.folge(this.sicht.x, s);
  }
  /** Lesbare Fassung dessen, was gerade offen liegt. */
  lesetext(): string {
    const z = this.z, H = HAND;
    const gedicht = (a: number, b: number) => BILDER.slice(a, b).map((x) => x.strophe + "\n" + REFRAIN.join("\n")).join("\n\n");
    if (z.um) return H.hinten;
    if (!z.deckel) return H.vorn;
    if (z.mini) return H.mini;
    if (z.fach) return z.k3 ? H.wolke : H.aion;
    if (z.k1) return z.k1 === 2 ? "" : H.karte1;
    if (z.k2) return z.k2 === 2 ? "" : H.karte2;
    switch (z.blatt) {
      case 2: return "# Erdenzeit\n" + gedicht(0, 6);
      case 3: return SCHLUSS.join("\n");
      case 4: return "# Erdenzeit\nDie Entstehungsgeschichte";
      case 5: return [...ENTSTEHUNG[0], ...ENTSTEHUNG[1]].join("\n");
      case 6: return [...ENTSTEHUNG[2], ...ENTSTEHUNG[3]].join("\n");
      case 7: return ENTSTEHUNG[4].join("\n");
      case 1: case 8: return "";
    }
    const teile: string[] = [];
    if (z.hl && !z.tl) teile.push(H.chronos);
    if (z.hr && !z.tr) teile.push(H.kairos);
    if (!z.hl && !z.hr) return H.klappeninnen;
    if (z.tl && z.tr) return H.karte1;
    return teile.join("\n\n");
  }
  get hoerbar() { return this.z.k1 === 2 || this.z.k2 === 2 || this.z.blatt === 3; }
}
export { seite };
