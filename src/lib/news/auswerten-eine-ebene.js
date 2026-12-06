// «Auswerten › Analyse: eine Ebene» (Noah «Ja, eine Ebene» 06.12.2026, Design-Analyse «Design-Potenzial», Bereich 5)
export default {
  title: 'Analyse: one row instead of two',
  lead: 'On Analyse the row of sister pages above the title is gone; the six parts of the analysis are the only row, right under the title.',
  points: [
    { text: 'The second row of sister pages (Verlauf, Form und Erholung …) above the title is gone; a quiet link «Verlauf» leads back to them', go: { href: '#/auswerten/analyse', where: 'Analyse: the small link above the title.' } },
    { text: 'The six parts (Übersicht, Eigenes Diagramm, Vergleiche …) stand right under the title, the card «Daten aus / Zeitraum» follows below them', go: { href: '#/auswerten/analyse', where: 'Analyse: the row of parts under the title.' } },
  ],
  small: [],
  test: [
    'Open Analyse (Auswerten › Verlauf › Analyse): above the title is only the small link «Verlauf», no row of chips; under the title stand the six parts.',
    'Tap «Verlauf» above the title: the page Verlauf opens with the row of its pages.',
    'Tap a part, for example «Vergleiche»: it opens at once; under the row of parts stands the card for sources and period where the part needs it.',
  ],
  since: [],
  ohneBild: 'The change is one row less and a changed order on one page; no single place lights up. Noah gets before and after pictures in the project chat.',
  de: {
    'Analyse: one row instead of two': 'Analyse: eine Reihe statt zwei',
    'On Analyse the row of sister pages above the title is gone; the six parts of the analysis are the only row, right under the title.': 'Auf der Analyse ist die Reihe der Schwesterseiten über dem Titel weg; die sechs Teile der Analyse sind die einzige Reihe, gleich unter dem Titel.',
    'The second row of sister pages (Verlauf, Form und Erholung …) above the title is gone; a quiet link «Verlauf» leads back to them': 'Die zweite Reihe der Schwesterseiten (Verlauf, Form und Erholung …) über dem Titel ist weg; ein stiller Link «Verlauf» führt zu ihnen zurück',
    'Analyse: the small link above the title.': 'Analyse: der kleine Link über dem Titel.',
    'The six parts (Übersicht, Eigenes Diagramm, Vergleiche …) stand right under the title, the card «Daten aus / Zeitraum» follows below them': 'Die sechs Teile (Übersicht, Eigenes Diagramm, Vergleiche …) stehen gleich unter dem Titel, die Karte «Daten aus / Zeitraum» folgt darunter',
    'Analyse: the row of parts under the title.': 'Analyse: die Reihe der Teile unter dem Titel.',
    'Open Analyse (Auswerten › Verlauf › Analyse): above the title is only the small link «Verlauf», no row of chips; under the title stand the six parts.': 'Öffne Analyse (Auswerten › Verlauf › Analyse): Über dem Titel steht nur der kleine Link «Verlauf», keine Chip-Reihe; unter dem Titel stehen die sechs Teile.',
    'Tap «Verlauf» above the title: the page Verlauf opens with the row of its pages.': 'Tippe über dem Titel auf «Verlauf»: Die Seite Verlauf öffnet sich mit der Reihe ihrer Seiten.',
    'Tap a part, for example «Vergleiche»: it opens at once; under the row of parts stands the card for sources and period where the part needs it.': 'Tippe einen Teil an, zum Beispiel «Vergleiche»: Er öffnet sich sofort; unter der Reihe der Teile steht die Karte für Quellen und Zeitraum, wo der Teil sie braucht.',
  },
};
