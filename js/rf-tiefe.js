/* „Rhythmus Fundament“
   1. Das Video im Rathaus läuft stumm in Schleife, solange es im Fenster ist. „Klang an“ spielt die ganze
      Tonspur des Musikvideos (eigene Datei, 2:08, in Schleife), unabhängig vom kurzen Bildausschnitt.
      Scrollt man weiter, pausiert der Klang und setzt beim nächsten „Klang an“ an derselben Stelle fort.
      Bei „weniger Bewegung“ startet das Bild nicht von selbst, sondern erst mit „Klang an“.
   2. Die Kurve bei „Warum 6,5 Wochen“: setzt --p (0–1, Weg durchs Fenster). Ruhelage steht im CSS. */
(function () {
    var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!('IntersectionObserver' in window)) return;

    /* ---------- 1 · Video und Klang ---------- */
    var film = document.querySelector('#page-rhythmus-fundament .tf-film');
    var klang = document.querySelector('#page-rhythmus-fundament .tf-klang');
    var ton = document.querySelector('#page-rhythmus-fundament .tf-ton');
    if (film && klang && ton) {
        var imBild = false, an = false;
        function los(m) { var p = m.play(); if (p && p.catch) p.catch(function () {}); }
        function lage() {
            if (imBild && (!ruhig.matches || an)) los(film); else film.pause();
            if (an) los(klang); else klang.pause();
        }
        function knopf() {
            ton.setAttribute('aria-pressed', an ? 'true' : 'false');
            ton.querySelector('span').textContent = an ? 'Klang aus' : 'Klang an';
        }
        ton.hidden = false;
        ton.addEventListener('click', function () {
            an = !an;
            if (an) klang.preload = 'auto';
            lage(); knopf();
        });
        new IntersectionObserver(function (e) {
            imBild = e[0].isIntersecting;
            if (imBild) film.preload = 'auto';
            if (!imBild && an) { an = false; knopf(); }   /* Klang pausiert, sobald man weiterscrollt */
            lage();
        }, { rootMargin: '10% 0px' }).observe(film);
        ruhig.addEventListener('change', lage);
    }

    /* ---------- 2 · Kurve ---------- */
    var kurve = document.querySelector('#page-rhythmus-fundament [data-tiefe="kurve"]');
    if (!kurve) return;
    var sichtbar = false, bestellt = false;
    function zeichnen() {
        bestellt = false;
        if (ruhig.matches || !sichtbar) return;
        var h = window.innerHeight, r = kurve.getBoundingClientRect();
        /* 0, wenn die Kurve unten ins Fenster kommt; 1, wenn ihre Unterkante bei drei Vierteln des Fensters steht */
        var p = Math.max(0, Math.min(1, (h - r.top) / (h * 0.25 + r.height)));
        kurve.style.setProperty('--p', p.toFixed(4));
        kurve.classList.toggle('tf-da', p > 0.97);
    }
    function bestellen() { if (!bestellt) { bestellt = true; requestAnimationFrame(zeichnen); } }
    new IntersectionObserver(function (e) {
        sichtbar = e[0].isIntersecting;
        if (sichtbar && !ruhig.matches) kurve.classList.add('tf-aktiv');
        bestellen();
    }, { rootMargin: '15% 0px' }).observe(kurve);
    window.addEventListener('scroll', bestellen, { passive: true });
    window.addEventListener('resize', bestellen);
    ruhig.addEventListener('change', function () {
        kurve.style.removeProperty('--p');
        kurve.classList.toggle('tf-aktiv', !ruhig.matches);
        kurve.classList.remove('tf-da');
        bestellen();
    });
})();
