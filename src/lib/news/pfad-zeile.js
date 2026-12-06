// «Pfad auf jeder Seite» (Noah 28.10.2026 «1a»): a quiet line above the title shows where you are
export default {
  title: 'The path on every page',
  lead: 'Above the title a quiet line shows where you are, for example Plan › Week.',
  points: [{ text: 'Every page shows its place, tab and title as a path; tap a step to go back', go: { href: '#/week', where: 'Still there on pages without tabs or chips, for example a tour or a bike; the tab and chip pages show no path line any more (calmer top of the page).' } }],
  small: [{ box: 'new', text: 'Switch it off in Me › Look › Handling', go: { href: '#/me/look', steps: [{ sel: 'input[data-op="path"]' }] } }],
  test: ['Open Plan › Week: above the title stands «Planen › Woche».', 'Tap «Planen»: you land on the week. Then open Me › Look and switch «Show the path on every page» off: the line is gone.'],
  since: [],
  de: {
    'The path on every page': 'Der Pfad auf jeder Seite',
    'Above the title a quiet line shows where you are, for example Plan › Week.': 'Über dem Titel zeigt eine ruhige Zeile, wo du bist, zum Beispiel Planen › Woche.',
    'Every page shows its place, tab and title as a path; tap a step to go back': 'Jede Seite zeigt Ort, Reiter und Titel als Pfad; tippe auf eine Stufe, um zurückzugehen',
    'Still there on pages without tabs or chips, for example a tour or a bike; the tab and chip pages show no path line any more (calmer top of the page).': 'Gibt es noch auf Seiten ohne Reiter oder Chips, zum Beispiel einer Tour oder einem Velo; auf Reiter- und Chip-Seiten steht keine Pfadzeile mehr (ruhigerer Seitenanfang).',
    'Switch it off in Me › Look › Handling': 'Ausschalten unter Ich › Darstellung › Bedienung',
    'Open Plan › Week: above the title stands «Planen › Woche».': 'Öffne Planen › Woche: über dem Titel steht «Planen › Woche».',
    'Tap «Planen»: you land on the week. Then open Me › Look and switch «Show the path on every page» off: the line is gone.': 'Tippe auf «Planen»: du landest bei der Woche. Öffne dann Ich › Darstellung und schalte «Pfad auf jeder Seite zeigen» aus: die Zeile ist weg.',
  },
};
