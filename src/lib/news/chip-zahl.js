// Chip «Das brauchst du heute»: die Zahl bleibt sichtbar (Reparatur 18.12.2026)
export default {
  title: 'The number in «What you need today» stays visible',
  lead: 'With a long bike name the chip under «Tick off today» cut off the number. Now only the name is shortened.',
  points: [{ text: 'A long bike name no longer hides «5 due» in the chip «What you need today»', go: { href: '#/' } }],
  test: [
    'Give a bike a long name (for example «Gravelbike Carbon Rennversion») that has care due, and open Today.',
    'The chip under «Tick off today» shows the shortened name with «…», and the number («5 due») stays fully visible.',
  ],
  since: [],
  de: {
    'The number in «What you need today» stays visible': 'Die Zahl in «Das brauchst du heute» bleibt sichtbar',
    'With a long bike name the chip under «Tick off today» cut off the number. Now only the name is shortened.': 'Bei einem langen Velo-Namen schnitt der Chip unter «Heute abhaken» die Zahl ab. Jetzt wird nur noch der Name gekürzt.',
    'A long bike name no longer hides «5 due» in the chip «What you need today»': 'Ein langer Velo-Name versteckt «5 fällig» im Chip «Das brauchst du heute» nicht mehr',
    'Give a bike a long name (for example «Gravelbike Carbon Rennversion») that has care due, and open Today.': 'Gib einem Velo mit fälliger Pflege einen langen Namen (zum Beispiel «Gravelbike Carbon Rennversion») und öffne Heute.',
    'The chip under «Tick off today» shows the shortened name with «…», and the number («5 due») stays fully visible.': 'Der Chip unter «Heute abhaken» zeigt den gekürzten Namen mit «…», die Zahl («5 fällig») bleibt ganz sichtbar.',
  },
};
