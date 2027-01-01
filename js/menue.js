/* Handy-Menü (Nils, 01.01.2027), gehört zu css/menue.css: sagt Vorlesehilfen, ob es offen ist,
   und schließt beim Antippen der Seite dahinter oder mit Escape. Geöffnet wird es wie bisher in js/main.js. */
(function () {
    var nav = document.querySelector('body > nav'), menue = document.getElementById('nav-menu');
    var knopf = nav && nav.querySelector('.mobile-menu-toggle');
    if (!menue || !knopf) return;
    var offen = function () { return menue.classList.contains('active'); };
    var melden = function () {
        knopf.setAttribute('aria-expanded', offen() ? 'true' : 'false');
        /* Auf den Sprachseiten bleibt die übersetzte Beschriftung stehen */
        if (document.documentElement.lang.indexOf('de') === 0) knopf.setAttribute('aria-label', offen() ? 'Menü schließen' : 'Menü öffnen');
    };
    knopf.setAttribute('aria-controls', 'nav-menu');
    melden();
    new MutationObserver(melden).observe(menue, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('click', function (e) {
        if (offen() && (e.target === nav || !nav.contains(e.target))) menue.classList.remove('active');
    });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && offen()) { menue.classList.remove('active'); knopf.focus(); }
    });
})();
