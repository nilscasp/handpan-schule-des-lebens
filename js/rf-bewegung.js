/* „Rhythmus Fundament“ · Bewegung (18.12.2026)
   Ohne JavaScript und bei „weniger Bewegung“ steht alles fertig da; erst diese Datei setzt
   die Klasse rf-bewegt an <html> und blendet Folgen ein.
   1. [data-rf-folge]: Zeilen einer Liste kommen nacheinander (Klasse rf-da, je Zeile --i).
   2. [data-rf-kern]: der Kasten „Das eigentliche Problem“ kommt herein und wird warm.
   3. [data-rf-scharnier]: die Linie zwischen „Kennst du das?“ und „Worum geht's?“ zeichnet sich mit dem Scrollen (--p 0–1).
   4. [data-rf-zahl] und [data-rf-euro]: Zahlen zählen einmal hoch, wenn sie ins Bild kommen. */
(function () {
    var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (ruhig.matches || !('IntersectionObserver' in window)) return;
    /* Auch auf /von-anfang-an-handpan-spielen/ (18.12.2026) und /klang-der-elemente/, gleiche data-rf-Attribute; Stufen-Seiten mit der Klasse „sl“ (23.12.2026) */
    var seite = document.getElementById('page-rhythmus-fundament') || document.getElementById('page-von-anfang-an') || document.getElementById('page-klang-der-elemente') || document.querySelector('.sl');
    if (!seite) return;
    document.documentElement.classList.add('rf-bewegt');

    seite.querySelectorAll('[data-rf-folge]').forEach(function (liste) {
        Array.prototype.forEach.call(liste.children, function (li, i) { li.style.setProperty('--i', i); });
    });

    function zaehlen(el) {
        var ziel = parseInt(el.getAttribute('data-rf-zahl') || el.getAttribute('data-rf-euro'), 10);
        var euro = el.hasAttribute('data-rf-euro');
        var fertig = el.innerHTML, t0 = null, dauer = 1200;
        function schritt(t) {
            if (t0 === null) t0 = t;
            var x = Math.min(1, (t - t0) / dauer), w = 1 - Math.pow(1 - x, 3);
            var n = Math.round(ziel * w);
            el.textContent = euro ? n.toLocaleString('de-DE') + '\u00a0€' : String(n);
            if (x < 1) requestAnimationFrame(schritt); else el.innerHTML = fertig;
        }
        requestAnimationFrame(schritt);
    }

    var beob = new IntersectionObserver(function (eintraege) {
        eintraege.forEach(function (e) {
            if (!e.isIntersecting) return;
            var el = e.target;
            beob.unobserve(el);
            if (el.hasAttribute('data-rf-zahl') || el.hasAttribute('data-rf-euro')) {
                setTimeout(function () { zaehlen(el); }, el.hasAttribute('data-rf-euro') ? 700 : 0);
            } else {
                el.classList.add('rf-da');
            }
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    seite.querySelectorAll('[data-rf-folge], [data-rf-kern], [data-rf-zahl], [data-rf-euro]').forEach(function (el) { beob.observe(el); });

    var scharnier = seite.querySelector('[data-rf-scharnier]');
    if (scharnier) {
        var bestellt = false;
        function zeichnen() {
            bestellt = false;
            var h = window.innerHeight, r = scharnier.getBoundingClientRect();
            var p = Math.max(0, Math.min(1, (h * 0.85 - r.top) / (r.height + h * 0.25)));
            scharnier.style.setProperty('--p', p.toFixed(4));
        }
        function bestellen() { if (!bestellt) { bestellt = true; requestAnimationFrame(zeichnen); } }
        window.addEventListener('scroll', bestellen, { passive: true });
        window.addEventListener('resize', bestellen);
        bestellen();
    }
})();
