// «Knöpfe in Was ist neu» (Noah 19.12.2026 «Button funktioniert nicht. Bitte alle release notes buttons prüfen»): «Ausprobieren» und «Zeig mir» gibt es nur noch, wenn sie wirklich zu einer Stelle führen
// Der Titel nennt «Was ist neu» nicht: eine h2 mit dem Namen der Seite macht die Überschrift der Seite doppelt (update-doku.spec).
export default {
  title: 'Update buttons that really work',
  lead: '«Try it» and «Show me» now show only when the update has a place to lead to, and almost every older update now leads to its page.',
  points: [
    { text: '«Try it» on the newest update, «Show me» in the update window and «Try it» on Today lead to the new place, or are not shown when there is none', go: { href: '#/me/news', where: 'Me › What is new: «Try it» stands under the newest update, only when it has a place to lead to.' } },
    { text: 'The updates about packing templates lead to Trips and say where the template button stands', go: { href: '#/trips', where: 'Trips › the packing page of a planned bike trip: open «Ready to go?», «Save as template» stands at the end of the card.' } },
    { text: 'Every update leads to its page; after the tap a line says «New here: …»', go: { href: '#/me/news', where: 'Me › What is new: tap «Try it» under an update, the page opens and the line says what is new there.' } },
  ],
  test: [
    'Open Me › What is new: under the newest update «Try it» appears only if the update has a place; tap it and the app opens that place.',
    'Tap «How to test it» under the newest update: the steps open further down the page.',
    'Open Me › What is new › All versions, open an older update and tap one of its lines: the page opens and the line «New here: …» shows.',
    'After the next update, in the window «New since your last visit», «Show me» stands only at news that have a place.',
  ],
  since: [],
  de: {
    'Update buttons that really work': 'Knöpfe bei Neuigkeiten, die wirklich funktionieren',
    '«Try it» and «Show me» now show only when the update has a place to lead to, and almost every older update now leads to its page.': '«Ausprobieren» und «Zeig mir» erscheinen jetzt nur noch, wenn die Neuigkeit eine Stelle hat, zu der sie führen; fast alle älteren Neuigkeiten führen jetzt auf ihre Seite.',
    '«Try it» on the newest update, «Show me» in the update window and «Try it» on Today lead to the new place, or are not shown when there is none': '«Ausprobieren» bei der neuesten Neuigkeit, «Zeig mir» im Update-Fenster und «Ausprobieren» auf Heute führen zur neuen Stelle oder fehlen, wenn es keine gibt',
    'The updates about packing templates lead to Trips and say where the template button stands': 'Die Neuigkeiten zu Packvorlagen führen zu Touren und sagen, wo der Vorlagen-Knopf steht',
    'Me › What is new: «Try it» stands under the newest update, only when it has a place to lead to.': 'Ich › Was ist neu: «Ausprobieren» steht unter der neuesten Neuigkeit, nur wenn sie eine Stelle hat, zu der sie führt.',
    'Trips › the packing page of a planned bike trip: open «Ready to go?», «Save as template» stands at the end of the card.': 'Touren › die Packseite einer geplanten Velotour: Klappe «Bereit zur Abfahrt?» auf, «Als Vorlage speichern» steht am Ende der Karte.',
    'Open Me › What is new: under the newest update «Try it» appears only if the update has a place; tap it and the app opens that place.': 'Öffne Ich › Was ist neu: Unter der neuesten Neuigkeit erscheint «Ausprobieren» nur, wenn sie eine Stelle hat; tippe darauf, und die App öffnet diese Stelle.',
    'Tap «How to test it» under the newest update: the steps open further down the page.': 'Tippe unter der neuesten Neuigkeit auf «So testest du es»: Die Schritte klappen weiter unten auf der Seite auf.',
    'After the next update, in the window «New since your last visit», «Show me» stands only at news that have a place.': 'Nach dem nächsten Update steht im Fenster «Neu seit deinem letzten Besuch» «Zeig mir» nur bei Neuigkeiten mit einer Stelle.',
    'Every update leads to its page; after the tap a line says «New here: …»': 'Jede Neuigkeit führt auf ihre Seite; nach dem Tippen sagt eine Zeile «Neu hier: …»',
    'Me › What is new: tap «Try it» under an update, the page opens and the line says what is new there.': 'Ich › Was ist neu: Tippe unter einer Neuigkeit auf «Ausprobieren», die Seite öffnet sich und die Zeile sagt, was dort neu ist.',
    'Open Me › What is new › All versions, open an older update and tap one of its lines: the page opens and the line «New here: …» shows.': 'Öffne Ich › Was ist neu › Alle Versionen, klappe eine ältere Neuigkeit auf und tippe eine ihrer Zeilen an: Die Seite öffnet sich und die Zeile «Neu hier: …» erscheint.',
  },
};
