// «Widersprüche-Jagd» Runde 1 (Noah 27.12.2026 «prompt, der die ganze live seite auf widersprüche und fehler prüft und diese behebt», Touren und Rennen zuerst «b»)
export default {
  title: 'Two contradictions on tour pages fixed',
  lead: 'Looking at a debrief no longer answers «Did you ride?» for you, and a planned tour no longer shows a dot of another ride as its own.',
  points: [
    {
      text: 'A tour whose date has passed keeps asking «Did you ride?» until you answer, also after you only opened its debrief; before, the tour counted as completed by itself',
      go: { href: '#/trips' },
    },
    {
      text: 'The chart of resting heart rate and NP on a tour without a ride of its own no longer marks the first dot of another ride as if it were this tour',
      go: { href: '#/trips' },
    },
  ],
  small: [{ box: 'new', text: 'The diary draft of a debrief is saved as soon as you write or tap something, not when the page opens' }],
  test: [
    'Open Tours, pick a tour whose date has passed and that still asks «Did you ride?», and tap «Continue to Debrief». Go back: the tour still asks.',
    'Open the page of a planned tour, tab «Values»: the chart shows no highlighted dot and no date of another ride.',
  ],
  since: [],
  de: {
    'Two contradictions on tour pages fixed': 'Zwei Widersprüche auf Tour-Seiten behoben',
    'Looking at a debrief no longer answers «Did you ride?» for you, and a planned tour no longer shows a dot of another ride as its own.': 'Wer einen Rückblick nur ansieht, beantwortet «Bist du gefahren?» nicht mehr aus Versehen, und eine geplante Tour zeigt keinen Punkt einer anderen Fahrt mehr als ihren eigenen.',
    'A tour whose date has passed keeps asking «Did you ride?» until you answer, also after you only opened its debrief; before, the tour counted as completed by itself': 'Eine Tour mit vergangenem Datum fragt weiter «Bist du gefahren?», bis du antwortest, auch wenn du nur ihren Rückblick geöffnet hast; vorher zählte sie dann von selbst als abgeschlossen',
    'The chart of resting heart rate and NP on a tour without a ride of its own no longer marks the first dot of another ride as if it were this tour': 'Das Diagramm von Ruhepuls und NP einer Tour ohne eigene Fahrt hebt nicht mehr den ersten Punkt einer anderen Fahrt hervor, als wäre es diese Tour',
    'The diary draft of a debrief is saved as soon as you write or tap something, not when the page opens': 'Der Tagebuch-Entwurf eines Rückblicks wird gespeichert, sobald du etwas schreibst oder antippst, nicht schon beim Öffnen der Seite',
    'Open Tours, pick a tour whose date has passed and that still asks «Did you ride?», and tap «Continue to Debrief». Go back: the tour still asks.': 'Öffne Touren, wähle eine Tour mit vergangenem Datum, die noch fragt «Bist du gefahren?», und tippe auf «Weiter zum Rückblick». Geh zurück: Die Tour fragt immer noch.',
    'Open the page of a planned tour, tab «Values»: the chart shows no highlighted dot and no date of another ride.': 'Öffne die Seite einer geplanten Tour, Reiter «Werte»: Das Diagramm zeigt keinen hervorgehobenen Punkt und kein Datum einer anderen Fahrt.',
  },
};
