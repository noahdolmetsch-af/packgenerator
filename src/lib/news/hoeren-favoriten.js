// «Favoriten» in Hören (Noah 20.12.2026 «zudem müssen wir einen Ort schaffen, an dem die Favoriten landen»): ein Reiter für alles mit Stern.
export default {
  title: 'Listen: all your favourites in one place',
  lead: 'A new tab «Favourites» in Listen holds everything you starred: episodes, shows, audiobooks, stations, videos and exercises.',
  points: [
    { text: 'Tab «Favourites»: saved episodes, the newest of your favourite shows, your audiobooks, stations, videos and exercises, each plays from here', go: { href: '#/hoeren?tab=favoriten', where: 'Me › Listen › first tab «Favourites».' } },
    { text: 'Exercises now have a star too', go: { href: '#/hoeren?tab=uebungen', where: 'Me › Listen › Exercises: the ☆ in each row.' } },
  ],
  test: [
    'Me › Listen › Exercises: tap ☆ at «Box breathing»; Radio: tap ☆ at a station.',
    'Tab «Favourites (2)»: both stand there; «Start» opens the exercise, «Listen live» plays the station.',
    'At the station … › Delete: it goes, «Undo» brings it back.',
  ],
  since: [],
  de: {
    'Me › Listen › first tab «Favourites».': 'Ich › Hören › erster Reiter «Favoriten».',
    'Me › Listen › Exercises: the ☆ in each row.': 'Ich › Hören › Übungen: der ☆ in jeder Zeile.',
    'Listen: all your favourites in one place': 'Hören: alle Favoriten an einem Ort',
    'A new tab «Favourites» in Listen holds everything you starred: episodes, shows, audiobooks, stations, videos and exercises.': 'Ein neuer Reiter «Favoriten» in Hören sammelt alles, was du mit Stern markiert hast: Folgen, Sendungen, Hörbücher, Sender, Videos und Übungen.',
    'Tab «Favourites»: saved episodes, the newest of your favourite shows, your audiobooks, stations, videos and exercises, each plays from here':
      'Reiter «Favoriten»: gemerkte Folgen, das Neueste deiner Lieblingssendungen, deine Hörbücher, Sender, Videos und Übungen, alles spielt von hier aus',
    'Exercises now have a star too': 'Auch Übungen haben jetzt einen Stern',
    'Me › Listen › Exercises: tap ☆ at «Box breathing»; Radio: tap ☆ at a station.': 'Ich › Hören › Übungen: bei «Box-Atmung» ☆ tippen; Radio: bei einem Sender ☆ tippen.',
    'Tab «Favourites (2)»: both stand there; «Start» opens the exercise, «Listen live» plays the station.': 'Reiter «Favoriten (2)»: Beide stehen dort; «Start» öffnet die Übung, «Live hören» spielt den Sender.',
    'At the station … › Delete: it goes, «Undo» brings it back.': 'Beim Sender … › Löschen: Er verschwindet, «Rückgängig» holt ihn zurück.',
  },
};
