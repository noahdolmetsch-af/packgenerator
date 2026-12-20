// «Aus Vorlage» auf der Tour-Seite (Noah «Ja, so umsetzen» 19.12.2026, Packvorlagen auffindbar)
export default {
  title: 'A trip shows its template',
  lead: 'A trip made from a template now says so, and what you changed on the list goes back into the template with one tap.',
  points: [
    { text: 'The field «From template» leads straight to that template', go: { href: '#/pack', where: 'Shows on a trip made from a template: the field next to the weather.' } },
    { text: 'When your list differs from the template, one line says how many changes there are; «Save in the template» updates it or saves a new one', go: null },
  ],
  test: [
    'Open a trip that was made from a template: the field under the weather says «From template» with its name; a tap opens the template.',
    'Add an item to the list or take one out: a line «1 change against …» appears. Tap «Save in the template» and choose «Update».',
  ],
  since: [],
  de: {
    'A trip shows its template': 'Eine Tour zeigt ihre Vorlage',
    'A trip made from a template now says so, and what you changed on the list goes back into the template with one tap.': 'Eine Tour aus einer Vorlage sagt das jetzt, und was du an der Liste geändert hast, geht mit einem Tipp in die Vorlage zurück.',
    'The field «From template» leads straight to that template': 'Das Feld «Aus Vorlage» führt direkt zu dieser Vorlage',
    'When your list differs from the template, one line says how many changes there are; «Save in the template» updates it or saves a new one': 'Weicht deine Liste von der Vorlage ab, sagt eine Zeile, wie viele Änderungen es sind; «In die Vorlage» aktualisiert sie oder speichert eine neue',
    'Open a trip that was made from a template: the field under the weather says «From template» with its name; a tap opens the template.': 'Öffne eine Tour, die aus einer Vorlage stammt: Das Feld neben dem Wetter sagt «Aus Vorlage» mit ihrem Namen; ein Tipp öffnet die Vorlage.',
    'Add an item to the list or take one out: a line «1 change against …» appears. Tap «Save in the template» and choose «Update».': 'Nimm ein Teil dazu oder heraus: Eine Zeile «1 Änderung gegenüber …» erscheint. Tippe auf «In die Vorlage» und wähle «Aktualisieren».',
    'Shows on a trip made from a template: the field next to the weather.': 'Erscheint auf einer Tour aus einer Vorlage: das Feld neben dem Wetter.',
  },
};
