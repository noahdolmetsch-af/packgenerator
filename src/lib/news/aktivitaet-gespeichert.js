// «Speichern sagt es immer» (Noah «a» 29.12.2026, Thread «Skipiste als Abhaken-Aktivität erfassen»): a note with Undo after saving an activity
export default {
  title: 'Saving an activity now says so',
  lead: 'After «Save» a short note says that the activity is saved, with «Undo».',
  points: [
    { text: 'New sport or changed sport: after «Save» a note «… added.» or «… saved.» stands at the bottom, «Undo» takes it back', go: { href: '#/flow/new', where: 'Tick off today › My sports › «New sport», then «Save».' } },
  ],
  small: [],
  test: [
    'Open Tick off today › My sports › «New sport», type a name and tap «Save».',
    'The page goes back to the list and a note «… added.» shows with «Undo».',
    'Tap «Undo»: the sport is gone again.',
  ],
  since: [],
  de: {
    'Saving an activity now says so': 'Speichern einer Aktivität sagt es jetzt',
    'After «Save» a short note says that the activity is saved, with «Undo».': 'Nach «Speichern» sagt eine kurze Meldung, dass die Aktivität gespeichert ist, mit «Rückgängig».',
    'New sport or changed sport: after «Save» a note «… added.» or «… saved.» stands at the bottom, «Undo» takes it back': 'Neue oder geänderte Aktivität: Nach «Speichern» steht unten eine Meldung «… hinzugefügt.» oder «… gespeichert.», «Rückgängig» nimmt sie zurück',
    'Tick off today › My sports › «New sport», then «Save».': 'Heute abhaken › Meine Aktivitäten › «Neue Aktivität», dann «Speichern».',
    'Open Tick off today › My sports › «New sport», type a name and tap «Save».': 'Öffne Heute abhaken › Meine Aktivitäten › «Neue Aktivität», schreibe einen Namen und tippe auf «Speichern».',
    'The page goes back to the list and a note «… added.» shows with «Undo».': 'Die Seite geht zurück zur Liste und eine Meldung «… hinzugefügt.» erscheint mit «Rückgängig».',
    'Tap «Undo»: the sport is gone again.': 'Tippe auf «Rückgängig»: Die Aktivität ist wieder weg.',
  },
};
