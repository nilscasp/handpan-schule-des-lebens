// Hochkant ist die Wand breiter als das Fenster, dann hängen rechts noch Bilder, die man nicht sieht.
// Ein Pfeil steht da, solange es weitergeht. Am Anfang zieht ein Licht die Wand an der Goldlinie ein Stück herüber.
const maus = matchMedia("(hover:hover) and (pointer:fine)");
const weich = (x: number) => { const p = Math.max(0, Math.min(1, x)); return p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2; };
const AN = 500, ZUG = 1500, HALT = 750, HEIM = 1300, PAUSE = 2200; // Millisekunden
const REST = 8; // so viele Bildpunkte vor dem Ende gilt die Wand als ganz gezeigt

export class Wischen {
  private rolle = document.querySelector<HTMLElement>(".raum-rolle")!;
  private el = document.createElement("div");
  private faden: HTMLElement;
  private gelernt = false;
  private laeufe = 0;
  private uhr = 0; private bild = 0; // Wartezeit und laufende Bewegung
  private hand: number | null = null; // wo die Wand stand, als jemand zugegriffen hat
  private rad = 0; // so weit wurde mit Rad oder Trackpad seitlich gerollt
  /** frei: Der Raum ist zu sehen, und nichts liegt darüber. */
  constructor(private frei: () => boolean, private ruhig: boolean) {
    let welle = "M0 0"; for (let x = 5; x <= 640; x += 5) welle += `L${x} ${(5 * Math.sin(x / 31) + 2 * Math.sin(x / 12.5)).toFixed(1)}`;
    const weichheit = (id: string, s: number) => `<filter id="${id}" filterUnits="userSpaceOnUse" x="-40" y="-50" width="720" height="100"><feGaussianBlur stdDeviation="${s}"/></filter>`;
    this.el.className = "wischen";
    this.el.innerHTML = `<div class="lichtfaden" aria-hidden="true"><svg>${weichheit("w-grund", 4)}${weichheit("w-glut", 6)}${["grund", "glut", "kern"].map((c) => `<path class="${c}" d="${welle}"/>`).join("")}</svg><i></i></div>
      <button type="button" data-wand="-1" aria-label="Zurück nach links"><b class="rund">←</b></button>
      <button type="button" data-wand="1" aria-label="Weiter zu den anderen Bildern"><span>${maus.matches ? "Weiter" : "Wisch weiter"} <br>zu den anderen Bildern</span><b class="rund">→</b></button>`;
    this.faden = this.el.querySelector(".lichtfaden")!;
    this.rolle.after(this.el);
    this.el.addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>("[data-wand]"); if (b) this.gehe(+b.dataset.wand!); });
    // Sobald jemand selbst zugreift, bleibt die Wand stehen, wo sie gerade ist
    this.rolle.addEventListener("pointerdown", () => { this.halt(); this.hand = this.rolle.scrollLeft; this.warte(PAUSE); }, { passive: true });
    this.rolle.addEventListener("wheel", (e) => { if (this.bild) this.halt(); if ((this.rad += Math.abs(e.shiftKey ? e.deltaY : e.deltaX)) > 40) this.lernt(); }, { passive: true });
    this.rolle.addEventListener("scroll", () => { if (!this.bild && this.hand !== null && Math.abs(this.rolle.scrollLeft - this.hand) > 40) this.lernt(); this.stand(); }, { passive: true });
    // Meldet sich auch, wenn der Raum auf- oder zugeht und wenn das iPad gedreht wird
    new ResizeObserver(() => { this.halt(); this.warte(1000); }).observe(this.rolle);
  }
  /** Ein Stück weiter, ohne ein Bild zu überspringen: Das erste, das noch nicht ganz zu sehen ist, rückt an den Rand. */
  gehe(d: number) {
    const r = this.rolle, b = r.clientWidth, ende = r.scrollWidth - b, von = r.scrollLeft, luft = b * 0.04;
    if (ende < REST) return false;
    this.halt(); this.lernt();
    const bilder = [...r.querySelectorAll<HTMLElement>(".stelle:not([href='#buch'],[href='#schild'])")].map((e) => [e.offsetLeft, e.offsetLeft + e.offsetWidth]);
    const ab = bilder.filter(([l, re]) => (d > 0 ? re > von + b + 1 : l < von - 1));
    const links = Math.min(...ab.map((q) => q[0])), rechts = Math.max(...ab.map((q) => q[1]));
    const ziel = d > 0 ? (links >= ende ? ende : links - luft) : rechts <= b ? 0 : rechts + luft - b;
    r.scrollTo({ left: ziel, behavior: this.ruhig ? "auto" : "smooth" });
    return true;
  }
  private lernt() { this.gelernt = true; clearTimeout(this.uhr); this.el.classList.remove("an"); }
  private halt() { cancelAnimationFrame(this.bild); clearTimeout(this.uhr); this.bild = 0; this.el.classList.remove("zieht"); this.faden.style.opacity = "0"; this.stand(); }
  /** Welche Pfeile es braucht. Solange das Licht zieht, bleibt alles, wie es ist. */
  private stand() {
    if (this.bild) return;
    const r = this.rolle, ende = r.scrollWidth - r.clientWidth, breit = ende > r.clientWidth * 0.05;
    this.el.classList.toggle("mehr-rechts", breit && r.scrollLeft < ende - REST);
    this.el.classList.toggle("mehr-links", breit && r.scrollLeft > REST);
  }
  private warte(ms: number) {
    clearTimeout(this.uhr);
    if (this.gelernt || !this.rolle.clientWidth) return;
    this.uhr = window.setTimeout(() => {
      const r = this.rolle, letztes = r.querySelector<HTMLElement>(".stelle[href='#stille']")!;
      const frei = this.frei() && letztes.offsetLeft + letztes.offsetWidth > r.scrollLeft + r.clientWidth; // sonst hängen schon alle sechs im Bild
      this.el.classList.toggle("an", frei);
      if (!frei) this.warte(500); else if (!this.ruhig && this.laeufe < 3) this.zieh();
    }, ms);
  }
  /** Das Licht fasst die Goldlinie am Rand und zieht die Wand mit, dann lässt es los, und sie gleitet zurück. */
  private zieh() {
    const r = this.rolle, von = r.scrollLeft, weg = Math.min(r.clientWidth * 0.42, r.scrollWidth - r.clientWidth - von), beginn = performance.now();
    this.laeufe++; this.hand = null; this.el.classList.add("zieht");
    const schritt = (jetzt: number) => {
      if (!this.frei()) { this.halt(); this.warte(500); return; }
      const t = jetzt - beginn, los = AN + ZUG, hin = weich((t - AN) / ZUG), heim = weich((t - los - HALT) / HEIM);
      this.faden.style.opacity = String(Math.max(0, Math.min(1, t / 300, (los + 550 - t) / 400)));
      this.faden.style.transform = `translate3d(${-weg * hin}px,0,0)`;
      r.scrollLeft = von + weg * (hin - heim);
      if (t < los + HALT + HEIM) this.bild = requestAnimationFrame(schritt); else { this.halt(); this.warte(PAUSE); }
    };
    this.bild = requestAnimationFrame(schritt);
  }
}
