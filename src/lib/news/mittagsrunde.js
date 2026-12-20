// «Mittagsrunde» und «Fragedichte» (Noah «1a 2c» 20.12.2026, Thread «Wi gaht's + Datenanalyse»): one news file, because one PR is one version
export default {
  title: 'Three rounds a day, and you choose how many questions',
  lead: 'Between 11:00 and 18:00 the card of the day on Heute asks the midday round of «Wi gaht\'s?»: mood and battery, one after the other. A new switch «Few · More · All» sets how many questions are on, and a question you do not want is hidden right in the round.',
  points: [
    { text: 'The «Midday round» sits at the top of the card of the day between 11:00 and 18:00 (mood and battery; with more questions switched on also head, shoulders and pull outdoors)', go: { href: '#/', where: 'Heute, card of the day, part «Day».' } },
    { text: 'The card «Daily» has a new message «Midday» at 13:00, off until you switch it on, not on a day you answered at noon', go: { href: '#/me/push', where: 'Ich, reminders on the phone, card «Daily».' } },
    { text: 'Ich › Wi gaht\'s: «How many questions?» with Few, More and All; More switches on about 40 questions and is on for you from now; in the round on Heute a «…» next to a question hides it', go: { href: '#/me/abfragen', where: 'Ich, Wi gaht\'s, settings of the questions, «How many questions?».' } },
  ],
  test: [
    'Open Heute between 11:00 and 18:00: the card of the day starts with the «Midday round». Tap an answer for the mood: the battery follows; after the second one it says «Done for now.»',
    'Open Ich › Reminders on the phone, card «Daily»: switch «Midday» on and set a time; it rings once a day and not after you answered at noon.',
    'Open Ich › Wi gaht\'s, tap «Settings of the questions» if it is closed: under «How many questions?» tap «More» and then «All»; the numbers on the buttons show how many questions each step switches on.',
    'Open Heute while a round is asking: tap the «…» next to the question and «Hide». The next question comes; «Undo» at the bottom brings the hidden one back.',
  ],
  de: {
    'Three rounds a day, and you choose how many questions': 'Drei Runden am Tag, und du wählst, wie viele Fragen',
    'Between 11:00 and 18:00 the card of the day on Heute asks the midday round of «Wi gaht\'s?»: mood and battery, one after the other. A new switch «Few · More · All» sets how many questions are on, and a question you do not want is hidden right in the round.': 'Zwischen 11 und 18 Uhr fragt die Tageskarte auf Heute die Mittags-Runde von «Wi gaht\'s?»: Stimmung und Akku, eine Frage nach der anderen. Ein neuer Regler «Wenig · Mehr · Alle» stellt ein, wie viele Fragen an sind, und eine Frage, die du nicht willst, blendest du gleich in der Runde aus.',
    'The «Midday round» sits at the top of the card of the day between 11:00 and 18:00 (mood and battery; with more questions switched on also head, shoulders and pull outdoors)': 'Die «Mittags-Runde» steht zwischen 11 und 18 Uhr oben in der Tageskarte (Stimmung und Akku; mit mehr eingeschalteten Fragen auch Kopf, Schultern und Zug nach draussen)',
    'Heute, card of the day, the round, «…» next to the question.': 'Heute, Tageskarte, die Runde, «…» neben der Frage.',
    'Heute, card of the day, part «Day».': 'Heute, Tageskarte, Teil «Tag».',
    'The card «Daily» has a new message «Midday» at 13:00, off until you switch it on, not on a day you answered at noon': 'Die Karte «Täglich» hat eine neue Mitteilung «Mittag» um 13:00, aus bis du sie einschaltest, nicht an einem Tag, an dem du mittags geantwortet hast',
    'Ich, reminders on the phone, card «Daily».': 'Ich, Erinnerungen aufs Handy, Karte «Täglich».',
    'Open Heute between 11:00 and 18:00: the card of the day starts with the «Midday round». Tap an answer for the mood: the battery follows; after the second one it says «Done for now.»': 'Öffne Heute zwischen 11 und 18 Uhr: die Tageskarte beginnt mit der «Mittags-Runde». Tippe eine Antwort bei der Stimmung: der Akku folgt; nach der zweiten steht «Für jetzt geschafft.»',
    'Open Ich › Reminders on the phone, card «Daily»: switch «Midday» on and set a time; it rings once a day and not after you answered at noon.': 'Öffne Ich › Erinnerungen aufs Handy, Karte «Täglich»: schalte «Mittag» ein und stelle eine Zeit; es klingelt einmal am Tag und nicht, wenn du mittags schon geantwortet hast.',
    'Ich › Wi gaht\'s: «How many questions?» with Few, More and All; More switches on about 40 questions and is on for you from now; in the round on Heute a «…» next to a question hides it': 'Ich › Wi gaht\'s: «Wie viele Fragen?» mit Wenig, Mehr und Alle; «Mehr» schaltet etwa 40 Fragen ein und ist ab jetzt bei dir eingestellt; in der Runde auf Heute blendet das «…» neben einer Frage sie aus',
    'Ich, Wi gaht\'s, settings of the questions, «How many questions?».': 'Ich, Wi gaht\'s, Einstellungen der Fragen, «Wie viele Fragen?».',
    'Open Ich › Wi gaht\'s, tap «Settings of the questions» if it is closed: under «How many questions?» tap «More» and then «All»; the numbers on the buttons show how many questions each step switches on.': 'Öffne Ich › Wi gaht\'s, tippe «Einstellungen der Fragen», wenn die Zeile zu ist: unter «Wie viele Fragen?» tippe «Mehr» und dann «Alle»; die Zahlen auf den Knöpfen zeigen, wie viele Fragen jeder Schritt einschaltet.',
    'Open Heute while a round is asking: tap the «…» next to the question and «Hide». The next question comes; «Undo» at the bottom brings the hidden one back.': 'Öffne Heute, während eine Runde fragt: tippe das «…» neben der Frage und «Ausblenden». Die nächste Frage kommt; «Rückgängig» unten holt die ausgeblendete zurück.',
  },
};
