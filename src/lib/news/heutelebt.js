// «Das Heutebild weiss es» (Noah «1-5a» 19.12.2026, Thread «User Experience mutiger und unkonventioneller machen», docs/decisions/heutelebt.md)
export default {
  title: 'The picture knows: Today without a line of numbers',
  lead: 'A trial: under the greeting on Today a drawn picture stands in place of the date and weather line. You see the day without reading.',
  since: ['f.heutelebt'],
  points: [
    { text: 'The sky is the weather of the day: sun, or a grey cloud with rain', go: { href: '#/', where: 'On Today under the greeting: the picture.' } },
    { text: 'The light is last night: after a night under your usual range the sun stands low, after a usual night it is bright', go: { href: '#/' } },
    { text: 'Tap «Weather» or «Night» on the picture for the numbers; the switch is under Me › Appearance › To try out', go: { href: '#/me/look' } },
  ],
  test: [
    'Open Today: under the greeting the picture shows the date, the sky of today and «Weather» on the right; the sentence under it says the weather.',
    'Tap «Weather»: a line under the picture shows the high and low of today and the link to the weather page.',
    'Under Me › Appearance › To try out switch off «The picture knows»: Today shows the date and weather line as before.',
  ],
  de: {
    'The picture knows: Today without a line of numbers': 'Das Heutebild weiss es: Heute ohne Zahlenzeile',
    'A trial: under the greeting on Today a drawn picture stands in place of the date and weather line. You see the day without reading.':
      'Zum Ausprobieren: Unter dem Gruss auf Heute steht ein gezeichnetes Bild anstelle der Zeile mit Datum und Wetter. Du siehst den Tag, ohne zu lesen.',
    'The sky is the weather of the day: sun, or a grey cloud with rain': 'Der Himmel ist das Wetter des Tages: Sonne oder eine graue Wolke mit Regen',
    'On Today under the greeting: the picture.': 'Auf Heute unter dem Gruss: das Bild.',
    'The light is last night: after a night under your usual range the sun stands low, after a usual night it is bright':
      'Das Licht ist die letzte Nacht: Nach einer Nacht unter deinem Üblichen steht die Sonne tief, nach einer üblichen Nacht hell',
    'Tap «Weather» or «Night» on the picture for the numbers; the switch is under Me › Appearance › To try out':
      'Tippe im Bild auf «Wetter» oder «Nacht» für die Zahlen; der Schalter steht unter Ich › Darstellung › Zum Ausprobieren',
    'Open Today: under the greeting the picture shows the date, the sky of today and «Weather» on the right; the sentence under it says the weather.':
      'Öffne Heute: Unter dem Gruss zeigt das Bild das Datum, den Himmel von heute und rechts «Wetter»; der Satz darunter sagt das Wetter.',
    'Tap «Weather»: a line under the picture shows the high and low of today and the link to the weather page.':
      'Tippe «Wetter»: Eine Zeile unter dem Bild zeigt die höchste und tiefste Temperatur von heute und den Link zur Wetterseite.',
    'Under Me › Appearance › To try out switch off «The picture knows»: Today shows the date and weather line as before.':
      'Schalte unter Ich › Darstellung › Zum Ausprobieren «Das Heutebild weiss es» aus: Heute zeigt die Zeile mit Datum und Wetter wie bisher.',
  },
};
