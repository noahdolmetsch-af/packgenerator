// «Übliche Dauer aus deinen Einträgen» (Noah 09.12.2026 «a», Thread «Alle Auswertungen mit allen Daten sicherstellen»)
export default {
  title: 'Usual duration from your own entries',
  lead: 'Where you typed the minutes yourself, the app now proposes the usual duration of the sport and you tap once to take it.',
  points: [
    { text: 'In «My activities» the fold «Usual duration» shows «You usually enter 40 min» under a sport and a button to take it, with Undo', go: { href: '#/flow/sports', where: 'My activities: the fold «Usual duration».' } },
  ],
  small: [],
  test: [
    'Open My activities and unfold «Usual duration»: under a sport where you often typed minutes, the line «You usually enter … min» and the button «… min take over» show.',
    'Tap the button: the sport counts with that duration from now on, and «Undo» takes it back.',
  ],
  since: [],
  de: {
    'Usual duration from your own entries': 'Übliche Dauer aus deinen eigenen Einträgen',
    'Where you typed the minutes yourself, the app now proposes the usual duration of the sport and you tap once to take it.': 'Wo du die Minuten selbst eingetragen hast, schlägt die App jetzt die übliche Dauer der Sportart vor, und du übernimmst sie mit einem Tipp.',
    'In «My activities» the fold «Usual duration» shows «You usually enter 40 min» under a sport and a button to take it, with Undo': 'In «Meine Aktivitäten» zeigt die Zeile «Übliche Dauer» unter einer Sportart «Du trägst meist 40 Min ein» und einen Knopf zum Übernehmen, mit Rückgängig',
    'My activities: the fold «Usual duration».': 'Meine Aktivitäten: die Zeile «Übliche Dauer».',
    'Open My activities and unfold «Usual duration»: under a sport where you often typed minutes, the line «You usually enter … min» and the button «… min take over» show.': 'Öffne Meine Aktivitäten und klappe «Übliche Dauer» auf: Unter einer Sportart, bei der du oft Minuten eingetragen hast, stehen die Zeile «Du trägst meist … Min ein» und der Knopf «… Min übernehmen».',
    'Tap the button: the sport counts with that duration from now on, and «Undo» takes it back.': 'Tippe auf den Knopf: Die Sportart zählt ab jetzt mit dieser Dauer, und «Rückgängig» nimmt es zurück.',
  },
};
