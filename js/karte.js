/* Die Karte wird zur Seite (Nils, 01.01.2027): Beim Wechsel von der Startseite zu „100 Rhythmen“ oder zum Jahresweg
   wandert, was auf beiden Seiten gleich ist (Titel, Buch), an seinen neuen Platz, beim Zurückgehen wieder zurück.
   Ergänzt die Seitenübergänge aus css/feinschliff.css. Steht im Kopf beider Seiten ohne „defer“, sonst kommt es zu spät.
   Browser ohne diese Technik wechseln wie bisher. Herausnehmen: die Zeilen mit „karte.js“ löschen. */
(function () {
    var WEGE = {
        '/100-rhythmen/': [
            ['karte-titel', '.home-kurs:has(a[href^="/100-rhythmen/"]) .home-kurs__titel', '#buch-t'],
            ['karte-bild', '.home-kurs:has(a[href^="/100-rhythmen/"]) .buch', '.buecher .deckel']
        ],
        '/mitgliedschaft/': [
            ['karte-titel', '.home-kurs:has(a[href^="/mitgliedschaft/"]) .home-kurs__titel', '.page-hero-photo__content h1']
        ]
    };
    function benennen(uebergang, andereAdresse) {
        if (!uebergang || !andereAdresse) return;
        var hier = location.pathname, dort = new URL(andereAdresse).pathname;
        var aufStart = hier === '/', weg = aufStart ? WEGE[dort] : dort === '/' && WEGE[hier];
        if (!weg) return;
        var benannt = [];
        weg.forEach(function (w) {
            var el = document.querySelector(aufStart ? w[1] : w[2]);
            if (!el) return;
            var r = el.getBoundingClientRect();
            /* nur was wirklich zu sehen ist, sonst flöge etwas von außen herein */
            if (r.bottom < 80 || r.top > innerHeight - 40) return;
            el.style.viewTransitionName = w[0];
            benannt.push(el);
        });
        uebergang.finished.catch(function () {}).then(function () {
            benannt.forEach(function (el) { el.style.viewTransitionName = ''; });
        });
    }
    addEventListener('pageswap', function (e) {
        benennen(e.viewTransition, e.activation && e.activation.entry && e.activation.entry.url);
    });
    addEventListener('pagereveal', function (e) {
        var von = window.navigation && navigation.activation && navigation.activation.from;
        benennen(e.viewTransition, von && von.url);
    });
})();
