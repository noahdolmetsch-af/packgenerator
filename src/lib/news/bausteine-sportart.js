// «Nur passende Bausteine je Sportart» (Packvorlagen auffindbar, Schritt 6; Noah «Ja, so umsetzen» 19.12.2026)
export default {
  title: 'Only the building blocks that fit',
  lead: 'In a template you now see only the building blocks that fit its sport. A block with mostly ski items no longer stands between the bike blocks.',
  points: [
    { text: 'Building blocks to add: only the ones for this sport are in sight', go: { href: '#/pack/templates' } },
    { text: 'The others wait under «For other sports» and can still be added', go: null },
  ],
  test: [
    'Open Bikes and gear › Templates and tap a bike template.',
    'Under «Building blocks» no ski block is in sight. Open «For other sports» at the end: the ski blocks are there, one tap adds one.',
  ],
  since: [],
  de: {
    'Only the building blocks that fit': 'Nur die Bausteine, die passen',
    'In a template you now see only the building blocks that fit its sport. A block with mostly ski items no longer stands between the bike blocks.': 'In einer Vorlage siehst du jetzt nur die Bausteine, die zu ihrer Sportart passen. Ein Baustein mit vor allem Ski-Teilen steht nicht mehr zwischen den Velo-Bausteinen.',
    'Building blocks to add: only the ones for this sport are in sight': 'Bausteine zum Dazunehmen: nur die für diese Sportart stehen in Sicht',
    'The others wait under «For other sports» and can still be added': 'Die übrigen warten unter «Für andere Sportarten» und lassen sich trotzdem dazunehmen',
    'Open Bikes and gear › Templates and tap a bike template.': 'Öffne Velos und Material › Vorlagen und tippe auf eine Velo-Vorlage.',
    'Under «Building blocks» no ski block is in sight. Open «For other sports» at the end: the ski blocks are there, one tap adds one.': 'Unter «Bausteine» steht kein Ski-Baustein. Öffne am Ende «Für andere Sportarten»: Dort sind die Ski-Bausteine, ein Tipp nimmt einen dazu.',
  },
};
