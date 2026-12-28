import { tonDatei } from "./ton";
/** Kurzer Rundgang für den ersten Besuch: zeigt nacheinander, wo man was machen kann. */
interface Schritt { ort: string; ziel: () => Element[]; titel: string; text: string; vor?: () => void }
interface Umfeld { geheZu: (hash: string) => void; hoeren: () => void; klingt: () => boolean; imRaum: () => boolean; ruhig: boolean }

const SPEICHER = "erdenzeit-rundgang";
const alle = (s: string) => [...document.querySelectorAll(s)];
const hochkant = () => matchMedia("(orientation:portrait)").matches;
const rolle = document.querySelector<HTMLElement>(".raum-rolle")!;

export class Rundgang {
  offen = false;
  wartet = false; // die Begrüßung kommt gleich
  private n = -1; // -1 = Begrüßung
  private wurzel = document.querySelector<HTMLElement>("#rundgang")!;
  private licht: HTMLElement; private karte: HTMLElement;
  private gesehen = false; private lage = ""; private uhr = 0; private vorher: HTMLElement | null = null;
  private schritte: Schritt[];
  constructor(private u: Umfeld) {
    const rollen = (x: number) => rolle.scrollTo({ left: x, behavior: u.ruhig ? "auto" : "smooth" });
    this.schritte = [
      { ort: "raum", ziel: () => alle(".stelle:not([href='#buch'],[href='#schild'])"), vor: () => rollen(0), titel: "Die Bilder",
        text: "An der Wand hängen sechs Bilder und eine Texttafel. Tipp eins an, dann stehst du davor.<span class='nur-hoch'> Wisch zur Seite, dann siehst du alle.</span>" },
      { ort: "raum", ziel: () => alle(".stelle[href='#buch']"), titel: "Das Buch",
        vor: () => { const b = document.querySelector<HTMLElement>(".stelle[href='#buch']")!; rollen(b.offsetLeft + b.offsetWidth / 2 - rolle.clientWidth / 2); },
        text: "Auf dem Tisch liegt das Buch. Tipp es an, dann kannst du es öffnen." },
      { ort: "buch", ziel: () => alle("#s-buch .leiste > button"), titel: "Griff für Griff",
        text: "Der große Knopf macht den nächsten Griff, der Pfeil nimmt ihn zurück. Du kannst die Seiten auch selbst greifen und umblättern. „Lesen“ zeigt dir die Handschrift in Druckschrift." },
      { ort: "urknall", ziel: () => alle("#e-urknall .leinwand" + (hochkant() ? ",.gangpfeile .rund" : "")), titel: "Vor einem Bild",
        text: "Die Pfeile führen dich zum nächsten Bild. Tipp das Bild an, dann siehst du es von nahem. Dort findest du auch Fragen dazu." },
      { ort: "raum", ziel: () => alle(".kopf nav"), vor: () => rollen(0), titel: "Von Ort zu Ort", text: "Hier oben wechselst du zwischen Raum, Buch, Bildern und Texten." },
      { ort: "raum", ziel: () => (u.klingt() ? alle("#ton:not([hidden])") : alle("#hoeren")), titel: "Die Geschichte hören",
        text: "Hier hörst du die Geschichte, gesprochen und mit Handpan vertont. " + (tonDatei() ? "Sie läuft weiter, während du dich umsiehst." : "Sie öffnet sich auf YouTube.") },
    ];
    this.wurzel.innerHTML = `<div class="rg-licht"></div><div class="rg-karte" role="dialog" aria-modal="true" aria-labelledby="rg-titel" aria-describedby="rg-text" tabindex="-1"></div>`;
    this.licht = this.wurzel.querySelector(".rg-licht")!; this.karte = this.wurzel.querySelector(".rg-karte")!;
    this.karte.addEventListener("click", (e) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-rg]")?.dataset.rg;
      if (t === "vor") this.zeige(this.n + 1);
      if (t === "rueck") this.zeige(this.n - 1);
      if (t === "ende") this.ende();
      if (t === "hoeren") { this.ende(); u.hoeren(); }
    });
    // Vor allen anderen Tasten: im Rundgang blättern die Pfeile den Rundgang
    addEventListener("keydown", (e) => {
      if (!this.offen) return;
      if (e.key === "Escape") this.ende();
      else if (e.key === "ArrowRight" && this.n < this.schritte.length - 1) this.zeige(this.n + 1);
      else if (e.key === "ArrowLeft" && this.n > 0) this.zeige(this.n - 1);
      else if (!e.key.startsWith("Arrow")) return;
      e.preventDefault(); e.stopImmediatePropagation();
    }, true);
  }
  /** Beim ersten Ankommen im Raum. Erst darf man den Raum kurz sehen. */
  begruessen() {
    clearTimeout(this.uhr); this.wartet = false;
    if (this.offen || this.gesehen) return;
    try { if (localStorage.getItem(SPEICHER)) { this.gesehen = true; return; } } catch { /* privater Modus */ }
    this.wartet = true;
    this.uhr = window.setTimeout(() => { this.wartet = false; if (this.u.imRaum() && !this.offen) this.start(-1); }, 1100);
  }
  start(n = 0) {
    clearTimeout(this.uhr); this.wartet = false;
    this.gesehen = true;
    try { localStorage.setItem(SPEICHER, "1"); } catch { /* privater Modus */ }
    this.vorher = document.activeElement as HTMLElement;
    this.offen = true; this.wurzel.hidden = false;
    this.sperre(true); this.zeige(n);
    const folge = () => { if (!this.offen) return; this.setzen(); requestAnimationFrame(folge); };
    requestAnimationFrame(folge);
  }
  ende(zurueck = true) {
    if (!this.offen) return;
    this.offen = false; this.wurzel.hidden = true; this.sperre(false);
    delete document.body.dataset.rundgang;
    if (zurueck) { this.u.geheZu("raum"); rolle.scrollTo({ left: 0 }); }
    if (this.vorher !== document.body) this.vorher?.focus({ preventScroll: true });
  }
  private sperre(an: boolean) { alle(".sprung,.kopf,main,#ton").forEach((e) => e.toggleAttribute("inert", an)); }
  private zeige(n: number) {
    this.n = n; this.lage = "";
    const s = this.schritte[n], letzter = n === this.schritte.length - 1;
    document.body.dataset.rundgang = String(n);
    if (s) { this.u.geheZu(s.ort); s.vor?.(); }
    this.karte.innerHTML = s
      ? `<p class="rg-zahl">${n + 1} von ${this.schritte.length}</p><h2 id="rg-titel">${s.titel}</h2><p id="rg-text">${s.text}</p><div class="rg-knoepfe">${
          letzter && !this.u.klingt()
            ? `<button type="button" class="knopf" data-rg="hoeren">Jetzt anhören</button><button type="button" class="knopf leise" data-rg="ende">Erst umsehen</button>`
            : letzter ? `<button type="button" class="knopf" data-rg="ende">Umsehen</button>`
            : `${n ? `<button type="button" class="rund" data-rg="rueck" aria-label="Zurück">←</button>` : ""}<button type="button" class="knopf" data-rg="vor">Weiter</button><button type="button" class="rg-text" data-rg="ende">Überspringen</button>`}</div>`
      : `<h2 id="rg-titel">Willkommen in der Ausstellung</h2><p id="rg-text">Möchtest du kurz sehen, was du hier alles machen kannst?</p><div class="rg-knoepfe"><button type="button" class="knopf" data-rg="vor">Rundgang starten</button><button type="button" class="knopf leise" data-rg="ende">Selbst entdecken</button></div>`;
    this.setzen(); this.karte.focus({ preventScroll: true });
  }
  /** Licht und Karte folgen dem Ziel, auch während der Raum rollt oder das Fenster sich ändert. */
  private setzen() {
    const B = innerWidth, H = innerHeight, k = this.karte, r = (this.schritte[this.n]?.ziel() ?? []).map((e) => e.getBoundingClientRect()).filter((q) => q.width && q.right > 0 && q.left < B);
    const p = 9, l = Math.max(6, Math.min(...r.map((q) => q.left)) - p), o = Math.max(6, Math.min(...r.map((q) => q.top)) - p);
    const re = Math.min(B - 6, Math.max(...r.map((q) => q.right)) + p), u = Math.min(H - 6, Math.max(...r.map((q) => q.bottom)) + p);
    const neu = [r.length, l, o, re, u, B, H, k.offsetHeight].map(Math.round).join();
    if (neu === this.lage) return;
    this.lage = neu;
    const kb = k.offsetWidth, kh = k.offsetHeight, rand = hochkant() ? 14 : 24;
    if (!r.length) {
      this.licht.style.cssText = `left:${B / 2}px;top:${H / 2}px;width:0;height:0;border-color:transparent`;
      k.style.left = (B - kb) / 2 + "px"; k.style.top = (H - kh) / 2 + "px"; return;
    }
    this.licht.style.cssText = `left:${l}px;top:${o}px;width:${re - l}px;height:${u - o}px`;
    let x = (l + re) / 2 - kb / 2, y = u + 18;
    if (y + kh > H - rand) y = o - 18 - kh;
    if (y < rand) { // weder darunter noch darüber: daneben, sonst an den unteren Rand
      y = Math.min(H - rand - kh, Math.max(rand, (o + u) / 2 - kh / 2));
      if (re + 18 + kb < B - rand) x = re + 18; else if (l - 18 - kb > rand) x = l - 18 - kb; else y = H - rand - kh;
    }
    k.style.left = Math.max(rand, Math.min(B - rand - kb, x)) + "px"; k.style.top = y + "px";
  }
}
