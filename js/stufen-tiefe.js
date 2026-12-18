/* Jahresweg, Stufe 1, Stufe 2
   1. Video (Stufe 1 und 2): läuft stumm in Schleife, solange es im Fenster ist. „Klang an“ spielt eine eigene,
      lange Tonspur des Musikvideos in Schleife, unabhängig vom kurzen Bildausschnitt. Der Klang läuft weiter,
      wenn man wegscrollt (nur das Bild hält an); aus nur mit „Klang aus“. Bei „weniger Bewegung“ startet das
      Bild nicht von selbst, sondern erst mit „Klang an“.
   2. Mitlaufende Linien ([data-tiefe]): setzt --p (0–1, Weg durchs Fenster). Bei „Am Ende des Jahres“ leuchten
      die Punkte auf, sobald die Linie sie erreicht. Ruhelage steht im CSS. */
(function () {
    var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!('IntersectionObserver' in window)) return;
    var seite = document.querySelector('.gravur');
    if (!seite) return;

    /* ---------- 1 · Video und Klang ---------- */
    var film = seite.querySelector('.tf-film');
    var klang = seite.querySelector('.tf-klang');
    var ton = seite.querySelector('.tf-ton');
    if (film && klang && ton) {
        var imBild = false, an = false;
        var los = function (m) { var p = m.play(); if (p && p.catch) p.catch(function () {}); };
        var lage = function () {
            if (imBild && (!ruhig.matches || an)) los(film); else film.pause();
            if (an) los(klang); else klang.pause();
        };
        var knopf = function () {
            ton.setAttribute('aria-pressed', an ? 'true' : 'false');
            ton.querySelector('span').textContent = an ? 'Klang aus' : 'Klang an';
        };
        ton.hidden = false;
        ton.addEventListener('click', function () {
            an = !an;
            if (an) klang.preload = 'auto';
            lage(); knopf();
        });
        new IntersectionObserver(function (e) {
            imBild = e[0].isIntersecting;
            if (imBild) film.preload = 'auto';
            lage();
        }, { rootMargin: '10% 0px' }).observe(film);
        ruhig.addEventListener('change', lage);
    }

    /* ---------- 2 · Mitlaufende Linien ---------- */
    var linien = Array.prototype.slice.call(seite.querySelectorAll('[data-tiefe]'));
    if (!linien.length) return;
    var sichtbar = new Map(), bestellt = false;
    function zeichnen() {
        bestellt = false;
        if (ruhig.matches) return;
        var h = window.innerHeight;
        linien.forEach(function (el) {
            if (!sichtbar.get(el)) return;
            var r = el.getBoundingClientRect();
            /* 0, wenn das Element unten ins Fenster kommt; 1, wenn seine Unterkante bei drei Vierteln des Fensters steht */
            var p = Math.max(0, Math.min(1, (h - r.top) / (h * 0.25 + r.height)));
            el.style.setProperty('--p', p.toFixed(4));
            if (el.classList.contains('tf-linie-zu')) {
                var hoehe = r.height || 1;
                Array.prototype.forEach.call(el.children, function (li) {
                    li.classList.toggle('tf-da', (li.offsetTop + 8) / hoehe <= p + 0.001);
                });
            }
        });
    }
    function bestellen() { if (!bestellt) { bestellt = true; requestAnimationFrame(zeichnen); } }
    var beobachter = new IntersectionObserver(function (eintraege) {
        eintraege.forEach(function (e) {
            sichtbar.set(e.target, e.isIntersecting);
            if (e.isIntersecting && !ruhig.matches) e.target.classList.add('tf-aktiv');
        });
        bestellen();
    }, { rootMargin: '15% 0px' });
    linien.forEach(function (el) { beobachter.observe(el); });
    window.addEventListener('scroll', bestellen, { passive: true });
    window.addEventListener('resize', bestellen);
    ruhig.addEventListener('change', function () {
        linien.forEach(function (el) {
            el.style.removeProperty('--p');
            el.classList.toggle('tf-aktiv', !ruhig.matches);
            Array.prototype.forEach.call(el.children, function (li) { li.classList.remove('tf-da'); });
        });
        bestellen();
    });
})();
