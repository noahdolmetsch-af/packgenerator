// Ausser Dienst gestelltes Velo: im Jahresrückblick dabei, bei Verschleiss-Fotos nicht (Noah «F6 a» 01.01.2027, Thread «Velopflege-Seite verbessern»)
export default {
  title: 'A retired bike stays in its year',
  lead: 'The year review counts the km and costs of a bike you put out of service in the year it rode, and the wear photos no longer offer it.',
  points: [
    { text: 'The year review lists a retired bike with «out of service» and counts its km in the total', go: { href: '#/bikes?tab=care&view=year' } },
  ],
  small: [{ box: 'fixed', text: 'The wear photos no longer offer a bike that is out of service' }],
  ohneBild: true,
  test: [
    'Open Bike care › Year in review and choose the year in which a retired bike still rode: its card says «out of service» and the total names its km.',
    'Open Wear photos: the retired bike is not in the list of bikes.',
  ],
  since: [],
  de: {
    'A retired bike stays in its year': 'Ein ausser Dienst gestelltes Velo bleibt in seinem Jahr',
    'The year review counts the km and costs of a bike you put out of service in the year it rode, and the wear photos no longer offer it.': 'Der Jahresrückblick zählt die km und Kosten eines Velos, das du ausser Dienst gestellt hast, in dem Jahr, in dem es gefahren ist; die Verschleiss-Fotos bieten es nicht mehr an.',
    'The year review lists a retired bike with «out of service» and counts its km in the total': 'Der Jahresrückblick führt ein ausser Dienst gestelltes Velo mit «ausser Dienst» auf und zählt seine km zur Summe',
    'The wear photos no longer offer a bike that is out of service': 'Die Verschleiss-Fotos bieten ein Velo ausser Dienst nicht mehr an',
    'Open Bike care › Year in review and choose the year in which a retired bike still rode: its card says «out of service» and the total names its km.': 'Öffne Velopflege › Jahresrückblick und wähle das Jahr, in dem ein ausser Dienst gestelltes Velo noch gefahren ist: Seine Karte sagt «ausser Dienst», und die Summe nennt seine km.',
    'Open Wear photos: the retired bike is not in the list of bikes.': 'Öffne Verschleiss-Fotos: Das ausser Dienst gestellte Velo steht nicht in der Liste der Velos.',
  },
};
