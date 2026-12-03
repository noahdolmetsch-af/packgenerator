// «Nicht jetzt» (Noah 01.12.2026, Vereinfachung 1): ein Knopf mit drei Stufen statt sieben Wegschiebe-Wörtern auf Heute
export default {
  title: 'One button «Not now» on Heute',
  lead: '«For today», «Yesterday» and «Discover today» now have the same button «Not now» with three choices, and you find what you put away under Own values.',
  points: [
    { text: '«Not now» offers «Not today», «Not this week» (until Sunday) and «Never show again», with «Undo» for a moment', go: { href: '#/', where: 'Look at the card «For today»: tap «Not now» and choose a level.' } },
    { text: 'Everything you put away is listed under Me › Own values › «Put away on Heute», each with «Bring back»', go: { href: '#/me/werte', where: 'Open the line «Put away on Heute» at the bottom.' } },
  ],
  small: [],
  test: [
    'Open Heute and tap «Not now» on the card «For today»: three choices appear in the same line.',
    'Choose «Not this week»: the card is gone, a note offers «Undo». Reload: it stays away.',
    'Open Me › Own values › «Put away on Heute» and tap «Bring back»: the card is back on Heute.',
  ],
  since: [],
  de: {
    'One button «Not now» on Heute': 'Ein Knopf «Nicht jetzt» auf Heute',
    '«For today», «Yesterday» and «Discover today» now have the same button «Not now» with three choices, and you find what you put away under Own values.': '«Für heute», «Gestern» und «Heute entdecken» haben jetzt denselben Knopf «Nicht jetzt» mit drei Stufen. Was du weglegst, findest du unter «Eigene Werte».',
    '«Not now» offers «Not today», «Not this week» (until Sunday) and «Never show again», with «Undo» for a moment': '«Nicht jetzt» bietet «Heute nicht», «Diese Woche nicht» (bis Sonntag) und «Nicht mehr zeigen», mit «Rückgängig» für einen Moment',
    'Look at the card «For today»: tap «Not now» and choose a level.': 'Schau die Karte «Für heute» an: Tippe auf «Nicht jetzt» und wähle eine Stufe.',
    'Everything you put away is listed under Me › Own values › «Put away on Heute», each with «Bring back»': 'Alles, was du weglegst, steht unter Ich › Eigene Werte › «Auf Heute weggelegt», je mit «Zurückholen»',
    'Open the line «Put away on Heute» at the bottom.': 'Öffne unten die Zeile «Auf Heute weggelegt».',
    'Open Heute and tap «Not now» on the card «For today»: three choices appear in the same line.': 'Öffne Heute und tippe bei der Karte «Für heute» auf «Nicht jetzt»: Drei Möglichkeiten erscheinen in derselben Zeile.',
    'Choose «Not this week»: the card is gone, a note offers «Undo». Reload: it stays away.': 'Wähle «Diese Woche nicht»: Die Karte ist weg, ein Hinweis bietet «Rückgängig». Lade neu: Sie bleibt weg.',
    'Open Me › Own values › «Put away on Heute» and tap «Bring back»: the card is back on Heute.': 'Öffne Ich › Eigene Werte › «Auf Heute weggelegt» und tippe auf «Zurückholen»: Die Karte ist wieder auf Heute.',
  },
};
