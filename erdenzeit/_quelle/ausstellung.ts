import { BILDER, REFRAIN, SCHLUSS, FRAGEN, SCHILD, ENTSTEHUNG } from "./texte";
import { Buch, holen, seite } from "./buch";
import { tonAuf, tonDatei, tonLaeuft } from "./ton";
import { Rundgang } from "./rundgang";
import { Wischen } from "./wischen";
import "./tippen";

const KUENSTLERIN = document.querySelector("[data-name]")!.textContent; // steht nur in index.html
const VIDEO = "P3dcOYBiT0c"; // Ziel des QR-Codes im Buch
const $ = <T extends HTMLElement = HTMLElement>(s: string, w: ParentNode = document) => w.querySelector<T>(s)!;
const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Raum ---------- */
// Lage im Foto in Prozent: links, oben, breit, hoch
const STELLEN: [string, string, number, number, number, number][] = [
  ["#schild", "Das Schild lesen", 3.2, 45.3, 6.8, 8.8],
  ["#urknall", "Urknall", 7.5, 24.2, 11, 25],
  ["#junge-erde", "Die glühende junge Erde", 20.4, 24.4, 10.7, 24.4],
  ["#wasser", "Wasser", 32.5, 24.8, 9.6, 23.8],
  ["#pflanzenwelt", "Pflanzenwelt", 44.4, 25, 8.7, 23.2],
  ["#urban", "Das urbane Zeitalter", 55.4, 25.2, 9.2, 22.5],
  ["#stille", "Die kosmische Stille", 66.7, 25.5, 9.1, 22],
  ["#tafel", "Die Texttafel", 83.7, 25.7, 15.7, 21.4],
  ["#buch", "Das Buch", 51.5, 64.2, 15.2, 8.2],
];
const raum = $("#raum-bild");
for (const [ziel, name, l, o, b, h] of STELLEN) {
  const a = document.createElement("a");
  a.className = "stelle"; a.href = ziel; a.innerHTML = `<span>${name}</span>`;
  a.style.cssText = `left:${l}%;top:${o}%;width:${b}%;height:${h}%`;
  a.addEventListener("click", (e) => {
    if (ruhig || e.metaKey || e.ctrlKey || ziel === "#schild") return;
    e.preventDefault();
    raum.style.transformOrigin = `${l + b / 2}% ${o + h / 2}%`;
    raum.classList.add("heran");
    setTimeout(() => { location.hash = ziel; setTimeout(() => raum.classList.remove("heran"), 500); }, 620);
  });
  raum.append(a);
}

/* ---------- Bilder: Gang entlang der Goldlinie ---------- */
const gang = $("#gang");
const WELLE = "M0 12 C40 2 70 2 105 11 S170 22 210 12 S280 3 320 12 S395 21 440 11 S520 2 560 12 S640 22 690 12 S770 3 820 11 S960 22 1000 12";
const linie = `<svg class="linie" viewBox="0 0 1000 24" preserveAspectRatio="none" aria-hidden="true"><path d="${WELLE}"/></svg>`;
const ORTE = [...BILDER.map((b) => b.id), "tafel"];
gang.innerHTML = BILDER.map((b, i) => `
  <article class="epoche${b.hell ? " hell" : ""}" id="e-${b.id}" style="--hoehe:${b.hoehe};--linie:${b.linie}">
    ${linie}
    <button type="button" class="leinwand" data-nah="${i}" aria-label="${b.titel} von nahem ansehen"><img src="bilder/${b.id}-klein.webp" loading="${i < 2 ? "eager" : "lazy"}" width="760" height="${Math.round(760 * b.hoehe)}" alt="${b.titel}"></button>
    <div class="wort"><h2>${b.titel}</h2><p class="strophe">${b.strophe}</p><p class="refrain">${REFRAIN.join("<br>")}</p>
      <p class="farbe">${b.farbe}</p></div>
  </article>`).join("") + `
  <article class="epoche tafel" id="e-tafel" style="--hoehe:.99;--linie:.95">${linie}
    <button type="button" class="leinwand" data-nah="6" aria-label="Die Text- und Klangtafel von nahem ansehen"><img src="bilder/tafel-klein.webp" loading="lazy" width="760" height="753" alt="Die siebte Leinwand: ein Ring aus sechs Strophen, in der Mitte ein QR-Code, unten Zahnräder"></button>
    <div class="wort"><h2>Die siebte Leinwand</h2><p class="strophe">${SCHLUSS.join("<br>")}</p>
      <p class="refrain">Sechs Textstrophen bilden einen Ring.</p>
      <p class="wege"><button type="button" class="knopf" data-klang>Anhören</button><a class="knopf leise" href="#urknall">Zurück zum Urknall</a></p></div>
  </article>`;
const pfeile = document.createElement("div");
pfeile.className = "gangpfeile";
pfeile.innerHTML = `<button type="button" class="rund" data-gang="-1" aria-label="Vorheriges Bild">←</button><button type="button" class="rund" data-gang="1" aria-label="Nächstes Bild">→</button>`;
$("#s-bilder").append(pfeile);
pfeile.addEventListener("click", (e) => { const r = (e.target as HTMLElement).closest<HTMLElement>("[data-gang]"); if (r) gehe(+r.dataset.gang!); });

/** Die Goldlinie trifft in jedem Bild die gemalte Kante und läuft dazwischen ohne Absatz weiter. */
function goldlinie() {
  const breit = gang.clientWidth, sanft = (p: number) => { const q = Math.max(0, Math.min(1, p)); return q * q * (3 - 2 * q); };
  if (!breit) return;
  const orte = [...gang.children].map((e) => {
    const b = $(".leinwand", e), l = e.querySelector(".linie")!;
    return { y: l.getBoundingClientRect().top + e.scrollTop, pfad: l.firstElementChild!, l: (b.offsetLeft / breit) * 1000, r: ((b.offsetLeft + b.offsetWidth) / breit) * 1000 };
  });
  orte.forEach((o, i) => {
    const zu = (n: number) => ((orte[n]?.y ?? o.y) - o.y) / 2, vorn = zu(i - 1), hinten = zu(i + 1);
    o.pfad.setAttribute("d", WELLE.replace(/([\d.]+) ([\d.]+)/g, (_, x, y) => `${x} ${(+y + vorn * (1 - sanft(x / o.l)) + hinten * sanft((x - o.r) / (1000 - o.r))).toFixed(1)}`));
  });
}
const rgb = (f: string) => [1, 3, 5].map((i) => parseInt(f.slice(i, i + 2), 16));
const farben = [...BILDER.map((b) => b.grund), "#0a0e14"].map(rgb), gold = ORTE.map((_, i) => rgb(BILDER[i]?.hell ? "#a87432" : "#d4a574")); // auf heller Wand dunkler
const misch = (reihe: number[][], x: number) => { const a = Math.floor(x), d = reihe[Math.min(a + 1, reihe.length - 1)]; return `rgb(${reihe[a].map((v, i) => Math.round(v + (d[i] - v) * (x - a))).join()})`; };
/** Jede Tafel passt ganz ins Fenster: Schrift und hochkant auch das Bild werden zusammen kleiner, bis die längste Strophe Platz hat.
    Reicht das nicht, wie am Handy, bleibt alles groß, und der Text rollt. */
function passeAn() {
  const s = $("#s-bilder"), tafeln = [...gang.children] as HTMLElement[], setze = (m: number) => s.style.setProperty("--m", m.toFixed(2));
  if (!gang.clientWidth) return;
  s.classList.add("misst"); // ohne Übergänge, sonst liest man bei „Bewegung reduzieren“ noch die alte Höhe
  const unter = getComputedStyle(tafeln[0]).display === "flex", klein = unter ? 0.88 : 0.72; // darunter wird die Schrift zu klein
  const passt = () => tafeln.every((t) => t.scrollHeight <= t.clientHeight + 1);
  let m = 1; setze(m);
  while (!passt() && m > klein) setze((m -= 0.02));
  if (unter && !passt()) setze(1);
  tafeln.forEach((t) => { t.classList.toggle("rollt", t.scrollHeight > t.clientHeight + 1); rest(t); });
  s.classList.remove("misst");
}
const rest = (t: HTMLElement) => t.style.setProperty("--weich", Math.max(0, Math.min(76, t.scrollHeight - t.clientHeight - t.scrollTop)) + "px");
let ort = 0;
const amOrt = () => gang.scrollLeft / (gang.clientWidth || 1);
/** Die nächsten zwei Bilder und das vorige schon laden. Safari fängt sonst erst an, wenn sie hereingewischt werden, und zeigt eine leere Fläche. */
const holeNachbarn = (n: number) => { for (const k of [n, n + 1, n + 2, n - 1]) { const b = gang.children[k]?.querySelector("img"); if (b?.loading === "lazy") b.loading = "eager"; } };
function wand() {
  const x = Math.max(0, Math.min(ORTE.length - 1, amOrt())), n = Math.round(x);
  $("#s-bilder").style.backgroundColor = misch(farben, x); gang.style.setProperty("--faden", misch(gold, x));
  if (szene === "bilder") holeNachbarn(n);
  document.body.classList.toggle("hell", szene === "bilder" && !!BILDER[n]?.hell);
  pfeile.classList.toggle("weg", gang.children[n].scrollTop > 40); // am Handy rollt der Text sonst unter die Pfeile
  if (n !== ort && szene === "bilder" && !springt && nahOrt < 0) { ort = n; history.replaceState(null, "", "#" + ORTE[n]); }
}
// Eigene Bewegung statt scroll-behavior: so ist immer eindeutig, wo die Fahrt endet
let springt = false, fahrt = 0, fahrtUhr = 0;
function halt() {
  cancelAnimationFrame(fahrt); clearTimeout(fahrtUhr);
  gang.style.scrollSnapType = ""; springt = false;
}
gang.addEventListener("touchstart", halt, { passive: true });
gang.addEventListener("wheel", () => { if (springt) halt(); }, { passive: true });
gang.addEventListener("scroll", (e) => { if (e.target !== gang) rest(e.target as HTMLElement); requestAnimationFrame(wand); }, { passive: true, capture: true }); // capture: auch das Rollen in einem Bild
function zeigeOrt(i: number, weich: boolean) {
  halt();
  ort = i; springt = true;
  const von = gang.scrollLeft, ziel = i * gang.clientWidth;
  const ankunft = () => { halt(); gang.scrollLeft = ziel; wand(); };
  if (!weich || ruhig) { ankunft(); return; }
  gang.style.scrollSnapType = "none";
  const beginn = performance.now(), dauer = 750;
  const schritt = (jetzt: number) => {
    const p = Math.min(1, Math.max(0, (jetzt - beginn) / dauer)), e = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
    gang.scrollLeft = von + (ziel - von) * e;
    if (p < 1) fahrt = requestAnimationFrame(schritt); else ankunft();
  };
  fahrt = requestAnimationFrame(schritt);
  fahrtUhr = window.setTimeout(ankunft, dauer + 350);
}
// Nach der letzten Tafel beginnt der Kreis von vorn
const gehe = (d: number) => { location.hash = ORTE[(ort + d + ORTE.length) % ORTE.length]; };
gang.addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>("[data-nah]"); if (b) location.hash = ORTE[+b.dataset.nah!] + "/nah"; });
new ResizeObserver(() => { passeAn(); goldlinie(); if (szene === "bilder") zeigeOrt(ort, false); }).observe(gang);
document.fonts.addEventListener("loadingdone", () => { passeAn(); goldlinie(); }); // mit der richtigen Schrift sind die Texte anders lang

/* ---------- Von nahem: ein Bild, sonst nichts ---------- */
const nah = $("#nah");
let nahOrt = -1, ruheUhr = 0, frage = -1;
const sicht = { x: 0, y: 0, s: 1 };
const finger = new Map<number, { x: number; y: number }>();
function nahAuf(i: number) {
  nahOrt = i; frage = -1; Object.assign(sicht, { x: 0, y: 0, s: 1 });
  const id = ORTE[i], titel = BILDER[i]?.titel ?? "Die siebte Leinwand";
  nah.innerHTML = `<div class="nah-flaeche"><img src="bilder/${id}-klein.webp" alt="${titel}" draggable="false"></div><p class="nah-frage" aria-live="polite"></p>
    <div class="nah-leiste"><button type="button" class="knopf leise" data-tu="frage">Frage dazu</button><button type="button" class="rund" data-tu="minus" aria-label="Verkleinern">−</button><button type="button" class="rund" data-tu="plus" aria-label="Vergrößern">+</button><button type="button" class="rund" data-tu="zu" aria-label="Schließen">×</button></div>`;
  nah.hidden = false;
  const gross = new Image();
  gross.onload = () => { const b = nah.querySelector("img"); if (b && nahOrt === i) b.src = gross.src; };
  gross.src = `bilder/${id}-gross.webp`;
  wach(); nah.focus({ preventScroll: true });
}
function nahZu() { nahOrt = -1; nah.hidden = true; nah.innerHTML = ""; finger.clear(); }
function wach() { nah.classList.remove("ruhe"); clearTimeout(ruheUhr); ruheUhr = window.setTimeout(() => nah.classList.add("ruhe"), 2600); }
function stelle() {
  const b = nah.querySelector("img"); if (!b) return;
  sicht.s = Math.max(1, Math.min(9, sicht.s));
  const mx = Math.max(0, (b.offsetWidth * sicht.s - innerWidth) / 2), my = Math.max(0, (b.offsetHeight * sicht.s - innerHeight) / 2);
  sicht.x = Math.max(-mx, Math.min(mx, sicht.x)); sicht.y = Math.max(-my, Math.min(my, sicht.y));
  b.style.transform = `translate(${sicht.x}px,${sicht.y}px) scale(${sicht.s})`;
}
function zoom(f: number, cx = innerWidth / 2, cy = innerHeight / 2) {
  const alt = sicht.s, neu = Math.max(1, Math.min(9, alt * f)), k = neu / alt, px = cx - innerWidth / 2, py = cy - innerHeight / 2;
  sicht.x = px - (px - sicht.x) * k; sicht.y = py - (py - sicht.y) * k; sicht.s = neu; stelle();
}
nah.addEventListener("wheel", (e) => { e.preventDefault(); zoom(Math.exp(-e.deltaY * 0.0022), e.clientX, e.clientY); }, { passive: false });
nah.addEventListener("dblclick", (e) => { if (!(e.target as HTMLElement).closest("button")) zoom(sicht.s > 1.2 ? 0.01 : 3, e.clientX, e.clientY); });
nah.addEventListener("pointerdown", (e) => { wach(); if ((e.target as HTMLElement).closest("button")) return; finger.set(e.pointerId, { x: e.clientX, y: e.clientY }); nah.setPointerCapture(e.pointerId); });
nah.addEventListener("pointermove", (e) => {
  if (e.pointerType === "mouse") wach();
  const f = finger.get(e.pointerId); if (!f) return;
  const andere = [...finger].find(([id]) => id !== e.pointerId)?.[1];
  if (andere) {
    const vor = Math.hypot(f.x - andere.x, f.y - andere.y), jetzt = Math.hypot(e.clientX - andere.x, e.clientY - andere.y);
    if (vor > 0) zoom(jetzt / vor, (e.clientX + andere.x) / 2, (e.clientY + andere.y) / 2);
  } else { sicht.x += e.clientX - f.x; sicht.y += e.clientY - f.y; stelle(); }
  finger.set(e.pointerId, { x: e.clientX, y: e.clientY });
});
for (const t of ["pointerup", "pointercancel"] as const) nah.addEventListener(t, (e) => finger.delete((e as PointerEvent).pointerId));
nah.addEventListener("click", (e) => {
  const t = (e.target as HTMLElement).closest<HTMLElement>("[data-tu]")?.dataset.tu;
  if (t === "zu") location.hash = ORTE[nahOrt];
  if (t === "plus") zoom(1.7);
  if (t === "minus") zoom(1 / 1.7);
  if (t === "frage") { frage = frage + 1 >= FRAGEN.length ? -1 : frage + 1; $(".nah-frage", nah).textContent = FRAGEN[frage] ?? ""; $("[data-tu=frage]", nah).textContent = frage < 0 ? "Frage dazu" : frage + 1 < FRAGEN.length ? "Andere Frage" : "Ohne Frage"; }
});

/* ---------- Zettel: Lesen, Schild, eigenes Kärtchen ---------- */
const zettel = $("#zettel");
let vorher: HTMLElement | null = null;
function zettelAuf(html: string, art = "") {
  vorher = document.activeElement as HTMLElement;
  zettel.className = "zettel " + art;
  zettel.innerHTML = `<div class="zettel-blatt" tabindex="-1"><button type="button" class="rund zettel-zu" aria-label="Schließen">×</button>${html}</div>`;
  zettel.hidden = false; $(".zettel-blatt", zettel).focus({ preventScroll: true });
}
function zettelZu() { if (zettel.hidden) return; zettel.hidden = true; zettel.innerHTML = ""; if (location.hash === "#schild") history.replaceState(null, "", "#raum"); vorher?.focus({ preventScroll: true }); }
zettel.addEventListener("click", (e) => { const t = e.target as HTMLElement; if (t === zettel || t.closest(".zettel-zu")) zettelZu(); });
const SPEICHER = "erdenzeit-antwort";
const lies = () => { try { return localStorage.getItem(SPEICHER) ?? ""; } catch { return ""; } };
function schreiben() {
  zettelAuf(`<h2 id="zettel-titel">Woran wirst du dich erinnern?</h2><textarea id="antwort" rows="5" maxlength="400" aria-label="Deine Antwort"></textarea><p class="klein">Bleibt nur auf diesem Gerät.</p>`, "karte-zettel");
  const f = $<HTMLTextAreaElement>("#antwort"); f.value = lies(); f.focus();
  f.addEventListener("input", () => { try { localStorage.setItem(SPEICHER, f.value); } catch { /* privater Modus */ } miniAntwort(); });
}
const miniAntwort = () => { $("#mini-antwort").textContent = lies(); };

/* ---------- Buch ---------- */
const weiter = $<HTMLButtonElement>("#b-weiter"), lesen = $<HTMLButtonElement>("#b-lesen"), zurueck = $<HTMLButtonElement>("#b-zurueck");
const LAENGE = 25;
const buch: Buch = new Buch($("#kamera"), $("#buehne"), () => queueMicrotask(() => {
  weiter.textContent = buch.naechster.name;
  zurueck.disabled = !buch.verlauf.length;
  lesen.textContent = buch.z.mini === 2 ? "Schreiben" : buch.hoerbar && !buch.lesetext() ? "Anhören" : "Lesen";
  lesen.disabled = !buch.lesetext() && !buch.hoerbar;
  $("#fortschritt").style.width = (100 * Math.min(buch.p, LAENGE)) / LAENGE + "%";
}));
miniAntwort();
weiter.addEventListener("click", () => buch.weiter());
zurueck.addEventListener("click", () => buch.zurueck());
lesen.addEventListener("click", () => {
  if (buch.z.mini === 2) { schreiben(); return; }
  const t = buch.lesetext();
  if (!t) { klangAuf(); return; }
  zettelAuf(`<div class="lesetext">${seite(t).replace(/<p><\/p>/g, '<p class="leer"></p>')}</div>${buch.hoerbar ? '<button type="button" class="knopf" data-klang>Anhören</button>' : ""}`, "lese-zettel");
});
$("#kamera").addEventListener("click", (e) => {
  const t = e.target as HTMLElement, b = t.closest<HTMLElement>("[data-bild]");
  if (b && performance.now() - buch.seit > 900) location.hash = b.dataset.bild!; // nicht beim schnellen Weiterklicken
  if (t.closest("[data-schreiben]")) schreiben();
});

/* ---------- Texte ---------- */
$("#texte").innerHTML = `
  <h1>Erdenzeit</h1>
  <section class="gedicht-lang">${BILDER.map((b) => `<p><a href="#${b.id}">${b.strophe}</a></p><p class="refrain">${REFRAIN.join("<br>")}</p>`).join("")}<p class="schluss">${SCHLUSS.join("<br>")}</p>
    <p class="wege"><button type="button" class="knopf" data-klang>Anhören</button></p></section>
  <section class="entstehung"><h2>Die Entstehungsgeschichte</h2>${seite(ENTSTEHUNG.flat().join("\n"))}</section>
  <p class="nachweis">Text, Ton und Bild © ${KUENSTLERIN}</p>
  <p class="nachweis"><a href="https://handpan.schule/">Handpan Schule des Lebens</a> · <a href="https://handpan.schule/impressum/">Impressum</a> · <a href="https://handpan.schule/datenschutz/">Datenschutz</a></p>`;

/* ---------- Klang: eigene Tondatei; solange sie fehlt, führt der Knopf zu YouTube hinüber ---------- */
function klangAuf() {
  if (tonDatei()) { zettelZu(); tonAuf(youtubeAuf); } else youtubeAuf();
}
function youtubeAuf() {
  zettelAuf(`<h2 id="zettel-titel">Erdenzeit, gesprochen</h2><p>Der Text, gesprochen und mit Handpan vertont. Das Video öffnet sich auf YouTube. Am Computer kannst du es dort laufen lassen und hier weiter durch die Ausstellung gehen.</p><p><a class="knopf" id="spielen" href="https://www.youtube.com/watch?v=${VIDEO}" target="_blank" rel="noopener">Auf YouTube anhören</a></p>`, "klang-zettel");
}
document.addEventListener("click", (e) => { if ((e.target as HTMLElement).closest("[data-klang]")) klangAuf(); });

/* ---------- Wege ---------- */
let szene = "";
function wechsel(neu: string) {
  if (neu === szene) return false;
  szene = neu; document.body.dataset.szene = neu;
  for (const s of ["raum", "buch", "bilder", "texte"]) $("#s-" + s).hidden = s !== neu;
  document.querySelectorAll<HTMLElement>("[data-nav]").forEach((a) => a.dataset.nav === neu ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  if (neu === "buch") buch.betreten();
  return true;
}
function weg() {
  const [ziel, zusatz] = decodeURIComponent(location.hash.slice(1)).split("/");
  if (ziel !== "schild") zettelZu();
  const i = ORTE.indexOf(ziel);
  if (i >= 0) { const frisch = wechsel("bilder"); if (frisch || i !== ort) gang.children[i].scrollTop = 0; zeigeOrt(i, !frisch && zusatz !== "nah" && Math.abs(i - ort) <= 1); if (zusatz === "nah") nahAuf(i); else nahZu(); }
  else {
    nahZu();
    wechsel(ziel === "buch" || ziel === "texte" ? ziel : "raum");
    if (ziel === "buch" && zusatz) buch.springe(+zusatz);
    if (ziel === "schild") zettelAuf(`<h2 id="zettel-titel" class="nur-vorlesen">Das Schild am Eingang</h2><div class="schilder"><img src="bilder/schild-vorn.webp" alt="Handgeschriebenes Schild. ${SCHILD.vorn} Was ist Zeit?"><img src="bilder/schild-hinten.webp" alt="Rückseite. Chronos misst die Zeit, Kairos gibt ihr Bedeutung."></div><p>${SCHILD.vorn}</p><p>Chronos misst die Zeit, Kairos gibt ihr Bedeutung.</p>`, "schild-zettel");
  }
  document.body.classList.toggle("hell", szene === "bilder" && !!BILDER[ort]?.hell);
  if (szene === "raum" && ziel !== "schild") rundgang.begruessen();
}

const rundgang = new Rundgang({
  geheZu: (h) => { if (location.hash.slice(1) !== h) history.replaceState(null, "", "#" + h); if (szene !== (ORTE.includes(h) ? "bilder" : h)) weg(); },
  hoeren: klangAuf, klingt: tonLaeuft, ruhig,
  imRaum: () => szene === "raum" && zettel.hidden && !raum.classList.contains("heran"),
});
const wischen = new Wischen(() => szene === "raum" && zettel.hidden && !raum.classList.contains("heran") && !rundgang.offen && !rundgang.wartet && !document.hidden, ruhig);
$("#rundgang-start").addEventListener("click", () => rundgang.start());
addEventListener("hashchange", () => { rundgang.ende(false); weg(); });
addEventListener("keydown", (e) => {
  if ((e.target as HTMLElement).matches?.("textarea,input")) { if (e.key === "Escape") zettelZu(); return; }
  if (e.key === "Escape") { if (!zettel.hidden) zettelZu(); else if (nahOrt >= 0) location.hash = ORTE[nahOrt]; return; }
  if (!zettel.hidden) return;
  const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
  if (!d) return;
  if (nahOrt >= 0) { e.preventDefault(); location.hash = ORTE[(nahOrt + d + ORTE.length) % ORTE.length] + "/nah"; }
  else if (szene === "buch") { e.preventDefault(); d > 0 ? buch.weiter() : buch.zurueck(); }
  else if (szene === "bilder") { e.preventDefault(); gehe(d); }
  else if (szene === "raum" && wischen.gehe(d)) e.preventDefault();
});
// Beim Ziehen mit der Maus soll kein blasses Abbild des Fotos mitwandern
addEventListener("dragstart", (e) => e.preventDefault());
weg();
// Steht der Raum, kommt das Buch leise nach
if (document.readyState === "complete") void holen(); else addEventListener("load", () => void holen());
