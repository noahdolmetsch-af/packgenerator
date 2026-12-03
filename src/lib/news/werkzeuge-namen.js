// «Vereinfachen» 8 und 9 (Noah 01.12.2026 «Vier klare Namen», «Mit lokalem Zähler»): klare Namen und «Selten gebraucht» unter Ich
export default {
  title: 'Clear names and a list of what you rarely use',
  lead: 'Four things have four names, and Me › More shows what you did not open for 90 days.',
  points: [
    { text: 'The Toolbox has a row «For groups» for dates, surveys and sign-up lists', go: { href: '#/me/tools', steps: [{ sel: '[data-tool-groups]' }] } },
    { text: '«Mini tools» is now «For groups», «Small apps» is «App icons», «Tools and links» is «Links to other apps»', go: { href: '#/me' } },
    { text: 'Me › More › «Rarely used» lists the functions you did not open for 90 days; «Not for me» stops suggestions for one', go: { href: '#/me/selten' } },
  ],
  small: [{ box: 'new', text: 'Old addresses and the search for the old words still work; the counter of «Rarely used» stays on this device, is not in the backup, and you can switch it off or empty it' }],
  test: [
    'Open Toolbox and look under the list: the row «For groups» opens your group questions.',
    'In the search type «Mini-Tools»: it still finds «For groups».',
    'Open Me › More › Rarely used: it says when the list starts (after 30 days of counting).',
  ],
  since: ['f.selten'],
  de: {
    'Clear names and a list of what you rarely use': 'Klare Namen und eine Liste dessen, was du selten brauchst',
    'Four things have four names, and Me › More shows what you did not open for 90 days.': 'Vier Dinge haben vier Namen, und Ich › Mehr zeigt, was du 90 Tage lang nicht geöffnet hast.',
    'The Toolbox has a row «For groups» for dates, surveys and sign-up lists': 'Der Werkzeugkasten hat eine Zeile «Für Gruppen» für Termine, Umfragen und Anmeldelisten',
    '«Mini tools» is now «For groups», «Small apps» is «App icons», «Tools and links» is «Links to other apps»': '«Mini-Tools» heisst jetzt «Für Gruppen», «Kleine Apps» heisst «App-Symbole», «Werkzeuge und Links» heisst «Links zu anderen Apps»',
    'Me › More › «Rarely used» lists the functions you did not open for 90 days; «Not for me» stops suggestions for one': 'Ich › Mehr › «Selten gebraucht» listet die Funktionen, die du 90 Tage lang nicht geöffnet hast; «Nicht für mich» stoppt die Vorschläge zu einer davon',
    'Old addresses and the search for the old words still work; the counter of «Rarely used» stays on this device, is not in the backup, and you can switch it off or empty it': 'Alte Adressen und die Suche nach den alten Wörtern funktionieren weiter; der Zähler von «Selten gebraucht» bleibt auf diesem Gerät, steht nicht im Backup und lässt sich ausschalten oder leeren',
    'Open Toolbox and look under the list: the row «For groups» opens your group questions.': 'Öffne den Werkzeugkasten und schau unter die Liste: Die Zeile «Für Gruppen» öffnet deine Gruppenfragen.',
    'In the search type «Mini-Tools»: it still finds «For groups».': 'Tippe in der Suche «Mini-Tools»: Sie findet weiter «Für Gruppen».',
    'Open Me › More › Rarely used: it says when the list starts (after 30 days of counting).': 'Öffne Ich › Mehr › Selten gebraucht: Dort steht, wann die Liste beginnt (nach 30 Tagen Zählen).',
  },
};
