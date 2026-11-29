// Cal.com-Buchungskalender, eingebettet (ersetzt TidyCal, 29.11.2026).
// Jedes Element mit class="cal-embed" und data-cal-link="handpanschule/<termin>"
// bekommt den Inline-Kalender. Loader nach dem offiziellen Cal.com-Einbettungscode.
(function (C, A, L) {
  let p = function (a, ar) { a.q.push(ar); };
  let d = C.document;
  C.Cal = C.Cal || function () {
    let cal = C.Cal; let ar = arguments;
    if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; }
    if (ar[0] === L) {
      const api = function () { p(api, arguments); };
      const namespace = ar[1];
      api.q = api.q || [];
      if (typeof namespace === "string") { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ["initNamespace", namespace]); }
      else p(cal, ar);
      return;
    }
    p(cal, ar);
  };
})(window, "https://app.cal.com/embed/embed.js", "init");

(function () {
  function start() {
    document.querySelectorAll(".cal-embed[data-cal-link]").forEach(function (el, i) {
      const link = el.getAttribute("data-cal-link");
      const ns = "kal" + i;
      if (!el.id) el.id = "cal-embed-" + i;
      Cal("init", ns, { origin: "https://app.cal.com" });
      Cal.ns[ns]("inline", {
        elementOrSelector: "#" + el.id,
        config: { layout: "month_view", useSlotsViewOnSmallScreen: "true", theme: "dark" },
        calLink: link,
      });
      Cal.ns[ns]("ui", { hideEventTypeDetails: false, layout: "month_view", theme: "dark" });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
