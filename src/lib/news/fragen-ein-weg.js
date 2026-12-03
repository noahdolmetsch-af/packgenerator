// «Fragen an dich selbst: ein Weg» (Noah 01.12.2026 «1-9», Punkt 7 der Vereinfachung): Heute stellt eine Frage nach der anderen, die lange Runde heisst «Mehr Fragen»
export default {
  title: 'One way to your questions',
  lead: 'Today asks one question after the other. The long round is under «More questions», and the results are under Analysis › Course.',
  points: [
    { text: 'Today has no second start for the questions any more: the strip asks one question, «More questions» opens the long round', go: { href: '#/', steps: [{ sel: '[data-moment]' }], where: 'Today: the strip with the question of the moment.' } },
    { text: 'Me › Wi gaht\'s? is only the editor of your questions, with a line that says where you answer and where the results are', go: { href: '#/me/abfragen', steps: [{ sel: '[data-ab-where]' }] } },
  ],
  small: [{ box: 'fixed', text: 'Nothing is gone: your answers, the old addresses and the search stay' }],
  test: [
    'Open Today: under the greeting stands one question, with the quiet line «More questions» below it. Tap «Not today»: only that line is left.',
    'Tap «More questions»: the long round opens in its window.',
    'Open Me › Wi gaht\'s?: the page starts with your questions; the line at the side names «More questions» and leads to Analysis › Course.',
  ],
  since: [],
  de: {
    'One way to your questions': 'Ein Weg zu deinen Fragen',
    'Today asks one question after the other. The long round is under «More questions», and the results are under Analysis › Course.': 'Heute stellt eine Frage nach der anderen. Die lange Runde steht unter «Weitere Fragen», die Ergebnisse unter Auswerten › Verlauf.',
    'Today has no second start for the questions any more: the strip asks one question, «More questions» opens the long round': 'Heute hat keinen zweiten Start für die Fragen mehr: der Streifen stellt eine Frage, «Weitere Fragen» öffnet die lange Runde',
    'Today: the strip with the question of the moment.': 'Heute: der Streifen mit der Frage des Moments.',
    'Me › Wi gaht\'s? is only the editor of your questions, with a line that says where you answer and where the results are': 'Ich › «Wi gaht\'s?» ist nur noch der Editor deiner Fragen, mit einer Zeile, die sagt, wo du antwortest und wo die Ergebnisse stehen',
    'Nothing is gone: your answers, the old addresses and the search stay': 'Nichts ist weg: deine Antworten, die alten Adressen und die Suche bleiben',
    'Open Today: under the greeting stands one question, with the quiet line «More questions» below it. Tap «Not today»: only that line is left.': 'Öffne Heute: unter dem Gruss steht eine Frage, darunter die ruhige Zeile «Weitere Fragen». Tippe «Heute nicht»: es bleibt nur diese Zeile.',
    'Tap «More questions»: the long round opens in its window.': 'Tippe «Weitere Fragen»: die lange Runde öffnet sich in ihrem Fenster.',
    'Open Me › Wi gaht\'s?: the page starts with your questions; the line at the side names «More questions» and leads to Analysis › Course.': 'Öffne Ich › «Wi gaht\'s?»: die Seite beginnt mit deinen Fragen; die Zeile daneben nennt «Weitere Fragen» und führt zu Auswerten › Verlauf.',
  },
};
