// «Auf Kurs?» (Noah 29.11.2026 «1-5a», «2b», «4b»): jedes Ziel sagt in einer ruhigen Zeile, ob du im Plan bist und was noch fehlt; Aufholplan; «Ziel erreicht»
export default {
  title: 'On course?',
  lead: 'Your goals now say in one quiet line whether you are on course and what is still missing.',
  points: [
    { text: 'The challenge «Outdoors» says whether today can still be reached; on Neuland the municipalities show a forecast from your own pace, without a date and without a verdict', go: { href: '#/flow/challenges', steps: [{ sel: '[data-outdoor-kurs], [data-outdoor-start]' }] } },
    { text: 'Your hours goal for the week says what is missing until Sunday; when it is a little behind, the catch-up plan moves missed sessions and adds a few light ones, with Undo', go: { href: '#/flow/training', where: 'Shows in the goal card once you set an hours goal or a weekly plan; «See the catch-up plan» appears when the week is a little behind.' } },
    { text: 'A quiet card «Goal reached» says it, at the goal and on «Done», and offers the next goal', go: { href: '#/flow/training', where: 'Shows when the hours of the week are reached, when a challenge is through, and on the page «Done» after the tick that reached the goal.' } },
  ],
  small: [{ box: 'new', text: 'Never red and never a reproach: only «On course» or «A little behind», and what is missing' }],
  test: [
    'Start the challenge «Outdoors» on Aktiv: under the days a line says «On course» and how many minutes are missing today.',
    'Open Aktiv › Training › Week with an hours goal: when the week is a little behind, «See the catch-up plan» lists moves and new light sessions; «Put … in the week plan» writes them, «Undo» takes them back.',
    'Reach the hours goal of the week: the goal card turns into «Goal reached» with «Set the next goal»; the page «Done» after the tick that reached it shows the same card.',
  ],
  since: [],
  de: {
    'On course?': 'Auf Kurs?',
    'Your goals now say in one quiet line whether you are on course and what is still missing.': 'Deine Ziele sagen jetzt in einer ruhigen Zeile, ob du auf Kurs bist und was noch fehlt.',
    'The challenge «Outdoors» says whether today can still be reached; on Neuland the municipalities show a forecast from your own pace, without a date and without a verdict': 'Die Challenge «Draussen» sagt, ob du heute noch ans Ziel kommst; auf Neuland zeigen die Gemeinden eine Prognose aus deinem eigenen Tempo, ohne Datum und ohne Urteil',
    'Your hours goal for the week says what is missing until Sunday; when it is a little behind, the catch-up plan moves missed sessions and adds a few light ones, with Undo': 'Dein Stundenziel für die Woche sagt, was bis Sonntag fehlt; ist sie etwas dahinter, verschiebt der Aufholplan verpasste Einheiten und fügt ein paar lockere hinzu, mit Rückgängig',
    'Shows in the goal card once you set an hours goal or a weekly plan; «See the catch-up plan» appears when the week is a little behind.': 'Erscheint in der Ziel-Karte, sobald du ein Stundenziel oder einen Wochenplan hast; «Aufholplan ansehen» steht da, wenn die Woche etwas dahinter ist.',
    'A quiet card «Goal reached» says it, at the goal and on «Done», and offers the next goal': 'Eine ruhige Karte «Ziel erreicht» sagt es, am Ziel und auf «Geschafft», und bietet das nächste Ziel an',
    'Shows when the hours of the week are reached, when a challenge is through, and on the page «Done» after the tick that reached the goal.': 'Erscheint, wenn die Stunden der Woche erreicht sind, wenn eine Challenge durch ist, und auf der Seite «Geschafft» nach dem Haken, der das Ziel erreicht hat.',
    'Never red and never a reproach: only «On course» or «A little behind», and what is missing': 'Nie rot und nie ein Vorwurf: nur «Auf Kurs» oder «Etwas dahinter», und was fehlt',
    'Start the challenge «Outdoors» on Aktiv: under the days a line says «On course» and how many minutes are missing today.': 'Die Challenge «Draussen» auf Aktiv starten: unter den Tagen steht eine Zeile «Auf Kurs» und wie viele Minuten heute noch fehlen.',
    'Open Aktiv › Training › Week with an hours goal: when the week is a little behind, «See the catch-up plan» lists moves and new light sessions; «Put … in the week plan» writes them, «Undo» takes them back.': 'Aktiv › Training › Woche mit einem Stundenziel öffnen: ist die Woche etwas dahinter, listet «Aufholplan ansehen» Verschiebungen und neue lockere Einheiten; «… in den Wochenplan eintragen» schreibt sie, «Rückgängig» nimmt sie zurück.',
    'Reach the hours goal of the week: the goal card turns into «Goal reached» with «Set the next goal»; the page «Done» after the tick that reached it shows the same card.': 'Das Stundenziel der Woche erreichen: die Ziel-Karte wird zu «Ziel erreicht» mit «Nächstes Ziel setzen»; die Seite «Geschafft» nach dem Haken, der es erreicht hat, zeigt dieselbe Karte.',
  },
};
