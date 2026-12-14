// «Lieblingsteile» bei den Favoriten und «Daraus folgt» beim Wetter (Noah 13.12.2026, Navigationstest, Vorschläge 9 und 10)
export default {
  title: 'Favourite pieces and «What follows from this»',
  lead: 'Your starred pieces of gear stand in your favourites, and the weather page says what the weather asks of you.',
  points: [
    { text: 'Favourites has a group «Favourite pieces» under the list: the five last taken, with the way to «Proven things»', go: { href: '#/quick', where: 'Under the list on the page Favourites; it shows only once a piece of gear has a star.' } },
    { text: 'On the weather page under «Today»: «What follows from this», for example the rain jacket for the packing list or the chain after rain', go: { href: '#/wetter', where: 'Under «Today» on the part «Now»; it shows only when rain asks for something.' } },
  ],
  small: [],
  test: [
    'Open Favourites: under the list the group «Favourite pieces» names five of your starred pieces. «Open «Proven things»» leads to the whole list.',
    'Open «⋯» of a piece and take the star away; «Undo» brings it back.',
    'Open the weather page: when rain comes, under «Today» stands «What follows from this» with up to three rows; a tap opens the packing list, the care of the bike or the week plan.',
  ],
  since: [],
  de: {
    'Favourite pieces and «What follows from this»': 'Lieblingsteile und «Daraus folgt»',
    'Your starred pieces of gear stand in your favourites, and the weather page says what the weather asks of you.': 'Deine Teile mit Stern stehen bei den Favoriten, und die Wetterseite sagt, was das Wetter von dir verlangt.',
    'Favourites has a group «Favourite pieces» under the list: the five last taken, with the way to «Proven things»': 'Favoriten hat unter der Liste die Gruppe «Lieblingsteile»: die fünf zuletzt dabeigewesenen, mit dem Weg zu «Bewährtes»',
    'Under the list on the page Favourites; it shows only once a piece of gear has a star.': 'Unter der Liste auf der Seite Favoriten; sie erscheint erst, wenn ein Teil einen Stern hat.',
    'On the weather page under «Today»: «What follows from this», for example the rain jacket for the packing list or the chain after rain': 'Auf der Wetterseite unter «Heute»: «Daraus folgt», zum Beispiel die Regenjacke für die Packliste oder die Kette nach Regen',
    'Under «Today» on the part «Now»; it shows only when rain asks for something.': 'Unter «Heute» im Teil «Jetzt»; sie erscheint nur, wenn der Regen etwas verlangt.',
    'Open Favourites: under the list the group «Favourite pieces» names five of your starred pieces. «Open «Proven things»» leads to the whole list.': 'Öffne Favoriten: unter der Liste nennt die Gruppe «Lieblingsteile» fünf deiner Teile mit Stern. «Bewährtes öffnen» führt zur ganzen Liste.',
    'Open «⋯» of a piece and take the star away; «Undo» brings it back.': 'Öffne «⋯» bei einem Teil und nimm den Stern weg; «Rückgängig» bringt ihn zurück.',
    'Open the weather page: when rain comes, under «Today» stands «What follows from this» with up to three rows; a tap opens the packing list, the care of the bike or the week plan.': 'Öffne die Wetterseite: wenn Regen kommt, steht unter «Heute» «Daraus folgt» mit bis zu drei Zeilen; ein Tipp öffnet die Packliste, die Pflege des Velos oder den Wochenplan.',
  },
};
