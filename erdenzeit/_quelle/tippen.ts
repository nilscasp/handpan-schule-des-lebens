/** Safari am Handy verwirft einen Tipp, wenn währenddessen etwas auf der Seite sichtbar wird
 *  (im Buch ständig der Fall). Darum löst ein kurzer Fingertipp den Klick hier selbst aus. */
const TIPPBAR = "a:not([href^=http]),button,.buch"; // Links nach draußen bleiben beim echten Tipp
let start: { x: number; y: number; t: number } | null = null;
document.addEventListener("touchstart", (e) => {
  const f = e.touches[0];
  start = e.touches.length === 1 ? { x: f.clientX, y: f.clientY, t: e.timeStamp } : null;
}, { capture: true, passive: true });
document.addEventListener("touchend", (e) => {
  const s = start, f = e.changedTouches[0], ziel = e.target as HTMLElement; start = null;
  if (!s || !e.cancelable || e.timeStamp - s.t > 500 || Math.hypot(f.clientX - s.x, f.clientY - s.y) > 10) return;
  const knopf = ziel.closest<HTMLElement>(TIPPBAR);
  if (!knopf || knopf.matches(":disabled")) return;
  e.preventDefault(); // sonst käme der Klick ein zweites Mal
  ziel.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window, detail: 1, clientX: f.clientX, clientY: f.clientY }));
}, { capture: true, passive: false });
