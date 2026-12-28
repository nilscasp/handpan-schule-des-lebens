// Blätter greifen: Was im Buch an einer Kante hängt, folgt der Maus und dem Finger.
import type { Zustand } from "./buch";

type Paar = [number, number];
/** Ein Blatt an seiner Angel, gemessen in Buchmaßen. Stand 0 = wie beim ersten Blick, Stand 1 = umgelegt. */
export interface Angel {
  el: HTMLElement;
  achse: "X" | "Y"; // Drehachse: Y = Seite umblättern, X = hochklappen
  bei: number; // Lage der Angel
  d: 1 | -1; // wohin das Blatt im Stand 0 zeigt (1 = nach rechts oder unten)
  w: Paar; // Winkel in Stand 0 und 1
  z: Paar; // Höhe in Stand 0 und 1
  stand: number;
  tu: Partial<Zustand>; // was sich ändert, wenn es auf die andere Seite kommt
  ganz?: true; // das geschlossene Buch: dreht sich um seine Mitte
}
export interface Blaetterbar {
  /** rueck: Es wird nach rechts gezogen. */
  angel(ziel: Element | null, rueck?: boolean): Angel | null;
  stand(el: HTMLElement): number;
  /** Zeiger in Buchmaßen, benannt nach der Drehachse, für die er zählt. */
  ort(e: { clientX: number; clientY: number }): { X: number; Y: number };
  lege(a: Angel): void;
  /** Jemand hatte etwas richtig in der Hand, auch wenn es zurückgefallen ist. */
  gegriffen(): void;
  vor(): void;
  rueck(): void;
}
interface Flug { a: Angel; t: number; v: number; ziel: number; fest: boolean }
interface Zug { id: number; x: number; y: number; zeit: number; an: Element; art: "" | "blatt" | "wisch" | "nichts"; a?: Angel; hebel: number }

const hub = (a: Angel) => { const h = a.ganz ? 0.05 : 0.09; return a.stand ? 1 - h : h; }; // so weit hebt sich etwas unter der Maus
const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
const zeigt = (a: Angel) => (a.stand ? -a.d : a.d);

export class Greifen {
  private fluege = new Map<HTMLElement, Flug>();
  private zug: Zug | null = null;
  private gehoben: HTMLElement | null = null;
  private bild = 0;
  private zeit = 0;
  private gewinkt = false;
  private rad = { summe: 0, zu: false, min: 0, uhr: 0 };

  constructor(private buehne: HTMLElement, private buch: Blaetterbar) {
    buehne.addEventListener("pointerdown", (e) => this.ansetzen(e));
    buehne.addEventListener("pointermove", (e) => this.bewegen(e));
    buehne.addEventListener("pointerup", (e) => this.loslassen(e, false));
    buehne.addEventListener("pointercancel", (e) => this.loslassen(e, true));
    buehne.addEventListener("pointerleave", () => { if (!this.zug) this.hebe(null); });
    buehne.addEventListener("wheel", (e) => this.rollen(e), { passive: false });
    // Herangezoomt soll ein Finger die Ansicht verschieben, nicht blättern
    const v = window.visualViewport;
    v?.addEventListener("resize", () => buehne.classList.toggle("gezoomt", v.scale > 1.02));
  }

  /* ---------- Zeiger ---------- */
  private ansetzen(e: PointerEvent) {
    if (this.zug) { if (e.pointerId !== this.zug.id) this.loslassen(null, true); return; } // zweiter Finger: Zoom
    if (e.button || !e.isPrimary || this.buehne.classList.contains("gezoomt")) return;
    this.zug = { id: e.pointerId, x: e.clientX, y: e.clientY, zeit: e.timeStamp, an: e.target as Element, art: "", hebel: 1 };
  }
  private bewegen(e: PointerEvent) {
    const g = this.zug;
    if (!g) { if (e.pointerType === "mouse") this.hebe(this.buch.angel(e.target as Element)); return; }
    if (e.pointerId !== g.id) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.art) {
      if (Math.hypot(dx, dy) < (e.pointerType === "mouse" ? 5 : 11)) return;
      const quer = Math.abs(dx) > Math.abs(dy);
      const passt = (a: Angel) => (a.achse === "Y" ? quer && dx * zeigt(a) < 0 : !quer && dy * zeigt(a) < 0);
      let a = this.buch.angel(g.an, dx > 0);
      if (a && !passt(a)) a = this.buch.angel(a.el.parentElement); // die Tür nicht, dann vielleicht das Blatt, an dem sie hängt
      if (a && !passt(a)) a = null;
      g.art = a ? "blatt" : quer ? "wisch" : "nichts";
      if (a) {
        const hier = this.buch.ort({ clientX: g.x, clientY: g.y })[a.achse]; g.a = a;
        if (a.ganz) { g.hebel = 185; a.bei = hier - 185 * zeigt(a); } // gleich, wo man es fasst: eine Buchbreite dreht es herum
        else g.hebel = Math.max(120, Math.abs(hier - a.bei));
        this.buehne.setPointerCapture(e.pointerId);
        this.hebe(null); this.buehne.dataset.hand = "zieht"; this.gewinkt = true;
        this.flug(a).fest = true;
      }
    }
    if (g.a) {
      const c = ((this.buch.ort(e)[g.a.achse] - g.a.bei) * g.a.d) / g.hebel;
      this.flug(g.a).ziel = Math.acos(Math.max(-1, Math.min(1, c))) / Math.PI;
    }
  }
  private loslassen(e: PointerEvent | null, abbruch: boolean) {
    const g = this.zug;
    if (!g || (e && e.pointerId !== g.id)) return;
    this.zug = null;
    if (g.art) this.schluckeKlick();
    const weg = e ? e.clientX - g.x : 0;
    if (g.a) {
      const f = this.flug(g.a), a = g.a;
      const lang = e ? (a.achse === "Y" ? weg : e.clientY - g.y) * zeigt(a) : 0;
      const geworfen = !!e && e.timeStamp - g.zeit < 380 && lang < -26;
      const ziel = abbruch ? a.stand : geworfen ? 1 - a.stand : +(f.ziel > 0.5);
      if (geworfen || Math.abs(f.ziel - a.stand) > 0.2) this.buch.gegriffen();
      f.fest = false; f.ziel = ziel; this.buehne.dataset.hand = "";
      if (ziel !== a.stand) this.buch.lege(a);
      this.weck();
    } else if (g.art === "wisch" && !abbruch && Math.abs(weg) > 40) weg < 0 ? this.buch.vor() : this.buch.rueck();
  }
  /** Nach dem Ziehen schickt der Browser noch einen Klick hinterher. */
  private schluckeKlick() {
    const weg = (e: Event) => { e.stopPropagation(); e.preventDefault(); };
    this.buehne.addEventListener("click", weg, { capture: true, once: true });
    setTimeout(() => this.buehne.removeEventListener("click", weg, true), 60);
  }
  /** Zwei Finger quer auf dem Trackpad: ein Blatt je Wisch, der Nachlauf zählt nicht. */
  private rollen(e: WheelEvent) {
    const r = this.rad, w = Math.abs(e.deltaX);
    if (e.ctrlKey || w <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    clearTimeout(r.uhr); r.uhr = window.setTimeout(() => { r.zu = false; r.summe = 0; }, 110);
    if (r.zu) { if (w < r.min + 24) { r.min = Math.min(r.min, w); return; } r.zu = false; r.summe = 0; }
    r.summe += e.deltaX;
    if (Math.abs(r.summe) < 60) return;
    const vor = r.summe > 0; r.zu = true; r.min = w; r.summe = 0;
    vor ? this.buch.vor() : this.buch.rueck();
  }

  /* ---------- Bewegung: jedes Blatt hängt an einer gedämpften Feder ---------- */
  private hebe(a: Angel | null) {
    const el = a && !ruhig && (!a.stand || a.ganz || "blatt" in a.tu || "mini" in a.tu) ? a.el : null;
    if (this.gehoben !== el) {
      const f = this.gehoben && this.fluege.get(this.gehoben);
      if (f && !f.fest) f.ziel = this.buch.stand(f.a.el);
      this.gehoben = el;
      if (el) this.flug(a!).ziel = hub(a!);
      this.weck();
    }
    this.buehne.dataset.hand = a ? "greif" : "";
  }
  /** Zeigt am Handy einmal, dass man die Seite selbst nehmen kann. Am Rechner gibt es dafür das Zeichen (zeichen.ts). */
  wink(ziel: () => Element | null) {
    if (this.gewinkt) return;
    this.gewinkt = true;
    setTimeout(() => this.lupf(ziel()), 1500);
  }
  /** Hebt kurz an, was sich umblättern lässt. */
  lupf(ziel: Element | null) {
    const a = this.buch.angel(ziel);
    if (!a || a.stand || ruhig || this.zug) return;
    const f = this.flug(a); f.ziel = 0.14;
    setTimeout(() => { if (!f.fest && f.ziel === 0.14) { f.ziel = this.gehoben === a.el ? hub(a) : this.buch.stand(a.el); this.weck(); } }, a.ganz ? 620 : 480);
  }
  /** Das geschlossene Buch dreht sich auch auf Knopfdruck hier und nicht im Stylesheet: So wechselt hochkant die Seite. */
  nimm(a: Angel) { if (!ruhig) this.male(this.flug(a)); }
  /** Das Buch hat einen neuen Zustand: Was gerade in der Luft ist, fliegt dorthin. */
  nach() {
    this.gehoben = null;
    for (const f of this.fluege.values()) if (!f.fest) f.ziel = this.buch.stand(f.a.el);
    this.weck();
  }
  private flug(a: Angel): Flug {
    let f = this.fluege.get(a.el);
    if (!f) this.fluege.set(a.el, (f = { a, t: a.stand, v: 0, ziel: a.stand, fest: false }));
    if (a.ganz && a.w.join() !== f.a.w.join()) { // mitten im Drehen andersherum gefasst: derselbe Winkel, neu gezählt
      const jetzt = f.a.w[0] - f.a.w[1], neu = a.w[0] - a.w[1], t = (a.w[0] - f.a.w[0] + jetzt * f.t) / neu;
      f.t = ((((t + 0.5) % 2) + 2) % 2) - 0.5; f.v *= jetzt / neu;
    }
    f.a = a; this.weck();
    return f;
  }
  private weck() {
    if (this.bild || !this.fluege.size) return;
    this.zeit = performance.now(); this.bild = requestAnimationFrame(this.takt);
  }
  private takt = (jetzt: number) => {
    const dt = Math.max(0, Math.min(64, jetzt - this.zeit)) / 1000; this.zeit = jetzt; this.bild = 0;
    let wach = false;
    for (const [el, f] of this.fluege) {
      const o = f.fest ? 40 : f.a.ganz ? 5.5 : 8; // das ganze Buch ist schwerer als ein Blatt
      if (ruhig && !f.fest) { f.t = f.ziel; f.v = 0; }
      for (let r = dt; r > 0; r -= 0.008) { const h = Math.min(r, 0.008); f.v += (o * o * (f.ziel - f.t) - 2 * o * f.v) * h; f.t += f.v * h; }
      if (!f.a.ganz) f.t = Math.max(0, Math.min(1, f.t));
      const ruht = Math.abs(f.ziel - f.t) < 0.0015 && Math.abs(f.v) < 0.02;
      if (ruht) { f.t = f.ziel; f.v = 0; if (!f.fest && f.ziel % 1 === 0) { this.fluege.delete(el); this.frei(el); continue; } } else wach = true;
      this.male(f);
    }
    if (wach) this.bild = requestAnimationFrame(this.takt);
  };
  private male({ a, t }: Flug) {
    const mix = (p: Paar) => p[0] + (p[1] - p[0]) * t, s = a.el.style;
    a.el.dataset.fliegt = !a.ganz ? "" : t > 0.5 ? "hinten" : "vorn"; // das Buch wechselt hochkant die Seite (stil.css)
    s.transition = "none"; s.transform = `translateZ(${mix(a.z)}px) rotate${a.achse}(${mix(a.w)}deg)`;
    if (a.ganz) return;
    const steil = Math.sin(Math.PI * t);
    s.setProperty("--dunkel", (0.2 * steil).toFixed(3)); s.setProperty("--schatten", Math.min(0.5, steil * 2).toFixed(3));
    const vorn = a.el.querySelector(":scope>.voll") ?? a.el.firstElementChild;
    for (const c of a.el.children) { const k = (c as HTMLElement).style; k.transition = "none"; k.visibility = (c === vorn) === t < 0.5 ? "inherit" : "hidden"; }
    // Unter dem angehobenen Umschlag liegt schon das Innere
    const buch = a.el.parentElement!;
    if (buch.dataset.deckel === "0" && a.el.classList.contains("deckel")) buch.dataset.deckel = "hebt";
  }
  private frei(el: HTMLElement) {
    delete el.dataset.fliegt;
    for (const e of ["transform", "--dunkel", "--schatten"]) el.style.removeProperty(e);
    for (const c of el.children) { (c as HTMLElement).style.removeProperty("transition"); (c as HTMLElement).style.removeProperty("visibility"); }
    if (el.classList.contains("deckel")) el.parentElement!.dataset.deckel = String(this.buch.stand(el));
    void el.offsetWidth; el.style.removeProperty("transition"); // erst danach, sonst holt das Stylesheet die Drehung nach
  }
}
