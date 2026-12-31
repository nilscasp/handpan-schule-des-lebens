/* Was sich gegenüber der vorigen Fassung verändert hat: bun _quelle/pruefen/vergleich.ts <alter Ordner> <neuer Ordner> [Orte]
   Sagt nur, was anders ist, nicht, was richtig ist: Ein alter Fehler heißt hier „gleich“. */
import { browser, dienst } from "./hilfe.ts";
const [alt, neu] = [dienst(process.argv[2]!), dienst(process.argv[3]!)], b = await browser(), zeilen: string[] = [];
const orte = (process.argv[4] ?? "raum,schild,urknall,wasser,urban,stille,tafel,urban/nah,buch,buch/3,buch/12,texte").split(",");
const grau = async (png: Buffer) => { const p = Bun.spawn(["ffmpeg", "-v", "error", "-i", "-", "-f", "rawvideo", "-pix_fmt", "gray", "-"], { stdin: png, stdout: "pipe" }); return new Uint8Array(await new Response(p.stdout).arrayBuffer()); };
await Promise.all(([["Rechner", 1426, 722, false], ["iPad", 820, 958, true], ["iPad quer", 1180, 650, true], ["Handy", 390, 600, true]] as [string, number, number, boolean][]).map(async ([n, w, h, finger]) => {
  const [a, z] = await Promise.all([alt, neu].map(async (d) => { const c = await b.newContext({ viewport: { width: w, height: h }, ...(finger ? { hasTouch: true, isMobile: true } : {}), reducedMotion: "reduce" }); await c.addInitScript(() => localStorage.setItem("erdenzeit-rundgang", "1")); const s = await c.newPage(); await s.goto(d.adresse + "#raum"); await s.addStyleTag({ content: ".wischen,.zeichen{display:none!important}*,*::before,*::after{animation:none!important;transition:none!important}" }); return s; }));
  for (const ort of orte) {
    const [x, y] = await Promise.all([a, z].map(async (s) => { await s.evaluate((o: string) => { location.hash = o; }, ort); await s.waitForTimeout(700); return grau(await s.screenshot()); }));
    let d = 0; for (let i = 0; i < x!.length; i++) if (Math.abs(x![i]! - y![i]!) > 24) d++;
    if (d / x!.length > 0.0004) zeilen.push(`${n} #${ort}: ${((100 * d) / x!.length).toFixed(2)} % anders`);
  }
}));
await b.close(); alt.zu(); neu.zu(); console.log(zeilen.length ? zeilen.join("\n") : "alles gleich", `(${orte.length * 4} Ansichten)`);
