// «Vorschläge in den Wochenplan übernehmen» (Noah 06.12.2026 «1a 2b 3b 4a 5», Thread «Wochenplan-Vorschläge verlässlich machen»), erster Teil: die Seite «Woche»
export default {
  title: 'Put a suggestion into the week',
  lead: 'A suggestion on the week page now opens a small window: the app proposes the day, you choose day and time. It tells you when the week is full.',
  points: [
    { text: 'Take on a suggestion in «Still to plan» opens a window with the proposed day; you choose the time and the minutes, and «Plan it» writes it. Undo takes it back', go: { href: '#/week', where: 'Week › Still to plan.' } },
    { text: 'When the week would be over your weekly plan, the window says so and names the open unit that could give way. Nothing is removed for you', go: { href: '#/week', where: 'Week › Still to plan › Take.' } },
    { text: 'Every activity you tick in Active can be suggested: when its last tick is as long ago as your own usual gap and it is not planned this week, it stands in «Still to plan». You can switch the source off', go: { href: '#/week', where: 'Week › Still to plan › Where do the suggestions come from?' } },
  ],
  small: [],
  test: [
    'Open Week, open «Still to plan» and look for an activity of yours, for example Yoga («days since the last tick, usually every k days»).',
    'Tap Take: a window opens with the proposed day marked. Choose a time and tap «Plan it».',
    'The unit stands on that day with the time; tap Undo in the message: it is gone and the suggestion is back.',
  ],
  since: [],
  de: {
    'Put a suggestion into the week': 'Einen Vorschlag in die Woche legen',
    'A suggestion on the week page now opens a small window: the app proposes the day, you choose day and time. It tells you when the week is full.': 'Ein Vorschlag auf der Seite «Woche» öffnet jetzt ein kleines Fenster: Die App schlägt den Tag vor, du wählst Tag und Uhrzeit. Sie sagt dir, wenn die Woche voll ist.',
    'Take on a suggestion in «Still to plan» opens a window with the proposed day; you choose the time and the minutes, and «Plan it» writes it. Undo takes it back': '«Übernehmen» bei einem Vorschlag in «Noch einplanen» öffnet ein Fenster mit dem vorgeschlagenen Tag; du wählst Uhrzeit und Minuten, «Einplanen» schreibt es. «Rückgängig» nimmt es zurück.',
    'Week › Still to plan.': 'Woche › Noch einplanen.',
    'When the week would be over your weekly plan, the window says so and names the open unit that could give way. Nothing is removed for you': 'Wäre die Woche über deinem Wochenplan, sagt das Fenster es und nennt die offene Einheit, die weichen könnte. Es wird nichts für dich entfernt.',
    'Week › Still to plan › Take.': 'Woche › Noch einplanen › Übernehmen.',
    'Every activity you tick in Active can be suggested: when its last tick is as long ago as your own usual gap and it is not planned this week, it stands in «Still to plan». You can switch the source off': 'Jede Aktivität, die du in Aktiv abhakst, kann vorgeschlagen werden: Ist der letzte Haken so lange her wie dein üblicher Abstand und ist sie diese Woche nicht eingeplant, steht sie in «Noch einplanen». Die Quelle lässt sich ausschalten.',
    'Week › Still to plan › Where do the suggestions come from?': 'Woche › Noch einplanen › Woher kommen die Vorschläge?',
    'Open Week, open «Still to plan» and look for an activity of yours, for example Yoga («days since the last tick, usually every k days»).': 'Öffne Woche, öffne «Noch einplanen» und suche eine Aktivität von dir, zum Beispiel Yoga («seit n Tagen nicht abgehakt, sonst alle k Tage»).',
    'Tap Take: a window opens with the proposed day marked. Choose a time and tap «Plan it».': 'Tippe «Übernehmen»: Ein Fenster öffnet sich, der vorgeschlagene Tag ist markiert. Wähle eine Uhrzeit und tippe «Einplanen».',
    'The unit stands on that day with the time; tap Undo in the message: it is gone and the suggestion is back.': 'Die Einheit steht an diesem Tag mit der Uhrzeit; tippe in der Meldung «Rückgängig»: Sie ist weg und der Vorschlag ist wieder da.',
  },
};
