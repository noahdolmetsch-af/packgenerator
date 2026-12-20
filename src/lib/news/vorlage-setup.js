// «Taschen-Setup und Vorlage sind eine Sache» (Packvorlagen auffindbar, Schritt 7; Noah «ja» 20.12.2026)
export default {
  title: 'Template and bag setup belong together',
  lead: 'A template with a bike now uses one of the bike\'s bag setups, the same ones as under My setup. Change the setup and the template changes with it.',
  points: [
    { text: 'In the template under «Bike and bags»: choose the bag setup', go: { href: '#/pack/templates' } },
    { text: 'My setup shows under each setup which templates use it', go: { href: '#/bikes?tab=rig' } },
    { text: 'A trip from the template starts with that setup', go: null },
  ],
  test: [
    'Open Bikes and gear › Templates, tap a template with a bike and open «Bike and bags»: under «Bag setup» one setup is chosen.',
    'Open Bikes › My setup: under the setup stands «In templates:» with that template; one tap opens it.',
  ],
  since: [],
  de: {
    'Template and bag setup belong together': 'Vorlage und Taschen-Setup gehören zusammen',
    'A template with a bike now uses one of the bike\'s bag setups, the same ones as under My setup. Change the setup and the template changes with it.': 'Eine Vorlage mit Velo nutzt jetzt eines der Taschen-Setups des Velos, dieselben wie unter Mein Setup. Änderst du das Setup, ändert sich die Vorlage mit.',
    'In the template under «Bike and bags»: choose the bag setup': 'In der Vorlage unter «Velo und Taschen»: das Taschen-Setup wählen',
    'My setup shows under each setup which templates use it': 'Mein Setup zeigt bei jedem Setup, welche Vorlagen es nutzen',
    'A trip from the template starts with that setup': 'Eine Tour aus der Vorlage startet mit diesem Setup',
    'Open Bikes and gear › Templates, tap a template with a bike and open «Bike and bags»: under «Bag setup» one setup is chosen.': 'Öffne Velos und Material › Vorlagen, tippe auf eine Vorlage mit Velo und öffne «Velo und Taschen»: Unter «Taschen-Setup» ist ein Setup gewählt.',
    'Open Bikes › My setup: under the setup stands «In templates:» with that template; one tap opens it.': 'Öffne Velos › Mein Setup: Beim Setup steht «In Vorlagen:» mit dieser Vorlage, ein Tipp öffnet sie.',
  },
};
