// «Haken-Verlauf» als Liste, «Woher kommt die Zahl?», Selbsttest, «Immer so zählen» (Noah 29.11.2026 «2-5», Thread «Abhaken auf einen Blick verbessern»)
export default {
  title: 'Your ticks as a list, and every number explains itself',
  lead: 'Auswerten › Woche shows every tick as a line with date, time and device, explains each sentence, checks itself once a week, and your watch can count as «Gym» by itself.',
  points: [
    { text: 'The tick history is also a list: every tick with day, time, what was logged and the device (phone, computer, Strava, watch)', go: { href: '#/auswerten/woche', steps: [{ sel: '[data-haken-verlauf]' }] } },
    { text: 'A tap on a sentence of «Your day and your week» shows the ticks behind the number', go: { href: '#/auswerten/woche', steps: [{ sel: '[data-tagwoche]' }], where: 'Auswerten › Woche, card «Your day and your week»: shows once the week has ticks.' } },
    { text: 'Once a week the app checks its numbers against your ticks and tells you where they differ', go: { href: '#/auswerten/woche', steps: [{ sel: '[data-haken-verlauf]' }] } },
  ],
  small: [
    { box: 'new', text: 'On «Count?» a button «Always count like this» lets «Sport» and «Aerobic Workout» of your watch count for «Gym» by themselves; you can stop it there.' },
    { box: 'new', text: 'Two activities with the same name can be merged right in the tick history.' },
  ],
  test: [
    'Open Auswerten › Woche, in the card «Tick history» choose «List»: open a week and read day, time and device of a tick.',
    'In the card «Your day and your week» tap a sentence: a window lists the ticks it was made from.',
    'Tick something on Heute on your phone, then open the list on your computer: the new tick says «Phone».',
  ],
  since: [],
  de: {
    'Auswerten › Woche, card «Your day and your week»: shows once the week has ticks.': 'Auswerten › Woche, Karte «Dein Tag und deine Woche»: erscheint, sobald die Woche Haken hat.',
    'Your ticks as a list, and every number explains itself': 'Deine Haken als Liste, und jede Zahl erklärt sich',
    'Auswerten › Woche shows every tick as a line with date, time and device, explains each sentence, checks itself once a week, and your watch can count as «Gym» by itself.': 'Auswerten › Woche zeigt jeden Haken als Zeile mit Datum, Uhrzeit und Gerät, erklärt jeden Satz, prüft sich einmal pro Woche selbst, und deine Uhr kann von selbst als «Gym» zählen.',
    'The tick history is also a list: every tick with day, time, what was logged and the device (phone, computer, Strava, watch)': 'Der Haken-Verlauf ist auch eine Liste: jeder Haken mit Tag, Uhrzeit, was geloggt wurde und Gerät (Handy, Computer, Strava, Uhr)',
    'A tap on a sentence of «Your day and your week» shows the ticks behind the number': 'Ein Tipp auf einen Satz von «Dein Tag und deine Woche» zeigt die Haken hinter der Zahl',
    'Once a week the app checks its numbers against your ticks and tells you where they differ': 'Einmal pro Woche prüft die App ihre Zahlen gegen deine Haken und sagt, wo sie abweichen',
    'On «Count?» a button «Always count like this» lets «Sport» and «Aerobic Workout» of your watch count for «Gym» by themselves; you can stop it there.': 'Bei «Zählen?» lässt ein Knopf «Immer so zählen» «Sport» und «Aerobic Workout» deiner Uhr von selbst für «Gym» zählen; dort kannst du es wieder beenden.',
    'Two activities with the same name can be merged right in the tick history.': 'Zwei Aktivitäten mit demselben Namen lassen sich gleich im Haken-Verlauf zusammenlegen.',
    'Open Auswerten › Woche, in the card «Tick history» choose «List»: open a week and read day, time and device of a tick.': 'Öffne Auswerten › Woche, wähle in der Karte «Haken-Verlauf» «Liste»: öffne eine Woche und lies Tag, Uhrzeit und Gerät eines Hakens.',
    'In the card «Your day and your week» tap a sentence: a window lists the ticks it was made from.': 'Tippe in der Karte «Dein Tag und deine Woche» auf einen Satz: ein Fenster listet die Haken, aus denen er entstand.',
    'Tick something on Heute on your phone, then open the list on your computer: the new tick says «Phone».': 'Hake auf Heute am Handy etwas ab und öffne dann die Liste am Computer: der neue Haken sagt «Handy».',
  },
};
