/* Vor jedem Online-Stellen: bun _quelle/pruefen/alle.ts [ausgelieferter Ordner]   (ohne Ordner: der Arbeitsstand)
   Die Gegenproben bauen einen früheren Fehler wieder ein. Schlagen sie nicht an, taugt die Prüfung nichts. */
import { resolve, join } from "node:path";
import { dienst } from "./hilfe.ts";

const hier = import.meta.dir, seite = resolve(process.argv[2] ?? join(hier, "../..")), los = Date.now();
const SCHATTEN = `.raum::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(90% 75% at 8% 100%,#0a0e14f5 12%,#0a0e14b0 42%,#0a0e1400 72%)}
@media (max-width:820px),(orientation:portrait){.raum::after{background:linear-gradient(#0a0e1400 52%,#0a0e14d9 76%,#0a0e14)}}`;
let schlecht = 0;
async function lauf(name: string, datei: string, o: { art?: string; fehler?: string; mindestens?: number } = {}) {
  const d = dienst(seite, o.fehler), p = Bun.spawn(["bun", join(hier, datei), d.adresse, ...(o.art ? [o.art] : [])], { stdout: "pipe", stderr: "pipe" });
  const [text, stoerung] = await Promise.all([new Response(p.stdout).text(), new Response(p.stderr).text()]), ende = await p.exited; d.zu();
  const nicht = text.split("\n").filter((z) => z.trimStart().startsWith("✗")).length, gut = o.fehler ? nicht >= o.mindestens! : ende === 0;
  if (!gut) schlecht++;
  console.log(`${gut ? "✓" : "✗"} ${name}${o.fehler ? `: ${nicht} Fenster schlagen an` : gut ? "" : "\n" + text.split("\n").filter((z) => !z.startsWith("✓")).join("\n") + stoerung.slice(0, 600)}`);
}
const tsc = Bun.spawn([process.env.HOME + "/Code/handpan-schul-os/leitstand/node_modules/.bin/tsc", ..."--noEmit --strict --target esnext --module esnext --moduleResolution bundler --lib esnext,dom,dom.iterable".split(" "), join(hier, "../ausstellung.ts")], { stdout: "pipe" });
const typen = new Response(tsc.stdout).text();
// Erst, wo es auf den Takt ankommt, dann das Messen in vielen Fenstern
await Promise.all([lauf("Wischzeichen", "wischen.ts"), lauf("Rahmen und Goldlinie", "kleines.ts"), lauf("Raum, ohne und mit Ton", "raum.ts")]);
await Promise.all([lauf("Tafeln", "tafeln.ts"), lauf("Tafeln, bewegt", "tafeln.ts", { art: "bewegt" }), lauf("Tafeln, mit Ton", "tafeln.ts", { art: "ton" }), lauf("Gegenprobe alter Schatten", "raum.ts", { fehler: SCHATTEN, mindestens: 32 }), lauf("Gegenprobe Schrift ohne Anpassung", "tafeln.ts", { fehler: "#s-bilder{--m:1!important}", mindestens: 10 })]);
const meldung = (await typen).trim(); if (meldung) { schlecht++; console.log("✗ Typen\n" + meldung); } else console.log("✓ Typen");
console.log(`${schlecht ? `${schlecht} nicht gut` : "alles gut"} · ${Math.round((Date.now() - los) / 1000)} s`); process.exit(schlecht ? 1 : 0);
