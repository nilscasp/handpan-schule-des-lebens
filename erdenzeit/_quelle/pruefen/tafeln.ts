/* Bilder-Seite in 46 Fenstergrößen: Jede Tafel ist ganz zu sehen, der Text steht über der Goldlinie. Nur in kleinen Fenstern darf langer Text rollen: unter 600 breit oder bis 300 hoch, mit Ton-Balken unter 620 breit oder unter 500 hoch. Zweites Argument: ruhig (Vorgabe), bewegt oder ton */
import { browser, ADRESSE } from "./hilfe.ts";
const g: [string, number, number][] = [
  ["mini quer", 1133, 563], ["mini quer Tabs", 1133, 527], ["mini quer Tabs+Fav", 1133, 491], ["9,7 quer Tabs", 1024, 576], ["9,7 quer Tabs+Fav", 1024, 540], ["10,2 quer Tabs", 1080, 593], ["10,2 quer Tabs+Fav", 1080, 557], ["A16 quer", 1180, 650], ["A16 quer Tabs", 1180, 603], ["11 quer Tabs", 1194, 617], ["13 quer Tabs", 1366, 807],
  ["A16 quer 115%", 1026, 524], ["A16 quer 125%", 944, 482], ["A16 quer 150%", 787, 402], ["mini quer 115%", 985, 458], ["13 quer 125%", 1093, 646], ["A16 quer 2/3", 795, 603], ["A16 quer 1/2", 585, 603], ["A16 quer 1/3", 375, 603], ["13 quer 1/2", 678, 807], ["13 quer 2/3", 981, 807], ["11 quer 2/3", 809, 617],
  ["mini hoch Tabs", 744, 916], ["9,7 hoch", 768, 839], ["9,7 hoch Tabs+Fav", 768, 790], ["10,2 hoch Tabs", 810, 863], ["A16 hoch Tabs", 820, 963], ["A16 hoch Safari", 820, 1094], ["11 hoch", 834, 977], ["13 hoch", 1024, 1149], ["A16 hoch 115%", 713, 837], ["A16 hoch 125%", 656, 770], ["A16 hoch 150%", 547, 642], ["9,7 hoch 125%", 614, 671], ["A16 hoch 1/2", 405, 963], ["fast quadratisch", 810, 700],
  ["Rechner", 1426, 722], ["Rechner klein", 1280, 620], ["Rechner gross", 1920, 950], ["MacBook 16", 1728, 950], ["iPhone Claude", 390, 600], ["iPhone Safari", 402, 720], ["iPhone Max", 440, 780], ["iPhone quer", 844, 330], ["iPhone mini quer", 812, 310], ["iPhone SE quer", 667, 300],
];
const b = await browser();
const warte = [...g]; const aus: Record<string, string> = {};
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let x = warte.shift(); x; x = warte.shift()) {
    const [name, w, h] = x; const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: process.argv[3] === "bewegt" ? "no-preference" : "reduce", hasTouch: true });
    await c.addInitScript(() => localStorage.setItem("erdenzeit-rundgang", "1")); const s = await c.newPage(); const klein = process.argv[3] === "ton" ? w < 620 || h < 500 : w < 600 || h <= 300, rollt: string[] = [], m: string[] = [], fehler: string[] = []; s.on("pageerror", (e: Error) => fehler.push(e.message));
    await s.goto(ADRESSE + "#urknall"); await s.waitForTimeout(900); if (process.argv[3] === "ton") { await s.evaluate(() => document.body.classList.add("mit-ton")); await s.waitForTimeout(400); }
    const hoehen: number[] = [];
    for (const id of ["urknall", "junge-erde", "wasser", "pflanzenwelt", "urban", "stille", "tafel"]) {
            const r = await s.evaluate((i: string) => {
        const e = document.getElementById("e-" + i)!, x0 = e.getBoundingClientRect().left, l = e.querySelector(".leinwand")!.getBoundingClientRect(), t = e.querySelector(".wort")!, kopf = document.querySelector(".kopf")!.getBoundingClientRect().bottom, zwei = getComputedStyle(e).display === "grid";
        const k = [...t.children].filter((y) => (y as HTMLElement).offsetHeight).map((y) => y.getBoundingClientRect()), oben = Math.min(...k.map((q) => q.top)), unten = Math.max(...k.map((q) => q.bottom)), boden = document.querySelector("#s-bilder")!.getBoundingClientRect().bottom, li = e.querySelector(".linie")!.getBoundingClientRect().top, m: string[] = [];
        if (l.top < kopf - 1) m.push(`Bild oben ${Math.round(kopf - l.top)}`); if (l.bottom > boden) m.push(`Bild unten ${Math.round(l.bottom - boden)}`); if (l.left < x0 || l.right > x0 + innerWidth) m.push("Bild seitlich");
        if (oben < kopf - 1) m.push(`Text oben ${Math.round(kopf - oben)}`); if (unten > boden) m.push(`Text unten ${Math.round(unten - boden)}`); if (Math.max(...k.map((q) => q.right)) > x0 + innerWidth) m.push("Text seitlich");
        if (zwei && unten > li) m.push(`Text ${Math.round(unten - li)} in der Goldlinie`);
        const rollt = e.scrollHeight > e.clientHeight + 1 && getComputedStyle(e).overflowY === "auto"; return { t: m.length ? m.join("+") + (rollt ? " (rollt)" : " FEST") : "", o: i === "tafel" ? 0 : l.top, h: l.height };
      }, id);
      if (r.t) (klein && /^(Text unten \d+)?\+?(Text \d+ in der Goldlinie)? \(rollt\)$/.test(r.t) ? rollt : m).push(`${id}: ${r.t}`); if (r.o) hoehen.push(r.o);
    }
    const mass = await s.evaluate(() => { const st = document.querySelector<HTMLElement>("#s-bilder")!; return `Maß ${st.style.getPropertyValue("--m")}, Strophe ${parseFloat(getComputedStyle(document.querySelector(".strophe")!).fontSize).toFixed(1)} px, Bild ${Math.round(document.querySelector<HTMLElement>("#e-urban .leinwand")!.offsetHeight)} hoch, ${getComputedStyle(document.querySelector("#e-urban")!).display === "grid" ? "nebeneinander" : "untereinander"}`; });
    const sprung = Math.max(...hoehen) - Math.min(...hoehen); if (sprung > 3) m.push(`Bilder verschieden hoch: ${sprung.toFixed(0)}`); if (fehler.length) m.push("FEHLER " + fehler[0]);
    aus[name] = `${m.length ? "✗" : "✓"} ${name} ${w}x${h}  ${mass}${rollt.length ? ` · langer Text rollt (${rollt.length})` : ""}${m.length ? "\n     " + m.join("\n     ") : ""}`; await c.close();
  }
}));
await b.close(); for (const [n] of g) console.log(aus[n]);
process.exit(Object.values(aus).some((x) => x.startsWith("✗")) ? 1 : 0);
