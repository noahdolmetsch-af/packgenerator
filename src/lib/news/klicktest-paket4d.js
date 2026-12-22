// Klicktest «Ganze Tour-Reise», Paket 4 (3.3): kurze Tour, lange Liste (Noah «c» 21.12.2026)
export default {
  title: 'A short tour does not start with a long list',
  lead: 'For a tour of up to 4 hours the app offers the list of a day ride, in the window «New trip» and, if a long list came along anyway, on the packing page.',
  points: [
    { text: 'In «New trip» a short tour offers «Start with the day-ride list» instead of copying the long last trip', go: { href: '#/pack', where: 'New trip › one day, up to 4 hours: the line under «Choose a template».' } },
    { text: 'A short tour that already has more than 30 items from the last trip offers the swap on the packing page, with Undo', go: { href: '#/pack', where: 'A short tour › Plan: the line under «Start with».' } },
  ],
  small: [],
  test: [
    'New trip, one day, 3 hours: under «Choose a template» a line offers «Start with the day-ride list»; a tap marks the standard start.',
    'Open a short tour with a long list (nothing packed yet): under «Start with» a line says «Short tour: n items»; a tap on «Use the day-ride list» swaps the list, «Undo» brings the old one back.',
  ],
  since: [],
  ohneBild: 'The pictures need the owner\'s trips; they lie in the thread and not in the public repository.',
  de: {
    'A short tour does not start with a long list': 'Eine kurze Tour startet nicht mit einer langen Liste',
    'For a tour of up to 4 hours the app offers the list of a day ride, in the window «New trip» and, if a long list came along anyway, on the packing page.': 'Für eine Tour bis 4 Stunden bietet die App die Liste einer Tagestour an, im Fenster «Neue Tour» und, falls trotzdem eine lange Liste mitkam, auf der Packseite.',
    'In «New trip» a short tour offers «Start with the day-ride list» instead of copying the long last trip': 'Bei «Neue Tour» bietet eine kurze Tour «Mit der Liste einer Tagestour starten» an, statt die lange letzte Tour zu kopieren',
    'New trip › one day, up to 4 hours: the line under «Choose a template».': 'Neue Tour › ein Tag, bis 4 Stunden: die Zeile unter «Vorlage wählen».',
    'A short tour that already has more than 30 items from the last trip offers the swap on the packing page, with Undo': 'Eine kurze Tour mit schon über 30 Teilen von der letzten Tour bietet den Tausch auf der Packseite an, mit Rückgängig',
    'A short tour › Plan: the line under «Start with».': 'Eine kurze Tour › Planen: die Zeile unter «Start mit».',
    'New trip, one day, 3 hours: under «Choose a template» a line offers «Start with the day-ride list»; a tap marks the standard start.': 'Neue Tour, ein Tag, 3 Stunden: Unter «Vorlage wählen» bietet eine Zeile «Mit der Liste einer Tagestour starten» an; ein Tipp wählt den Standard-Start.',
    'Open a short tour with a long list (nothing packed yet): under «Start with» a line says «Short tour: n items»; a tap on «Use the day-ride list» swaps the list, «Undo» brings the old one back.': 'Öffne eine kurze Tour mit langer Liste (noch nichts gepackt): Unter «Start mit» steht «Kurze Tour: n Teile»; ein Tipp auf «Tagestour-Liste nehmen» tauscht die Liste, «Rückgängig» holt die alte zurück.',
  },
};
