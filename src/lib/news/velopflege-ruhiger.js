// Velopflege ruhiger und richtiger (Noah «1a 2a 3a 4a 5a» 01.01.2027, Thread «Velopflege-Seite verbessern»)
export default {
  title: 'Bike care: calmer and right at New Year',
  lead: 'Doubled rides show under the chain number, the new year waits until it has something, identical new parts share one row, and what the app can assign it assigns itself.',
  points: [
    { text: 'Under the chain number: «of it 48 km twice · Tidy up?»', go: { href: '#/bikes?tab=care', where: 'Bike care › a bike › At a glance › Chain.' } },
    { text: 'Until the new year has its first ride or job, costs and the year review show the year before', go: { href: '#/bikes?tab=care&view=year' } },
    { text: 'Identical new parts stand in one row «16 parts, all alike»; the «More» rows have a sentence each', go: { href: '#/bikes?tab=care', where: 'Bike care › a bike › Parts.' } },
  ],
  small: [{ box: 'fixed', text: 'An error report no longer shows up in the history of a bike' }, { box: 'fixed', text: 'The window «Report a problem» keeps its button in view on the phone' }, { box: 'nicer', text: 'Dates and money read the same everywhere on the page' }],
  ohneBild: true,
  test: [
    'Open Bike care and a bike with doubled Strava rides: under the big chain number stands «of it … km twice · Tidy up?», the link opens the ride ledger.',
    'Look at the list of parts: new parts with the same day and km are one row «n parts, all alike»; a tap on «Show all» lists them.',
    'Open «More», the km check and «Bike shop & year»: each row has one short sentence under its name.',
  ],
  since: [],
  de: {
    'Bike care: calmer and right at New Year': 'Velopflege: ruhiger und richtig zum Jahreswechsel',
    'Doubled rides show under the chain number, the new year waits until it has something, identical new parts share one row, and what the app can assign it assigns itself.': 'Doppelte Fahrten stehen unter der Ketten-Zahl, das neue Jahr wartet, bis es etwas hat, gleiche neue Teile teilen sich eine Zeile, und was die App zuordnen kann, ordnet sie selbst zu.',
    'Under the chain number: «of it 48 km twice · Tidy up?»': 'Unter der Ketten-Zahl: «davon 48 km doppelt · Aufräumen?»',
    'Bike care › a bike › At a glance › Chain.': 'Velopflege › ein Velo › Auf einen Blick › Kette.',
    'Until the new year has its first ride or job, costs and the year review show the year before': 'Bis das neue Jahr die erste Fahrt oder Arbeit hat, zeigen Kosten und Jahresbilanz das Vorjahr',
    'Identical new parts stand in one row «16 parts, all alike»; the «More» rows have a sentence each': 'Gleiche neue Teile stehen in einer Zeile «16 Teile, alle gleich»; die Zeilen unter «Mehr» haben je einen Satz',
    'Bike care › a bike › Parts.': 'Velopflege › ein Velo › Teile.',
    'An error report no longer shows up in the history of a bike': 'Ein Fehlerbericht steht nicht mehr im Verlauf eines Velos',
    'The window «Report a problem» keeps its button in view on the phone': 'Das Fenster «Problem melden» zeigt seinen Knopf am Handy immer',
    'Dates and money read the same everywhere on the page': 'Daten und Geldbeträge sehen auf der ganzen Seite gleich aus',
    'Open Bike care and a bike with doubled Strava rides: under the big chain number stands «of it … km twice · Tidy up?», the link opens the ride ledger.': 'Öffne die Velopflege und ein Velo mit doppelten Strava-Fahrten: Unter der grossen Ketten-Zahl steht «davon … km doppelt · Aufräumen?», der Link öffnet das Fahrtenbuch.',
    'Look at the list of parts: new parts with the same day and km are one row «n parts, all alike»; a tap on «Show all» lists them.': 'Sieh dir die Teileliste an: Neue Teile mit gleichem Tag und gleichen km sind eine Zeile «n Teile, alle gleich»; «Alle zeigen» listet sie auf.',
    'Open «More», the km check and «Bike shop & year»: each row has one short sentence under its name.': 'Öffne «Mehr», den km-Check und «Velomech & Jahr»: Jede Zeile hat einen kurzen Satz unter ihrem Namen.',
  },
};
