// «Vereinfachen» 8 (Noah 01.12.2026 «Vier klare Namen»): vier Namen für die kleinen Helfer und Verweise
export default {
  title: 'Clear names for the small helpers',
  lead: 'Four things, four names: Toolbox, For groups, App icons and Links to other apps.',
  points: [
    { text: 'The Toolbox has a row «For groups» for dates, surveys and sign-up lists', go: { href: '#/me/tools', steps: [{ sel: '[data-tool-groups]' }] } },
    { text: '«Mini tools» is now «For groups», «Small apps» is «App icons», «Tools and links» is «Links to other apps»', go: { href: '#/me' } },
  ],
  small: [{ box: 'new', text: 'Old addresses and the search for the old words still work' }],
  test: [
    'Open Toolbox and look under the list: the row «For groups» opens your group questions.',
    'In the search type «Mini-Tools»: it still finds «For groups».',
  ],
  since: [],
  de: {
    'Clear names for the small helpers': 'Klare Namen für die kleinen Helfer',
    'Four things, four names: Toolbox, For groups, App icons and Links to other apps.': 'Vier Dinge, vier Namen: Werkzeugkasten, Für Gruppen, App-Symbole und Links zu anderen Apps.',
    'The Toolbox has a row «For groups» for dates, surveys and sign-up lists': 'Der Werkzeugkasten hat eine Zeile «Für Gruppen» für Termine, Umfragen und Anmeldelisten',
    '«Mini tools» is now «For groups», «Small apps» is «App icons», «Tools and links» is «Links to other apps»': '«Mini-Tools» heisst jetzt «Für Gruppen», «Kleine Apps» heisst «App-Symbole», «Werkzeuge und Links» heisst «Links zu anderen Apps»',
    'Old addresses and the search for the old words still work': 'Alte Adressen und die Suche nach den alten Wörtern funktionieren weiter',
    'Open Toolbox and look under the list: the row «For groups» opens your group questions.': 'Öffne den Werkzeugkasten und schau unter die Liste: Die Zeile «Für Gruppen» öffnet deine Gruppenfragen.',
    'In the search type «Mini-Tools»: it still finds «For groups».': 'Tippe in der Suche «Mini-Tools»: Sie findet weiter «Für Gruppen».',
  },
};
