/* Rahmen und Namensschild im Raum: mit der Maus beim Überfahren, mit der Tastatur beim Anwählen, mit dem Finger nie.
   Goldlinie: läuft von Tafel zu Tafel ohne Sprung weiter. */
import { browser, ADRESSE } from "./hilfe.ts";
const b = await browser(), sel = ".stelle[href='#wasser']"; let schlecht = 0;
const melde = (ok: boolean, text: string) => { if (!ok) schlecht++; console.log(ok ? "✓" : "✗", text); };
const auf = async (w: number, h: number, ort: string, mehr = {}) => { const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce", ...mehr }); await c.addInitScript(() => localStorage.setItem("erdenzeit-rundgang", "1")); const s = await c.newPage(); await s.goto(ADRESSE + ort); await s.waitForTimeout(900); return s; };
const wert = (s: any) => s.evaluate((q: string) => { const e = document.querySelector(q)!; return getComputedStyle(e, "::before").opacity + "/" + getComputedStyle(e.querySelector("span")!).opacity; }, sel);
await Promise.all([
  ...[true, false].map(async (finger) => {
    const s = await auf(820, 958, "#raum", finger ? { hasTouch: true, isMobile: true } : {}), ruhe = await wert(s); await s.hover(sel); await s.waitForTimeout(400); const drauf = await wert(s);
    await s.mouse.move(5, 900); await s.evaluate((q: string) => document.querySelector<HTMLElement>(q)!.focus({ focusVisible: true } as FocusOptions), sel); await s.waitForTimeout(400); const taste = await wert(s);
    melde(ruhe === "0/0" && drauf === (finger ? "0/0" : "1/1") && taste === "1/1", `Rahmen ${finger ? "Finger" : "Maus"}: Ruhe ${ruhe}, darauf ${drauf}, Tastatur ${taste}`);
  }),
  ...([["iPad", 820, 958], ["iPad quer", 1180, 650], ["Handy", 390, 600], ["Rechner", 1426, 722]] as [string, number, number][]).map(async ([n, w, h]) => {
    const s = await auf(w, h, "#urknall"), y: number[][] = await s.evaluate(() => [...document.querySelectorAll(".epoche")].map((e) => { const p = e.querySelector<SVGPathElement>(".linie path")!, m = p.getScreenCTM()!; return [p.getPointAtLength(0).matrixTransform(m).y, p.getPointAtLength(p.getTotalLength()).matrixTransform(m).y]; }));
    const sprung = Math.max(...y.slice(1).map((q, i) => Math.abs(q[0]! - y[i]![1]!))); melde(sprung <= 0.5, `Goldlinie ${n}: größter Sprung ${sprung.toFixed(1)} Bildpunkte`);
  }),
]);
await b.close(); process.exit(schlecht ? 1 : 0);
