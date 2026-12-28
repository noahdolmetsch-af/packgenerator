// «Der Tour-Pfad fällt weg» (Noah 27.12.2026 «2b», Widersprüche-Jagd): die vier Phasen stehen auf der Tour-Seite
export default {
  title: 'The four phases of a tour stand on its page',
  lead: 'The separate page «Tour path» is gone: the tour page of a planned tour shows the four phases itself, so a tour has one view.',
  points: [
    {
      text: 'A planned tour shows a closed line «Step 1 of 4» on its tour page; open, it shows planning, preparing, on the way and afterwards, each row a link',
      go: { href: '#/trips' },
    },
    {
      text: 'The link on top of the steps says «Tour page»; old links to the tour path open the page of that tour',
      go: { href: '#/trips' },
    },
  ],
  test: ['Open Trips and a planned tour: under «This tour is still planned» stands the line «Step 1 of 4»; tap it and the four phases open.', 'Tap «Tour page» on top of Pack: the same page opens.'],
  since: [],
  de: {
    'The four phases of a tour stand on its page': 'Die vier Phasen einer Tour stehen auf ihrer Seite',
    'The separate page «Tour path» is gone: the tour page of a planned tour shows the four phases itself, so a tour has one view.': 'Die eigene Seite «Tour-Pfad» ist weg: die Tour-Seite einer geplanten Tour zeigt die vier Phasen selbst, so hat eine Tour eine Ansicht.',
    'A planned tour shows a closed line «Step 1 of 4» on its tour page; open, it shows planning, preparing, on the way and afterwards, each row a link': 'Eine geplante Tour zeigt auf ihrer Tour-Seite eine zugeklappte Zeile «Schritt 1 von 4»; aufgeklappt zeigt sie Planen, Vorbereiten, Unterwegs und Danach, jede Zeile ein Link',
    'The link on top of the steps says «Tour page»; old links to the tour path open the page of that tour': 'Der Link oben auf den Schritten heisst «Tour-Seite»; alte Links auf den Tour-Pfad öffnen die Seite dieser Tour',
    'Open Trips and a planned tour: under «This tour is still planned» stands the line «Step 1 of 4»; tap it and the four phases open.': 'Öffne Touren und eine geplante Tour: unter «Diese Tour ist noch geplant» steht die Zeile «Schritt 1 von 4»; tipp darauf, und die vier Phasen öffnen sich.',
    'Tap «Tour page» on top of Pack: the same page opens.': 'Tipp oben auf Packen auf «Tour-Seite»: dieselbe Seite öffnet sich.',
  },
};
