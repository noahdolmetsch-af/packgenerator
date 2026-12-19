// «Ski von Anfang an» (Klicktest 18.12.2026 A1, A2, C14; Noah «Alle vier Pakete nacheinander»): a new ski tour gets a packing list in one tap, and its page speaks ski.
export default {
  title: 'Ski tours from the first tap',
  lead: 'A new ski tour no longer starts with an empty packing list, and its page talks about skis instead of bikes.',
  points: [
    { text: 'The empty packing list of a ski tour offers the suggestion list: «Take everything along» puts what you have on the list and makes what is missing as your own item (one Undo takes it all back)', go: { href: '#/ski', where: 'Ski tours › your next tour › Fill the packing list.' } },
    { text: 'On a ski tour the route card shows the climb time of the guide instead of a riding time, and the bike hints (workshops, Ride with GPS, brake pads, reflective vest) stay away', go: { href: '#/pack', where: 'Plan a ski tour › Route card under the map.' } },
    { text: 'Without a tour, «Tour suggestions» is the first row on the Ski tours page; the care reminders come after it', go: { href: '#/ski', where: 'Ski tours page, first row.' } },
  ],
  small: [],
  test: [
    'Plan a new ski tour. On Ski tours tap «Fill the packing list», then «See the suggestion list» and «Take everything along»: the list fills and a message offers Undo.',
    'Open the route card of the tour: «Climb time» instead of «Riding time», and no «Ride with GPS» link. Under «Plan notes» the examples talk about the bulletin and the hut.',
  ],
  since: [],
  de: {
    'Ski tours from the first tap': 'Skitouren vom ersten Tipp an',
    'A new ski tour no longer starts with an empty packing list, and its page talks about skis instead of bikes.': 'Eine neue Skitour beginnt nicht mehr mit einer leeren Packliste, und ihre Seite spricht von Skiern statt von Velos.',
    'The empty packing list of a ski tour offers the suggestion list: «Take everything along» puts what you have on the list and makes what is missing as your own item (one Undo takes it all back)': 'Die leere Packliste einer Skitour bietet die Vorschlagsliste an: «Alles mitnehmen» setzt, was du hast, auf die Liste und legt Fehlendes als eigenes Teil an (ein Rückgängig nimmt alles zurück)',
    'Ski tours › your next tour › Fill the packing list.': 'Skitouren › deine nächste Tour › Packliste füllen.',
    'On a ski tour the route card shows the climb time of the guide instead of a riding time, and the bike hints (workshops, Ride with GPS, brake pads, reflective vest) stay away': 'Auf einer Skitour zeigt die Routenkarte die Aufstiegszeit des Führers statt einer Fahrzeit, und die Velo-Hinweise (Werkstätten, Ride with GPS, Bremsbeläge, Reflexweste) bleiben weg',
    'Plan a ski tour › Route card under the map.': 'Skitour planen › Routenkarte unter der Karte.',
    'Without a tour, «Tour suggestions» is the first row on the Ski tours page; the care reminders come after it': 'Ohne Tour steht «Tourenvorschläge» als erste Zeile auf der Skitouren-Seite; die Pflege-Erinnerungen folgen danach',
    'Ski tours page, first row.': 'Skitouren-Seite, erste Zeile.',
    'Plan a new ski tour. On Ski tours tap «Fill the packing list», then «See the suggestion list» and «Take everything along»: the list fills and a message offers Undo.': 'Plane eine neue Skitour. Tippe auf Skitouren «Packliste füllen», dann «Vorschlagsliste ansehen» und «Alles mitnehmen»: die Liste füllt sich und eine Meldung bietet Rückgängig.',
    'Open the route card of the tour: «Climb time» instead of «Riding time», and no «Ride with GPS» link. Under «Plan notes» the examples talk about the bulletin and the hut.': 'Öffne die Routenkarte der Tour: «Aufstiegszeit» statt «Fahrzeit» und kein Link «Ride with GPS». Unter «Notizen zum Plan» sprechen die Beispiele vom Bulletin und von der Hütte.',
  },
};
