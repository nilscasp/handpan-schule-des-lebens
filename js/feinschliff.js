/* Feinschliff (Nils, 30.12.2026), gehört zu css/feinschliff.css
   1. Startseite: Neu-Kasten, „Kostenlos“, Fragen und „Über Nils“ kommen beim Scrollen leise nacheinander.
      Ohne Skript und bei „weniger Bewegung“ steht alles sofort da.
   2. Fragen (<details>) öffnen und schließen weich statt mit einem Sprung.
   3. Safari am Handy zeigt den gedrückten Zustand von Knöpfen nur, wenn die Seite auf Berührung hört. */
(function () {
    var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)');
    var WEICH = 'cubic-bezier(.22, .61, .36, 1)';
    if (!Element.prototype.animate) return;

    /* ---------- 1 · Einblenden ---------- */
    var start = document.getElementById('page-home');
    if (start && !ruhig.matches && 'IntersectionObserver' in window) {
        var teile = [].slice.call(start.querySelectorAll(
            '.home-neu__kasten, .home-kurse__titel, .home-kurse__intro, .home-kurse__linie, .home-kurs, ' +
            '.home-fragen__titel, .home-frage, .home-nils__titel, .home-nils__bild, .home-nils__text'
        )).filter(function (el) { return el.getBoundingClientRect().top > window.innerHeight; });
        teile.forEach(function (el) { el.classList.add('fs-wartet'); });

        var zeigen = function (el, i) {
            wache.unobserve(el);
            el.classList.remove('fs-wartet');
            el.animate(
                [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }],
                { duration: 800, delay: i * 90, easing: WEICH, fill: 'backwards' }
            );
        };
        var wache = new IntersectionObserver(function (eintraege) {
            var neu = eintraege.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; });
            if (!neu.length) return;
            neu.forEach(zeigen);
            /* Wer per Sprung weiter unten landet, findet darüber keine leeren Stellen vor */
            teile = teile.filter(function (el) {
                if (!el.classList.contains('fs-wartet')) return false;
                if (el.getBoundingClientRect().bottom > 0) return true;
                wache.unobserve(el);
                el.classList.remove('fs-wartet');
                return false;
            });
        }, { rootMargin: '0px 0px -8% 0px' });
        teile.forEach(function (el) { wache.observe(el); });
    }

    /* ---------- 2 · Fragen ---------- */
    [].forEach.call(document.querySelectorAll('details.home-frage, details.ms-faq'), function (frage) {
        var zeile = frage.querySelector('summary');
        var lauf = null;
        if (!zeile) return;

        zeile.addEventListener('keydown', function () { frage.classList.remove('fs-getippt'); });
        zeile.addEventListener('click', function (e) {
            /* Der Rahmen um die Frage ist für die Tastatur da, nicht für Finger und Maus (detail 0 = Tastatur) */
            frage.classList.toggle('fs-getippt', e.detail > 0);
            if (ruhig.matches) return;
            e.preventDefault();
            var auf = !frage.open || frage.classList.contains('fs-schliesst');
            var von = frage.offsetHeight;
            if (lauf) { lauf.onfinish = null; lauf.cancel(); }

            frage.classList.remove('fs-laeuft');
            frage.open = auf;
            var bis = frage.offsetHeight;
            frage.open = true;

            frage.classList.add('fs-laeuft');
            frage.classList.toggle('fs-schliesst', !auf);
            var dauer = Math.max(260, Math.min(480, 220 + Math.abs(bis - von) * 1.2));
            lauf = frage.animate([{ height: von + 'px' }, { height: bis + 'px' }], { duration: dauer, easing: WEICH });
            [].forEach.call(frage.children, function (teil) {
                if (teil === zeile) return;
                teil.animate({ opacity: auf ? [0, 1] : [1, 0] }, { duration: dauer, easing: 'ease', fill: auf ? 'none' : 'forwards' });
            });
            lauf.onfinish = function () {
                lauf = null;
                if (!auf) frage.open = false;
                frage.classList.remove('fs-laeuft', 'fs-schliesst');
                [].forEach.call(frage.children, function (teil) {
                    teil.getAnimations().forEach(function (a) { a.cancel(); });
                });
            };
        });
    });

    /* ---------- 3 · Druck am Handy ---------- */
    document.addEventListener('touchstart', function () {}, { passive: true });
})();
