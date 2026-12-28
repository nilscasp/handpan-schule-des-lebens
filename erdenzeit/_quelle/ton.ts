/** Mitlaufender Player. Die Datei steht nur an einer Stelle: data-ton am <html>, z. B. "klang/erdenzeit.m4a". */
const leiste = document.querySelector<HTMLElement>("#ton")!;
const zeit = (s: number) => (isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "–:–");
let ton: HTMLAudioElement | null = null;

export const tonDatei = () => document.documentElement.dataset.ton ?? "";
export const tonLaeuft = () => !!ton;

export function tonZu() {
  if (!ton) return;
  const alt = ton; ton = null;
  alt.pause(); alt.removeAttribute("src"); alt.load();
  leiste.hidden = true; leiste.innerHTML = "";
  document.body.classList.remove("mit-ton");
}

/** Startet oder setzt fort. `fehlt` wird gerufen, wenn sich die Datei nicht abspielen lässt. */
export function tonAuf(fehlt: () => void) {
  if (ton) { void ton.play().catch(() => {}); return; }
  const a = new Audio(); ton = a; a.preload = "auto"; a.src = tonDatei();
  leiste.innerHTML = `<button type="button" class="rund" data-ton-tu="spiel"></button><span class="ton-titel">Erdenzeit, gesprochen</span>
    <input type="range" min="0" max="1000" value="0" step="1" aria-label="Stelle in der Geschichte"><span class="ton-zeit"></span>
    <button type="button" class="ton-zu" data-ton-tu="zu" aria-label="Geschichte beenden">×</button>`;
  leiste.hidden = false; document.body.classList.add("mit-ton");
  const spiel = leiste.querySelector<HTMLButtonElement>("[data-ton-tu=spiel]")!, regler = leiste.querySelector("input")!, uhr = leiste.querySelector<HTMLElement>(".ton-zeit")!;
  const uhrText = uhr.appendChild(document.createTextNode(""));
  let zieht = false, stand: boolean | null = null;
  const zeigen = () => {
    if (ton !== a) return;
    // Nur schreiben, was sich ändert: ständige Umbauten können in Safari einen Tipp verschlucken
    if (stand !== a.paused) {
      stand = a.paused;
      spiel.innerHTML = `<i class="${stand ? "z-spiel" : "z-pause"}"></i>`;
      spiel.setAttribute("aria-label", stand ? "Weiter anhören" : "Pause");
    }
    const d = a.duration || 0, t = zieht ? (+regler.value / 1000) * d : a.currentTime;
    if (!zieht) regler.value = String(d ? Math.round((1000 * t) / d) : 0);
    regler.style.setProperty("--p", +regler.value / 10 + "%");
    regler.setAttribute("aria-valuetext", `${zeit(t)} von ${zeit(d || NaN)}`);
    const neu = `${zeit(t)} / ${zeit(d || NaN)}`;
    if (uhrText.data !== neu) uhrText.data = neu; // Textknoten behalten, siehe oben
  };
  for (const e of ["play", "pause", "timeupdate", "loadedmetadata", "ended"]) a.addEventListener(e, zeigen);
  a.addEventListener("error", () => { if (ton === a) { tonZu(); fehlt(); } });
  regler.addEventListener("input", () => { zieht = true; zeigen(); });
  regler.addEventListener("change", () => { if (a.duration) a.currentTime = (+regler.value / 1000) * a.duration; zieht = false; zeigen(); });
  spiel.addEventListener("click", () => { if (a.paused) void a.play().catch(() => {}); else a.pause(); });
  leiste.querySelector("[data-ton-tu=zu]")!.addEventListener("click", tonZu);
  if ("mediaSession" in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({ title: "Erdenzeit", album: "Ausstellung der Handpan Schule des Lebens", artwork: [{ src: new URL("bilder/urknall-klein.webp", document.baseURI).href, type: "image/webp" }] });
  }
  zeigen(); void a.play().catch(() => {});
}
