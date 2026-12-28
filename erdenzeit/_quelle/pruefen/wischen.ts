/* Verhalten des Wischzeichens: alle Fälle nebeneinander */
import { browser, ADRESSE } from "./hilfe.ts";
const b = await browser();
let gut = 0; const schlecht: string[] = [];
const ist = (name: string, ok: boolean, mehr: unknown = "") => { if (ok) gut++; else schlecht.push(`${name} ${JSON.stringify(mehr)}`); };
async function auf(w: number, h: number, o: { neu?: boolean; ruhig?: boolean; maus?: boolean; hash?: string } = {}) {
  const c = await b.newContext({ viewport: { width: w, height: h }, ...(o.maus ? {} : { hasTouch: true, isMobile: true }), ...(o.ruhig ? { reducedMotion: "reduce" } : {}) });
  if (!o.neu) await c.addInitScript(() => localStorage.setItem("erdenzeit-rundgang", "1"));
  // Zählt die Läufe ab dem Laden: Wer erst danach anfängt, verpasst auf einem ausgelasteten Rechner den ersten
  await c.addInitScript(() => { let vor = false; (window as any).laeufe = 0; new MutationObserver(() => { const j = !!document.querySelector(".wischen.zieht"); if (j && !vor) (window as any).laeufe++; vor = j; }).observe(document, { subtree: true, childList: true, attributeFilter: ["class"] }); });
  const s = await c.newPage(); s.on("pageerror", (e: Error) => schlecht.push("Skriptfehler " + e.message)); s.on("console", (m: any) => { if (m.type() === "error") schlecht.push("Konsole " + m.text()); });
  await s.goto(ADRESSE + (o.hash ?? "#raum")); return { s, cdp: await c.newCDPSession(s) };
}
const st = (s: any) => s.evaluate(() => { const w = document.querySelector(".wischen")!, r = document.querySelector(".raum-rolle")!, v = (q: string) => { const k = getComputedStyle(document.querySelector(q)!); return k.visibility === "visible" && +k.opacity > 0.5; }; return { an: w.classList.contains("an"), zieht: w.classList.contains("zieht"), wand: Math.round(r.scrollLeft), ende: r.scrollWidth - r.clientWidth, rechts: v("[data-wand='1']"), links: v("[data-wand='-1']"), worte: +getComputedStyle(document.querySelector(".wischen span")!).opacity > 0.5, licht: +getComputedStyle(document.querySelector(".lichtfaden")!).opacity, hash: location.hash }; });
const zieht = (s: any) => s.waitForSelector(".wischen.zieht", { state: "attached", timeout: 7000 });
const wisch = (cdp: any, x: number, y: number, d: number) => cdp.send("Input.synthesizeScrollGesture", { x, y, xDistance: d, yDistance: 0, gestureSourceType: "touch", speed: 1200 });
const FAELLE: Record<string, () => Promise<void>> = {
  async "Begrüßung geht vor"() {
    const { s } = await auf(820, 958, { neu: true }); await s.waitForTimeout(3500); let z = await st(s);
    ist("kein Zeichen unter der Begrüßung", !z.an && !z.zieht && z.wand === 0, z);
    await s.click("[data-rg=ende]"); await zieht(s); await s.waitForTimeout(1300); z = await st(s);
    ist("nach „Selbst entdecken“ kommt es", z.an && z.licht > 0.5 && z.wand > 60 && !z.links, z);
  },
  async "Selbst gewischt, dann Ruhe"() {
    const { s, cdp } = await auf(820, 958); await zieht(s); await s.waitForTimeout(500);
    await wisch(cdp, 600, 300, -260); await s.waitForTimeout(700); let z = await st(s);
    ist("Worte weg, Pfeile da", !z.an && !z.worte && z.wand > 100 && z.links && z.rechts === z.wand < z.ende - 8, z);
    const w = z.wand; await s.waitForTimeout(3500); z = await st(s); ist("Wand bleibt, wo sie ist", z.wand === w && !z.zieht && !z.an, z);
  },
  async "Dreimal, dann steht es still"() {
    const { s } = await auf(390, 600), t = Date.now(), laeufe = (): Promise<number> => s.evaluate(() => (window as any).laeufe);
    while ((await laeufe()) < 3 && Date.now() - t < 45000) await s.waitForTimeout(250); // wartet auf den dritten Lauf statt auf die Uhr
    const dritter = Math.round((Date.now() - t) / 1000); await s.waitForTimeout(12000); const z = await st(s), n = await laeufe();
    ist("drei Läufe, kein vierter", n === 3, { n, dritter }); ist("Worte und Pfeil bleiben stehen", z.an && z.worte && z.rechts && z.wand === 0, z);
  },
  async "Bild antippen, während die Wand läuft"() {
    const { s } = await auf(820, 958); await zieht(s); await s.waitForTimeout(1500);
    const q = await s.evaluate(() => { const k = document.querySelector(".stelle[href='#pflanzenwelt']")!.getBoundingClientRect(); return [k.left + k.width / 2, k.top + k.height / 2]; });
    await s.touchscreen.tap(q[0], q[1]); await s.waitForTimeout(1500); const z = await st(s); ist("richtiges Bild geht auf", z.hash === "#pflanzenwelt", z);
    await s.click("[data-nav=raum]"); await s.waitForTimeout(1800); const y = await st(s); ist("zurück im Raum: Zeichen wieder da, denn gewischt hat noch niemand", y.an || y.zieht || y.rechts, y);
  },
  async "Rundgang unterbricht, ohne als Wischen zu gelten"() {
    const { s } = await auf(390, 600); await zieht(s); await s.waitForTimeout(1300);
    await s.click("#rundgang-start"); await s.waitForTimeout(900); let z = await st(s);
    ist("im Rundgang nichts zu sehen", !z.zieht && (await s.evaluate(() => getComputedStyle(document.querySelector(".wischen")!).opacity)) === "0", z);
    for (let i = 0; i < 5; i++) { await s.click("[data-rg=vor]"); await s.waitForTimeout(250); }
    await s.click("[data-rg=ende]"); await s.waitForTimeout(1300); z = await st(s); ist("danach zeigt es sich wieder", z.an, z);
  },
  async "Pfeile"() {
    const { s } = await auf(820, 958); await s.waitForTimeout(600);
    const ganz = () => s.evaluate(() => ["urknall", "junge-erde", "wasser", "pflanzenwelt", "urban", "stille", "tafel"].filter((n) => { const q = document.querySelector(`.stelle[href='#${n}']`)!.getBoundingClientRect(); return q.left >= -1 && q.right <= innerWidth + 1; }));
    await s.click("[data-wand='1']"); await s.waitForTimeout(1000); let z = await st(s), g = await ganz();
    ist("ein Tipp: Urban und Stille ganz da", g.includes("urban") && g.includes("stille") && z.links && !z.an, { g, z });
    for (let i = 0; i < 3 && z.rechts; i++) { await s.click("[data-wand='1']"); await s.waitForTimeout(900); z = await st(s); } ist("am Ende steht nur noch der Pfeil zurück", z.wand === z.ende && !z.rechts && z.links, z);
    for (let i = 0; i < 4 && z.links; i++) { await s.click("[data-wand='-1']"); await s.waitForTimeout(900); z = await st(s); } ist("zurück an den Anfang", z.wand === 0 && z.rechts && !z.links, z);
    await s.keyboard.press("ArrowRight"); await s.waitForTimeout(1000); z = await st(s); ist("Pfeiltaste geht auch", z.wand > 300, z);
  },
  async "Anderswohin, während die Wand läuft"() {
    for (const [ort, w] of [["bilder", 820], ["buch", 390]] as [string, number][]) {
      const { s } = await auf(w, w > 500 ? 958 : 600); await zieht(s); await s.waitForTimeout(1200); await s.click(`[data-nav=${ort}]`); await s.waitForTimeout(1600);
      let z = await st(s); ist(ort + ": Bewegung endet", !z.zieht, z); await s.click("[data-nav=raum]"); await s.waitForTimeout(2200); z = await st(s); ist(ort + " und zurück: Zeichen wieder da", z.an, z);
    }
  },
  async "Schild aufgeschlagen"() {
    const { s } = await auf(820, 958, { hash: "#schild" }); await s.waitForTimeout(2600); let z = await st(s); ist("hinter dem Schild ruht es", !z.an && !z.zieht && z.wand === 0, z);
    await s.click(".zettel-zu"); await s.waitForTimeout(1200); z = await st(s); ist("danach kommt es", z.an, z);
  },
  async "Drehen"() {
    const { s } = await auf(820, 958); await zieht(s); await s.waitForTimeout(900); await s.setViewportSize({ width: 1180, height: 650 }); await s.waitForTimeout(1600); let z = await st(s);
    ist("quer: nichts davon, ganze Wand", !z.an && !z.zieht && !z.rechts && !z.links && z.wand === 0 && z.ende === 0, z);
    await s.setViewportSize({ width: 820, height: 958 }); await s.waitForTimeout(1500); z = await st(s); ist("wieder hochkant: wieder da", z.an, z);
  },
  async "Ruhige Bewegung"() { const { s } = await auf(820, 958, { ruhig: true }); await s.waitForTimeout(3500); const z = await st(s); ist("steht, ohne sich zu bewegen", z.an && z.worte && z.rechts && z.wand === 0 && !z.zieht, z); },
  async "Rechner"() {
    for (const [w, h] of [[1426, 722], [1280, 620], [1920, 1000]]) { const { s } = await auf(w, h, { maus: true }); await s.waitForTimeout(2200); const z = await st(s); ist(`${w}x${h} unverändert`, !z.an && !z.rechts && !z.links && !z.licht && z.ende === 0, z); }
    const { s } = await auf(1000, 860, { maus: true }); await s.waitForTimeout(2200); let z = await st(s); ist("fast quadratisch: nur der Pfeil", !z.an && z.rechts && !z.links && z.ende > 0, z);
    const e = await auf(700, 900, { maus: true }); await e.s.waitForTimeout(1800); z = await st(e.s); ist("schmales Fenster: Zeichen da, Worte für die Maus", z.an && (await e.s.textContent(".wischen span"))!.startsWith("Weiter"), z);
    await e.s.mouse.move(300, 300); await e.s.mouse.wheel(260, 0); await e.s.waitForTimeout(700); z = await st(e.s); ist("Rad seitlich zählt als Wischen", !z.an && z.wand > 40, z);
  },
};
await Promise.all(Object.entries(FAELLE).map(async ([n, f]) => { try { await f(); } catch (e) { schlecht.push(`${n}: ${(e as Error).message.split("\n")[0]}`); } }));
await b.close(); console.log(`${gut} gut, ${schlecht.length} nicht`); schlecht.forEach((x) => console.log("  ✗", x));
process.exit(schlecht.length ? 1 : 0);
