// «Für heute» und «Gestern» (Noah 29.11.2026 «a»): the recommendation of the day under the chips and the review of yesterday, one calculation
export default {
  title: 'Today thinks along',
  lead: 'A card «For today» under the chips tells you what fits today, and a card «Yesterday» shows what yesterday was.',
  points: [
    {
      text: 'The card «For today» gives one recommendation from your values, the week and the weather, with one button',
      go: { href: '#/', where: 'Shows right under the chips on Today, in the evening it looks to tomorrow.' },
    },
    {
      text: 'Under «Why?» you see your values against your usual and set «Careful / Normal / Bold»; «Wrong for me» teaches the card',
      go: { href: '#/', where: 'Shows right under the chips on Today.' },
    },
    {
      text: 'The card «Yesterday» shows three numbers with your usual, what you ticked and how it fits today',
      go: { href: '#/', where: 'Shows on Today above the weekly card, until you tap «Not today».' },
    },
  ],
  test: [
    'Open Today: right under the chips the card «For today» shows a title, one sentence and a button. Tap «Why?»: your values stand there, with «Careful / Normal / Bold» below.',
    'Tap «Wrong for me» and pick a reason: the card is gone for today. If today holds a planned session, «Move to tomorrow» moves it, «Undo» takes it back.',
    'Above the weekly card the card «Yesterday» shows three numbers. Under «Stayed open» tap «Move to today»: the tasks get today as their day.',
  ],
  since: [],
  de: {
    'Today thinks along': 'Heute denkt mit',
    'A card «For today» under the chips tells you what fits today, and a card «Yesterday» shows what yesterday was.': 'Eine Karte «Für heute» unter den Chips sagt dir, was heute passt, und die Karte «Gestern» zeigt, wie gestern war.',
    'The card «For today» gives one recommendation from your values, the week and the weather, with one button': 'Die Karte «Für heute» gibt eine Empfehlung aus deinen Werten, der Woche und dem Wetter, mit einem Knopf',
    'Shows right under the chips on Today, in the evening it looks to tomorrow.': 'Steht direkt unter den Chips auf Heute, am Abend schaut sie auf morgen.',
    'Under «Why?» you see your values against your usual and set «Careful / Normal / Bold»; «Wrong for me» teaches the card': 'Unter «Warum?» siehst du deine Werte gegen dein Übliches und stellst «Vorsichtig / Normal / Mutig» ein; «Passt nicht» lehrt die Karte',
    'Shows right under the chips on Today.': 'Steht direkt unter den Chips auf Heute.',
    'The card «Yesterday» shows three numbers with your usual, what you ticked and how it fits today': 'Die Karte «Gestern» zeigt drei Zahlen mit deinem Üblichen, was du abgehakt hast und wie es zu heute passt',
    'Shows on Today above the weekly card, until you tap «Not today».': 'Steht auf Heute über der Wochenkarte, bis du «Heute nicht» tippst.',
    'Open Today: right under the chips the card «For today» shows a title, one sentence and a button. Tap «Why?»: your values stand there, with «Careful / Normal / Bold» below.': 'Öffne Heute: direkt unter den Chips zeigt die Karte «Für heute» einen Titel, einen Satz und einen Knopf. Tippe «Warum?»: dort stehen deine Werte, darunter «Vorsichtig / Normal / Mutig».',
    'Tap «Wrong for me» and pick a reason: the card is gone for today. If today holds a planned session, «Move to tomorrow» moves it, «Undo» takes it back.': 'Tippe «Passt nicht» und wähle einen Grund: die Karte ist für heute weg. Steht heute eine Einheit im Plan, verschiebt «Auf morgen verschieben» sie, «Rückgängig» nimmt es zurück.',
    'Above the weekly card the card «Yesterday» shows three numbers. Under «Stayed open» tap «Move to today»: the tasks get today as their day.': 'Über der Wochenkarte zeigt die Karte «Gestern» drei Zahlen. Tippe unter «Liegen geblieben» auf «Auf heute schieben»: die Aufgaben bekommen heute als Tag.',
  },
};
