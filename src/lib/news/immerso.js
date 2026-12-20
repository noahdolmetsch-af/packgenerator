// «Immer so?» (Noah «1-5a» 19.12.2026, Thread «User Experience mutiger und unkonventioneller machen», docs/decisions/immerso.md)
export default {
  title: 'Always like this? The app learns instead of asking for settings',
  lead: 'A trial: when you do the same thing three times, Today asks once whether it should always be like this. At most one question a day.',
  since: ['f.immerso'],
  points: [
    { text: 'An item you keep putting into another bag, a care you do at another distance, a row of «Up now» you keep putting off: one question on Today', go: { href: '#/' } },
    { text: '«Yes, always» makes it the rule, «No, thanks» never asks again, «later» waits a week', go: { href: '#/' } },
    { text: 'Your rules stand on «What the app learned»; deleting one puts the thing back as it was; the switch is under Me › Appearance › To try out', go: { href: '#/gelernt', where: 'Auswerten › Erreicht › Erkenntnisse, at the end: «Always like this?».' } },
  ],
  test: [
    'Put off the same row of «Up now» (for example the ride idea) with «later» on three different days: on the next day Today asks «Always like this? Leave out … for good».',
    'Tap «Yes, always»: the row stays away, and «Undo» in the message brings everything back.',
    'Open Auswerten › Erreicht › Erkenntnisse: at the end «Always like this?» lists the rule; ⋯ › Delete puts the row back.',
  ],
  de: {
    'Always like this? The app learns instead of asking for settings': 'Immer so? Die App lernt, statt Einstellungen zu verlangen',
    'A trial: when you do the same thing three times, Today asks once whether it should always be like this. At most one question a day.':
      'Zum Ausprobieren: Wenn du dreimal dasselbe tust, fragt Heute einmal, ob es immer so sein soll. Höchstens eine Frage am Tag.',
    'An item you keep putting into another bag, a care you do at another distance, a row of «Up now» you keep putting off: one question on Today':
      'Ein Teil, das du immer in eine andere Tasche packst, eine Pflege, die du in einem anderen Abstand machst, eine Zeile von «Jetzt dran», die du immer wegschiebst: eine Frage auf Heute',
    '«Yes, always» makes it the rule, «No, thanks» never asks again, «later» waits a week': '«Ja, immer so» macht es zur Regel, «Nein, danke» fragt nie mehr, «später» wartet eine Woche',
    'Your rules stand on «What the app learned»; deleting one puts the thing back as it was; the switch is under Me › Appearance › To try out':
      'Deine Regeln stehen unter «Was die App gelernt hat»; löschst du eine, ist es wieder wie vorher; der Schalter steht unter Ich › Darstellung › Zum Ausprobieren',
    'Auswerten › Erreicht › Erkenntnisse, at the end: «Always like this?».': 'Auswerten › Erreicht › Erkenntnisse, am Schluss: «Immer so?».',
    'Put off the same row of «Up now» (for example the ride idea) with «later» on three different days: on the next day Today asks «Always like this? Leave out … for good».':
      'Schiebe dieselbe Zeile von «Jetzt dran» (zum Beispiel die Fahridee) an drei verschiedenen Tagen mit «später» weg: Am nächsten Tag fragt Heute «Immer so? … ganz weglassen».',
    'Tap «Yes, always»: the row stays away, and «Undo» in the message brings everything back.': 'Tippe «Ja, immer so»: Die Zeile bleibt weg, und «Rückgängig» in der Meldung holt alles zurück.',
    'Open Auswerten › Erreicht › Erkenntnisse: at the end «Always like this?» lists the rule; ⋯ › Delete puts the row back.':
      'Öffne Auswerten › Erreicht › Erkenntnisse: Am Schluss steht unter «Immer so?» die Regel; ⋯ › Löschen holt die Zeile zurück.',
  },
};
