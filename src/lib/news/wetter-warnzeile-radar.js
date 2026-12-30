// «Wetter: Warnzeile auf Jetzt, Reiter Radar» (thread «Wetter-Bereich mit impeccable testen», Noah «1-5a» 29.12.2026, Frage 5a und Kleinigkeiten)
export default {
  title: 'Weather: one quiet warning line, tab «Radar»',
  lead: 'Weather › Now names the weather warning of your region and, in winter, the avalanche level in one quiet line; the tab is called «Radar», and an empty list of webcams says so first.',
  points: [
    { text: 'Weather › Now: if there is a weather warning for your region (from yellow) or avalanche danger in winter, one quiet line in the card «Today» says so; a tap opens the alerts at their part', go: { href: '#/wetter', where: 'Weather › Now, card «Today»: the line with the warning symbol (only with a region set under «Alerts»).' } },
    { text: 'In «Alerts», the card «What the app still needs to know» now stands at the end, after the warnings, passes, news and sources', go: { href: '#/me/hinweise', where: 'Me › Reminders › Alerts: the card at the very end.' } },
    { text: 'The weather tab «Radar and cameras» is now called «Radar»; an empty list of webcams says «No webcams yet» with the button right below, the explanations follow', go: { href: '#/wetter?tab=radar', where: 'Weather › Radar: the card «My webcams».' } },
  ],
  small: [],
  test: [
    'Under «Me › Reminders › Alerts» set a region (for example your canton) and open Weather › Now: with a warning for it, the card «Today» shows one line with the warning symbol; tap it.',
    'The alerts open at their own part; scroll down: «What the app still needs to know» stands at the end.',
    'Open Weather › Radar and look at «My webcams»: with an empty list, «No webcams yet» and the button «Add webcam» come first.',
  ],
  since: [],
  de: {
    'Weather: one quiet warning line, tab «Radar»': 'Wetter: eine ruhige Warnzeile, Reiter «Radar»',
    'Weather › Now names the weather warning of your region and, in winter, the avalanche level in one quiet line; the tab is called «Radar», and an empty list of webcams says so first.': 'Wetter › Jetzt nennt die Wetterwarnung deiner Region und im Winter die Lawinenstufe in einer ruhigen Zeile; der Reiter heisst «Radar», und eine leere Webcam-Liste sagt das zuerst.',
    'Weather › Now: if there is a weather warning for your region (from yellow) or avalanche danger in winter, one quiet line in the card «Today» says so; a tap opens the alerts at their part': 'Wetter › Jetzt: Gibt es eine Wetterwarnung für deine Region (ab gelb) oder im Winter Lawinengefahr, sagt es eine ruhige Zeile in der Karte «Heute»; ein Tipp öffnet die Hinweise an ihrem Teil',
    'Weather › Now, card «Today»: the line with the warning symbol (only with a region set under «Alerts»).': 'Wetter › Jetzt, Karte «Heute»: die Zeile mit dem Warnsymbol (nur mit einer Region unter «Hinweise»).',
    'In «Alerts», the card «What the app still needs to know» now stands at the end, after the warnings, passes, news and sources': 'In den «Hinweisen» steht die Karte «Was die App noch wissen sollte» jetzt am Ende, nach Warnungen, Pässen, News und Quellen',
    'Me › Reminders › Alerts: the card at the very end.': 'Ich › Erinnerungen › Hinweise: die Karte ganz am Ende.',
    'The weather tab «Radar and cameras» is now called «Radar»; an empty list of webcams says «No webcams yet» with the button right below, the explanations follow': 'Der Wetter-Reiter «Radar und Kameras» heisst jetzt «Radar»; eine leere Webcam-Liste sagt «Noch keine Webcams» mit dem Knopf direkt darunter, die Erklärungen folgen',
    'Weather › Radar: the card «My webcams».': 'Wetter › Radar: die Karte «Meine Webcams».',
    'Under «Me › Reminders › Alerts» set a region (for example your canton) and open Weather › Now: with a warning for it, the card «Today» shows one line with the warning symbol; tap it.': 'Stelle unter «Ich › Erinnerungen › Hinweise» eine Region ein (zum Beispiel deinen Kanton) und öffne Wetter › Jetzt: Gibt es dafür eine Warnung, zeigt die Karte «Heute» eine Zeile mit dem Warnsymbol; tippe sie an.',
    'The alerts open at their own part; scroll down: «What the app still needs to know» stands at the end.': 'Die Hinweise öffnen an ihrem eigenen Teil; scrolle nach unten: «Was die App noch wissen sollte» steht am Ende.',
    'Open Weather › Radar and look at «My webcams»: with an empty list, «No webcams yet» and the button «Add webcam» come first.': 'Öffne Wetter › Radar und schau «Meine Webcams» an: Bei leerer Liste stehen «Noch keine Webcams» und der Knopf «Webcam hinzufügen» zuerst.',
  },
};
