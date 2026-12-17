/* „Rhythmus Fundament“
   1. Das Video im Rathaus läuft stumm in Schleife, solange es im Fenster ist. „Klang an“ schaltet den Ton zu.
      Bei „weniger Bewegung“ startet es nicht von selbst; dann startet es erst mit „Klang an“.
   2. Die Kurve bei „Warum 6,5 Wochen“: setzt --p (0–1, Weg durchs Fenster). Ruhelage steht im CSS. */
(function () {
    var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!('IntersectionObserver' in window)) return;

    /* ---------- 1 · Video ---------- */
    var film = document.querySelector('#page-rhythmus-fundament .tf-film');
    var ton = document.querySelector('#page-rhythmus-fundament .tf-ton');
    if (film && ton) {
        var imBild = false;
        function spielen() { var p = film.play(); if (p && p.catch) p.catch(function () {}); }
        function lage() {
            if (imBild && (!ruhig.matches || !film.muted)) spielen(); else film.pause();
        }
        function knopf() {
            var an = !film.muted;
            ton.setAttribute('aria-pressed', an ? 'true' : 'false');
            ton.querySelector('span').textContent = an ? 'Klang aus' : 'Klang an';
        }
        ton.hidden = false;
        ton.addEventListener('click', function () {
            film.muted = !film.muted;
            if (!film.muted) { film.preload = 'auto'; spielen(); } else lage();
            knopf();
        });
        new IntersectionObserver(function (e) {
            imBild = e[0].isIntersecting;
            if (imBild) film.preload = 'auto';
            if (!imBild && !film.muted) { film.muted = true; knopf(); }   /* Ton aus, sobald man weiterscrollt */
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
