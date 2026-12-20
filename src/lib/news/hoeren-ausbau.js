// «Hören ausbauen» (Noah 19.12.2026 «1a 2b 3a und weiter ausbauen, neue lieblingsfunktion!! wichtig 4a 5a»):
// Reiter in Hören, Radio live, Videos, Hörbücher, geführte Übungen.
export default {
  title: 'Listen: radio, videos, audiobooks and exercises',
  lead: 'Listen has tabs now: Podcasts, Radio, Videos, Audiobooks and Exercises. Everything plays right in the app and costs nothing.',
  points: [
    { text: 'Radio live: SRF, Radio Swiss and Deutschlandfunk with one tap, search thousands more, keep yours with the star; it plays in the background', go: { href: '#/hoeren?tab=radio', where: 'Me › Listen › tab «Radio».' } },
    { text: 'Videos and audiobooks: paste a YouTube link and it plays here; video podcasts for your topics; free LibriVox audiobooks chapter by chapter, going on where you stopped', go: { href: '#/hoeren?tab=buecher', where: 'Me › Listen › tabs «Videos» and «Audiobooks».' } },
    { text: 'Guided exercises: breathing, meditation and stretching after cycling or ski touring, spoken by the voice of your device; a finished meditation counts on the meditation page', go: { href: '#/hoeren?tab=uebungen', where: 'Me › Listen › tab «Exercises».' } },
  ],
  test: [
    'Open Me › Listen, tab «Radio», «Listen live» at Radio SRF 3: the player shows «Live».',
    'Tab «Audiobooks», «Listen» at a book: the player shows «Chapter 1 of …».',
    'Tab «Exercises», «Start» at «Box breathing»: the voice speaks, the circle breathes.',
  ],
  since: [],
  de: {
    'Listen: radio, videos, audiobooks and exercises': 'Hören: Radio, Videos, Hörbücher und Übungen',
    'Listen has tabs now: Podcasts, Radio, Videos, Audiobooks and Exercises. Everything plays right in the app and costs nothing.':
      'Hören hat jetzt Reiter: Podcasts, Radio, Videos, Hörbücher und Übungen. Alles spielt direkt in der App und kostet nichts.',
    'Radio live: SRF, Radio Swiss and Deutschlandfunk with one tap, search thousands more, keep yours with the star; it plays in the background':
      'Radio live: SRF, Radio Swiss und Deutschlandfunk mit einem Tipp, Tausende weitere suchen, deine mit dem Stern behalten; es läuft im Hintergrund',
    'Me › Listen › tab «Radio».': 'Ich › Hören › Reiter «Radio».',
    'Videos and audiobooks: paste a YouTube link and it plays here; video podcasts for your topics; free LibriVox audiobooks chapter by chapter, going on where you stopped':
      'Videos und Hörbücher: einen YouTube-Link einfügen und er spielt hier; Video-Podcasts zu deinen Themen; kostenlose Hörbücher von LibriVox Kapitel für Kapitel, weiter dort, wo du aufgehört hast',
    'Me › Listen › tabs «Videos» and «Audiobooks».': 'Ich › Hören › Reiter «Videos» und «Hörbücher».',
    'Guided exercises: breathing, meditation and stretching after cycling or ski touring, spoken by the voice of your device; a finished meditation counts on the meditation page':
      'Geführte Übungen: Atmen, Meditation und Dehnen nach dem Velo oder der Skitour, gesprochen von der Stimme deines Geräts; eine fertige Meditation zählt auf der Meditationsseite',
    'Me › Listen › tab «Exercises».': 'Ich › Hören › Reiter «Übungen».',
    'Open Me › Listen, tab «Radio», «Listen live» at Radio SRF 3: the player shows «Live».': 'Öffne Ich › Hören, Reiter «Radio», bei Radio SRF 3 «Live hören»: Der Player zeigt «Live».',
    'Tab «Audiobooks», «Listen» at a book: the player shows «Chapter 1 of …».': 'Reiter «Hörbücher», bei einem Buch «Anhören»: Der Player zeigt «Kapitel 1 von …».',
    'Tab «Exercises», «Start» at «Box breathing»: the voice speaks, the circle breathes.': 'Reiter «Übungen», bei «Box-Atmung» auf «Start»: Die Stimme spricht, der Kreis atmet.',
  },
};
