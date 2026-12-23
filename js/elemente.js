/* „Klang der Elemente“ · Tuschezeichnungen zeichnen sich, sobald sie ins Bild kommen.
   Ohne JavaScript und bei „weniger Bewegung“ bleiben die fertigen Bilder stehen. */
(function () {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window) || !window.fetch) return;
    /* Beobachtet wird der Rahmen, nicht die Zeichnung: eine mit clip-path verdeckte Zeichnung gilt dem Browser als unsichtbar. */
    var zeigen = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
            if (!e.isIntersecting) return;
            zeigen.unobserve(e.target);
            e.target.querySelectorAll('.kde-tusche').forEach(function (t) { t.classList.add('kde-da'); });
        });
    }, { threshold: 0.25 });
    var laden = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
            if (!e.isIntersecting) return;
            var img = e.target; laden.unobserve(img);
            fetch(img.getAttribute('src')).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
                var svg = new DOMParser().parseFromString(t, 'image/svg+xml').documentElement;
                if (svg.nodeName !== 'svg') return;
                svg = document.importNode(svg, true);
                svg.setAttribute('class', img.className);
                if (img.alt) { svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', img.alt); } else svg.setAttribute('aria-hidden', 'true');
                var teile = svg.querySelectorAll('.zug, .schirm, .blatt, .tupf'), n = teile.length, spanne = Math.min(1800, 250 + n * 60);
                teile.forEach(function (el, i) { el.style.setProperty('--z', Math.round(i / n * spanne)); if (el.hasAttribute('opacity')) el.style.setProperty('--o', el.getAttribute('opacity')); });
                img.replaceWith(svg); zeigen.observe(svg.parentElement);
            }).catch(function () {});
        });
    }, { rootMargin: '500px 0px' });
    document.documentElement.classList.add('kde-bewegt');
    document.querySelectorAll('img[data-wisch]').forEach(function (i) { zeigen.observe(i.parentElement); });
    document.querySelectorAll('img[data-tusche]').forEach(function (i) { laden.observe(i); });
})();
