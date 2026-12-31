// Alle Texte der Ausstellung im Wortlaut der Künstlerin.
// Quellen: Gedicht (Erdenzeit.docx), Entstehungstext (PDF), Handschriften im Buch, Schild am Eingang.

export const REFRAIN = [
  "Die Erde fragt nicht, sie trägt uns.",
  "Die Erde ist unsere Mitte, unsere Stabilität.",
  "Und dennoch ist sie vergänglich.",
];

export interface Bild {
  id: string;
  titel: string;
  farbe: string; // Satz aus „Die künstlerische Vorgehensweise“
  strophe: string;
  grund: string; // Wandfarbe hinter dem Bild
  hell?: boolean;
  hoehe: number; // Höhe / Breite des Fotos
  linie: number; // Lage der Goldlinie, von oben (0–1)
}

export const BILDER: Bild[] = [
  {
    id: "urknall", titel: "Urknall", farbe: "Schwarz für den Urknall",
    strophe: "Entstanden aus dem ersten Ton. Urknall - Verdichtung – Sternenstaub, in dunklem Raum. Beginn der messbaren Erdenzeit.",
    grund: "#0b0a0d", hoehe: 2.068, linie: 0.945,
  },
  {
    id: "junge-erde", titel: "Die glühende junge Erde", farbe: "Rot für die junge Erde und die Vulkane",
    strophe: "Glühender Magmaball im wirren Chaos. Loderndes Feuer ringt um Form. Erstarrendes Magma in glühender Hitze, sich zu festem Boden formt.",
    grund: "#2b0906", hoehe: 2.043, linie: 0.945,
  },
  {
    id: "wasser", titel: "Wasser", farbe: "Blau für Wasser",
    strophe: "Die Strömung der Ur-Ozeane bringt Abkühlung. Tiefes Blau hüllt alles ein. Ein stabiles Fundament ruht unter den Wogen, bereit für den allerersten Funken Leben.",
    grund: "#061c3a", hoehe: 2.027, linie: 0.945,
  },
  {
    id: "pflanzenwelt", titel: "Pflanzenwelt", farbe: "Grün für die Pflanzenwelt",
    strophe: "Der graue Staub erwacht zu wilder Vielfalt. Wachstum vermehrt organische Formen, Wurzeln verankern den grünen Überfluss. Leben und Fülle entfalten sich. Explosion des Lebens.",
    grund: "#0d2a12", hoehe: 2.023, linie: 0.945,
  },
  {
    id: "urban", titel: "Das urbane Zeitalter des Menschen", farbe: "Bunt für die urbane Gegenwart",
    strophe: "Die Erde trägt uns – wir treten sie! Wir gießen Zivilisation in Raster, nehmen mehr, als wir brauchen. Das Fundament wird brüchig, die Wurzeln verlieren den Halt. Fragmentiertes Licht in buntem Chaos der Gegenwart. Die Erde gibt uns trotzdem Halt.",
    grund: "#d8cda9", hell: true, hoehe: 2.034, linie: 0.935,
  },
  {
    id: "stille", titel: "Die kosmische Stille", farbe: "Weiß für die kosmische Stille",
    strophe: "Die Erde fragt nicht, wer wir sind. Sie trägt uns, bleibt Boden unter unseren Füßen, bis zum letzten Tag. In gleißendem weißen Licht, Expansion zur kosmischen Stille, wird die Erde zu dem Sternenstaub, mit dem alles begann.",
    grund: "#f0ece3", hell: true, hoehe: 2.004, linie: 0.935,
  },
];

export const SCHLUSS = ["Vergänglich – Was ist Zeit?", "Was ist Zeit? – Vergänglich"];

// Die Fragen, die die Künstlerin im Buch stellt
export const FRAGEN = [
  "Was ist Zeit?",
  "Ist die Zeit eine Linie? Ist die Zeit ein Kreis?",
  "Gibt es einen Anfang? Gibt es ein Ende?",
  "Hört etwas jemals wirklich auf?",
  "Woran wirst du dich erinnern?",
];

export const HAND = {
  vorn: "Erdenzeit\nEine philosophische Reise durch die Zeit",
  hinten: "Aion: Die Zeit ist eine Spirale, alles findet gleichzeitig statt.",
  klappeninnen: "Was ist Zeit?\n\nIst die Zeit eine Linie?\nIst die Zeit ein Kreis?\nGibt es einen Anfang?\nGibt es ein Ende?\n\nHört etwas jemals wirklich auf?",
  chronos: "Chronos schaut auf seine Uhr:\nAlso technisch betrachtet endet es in fünf Milliarden Jahren.",
  kairos: "Kairos grinst:\nVielleicht.\nVielleicht auch nicht.\n\nAion:\nIch sehe nur Übergänge!",
  karte1: "Die Erde fragt nicht, sie trägt uns.\nSie ist unsere Mitte unsere Stabilität.\nUnd dennoch ist sie vergänglich.",
  karte2: "Vergänglich –\nWas ist Zeit?\n\nWas ist Zeit? –\nVergänglich",
  aion: "Ihr Menschen seid wirklich seltsam.\n\nIhr zählt die Stunden.\nIhr messt die Jahre.\nIhr baut Kalender und Uhren.\n\nUnd doch erinnert ihr euch nicht an die Jahre.\nIhr erinnert euch an Momente.\n\n∞ Aion",
  wolke: "Zeit\nZeit · Anfang · Ende",
  mini: "Woran wirst du dich erinnern?",
};

export const SCHILD = {
  vorn: "Eine Geschichte, die vor 13,8 Mrd. Jahren begann, durch Feuer, Wasser, Leben und Gegenwart führte und in ca. 5 Mrd. Jahren in kosmischer Stille endet.",
  einladung: "Keine Angst, ich bin Kunst zum Anfassen. Es gibt viel zu entdecken.",
};

// Entstehungstext. „- “ = Aufzählung, „# “ = Überschrift. Die Blöcke entsprechen den Heftseiten.
export const ENTSTEHUNG: string[][] = [
  [
    "# Erdenzeit – Gedanken zur Entstehung der Serie",
    "Die Serie „Erdenzeit“ entstand aus dem Ausstellungsthema Zeit.",
    "Ausgangspunkt war die Idee, die Geschichte der Erde nicht wissenschaftlich oder dokumentarisch darzustellen, sondern in Form markanter Wendepunkte sichtbar zu machen. Aus einer ersten Überlegung, die Erdzeitalter auf einem Paravent darzustellen, entwickelte sich schließlich eine Serie aus sechs Leinwänden sowie einer siebten, ergänzenden Text- und Klangtafel.",
    "Die sechs Bilder zeigen keine vollständige Erdgeschichte, sondern ausgewählte Epochen:",
    "- Urknall", "- die glühende junge Erde", "- Wasser", "- Pflanzenwelt", "- das urbane Zeitalter des Menschen", "- die kosmische Stille",
    "Die Serie beginnt vor etwa 13,8 Milliarden Jahren und endet rund 5 Milliarden Jahre in der Zukunft.",
    "Von Beginn an war eine Verbindungslinie vorgesehen, die sich durch alle Bilder zieht: Kairos, der griechische Begriff für den bedeutsamen Augenblick, den Moment des Wandels.",
    "Während Chronos die Zeit misst, steht Kairos für den Moment, in dem etwas Neues entsteht.",
  ],
  [
    "# Die künstlerische Vorgehensweise",
    "Jede Epoche wurde zunächst ausschließlich durch ihre charakteristische Form entwickelt.",
    "Diese Formen wurden mit Spachtelmasse aufgebaut, bevor überhaupt Farbe ins Spiel kam.",
    "Erst im zweiten Schritt erhielt jede Epoche ihre eigene Grundfarbe:",
    "- Schwarz für den Urknall", "- Rot für die junge Erde und die Vulkane", "- Blau für Wasser", "- Grün für die Pflanzenwelt", "- Bunt für die urbane Gegenwart", "- Weiß für die kosmische Stille",
    "Wie die Bilder anschließend weitergeführt wurden, war nicht vorgeplant.",
    "Der weitere Weg entstand jeweils während des Arbeitens.",
    "Dabei entwickelten die Bilder häufig eine eigene Dynamik.",
    "Die Pflanzenwelt musste mehrfach überarbeitet werden, bis aus dem Grün tatsächlich der Eindruck von Leben entstand. Erst unzählige kleine Punkte ließen Wachstum und Vielfalt sichtbar werden.",
    "Auch die „Kosmische Stille“ entstand anders als gedacht. Die Strukturen der trocknenden Spachtelmasse bildeten von selbst Oberflächen, die an Sternenstaub erinnerten und zum eigentlichen Charakter des Bildes wurden.",
  ],
  [
    "Immer wieder entstanden während des kreativen Prozesses ungeplante Wendungen, die den ursprünglichen Plan veränderten.",
    "So wurde das Thema Zeit nicht nur dargestellt, sondern während des Arbeitens selbst erlebt.",
    "# Die Goldlinie",
    "Ursprünglich sollte lediglich die Kairoslinie vergoldet werden.",
    "Während der Arbeit entstand jedoch die Idee, stattdessen die Fläche unter der Linie und die Vertiefung der Struktur zu vergolden.",
    "Dadurch veränderte sich die Bedeutung der gesamten Serie.",
    "Das Gold wurde nicht mehr Dekoration, sondern sichtbare Zeit.",
    "Es verbindet alle Epochen miteinander und macht Wandel, Entwicklung und Übergänge sichtbar.",
    "Erst durch diese Vergoldung wurden die einzelnen Bilder zu einer zusammenhängenden Geschichte.",
    "# Der Mensch in der Erdgeschichte",
    "Besonders wichtig war die Entscheidung, das urbane Zeitalter in die Serie aufzunehmen.",
    "Gemessen an den Milliarden Jahren der Erdgeschichte nimmt die Zeit des Menschen nur einen kaum wahrnehmbaren Augenblick ein.",
  ],
  [
    "Gleichzeitig hat der Mensch die Erde innerhalb dieses kurzen Moments tiefgreifend verändert.",
    "Die urbane Epoche steht deshalb bewusst zwischen Pflanzenwelt und kosmischer Stille.",
    "Sie erinnert daran, wie klein der Mensch im Maßstab des Universums ist und wie groß dennoch sein Einfluss geworden ist.",
    "# Die siebte Leinwand",
    "Die siebte Leinwand fasst die Gedanken der Serie zusammen.",
    "Sechs Textstrophen bilden einen Ring. Im Zentrum befindet sich ein QR-Code, der zu einer gesprochenen und mit Handpan vertonten Fassung des Textes führt.",
    "Während der Arbeit erhielt diese Leinwand eine zusätzliche Bedeutungsebene.",
    "Zahnräder aus einer alten Materialsammlung wurden zum Symbol für Chronos, die messbare Zeit, die wir in Sekunden, Jahren und Kalendern erfassen.",
    "Die goldene Kairoslinie steht für die bedeutsamen Momente und Wendepunkte des Lebens.",
    "Im Verlauf der Arbeit tauchte schließlich noch ein dritter Gedanke auf: Aion, die ewige, kreisförmige Zeit.",
    "Der ringförmige Aufbau der Texttafel verweist auf diesen Gedanken.",
  ],
  [
    "Anfang und Ende verlieren ihre klare Trennung. Die Geschichte der Erde beginnt mit dem Urknall und endet in kosmischer Stille, doch zugleich bleibt die Frage offen, ob nicht bereits ein neuer Anfang im Ende verborgen liegt.",
    "So erzählt die Serie letztlich zwei Geschichten.",
    "Die erste handelt von der Entstehung, Entwicklung und Vergänglichkeit der Erde.",
    "Die zweite handelt von unserem Verständnis von Zeit:",
    "Chronos misst die Zeit.", "Kairos gibt ihr Bedeutung.", "Aion erinnert daran, dass vielleicht alles Teil eines größeren Kreises ist",
  ],
];
