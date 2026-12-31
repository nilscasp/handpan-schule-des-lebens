/* Gemeinsames für die Prüfungen: Browser, Adresse, kleiner Dienst für einen Ordner */
import { Glob } from "bun";
import { existsSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";

const { chromium } = await import(process.env.HOME + "/Code/handpan-schul-os/leitstand/node_modules/playwright/index.mjs");
const lager = process.env.HOME + "/Library/Caches/ms-playwright/";
export const browser = () => chromium.launch({ executablePath: lager + [...new Glob("chromium_headless_shell-*/*/chrome-headless-shell").scanSync(lager)].sort().at(-1) });
export const ADRESSE = process.argv[2] ?? "http://127.0.0.1:8022/erdenzeit/";

/* Zeigt den Arbeitsordner (mit _quelle/) oder einen ausgelieferten Ordner. anhang hängt Regeln an stil.css, für die Gegenprobe. */
export function dienst(ordner: string, anhang = "") {
  const o = resolve(ordner), arbeit = existsSync(join(o, "_quelle")), wurzel = arbeit ? dirname(o) : o;
  const d = Bun.serve({ port: 0, hostname: "127.0.0.1", async fetch(r) {
    const p = decodeURIComponent(new URL(r.url).pathname), f = Bun.file(join(wurzel, p.endsWith("/") ? p + "index.html" : p));
    if (!(await f.exists())) return new Response("", { status: 404 });
    return anhang && p.endsWith("stil.css") ? new Response((await f.text()) + anhang, { headers: { "content-type": "text/css" } }) : new Response(f);
  } });
  return { adresse: `http://127.0.0.1:${d.port}/${arbeit ? basename(o) + "/" : ""}`, zu: () => d.stop(true) };
}
