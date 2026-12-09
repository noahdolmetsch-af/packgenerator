// «Nichts doppelt» (Test «Gesamt-Navigation» 09.12.2026, Noah «jetzt: gesamt navigationstest, kleine fehler direkt beheben»): «Hängt zusammen mit: …» nennt den Ort nicht noch einmal
export default {
  title: 'No place named twice above the title',
  lead: 'On the trip pages the line «Goes with: …» no longer ends with «Trips» when the path in front of it already says «Trips».',
  points: [
    { text: 'On «Food and water», «Stops nearby», «Tour path», «Passes» and the other trip pages the place is named once, in the path; «Goes with» lists only the other pages', go: { href: '#/trips/fuel', where: 'Above the title of the page, on the phone.' } },
  ],
  small: [],
  test: [
    'Open Trips › Food and water on the phone: above the title it says «‹ Trips › Food and water».',
    'Right behind it «Goes with:» lists «Way to the goal» and «Stops nearby», and no longer «Trips».',
  ],
  ohneBild: 'The pictures of the pull request (phone, laptop, computer) show the line before and after.',
  since: [],
  de: {
    'No place named twice above the title': 'Der Ort steht über dem Titel nur einmal',
    'On the trip pages the line «Goes with: …» no longer ends with «Trips» when the path in front of it already says «Trips».': 'Auf den Touren-Seiten endet die Zeile «Hängt zusammen mit: …» nicht mehr mit «Touren», wenn der Weg davor schon «Touren» sagt.',
    'On «Food and water», «Stops nearby», «Tour path», «Passes» and the other trip pages the place is named once, in the path; «Goes with» lists only the other pages': 'Auf «Verpflegung und Wasser», «Stopps in der Nähe», «Tour-Pfad», «Pässe» und den anderen Touren-Seiten steht der Ort einmal, im Weg; «Hängt zusammen mit» nennt nur die anderen Seiten',
    'Above the title of the page, on the phone.': 'Über dem Titel der Seite, am Handy.',
    'Open Trips › Food and water on the phone: above the title it says «‹ Trips › Food and water».': 'Öffne am Handy Touren › Verpflegung: Über dem Titel steht «‹ Touren › Verpflegung».',
    'Right behind it «Goes with:» lists «Way to the goal» and «Stops nearby», and no longer «Trips».': 'Direkt dahinter nennt «Hängt zusammen mit:» «Weg zum Ziel» und «Stopps in der Nähe», aber nicht mehr «Touren».',
    'The pictures of the pull request (phone, laptop, computer) show the line before and after.': 'Die Bilder des Pull Requests (Handy, Laptop, Computer) zeigen die Zeile vorher und nachher.',
  },
};
