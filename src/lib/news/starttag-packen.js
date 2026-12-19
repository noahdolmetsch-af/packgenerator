// Starttag: Packen vor Losfahren (Noah 30.11.2026 «1a» «Als Nächstes pro Tour»; Reparatur, Meldung des Bündlers)
export default {
  title: 'Start day: packing comes first',
  lead: 'On the day of the tour the next step is packing again, not setting off.',
  points: [
    { text: 'The button on the tour page and the card «My tour» say «Go on with Packing» until you close packing, also on the day of the start', go: { href: '#/trips' } },
  ],
  small: [{ box: 'fixed', text: 'On the start day the tour path stays in «Prepare» until you tap «Finish packing»' }],
  test: ['Plan a tour that starts today and does not have all its things packed yet.', 'Open the tour page: the main button below the title says «Go on with Packing».'],
  de: {
    'Start day: packing comes first': 'Starttag: erst Packen',
    'On the day of the tour the next step is packing again, not setting off.': 'Am Tag der Tour ist der nächste Schritt wieder Packen, nicht Losfahren.',
    'The button on the tour page and the card «My tour» say «Go on with Packing» until you close packing, also on the day of the start': 'Der Knopf auf der Tour-Seite und die Karte «Meine Tour» sagen «Weiter mit Packen», bis du das Packen abschliesst, auch am Tag des Starts',
    'On the start day the tour path stays in «Prepare» until you tap «Finish packing»': 'Am Starttag bleibt der Tour-Pfad in «Vorbereiten», bis du «Packen abschliessen» tippst',
    'Plan a tour that starts today and does not have all its things packed yet.': 'Plane eine Tour, die heute startet und noch nicht fertig gepackt ist.',
    'Open the tour page: the main button below the title says «Go on with Packing».': 'Öffne die Tour-Seite: Der Hauptknopf unter dem Titel sagt «Weiter mit Packen».',
  },
};
