// «Tagesakte» (Noah «alle Ideen 1-9, 2c» 29.12.2026, Idee 2 der Analysen-Liste)
export default {
  title: 'Everything of one day on one sheet',
  lead: 'Tap a day in a chart and a new button opens the whole day: your night, pulse values, what you did and answered, the weather and what the app suggested.',
  points: [
    { text: 'In the window of a tapped day (for example Form and recovery › Verlauf) stands «See everything of this day»', go: { href: '#/flow/form', where: 'Form and recovery › Verlauf: tap a day, then «See everything of this day».' } },
    { text: 'The sheet shows your usual range next to the night, HFV and resting pulse, and walks to the day before and the next day', go: { href: '#/flow/form', where: 'Form and recovery › Verlauf: tap a day, then «See everything of this day».' } },
    { text: 'The same button stands in the Tagesblatt of the week', go: { href: '#/auswerten/woche', where: 'Auswerten › Woche: tap a day of the week.' } },
  ],
  small: [],
  test: [
    'Open Form and recovery, tap a day in the Verlauf chart and tap «See everything of this day».',
    'Tap «Day before»: the sheet shows the day before with its own values.',
  ],
  since: [],
  de: {
    'Everything of one day on one sheet': 'Alles von einem Tag auf einem Blatt',
    'Tap a day in a chart and a new button opens the whole day: your night, pulse values, what you did and answered, the weather and what the app suggested.': 'Tippe einen Tag in einem Diagramm an, und ein neuer Knopf öffnet den ganzen Tag: deine Nacht, Pulswerte, was du gemacht und geantwortet hast, das Wetter und was die App vorschlug.',
    'In the window of a tapped day (for example Form and recovery › Verlauf) stands «See everything of this day»': 'Im Fenster eines angetippten Tages (zum Beispiel Form und Erholung › Verlauf) steht «Alles von diesem Tag ansehen»',
    'Form and recovery › Verlauf: tap a day, then «See everything of this day».': 'Form und Erholung › Verlauf: einen Tag antippen, dann «Alles von diesem Tag ansehen».',
    'The sheet shows your usual range next to the night, HFV and resting pulse, and walks to the day before and the next day': 'Das Blatt zeigt neben Nacht, HFV und Ruhepuls deine übliche Spanne und geht zum Tag davor und zum nächsten Tag',
    'The same button stands in the Tagesblatt of the week': 'Derselbe Knopf steht im Tagesblatt der Woche',
    'Auswerten › Woche: tap a day of the week.': 'Auswerten › Woche: einen Tag der Woche antippen.',
    'Open Form and recovery, tap a day in the Verlauf chart and tap «See everything of this day».': 'Öffne Form und Erholung, tippe im Verlauf einen Tag an und tippe «Alles von diesem Tag ansehen».',
    'Tap «Day before»: the sheet shows the day before with its own values.': 'Tippe «Tag davor»: Das Blatt zeigt den Tag davor mit seinen eigenen Werten.',
  },
};
