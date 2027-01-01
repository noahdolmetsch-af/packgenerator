// Noah «1a 2b 3a 4b 5b» 01.01.2027 (Prüfung: welche Seiten sind über das Menü sinnvoll erreichbar): Lücken schliessen
export default {
  title: 'Pages that were hard to find now have a way in',
  lead: 'Tour tools, the mechanic list, the list of values and other deep pages are now one tap from where you need them. Kursblick and Listen have their own place in the side bar.',
  points: [
    { text: 'On «Activities» the tab «Training» stays lit and the path above the title reads «Week › Training › Activities»', go: { href: '#/flow/alle', where: 'Week › Training › Activities.' } },
    { text: 'At the end of Trips › Overview a line «Tools here» opens Trips side by side, Way to the goal, Quiz and Stops nearby', go: { href: '#/trips', where: 'End of Trips › Overview.' } },
    { text: 'At the end of Bikes › Care you find the bike mechanic and guide and your list of values; Material › Tools adds the import of a gear list and the power budget', go: { href: '#/care', where: 'End of Bikes › Care.' } },
    { text: 'On a computer «Kursblick» and «Listen» are places of their own in the side bar (keys g k and g o)', go: { href: '#/kurse', where: 'Side bar on a computer.' } },
  ],
  test: [
    'Open Trips › Overview and scroll to the end: the line with the tour tools is there.',
    'Open Bikes › Care and look at the end of the page.',
    'On a computer look at the side bar below «Weather»: «Kursblick» and «Listen» are there, and a tap lights them.',
  ],
  ohneBild: 'Only short link lines at the end of pages and two more rows in the side bar.',
  de: {
    'On «Activities» the tab «Training» stays lit and the path above the title reads «Week › Training › Activities»': 'Auf «Aktivitäten» bleibt der Reiter «Training» hell, und der Weg über dem Titel heisst «Woche › Training › Aktivitäten»',
    'Week › Training › Activities.': 'Woche › Training › Aktivitäten.',
    'Pages that were hard to find now have a way in': 'Schwer auffindbare Seiten haben jetzt einen Weg hinein',
    'Tour tools, the mechanic list, the list of values and other deep pages are now one tap from where you need them. Kursblick and Listen have their own place in the side bar.': 'Werkzeuge der Tour, die Liste der Velomechaniker, die Wertliste und andere tiefe Seiten sind jetzt einen Tipp von dort entfernt, wo du sie brauchst. Kursblick und Hören haben einen eigenen Platz in der Seitenleiste.',
    'At the end of Trips › Overview a line «Tools here» opens Trips side by side, Way to the goal, Quiz and Stops nearby': 'Am Ende von Touren › Übersicht öffnet eine Zeile «Werkzeuge hier» Touren nebeneinander, Weg zum Ziel, Quiz und Stopps in der Nähe',
    'End of Trips › Overview.': 'Ende von Touren › Übersicht.',
    'At the end of Bikes › Care you find the bike mechanic and guide and your list of values; Material › Tools adds the import of a gear list and the power budget': 'Am Ende von Velos › Pflege findest du Velomech und Guide und deine Wertliste',
    'End of Bikes › Care.': 'Ende von Velos › Pflege.',
    'On a computer «Kursblick» and «Listen» are places of their own in the side bar (keys g k and g o)': 'Am Computer sind «Kursblick» und «Hören» eigene Orte in der Seitenleiste (Tasten g k und g o)',
    'Side bar on a computer.': 'Seitenleiste am Computer.',
    'Open Trips › Overview and scroll to the end: the line with the tour tools is there.': 'Öffne Touren › Übersicht und scrolle ans Ende: Dort steht die Zeile mit den Werkzeugen der Tour.',
    'Open Bikes › Care and look at the end of the page.': 'Öffne Velos › Pflege und sieh ans Ende der Seite.',
    'On a computer look at the side bar below «Weather»: «Kursblick» and «Listen» are there, and a tap lights them.': 'Sieh am Computer in die Seitenleiste unter «Wetter»: «Kursblick» und «Hören» stehen dort, und ein Tipp lässt sie leuchten.',
    'Only short link lines at the end of pages and two more rows in the side bar.': 'Nur kurze Link-Zeilen am Ende von Seiten und zwei weitere Zeilen in der Seitenleiste.',
  },
};
