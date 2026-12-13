// «Ladebild hängt, laufende Sitzung sagt es» (Noah 13.12.2026): back from another app during a meditation the grey frame stayed
export default {
  title: 'No more stuck grey screen',
  lead: 'If the app stays grey after you come back, it loads itself again. A running meditation says so on its page.',
  points: [
    { text: 'During a meditation the page says «läuft gerade» and «läuft seit 06:56» instead of showing the last session', go: { href: '#/flow/act/meditation', where: 'Meditation, while a session runs (start one with «Start now»).' } },
  ],
  small: [{ box: 'new', text: 'The grey start frame that stays after a switch between apps loads again by itself after 10 seconds' }],
  test: [
    'Open Meditation and start a session (the 20-minute one is fine).',
    'Close the window with the small arrow: the page says «running now» in the header and «running since …» under the button, not the day of the last session.',
    'Switch to another app for a few minutes and come back: the app is not grey, and the time of the session is right.',
  ],
  since: [],
  de: {
    'No more stuck grey screen': 'Kein hängendes graues Bild mehr',
    'If the app stays grey after you come back, it loads itself again. A running meditation says so on its page.': 'Bleibt die App nach dem Zurückkommen grau, lädt sie sich selbst neu. Eine laufende Meditation sagt es auf ihrer Seite.',
    'During a meditation the page says «läuft gerade» and «läuft seit 06:56» instead of showing the last session': 'Während einer Meditation steht auf der Seite «läuft gerade» und «läuft seit 06:56», nicht die letzte Sitzung',
    'Meditation, while a session runs (start one with «Start now»).': 'Meditation, solange eine Sitzung läuft (starte eine mit «Jetzt starten»).',
    'The grey start frame that stays after a switch between apps loads again by itself after 10 seconds': 'Das graue Startbild, das nach einem Wechsel zwischen Apps stehen bleibt, lädt nach 10 Sekunden von selbst neu',
    'Open Meditation and start a session (the 20-minute one is fine).': 'Öffne Meditation und starte eine Sitzung (die mit 20 Minuten genügt).',
    'Close the window with the small arrow: the page says «running now» in the header and «running since …» under the button, not the day of the last session.': 'Schliesse das Fenster mit dem kleinen Pfeil: Die Seite sagt oben «läuft gerade» und unter dem Knopf «läuft seit …», nicht den Tag der letzten Sitzung.',
    'Switch to another app for a few minutes and come back: the app is not grey, and the time of the session is right.': 'Wechsle für ein paar Minuten in eine andere App und komm zurück: Die App ist nicht grau, und die Zeit der Sitzung stimmt.',
  },
};
