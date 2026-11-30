// «HFV in den Vordergrund» (Noah 29.11.2026 «1a 2b 3a 4a 5a», alle 4 Ideen; Thread «HFV in den Vordergrund holen»): Hinweis, Band, Mitteilung, Auswerten, Vorschläge, Ideen
export default {
  title: 'A high HRV comes first',
  lead: 'The app tells you when your HRV is high, on Today and as a message on your phone, and uses it in suggestions and in Auswerten.',
  points: [
    { text: 'The HRV is the first field of «Your body today», big, and from 80 ms or your highest 10 % one quiet line says: a good day for something demanding', go: { href: '#/', where: 'Today, «Your body today»: the HRV stands first, once Fitbit has delivered the night.' } },
    { text: 'The switch «High HRV in the morning» sends one message to your phone when the night was high, even when the app is closed', go: { href: '#/me/push', where: 'Me › Push reminders › Everyday life: «High HRV in the morning».' } },
    { text: 'Your highest HRV days, a limit from your own feeling and the days after a long ride are in Auswerten; the suggestions use the HRV too', go: { href: '#/auswerten/verlauf', where: 'Auswerten › Verlauf, the card «Your highest HRV days»: once Fitbit has delivered some nights.' } },
  ],
  // Hinweiszeile: «Erholung tief» und «+ n weitere» (Noah 29.11.2026 «1b 2b 3b 4a 5a»)
  test: ['On Today the HRV stands first in «Your body today», with a small line of the last days.', 'On «Form and recovery» open «HRV hint on Today»: change the limit to 60 ms. On Today a day with a higher HRV now shows the line «Your HRV is … ms today».', 'In «Push reminders» switch on «High HRV in the morning» (under «Everyday life»). Tomorrow morning, when your HRV is over the limit, one message comes to your phone.'],
  since: [],
  de: {
    'A high HRV comes first': 'Eine hohe HFV kommt zuerst',
    'The app tells you when your HRV is high, on Today and as a message on your phone, and uses it in suggestions and in Auswerten.': 'Die App sagt dir, wenn deine HFV hoch ist, auf Heute und als Mitteilung aufs Handy, und nutzt sie in Vorschlägen und in Auswerten.',
    'The HRV is the first field of «Your body today», big, and from 80 ms or your highest 10 % one quiet line says: a good day for something demanding': 'Die HFV ist das erste Feld in «Dein Körper heute», gross, und ab 80 ms oder bei deinen höchsten 10 % sagt eine ruhige Zeile: ein guter Tag für etwas Forderndes',
    'The switch «High HRV in the morning» sends one message to your phone when the night was high, even when the app is closed': 'Der Schalter «Hohe HFV am Morgen» schickt dir eine Mitteilung aufs Handy, wenn die Nacht hoch war, auch wenn die App zu ist',
    'Today, «Your body today»: the HRV stands first, once Fitbit has delivered the night.': 'Heute, «Dein Körper heute»: die HFV steht zuerst, sobald Fitbit die Nacht geliefert hat.',
    'Me › Push reminders › Everyday life: «High HRV in the morning».': 'Ich › Push-Erinnerungen › Alltag: «Hohe HFV am Morgen».',
    'Auswerten › Verlauf, the card «Your highest HRV days»: once Fitbit has delivered some nights.': 'Auswerten › Verlauf, die Karte «Deine höchsten HFV-Tage»: sobald Fitbit einige Nächte geliefert hat.',
    'Your highest HRV days, a limit from your own feeling and the days after a long ride are in Auswerten; the suggestions use the HRV too': 'Deine höchsten HFV-Tage, eine Grenze aus deinem Gefühl und die Tage nach einer langen Fahrt stehen in Auswerten; auch die Vorschläge nutzen die HFV',
    'On Today the HRV stands first in «Your body today», with a small line of the last days.': 'Auf Heute steht die HFV zuerst in «Dein Körper heute», mit einer kleinen Linie der letzten Tage.',
    'On «Form and recovery» open «HRV hint on Today»: change the limit to 60 ms. On Today a day with a higher HRV now shows the line «Your HRV is … ms today».': 'Öffne auf «Form und Erholung» «HFV-Hinweis auf Heute» und stelle die Grenze auf 60 ms. Auf Heute zeigt ein Tag mit höherer HFV jetzt die Zeile «Deine HFV ist … ms».',
    'In «Push reminders» switch on «High HRV in the morning» (under «Everyday life»). Tomorrow morning, when your HRV is over the limit, one message comes to your phone.': 'Schalte in «Push-Erinnerungen» «Hohe HFV am Morgen» ein (unter «Alltag»). Morgen früh kommt eine Mitteilung aufs Handy, wenn deine HFV über der Grenze liegt.',
    'HRV hint on Today': 'HFV-Hinweis auf Heute',
  },
};
