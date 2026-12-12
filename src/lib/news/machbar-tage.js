// «Machbar» für morgen und das Wochenende (Noah 12.12.2026, Ausbau der Tourenvorschläge «4a»).
export default {
  title: 'Doable tomorrow or at the weekend',
  lead: 'The filter «Doable» now also works for tomorrow and for the weekend, with the free time of that day.',
  points: [
    { text: 'Under «For you» choose «Doable tomorrow» or «Doable at the weekend»: only tours that fit the free time of that day stay', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › Filters › For you.' } },
    { text: 'The line under the chips says when you are free that day (your dates and the sunset)', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › Filters › For you.' } },
  ],
  test: ['Open Tour suggestions and the filters, under «For you» tap «Doable at the weekend»: the list shrinks to the tours that fit Saturday and Sunday.', 'The line below says «On Sat., …: free from … to …».', 'Tap the chip again: all tours are back.'],
  since: [],
  de: {
    'Doable tomorrow or at the weekend': 'Machbar morgen oder am Wochenende',
    'The filter «Doable» now also works for tomorrow and for the weekend, with the free time of that day.': 'Der Filter «Machbar» gilt jetzt auch für morgen und für das Wochenende, mit der freien Zeit dieses Tages.',
    'Under «For you» choose «Doable tomorrow» or «Doable at the weekend»: only tours that fit the free time of that day stay': 'Wähle unter «Für dich» «Morgen machbar» oder «Am Wochenende machbar»: Es bleiben nur Touren, die in die freie Zeit dieses Tages passen.',
    'Tour suggestions › Filters › For you.': 'Tourenvorschläge › Filter › Für dich.',
    'The line under the chips says when you are free that day (your dates and the sunset)': 'Die Zeile unter den Knöpfen sagt, wann du an diesem Tag frei bist (deine Termine und der Sonnenuntergang).',
    'Open Tour suggestions and the filters, under «For you» tap «Doable at the weekend»: the list shrinks to the tours that fit Saturday and Sunday.': 'Öffne die Tourenvorschläge und die Filter, tippe unter «Für dich» auf «Am Wochenende machbar»: Die Liste schrumpft auf die Touren, die zu Samstag und Sonntag passen.',
    'The line below says «On Sat., …: free from … to …».': 'Die Zeile darunter sagt «Am Sa., …: frei von … bis …».',
    'Tap the chip again: all tours are back.': 'Tippe den Knopf nochmals: Alle Touren sind wieder da.',
  },
};
