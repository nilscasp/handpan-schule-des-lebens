/* Raum in 32 Fenstergrößen, ohne und mit Ton-Balken: Titel und Knöpfe verdecken kein Werk, Schatten endet vor dem Tisch, Tisch so hell wie im Foto, Schrift lesbar */
import { browser, ADRESSE } from "./hilfe.ts";
const sharpLos = async (png: Buffer) => { const p = Bun.spawn(["ffmpeg", "-v", "error", "-i", "-", "-f", "rawvideo", "-pix_fmt", "gray", "-"], { stdin: png, stdout: "pipe" }); return new Uint8Array(await new Response(p.stdout).arrayBuffer()); };
const g: [string, number, number][] = [["iPad hoch", 820, 1010], ["iPad hoch Claude", 820, 958], ["mini hoch", 744, 916], ["13 hoch", 1024, 1149], ["9,7 hoch", 768, 839], ["iPhone Claude", 390, 600], ["iPhone Safari", 402, 720], ["iPhone Max", 440, 780], ["iPad 1/2", 585, 603], ["iPad 1/3", 375, 603],
  ["mini quer", 1133, 563], ["mini quer Tabs", 1133, 527], ["mini quer Fav", 1133, 491], ["9,7 quer", 1024, 576], ["10,2 quer", 1080, 593], ["A16 quer", 1180, 650], ["A16 quer Tabs", 1180, 603], ["11 quer", 1194, 617], ["13 quer", 1366, 855], ["13 quer Tabs", 1366, 807], ["iPad 2/3", 795, 603],
  ["Rechner", 1426, 722], ["Rechner klein", 1280, 620], ["Rechner 1440", 1440, 750], ["Rechner gross", 1920, 950], ["MacBook 16", 1728, 950], ["Vollbild 27", 2560, 1300], ["fast quadratisch", 1100, 900], ["iPhone quer", 844, 330], ["iPhone mini quer", 812, 310], ["iPhone Max quer", 932, 360], ["SE quer", 667, 300]];
const b = await browser(); const warte = [...g], aus: Record<string, string> = {};
await Promise.all(Array.from({ length: 6 }, async () => { for (let x = warte.shift(); x; x = warte.shift()) {
  const [name, w, h] = x, c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce", hasTouch: true }); await c.addInitScript(() => localStorage.setItem("erdenzeit-rundgang", "1")); const s = await c.newPage(); const f: string[] = [];
  for (const ton of [false, true]) {
    if (!ton) { await s.goto(ADRESSE + "#raum"); await s.waitForTimeout(900); } else { await s.evaluate(() => document.body.classList.add("mit-ton")); await s.waitForTimeout(120); }
    const r = await s.evaluate(() => {
      const rolle = document.querySelector<HTMLElement>(".raum-rolle")!, m: string[] = []; rolle.scrollLeft = 0;
      const text = [...document.querySelectorAll<HTMLElement>(".wandtext>*")].filter((e) => e.offsetHeight).map((e) => { const q = document.createRange(); q.selectNodeContents(e); const z = q.getBoundingClientRect(); return { n: e.className || "titel", l: z.left, r: z.right, o: e.tagName === "H1" ? z.top + z.height * 0.12 : z.top, u: z.bottom }; });
      const orte = [...document.querySelectorAll<HTMLElement>(".stelle")].map((e) => { const z = e.getBoundingClientRect(); return { n: e.getAttribute("href")!, l: z.left, r: z.right, o: z.top, u: z.bottom }; });
      const deckt = (a: any, b: any) => Math.min(Math.min(a.r, b.r) - Math.max(a.l, b.l), Math.min(a.u, b.u) - Math.max(a.o, b.o));
      for (const t of text) for (const z of orte) if (deckt(t, z) > 1) m.push(`${t.n} verdeckt ${z.n} um ${Math.round(deckt(t, z))}`);
      const knoepfe = [...document.querySelectorAll<HTMLElement>(".raum-wege .knopf,.raum-hilfe .knopf")].filter((e) => e.offsetHeight).map((e) => { const z = e.getBoundingClientRect(); return { n: "Knopf „" + e.textContent!.trim() + "“", l: z.left, r: z.right, o: z.top, u: z.bottom }; });
      for (const t of knoepfe) for (const z of orte) if (z.n !== "#buch" && deckt(t, z) > 1) m.push(`${t.n} verdeckt ${z.n} um ${Math.round(deckt(t, z))}`);
      const buch = orte.find((z) => z.n === "#buch")!, schatten = document.querySelector<HTMLElement>(".wandtext")!.getBoundingClientRect().left + parseFloat(getComputedStyle(document.querySelector(".wandtext")!, "::before").left) + parseFloat(getComputedStyle(document.querySelector(".wandtext")!, "::before").width);
      if (schatten > buch.l + 4) m.push(`Schatten reicht ${Math.round(schatten - buch.l)} über den Tisch`);
      if (Math.min(...orte.slice(1).map((z) => z.o)) < 40 && innerHeight > 420) m.push(`Bilder beginnen schon bei ${Math.round(Math.min(...orte.slice(1).map((z) => z.o)))}`);
      const bild = document.querySelector(".raum-bild")!.getBoundingClientRect(); if (bild.top > 0.5 || bild.bottom < rolle.getBoundingClientRect().bottom - 0.5) m.push(`Wand deckt das Fenster nicht: ${bild.top.toFixed(1)}…${bild.bottom.toFixed(1)}`);
      if (Math.max(0, ...text.map((t) => t.r)) > innerWidth) m.push("Titel ragt rechts hinaus");
      return { m, info: `Titel ${Math.round(parseFloat(getComputedStyle(document.querySelector(".wandtext h1")!).fontSize))} px${document.querySelector<HTMLElement>(".einladung")!.offsetHeight ? " + Zitat" : ""}`, text };
    });
    if (r.m.length) f.push((ton ? "mit Ton: " : "") + r.m.join(", "));
    if (!ton) {
      aus[name] = r.info;
      // Lesbarkeit: dieselbe Stelle ohne Schrift aufnehmen
      const st = await s.addStyleTag({ content: ".wandtext *{color:#0000!important;text-shadow:none!important}.wischen{display:none!important}" }); await s.waitForTimeout(60); const grau = await sharpLos(await s.screenshot());
      const lin = (v: number) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
      let schwach = ""; for (const t of r.text) { const hell: number[] = []; for (let y = Math.round(t.o); y < t.u; y += 2) for (let xx = Math.round(Math.max(t.l, t.r - 60)); xx < t.r; xx += 2) hell.push(grau[y * w + xx]!); hell.sort((p, q) => p - q); const k = (0.87 * (t.n === "von" ? 0.8 : 1) + 0.05) / (lin(hell[Math.floor(hell.length * 0.85)]!) + 0.05); schwach += ` ${t.n} ${k.toFixed(1)}`; if (k < (t.n === "titel" ? 3 : 3.5)) f.push(`${t.n} am Ende blass: ${k.toFixed(1)}:1`); }
      aus[name] += ` · Lesbarkeit am rechten Ende${schwach}`;
      // Tisch gegen das reine Foto
      await s.evaluate(() => { const r = document.querySelector<HTMLElement>(".raum-rolle")!, t = document.querySelector<HTMLElement>(".stelle[href='#buch']")!; r.scrollLeft = t.offsetLeft + t.offsetWidth / 2 - r.clientWidth / 2; }); await s.waitForTimeout(80);
      const z = await s.evaluate(() => { const t = document.querySelector(".stelle[href='#buch']")!.getBoundingClientRect(), k = [...document.querySelectorAll<HTMLElement>(".raum-wege,.raum-hilfe .knopf,#rundgang-start")].filter((e) => e.offsetHeight).map((e) => { const q = e.getBoundingClientRect(); return Math.min(Math.min(q.right, t.right) - Math.max(q.left, t.left), Math.min(q.bottom, t.bottom) - Math.max(q.top, t.top)); }); return { x: t.left, y: t.top, width: t.width, height: Math.min(t.height, innerHeight - t.top), deckt: Math.max(...k) }; });
      if (z.deckt > 1) f.push(`Knopf liegt ${Math.round(z.deckt)} über dem Buch`);
      const clip = { x: Math.max(0, z.x), y: z.y, width: Math.min(z.width, w - Math.max(0, z.x)), height: z.height }, mit = await sharpLos(await s.screenshot({ clip })); const st2 = await s.addStyleTag({ content: "*,*::before,*::after{visibility:hidden!important;transition:none!important}.raum-bild img{visibility:visible!important}" }); await s.waitForTimeout(60); const pur = await sharpLos(await s.screenshot({ clip }));
      const m = (a: Uint8Array) => a.reduce((p, q) => p + q, 0) / a.length, anteil = (m(mit) / m(pur)) * 100; aus[name] += ` · Tisch ${anteil.toFixed(0)} %`; if (anteil < 98) f.push(`Tisch nur ${anteil.toFixed(0)} % so hell wie im Foto`);
      await st.evaluate((e: any) => e.remove()); await st2.evaluate((e: any) => e.remove());
    }
  }
  aus[name] = `${f.length ? "✗" : "✓"} ${name} ${w}x${h}  ${aus[name]}${f.length ? "\n     " + f.join("\n     ") : ""}`; await c.close();
} }));
await b.close(); for (const [n] of g) console.log(aus[n]);
process.exit(Object.values(aus).some((x) => x.startsWith("✗")) ? 1 : 0);
