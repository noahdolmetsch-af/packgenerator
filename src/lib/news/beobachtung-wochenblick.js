// «Beobachtung unter Wochenblick» (Noah «3a» 09.12.2026, Navigations-Test): die Seiten «Beobachtung» und «Wochen-Detail» gehören zu Auswerten › Wochenblick
export default {
  title: 'Observation and week details sit under Wochenblick',
  lead: 'The pages «Observation» and «Course» now show Analysis › Wochenblick as their place.',
  points: [
    { text: 'The pages behind a number of the Wochenblick («All numbers behind it», «Course and all numbers») now light Analysis and the chip «Wochenblick», and their path reads «Analysis › Wochenblick › Observation», so the back link leads where you came from', go: { href: '#/auswerten/woche', where: 'Analysis, the tab «Wochenblick».' } },
  ],
  small: [],
  test: [
    'Open Analysis › Wochenblick and tap «All numbers behind it» on a observation: Analysis is lit in the bar and the path says «Analysis › Wochenblick › Observation».',
    'Tap «Wochenblick» in the path: you are back on the week.',
  ],
  ohneBild: 'The pictures of the pull request (phone, laptop) show the page before and after.',
  since: [],
  de: {
    'Observation and week details sit under Wochenblick': 'Beobachtung und Wochen-Detail stehen unter Wochenblick',
    'The pages «Observation» and «Course» now show Analysis › Wochenblick as their place.': 'Die Seiten «Beobachtung» und «Verlauf» zeigen jetzt Auswerten › Wochenblick als ihren Ort.',
    'The pages behind a number of the Wochenblick («All numbers behind it», «Course and all numbers») now light Analysis and the chip «Wochenblick», and their path reads «Analysis › Wochenblick › Observation», so the back link leads where you came from': 'Die Seiten hinter einer Zahl im Wochenblick («Alle Zahlen dahinter», «Verlauf und alle Zahlen») leuchten jetzt bei Auswerten und beim Chip «Wochenblick», und ihr Pfad heisst «Auswerten › Wochenblick › Beobachtung»; der Weg zurück führt dorthin, woher du kamst',
    'Analysis, the tab «Wochenblick».': 'Auswerten, der Reiter «Wochenblick».',
    'Open Analysis › Wochenblick and tap «All numbers behind it» on a observation: Analysis is lit in the bar and the path says «Analysis › Wochenblick › Observation».': 'Öffne Auswerten › Wochenblick und tippe bei einer Beobachtung auf «Alle Zahlen dahinter»: Auswerten leuchtet in der Leiste und der Pfad heisst «Auswerten › Wochenblick › Beobachtung».',
    'Tap «Wochenblick» in the path: you are back on the week.': 'Tippe im Pfad auf «Wochenblick»: Du bist zurück bei der Woche.',
    'The pictures of the pull request (phone, laptop) show the page before and after.': 'Die Bilder des Pull Requests (Handy, Laptop) zeigen die Seite vorher und nachher.',
  },
};
