// «Stern verdeckt keine Reiter» (P-1 aus dem impeccable-Gesamttest, Noah 04.12.2026): am Handy sitzt der Pin-Stern hinter dem Titel
export default {
  title: 'The pin star no longer covers tabs',
  lead: 'On the phone the pin star sits behind the page title and stays off the tabs and links.',
  points: [
    { text: 'On Bikes the star sits right behind «Bikes», so the link «Equipment» and the tabs stay free to tap', go: { href: '#/bikes', where: 'Bikes and equipment › page title (on the phone)' } },
  ],
  small: [{ box: 'fixed', text: 'The title «Links to other apps» wraps to two lines on the phone so the star has room' }],
  test: ['On the phone open Bikes and equipment: the star sits right behind the title and covers no tab.', 'Open Me › Links to other apps: the title wraps to two lines and the star sits at its end, not on a tab.'],
  since: [],
  de: {
    'The pin star no longer covers tabs': 'Der Pin-Stern verdeckt keine Reiter mehr',
    'On the phone the pin star sits behind the page title and stays off the tabs and links.': 'Am Handy sitzt der Pin-Stern hinter dem Seitentitel und liegt nicht mehr auf Reitern und Links.',
    'On Bikes the star sits right behind «Bikes», so the link «Equipment» and the tabs stay free to tap': 'Bei den Velos sitzt der Stern direkt hinter «Velos»; der Link «Hauptausrüstung» und die Reiter bleiben frei antippbar',
    'Bikes and equipment › page title (on the phone)': 'Velos und Material › Seitentitel (am Handy)',
    'The title «Links to other apps» wraps to two lines on the phone so the star has room': 'Der Titel «Links zu anderen Apps» bricht am Handy in zwei Zeilen, damit der Stern Platz hat',
    'On the phone open Bikes and equipment: the star sits right behind the title and covers no tab.': 'Öffne am Handy «Velos und Material»: Der Stern sitzt direkt hinter dem Titel und deckt keinen Reiter zu.',
    'Open Me › Links to other apps: the title wraps to two lines and the star sits at its end, not on a tab.': 'Öffne Ich › Links zu anderen Apps: Der Titel bricht in zwei Zeilen, der Stern sitzt an deren Ende, nicht auf einem Reiter.',
  },
};
