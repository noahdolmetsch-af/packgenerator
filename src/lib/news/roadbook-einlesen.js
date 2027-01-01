// «Roadbook einlesen» (Noah «a) Alles einlesen» 29.12.2026, Thread «Rennen-Bereich mit impeccable testen», Beispiel La Gloria): the road book of a race (PDF or text) becomes checkpoints with cut-off, stops with opening hours and warnings
export default {
  title: 'Read the road book of a race',
  lead: 'Choose the PDF of the road book: checkpoints with cut-off times, shops and fountains with opening hours and warnings come into the race.',
  points: [
    { text: 'Race › Prepare › Road book: choose the PDF or paste the text, see what was found, tick, «Take over» (with Undo)', go: { href: '#/race', where: 'Race › Prepare › «Route and stops» › Road book. The route has to be loaded first.' } },
    { text: 'The cut-off times and opening hours then count in the race plan and in race mode', go: { href: '#/race', where: 'Race › Strategy: the checkpoints show their cut-off; in race mode the next shop says if it is open when you arrive.' } },
  ],
  small: [{ box: 'new', text: 'The km of the book are scaled to your route when the two differ by less than 10 %' }],
  test: [
    'Open a race with a loaded route › Prepare › Road book and choose the PDF of the road book.',
    'The list shows the checkpoints with their cut-off, the places with opening hours and the warnings.',
    'Tap «Take over», then «Undo»: everything is gone again.',
  ],
  since: [],
  de: {
    'Read the road book of a race': 'Roadbook eines Rennens einlesen',
    'Choose the PDF of the road book: checkpoints with cut-off times, shops and fountains with opening hours and warnings come into the race.': 'Wähle das PDF des Roadbooks: Kontrollpunkte mit Zeitlimit, Läden und Brunnen mit Öffnungszeiten und Warnstellen kommen ins Rennen.',
    'Race › Prepare › Road book: choose the PDF or paste the text, see what was found, tick, «Take over» (with Undo)': 'Rennen › Vorbereiten › Roadbook: PDF wählen oder Text einfügen, ansehen was gefunden wurde, Häkchen setzen, «Übernehmen» (mit Rückgängig)',
    'Race › Prepare › «Route and stops» › Road book. The route has to be loaded first.': 'Rennen › Vorbereiten › «Route und Stopps» › Roadbook. Die Strecke muss zuerst geladen sein.',
    'The cut-off times and opening hours then count in the race plan and in race mode': 'Zeitlimits und Öffnungszeiten zählen dann im Rennplan und im Rennmodus',
    'Race › Strategy: the checkpoints show their cut-off; in race mode the next shop says if it is open when you arrive.': 'Rennen › Strategie: die Kontrollpunkte zeigen ihr Zeitlimit; im Rennmodus sagt der nächste Laden, ob er bei deiner Ankunft offen ist.',
    'The km of the book are scaled to your route when the two differ by less than 10 %': 'Die km des Buchs werden auf deine Strecke umgerechnet, wenn beide weniger als 10 % auseinanderliegen',
    'Open a race with a loaded route › Prepare › Road book and choose the PDF of the road book.': 'Öffne ein Rennen mit geladener Strecke › Vorbereiten › Roadbook und wähle das PDF des Roadbooks.',
    'The list shows the checkpoints with their cut-off, the places with opening hours and the warnings.': 'Die Liste zeigt die Kontrollpunkte mit Zeitlimit, die Orte mit Öffnungszeiten und die Warnstellen.',
    'Tap «Take over», then «Undo»: everything is gone again.': 'Tippe auf «Übernehmen», dann auf «Rückgängig»: Alles ist wieder weg.',
  },
};
