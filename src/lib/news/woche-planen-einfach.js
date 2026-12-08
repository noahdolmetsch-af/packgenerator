// «Woche planen einfacher» (Noah «1-6a» 07.12.2026, Thread «Wochenplan-Vorschläge verlässlich machen»): eine Seite statt vier Schritte
export default {
  title: 'Plan the week on one page',
  lead: 'One page instead of four steps: the app proposes your usual week, you change what you like.',
  points: [
    { text: 'Plan the week now shows the whole week at once. «As usual» proposes the weekdays, times and minutes you usually train, from your ticks of the last four weeks; tap a proposal to change day, time or minutes, or tap «Take all»', go: { href: '#/week/plan', where: 'Week › Plan the week.' } },
    { text: 'Pull any activity from «My activities» onto a day (or tap it), and see how the week compares with a usual week of yours, without a percentage', go: { href: '#/week/plan', where: 'Week › Plan the week › My activities.' } },
    { text: 'To-dos and bike service wait under «Still without a day», never more than two a day. The line «Last week» now uses the same numbers as the week before, and an activity you deleted is called «Deleted activity» instead of its code', go: { href: '#/week', where: 'Week › the line under the title.' } },
  ],
  small: [],
  test: [
    'Open Week › Plan the week. Under the title «As usual» is chosen; the days show dashed proposals with a time.',
    'Tap a proposal: choose another time and tap «Plan it». The session stands on its day; «Undo» takes it back.',
    'Pull an activity from «My activities» onto a day, or tap it and choose the day. Then tap «Take all» or «Finish».',
  ],
  since: [],
  de: {
    'Plan the week on one page': 'Woche planen auf einer Seite',
    'One page instead of four steps: the app proposes your usual week, you change what you like.': 'Eine Seite statt vier Schritten: Die App schlägt deine übliche Woche vor, du änderst, was du willst.',
    'Plan the week now shows the whole week at once. «As usual» proposes the weekdays, times and minutes you usually train, from your ticks of the last four weeks; tap a proposal to change day, time or minutes, or tap «Take all»': 'Woche planen zeigt jetzt die ganze Woche auf einmal. «Wie meistens» schlägt die Wochentage, Uhrzeiten und Minuten vor, an denen du meistens trainierst, aus deinen Haken der letzten vier Wochen; tippe einen Vorschlag an, um Tag, Zeit oder Minuten zu ändern, oder tippe «Alle übernehmen»',
    'Week › Plan the week.': 'Woche › Woche planen.',
    'Pull any activity from «My activities» onto a day (or tap it), and see how the week compares with a usual week of yours, without a percentage': 'Zieh eine beliebige Aktivität aus «Meine Aktivitäten» auf einen Tag (oder tipp sie an) und sieh, wie die Woche zu einer üblichen Woche von dir passt, ohne Prozentzahl',
    'Week › Plan the week › My activities.': 'Woche › Woche planen › Meine Aktivitäten.',
    'To-dos and bike service wait under «Still without a day», never more than two a day. The line «Last week» now uses the same numbers as the week before, and an activity you deleted is called «Deleted activity» instead of its code': 'To-dos und Velo-Service warten unter «Noch ohne Tag», nie mehr als zwei pro Tag. Die Zeile «Letzte Woche» nimmt jetzt dieselben Zahlen wie die Woche davor, und eine gelöschte Aktivität heisst «Gelöschte Aktivität» statt wie ihr Code',
    'Week › the line under the title.': 'Woche › die Zeile unter dem Titel.',
    'Open Week › Plan the week. Under the title «As usual» is chosen; the days show dashed proposals with a time.': 'Öffne Woche › Woche planen. Unter dem Titel ist «Wie meistens» gewählt; die Tage zeigen gestrichelte Vorschläge mit Uhrzeit.',
    'Tap a proposal: choose another time and tap «Plan it». The session stands on its day; «Undo» takes it back.': 'Tippe einen Vorschlag an: wähle eine andere Zeit und tippe «Einplanen». Die Einheit steht an ihrem Tag; «Rückgängig» nimmt sie zurück.',
    'Pull an activity from «My activities» onto a day, or tap it and choose the day. Then tap «Take all» or «Finish».': 'Zieh eine Aktivität aus «Meine Aktivitäten» auf einen Tag, oder tippe sie an und wähle den Tag. Dann tippe «Alle übernehmen» oder «Fertig».',
  },
};
