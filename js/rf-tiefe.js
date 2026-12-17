/* „Rhythmus Fundament“: setzt für die Kurve und „Warum ich das mache“ --p (0–1, Weg durchs Fenster)
   und mit echter Maus --mx/--my (−1 bis 1). Kein Festhalten, kein Eingriff ins Scrollen.
   Bei „weniger Bewegung“ tut das Skript nichts: Die Ruhelage steht im CSS. */
(function () {
    var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)');
    var szenen = [].slice.call(document.querySelectorAll('#page-rhythmus-fundament [data-tiefe]'));
    if (!szenen.length || !('IntersectionObserver' in window)) return;
    var maus = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var sichtbar = new Set(), bestellt = false, ziel = { x: 0, y: 0 }, ist = { x: 0, y: 0 };

    function zeichnen() {
        bestellt = false;
        if (ruhig.matches) return;
        var h = window.innerHeight;
        ist.x += (ziel.x - ist.x) * 0.08; ist.y += (ziel.y - ist.y) * 0.08;
        var masse = [];
        sichtbar.forEach(function (s) { masse.push([s, s.getBoundingClientRect()]); });
        masse.forEach(function (m) {
            var s = m[0], r = m[1], p;
            if (s.dataset.tiefe === 'kurve') {
                /* 0, wenn die Kurve unten ins Fenster kommt; 1, wenn ihre Unterkante bei drei Vierteln des Fensters steht */
                p = Math.max(0, Math.min(1, (h - r.top) / (h * 0.25 + r.height)));
                s.style.setProperty('--p', p.toFixed(4));
                s.classList.toggle('tf-da', p > 0.97);
                return;
            }
            /* 0, wenn die Szene unten ins Fenster kommt; 1, sobald ihre Mitte kurz über der Fenstermitte steht */
            p = Math.max(0, Math.min(1, (h - r.top) / (h * 0.55 + r.height * 0.5)));
            s.style.setProperty('--p', (1 - Math.pow(1 - p, 2)).toFixed(4));
            if (maus) { s.style.setProperty('--mx', ist.x.toFixed(3)); s.style.setProperty('--my', ist.y.toFixed(3)); }
        });
        if (maus && Math.abs(ziel.x - ist.x) + Math.abs(ziel.y - ist.y) > 0.004) bestellen();
    }
    function bestellen() { if (!bestellt) { bestellt = true; requestAnimationFrame(zeichnen); } }

    var wache = new IntersectionObserver(function (e) {
        e.forEach(function (x) {
            if (x.isIntersecting) sichtbar.add(x.target); else sichtbar.delete(x.target);
            x.target.classList.toggle('tf-aktiv', !ruhig.matches && (x.isIntersecting || x.target.dataset.tiefe === 'kurve'));
        });
        bestellen();
    }, { rootMargin: '15% 0px' });
    szenen.forEach(function (s) { wache.observe(s); });

    window.addEventListener('scroll', bestellen, { passive: true });
    window.addEventListener('resize', bestellen);
    if (maus) window.addEventListener('pointermove', function (e) {
        ziel.x = e.clientX / window.innerWidth * 2 - 1; ziel.y = e.clientY / window.innerHeight * 2 - 1; bestellen();
    }, { passive: true });
    ruhig.addEventListener('change', function () {
        szenen.forEach(function (s) { ['--p', '--mx', '--my'].forEach(function (v) { s.style.removeProperty(v); }); if (ruhig.matches) s.classList.remove('tf-aktiv', 'tf-da'); });
        bestellen();
    });
})();
