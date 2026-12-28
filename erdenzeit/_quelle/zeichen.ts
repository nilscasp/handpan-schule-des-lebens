// Das Umblätterzeichen: Am Rechner zeichnet ein Licht den Weg der Seite nach, und die Seite hebt sich dabei.
// Es leuchtet an jeder Stelle nur einmal und gar nicht mehr, sobald jemand selbst geblättert hat.
const maus = matchMedia("(hover:hover) and (pointer:fine)"); // mit dem Finger wischt man von allein
const verdeckt = () => !!document.body.dataset.rundgang || !document.querySelector<HTMLElement>("#zettel")!.hidden;

export type Stelle = "um" | "deckel" | "blatt";
// In Buchmaßen: wo man greift, wohin der Bogen führt, wo rechts neben dem Buch das Dunkel beginnt
const WEG: Record<Stelle, [number, number, number]> = { um: [367, 22, 370], deckel: [367, -150, 448], blatt: [343, -215, 448] };
const HOEHE = 215;

export class Zeichen {
  readonly el = document.createElement("div");
  private stelle: Stelle | null = null; // wo es gerade leuchtet
  private gesehen = new Set<Stelle>();
  private gelernt = false;
  private uhr = 0;
  private raender = [0, 0]; // Bühne links und rechts, in Buchmaßen
  private punkt = 1; // Größe eines Bildpunkts in Buchmaßen; auf großen Bildschirmen wächst das Zeichen mit
  constructor(private buehne: HTMLElement, lupfen: () => void, tippen: () => void) {
    this.el.className = "zeichen"; this.el.setAttribute("aria-hidden", "true"); // für Tastatur und Vorlesen gibt es den Knopf
    this.el.addEventListener("click", tippen);
    // Wenn das Licht losläuft, hebt sich die Seite
    for (const t of ["animationstart", "animationiteration"] as const)
      this.el.addEventListener(t, (e) => { if (e.animationName === "bogen") setTimeout(() => { if (this.stelle) lupfen(); }, 340); });
    buehne.append(this.el);
  }
  /** Das Buch steht neu da (weiter) oder die Szene ist gerade aufgegangen. */
  neu(stelle: Stelle | null, weiter: boolean) {
    if (weiter && this.stelle) this.gesehen.add(this.stelle);
    this.zu();
    if (stelle && !this.gelernt && !this.gesehen.has(stelle)) this.uhr = window.setTimeout(() => this.auf(stelle), weiter ? 1500 : 1000);
  }
  /** Einmal selbst geblättert, das reicht. */
  lernt() { this.gelernt = true; this.zu(); }
  /** Geht mit der Kamera mit. */
  folge(x: number, s: number) {
    this.punkt = Math.max(1 / s, 0.8); this.raender = [-x / s, (this.buehne.clientWidth - x) / s];
    this.el.style.setProperty("--e", this.punkt + "px");
    this.setzeWort();
  }
  private zu() { clearTimeout(this.uhr); this.stelle = null; this.el.classList.remove("an"); }
  private auf(stelle: Stelle) {
    if (!maus.matches || !this.buehne.clientWidth) return; // Szene zu: beim nächsten Betreten wieder
    if (verdeckt() || !this.buehne.classList.contains("da")) { this.uhr = window.setTimeout(() => this.auf(stelle), 700); return; }
    this.stelle = stelle; this.el.dataset.auf = stelle;
    const k = WEG[stelle][0], e = Math.max(WEG[stelle][1], this.raender[0] + 26), y = HOEHE - 14, w = Math.atan2(y - 12, -45);
    const zacke = (d: number) => `${e - 18 * Math.cos(w + d)} ${y - 18 * Math.sin(w + d)}`;
    const zug = (art: string, d: string) => `<g class="${art}">${["grund", "glut", "kern"].map((c) => `<path class="${c}" pathLength="1" d="${d}"/>`).join("")}</g>`;
    const weich = (id: string, s: number) => `<filter id="${id}" filterUnits="userSpaceOnUse" x="-300" y="-20" width="740" height="290"><feGaussianBlur stdDeviation="${s}"/></filter>`;
    this.el.innerHTML = `<svg>${weich("z-grund", 4)}${weich("z-glut", 6)}${zug("bogen", `M${k} ${HOEHE}C${k - 34} 20 ${e + 45} 12 ${e} ${y}`)}${zug("spitze", `M${zacke(0.52)}L${e} ${y}L${zacke(-0.52)}`)}</svg>
      <i style="left:${k}px;top:${HOEHE}px"></i><p>Greif zu<br>und blättere</p>`;
    this.setzeWort();
    void this.el.offsetWidth; this.el.classList.add("an");
  }
  /** Das Wort steht rechts neben dem Buch im Dunkeln. Ist das Fenster dafür zu schmal, rückt es auf dunklem Grund ins Bild. */
  private setzeWort() {
    const p = this.el.querySelector("p"), e = this.punkt;
    if (!p || !this.stelle) return;
    const frei = WEG[this.stelle][2] + 24 * e, platz = () => this.raender[1] - p.offsetWidth - 14 * e;
    p.classList.remove("eng");
    if (platz() < frei) p.classList.add("eng");
    p.style.left = Math.min(frei, platz()) + "px"; p.style.top = HOEHE + "px";
  }
}
