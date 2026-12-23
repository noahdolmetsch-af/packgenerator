// «Wie war's? nutzen» (Noah «1c 2a 3b 4a 5a» 23.12.2026, Thread «Wie war's?-Antworten sinnvoll nutzen»): a word gives something back at once and later
export default {
  title: 'Your «How was it?» answers give something back',
  lead: 'After a tap the app says what it makes of it, and over the weeks it shows where your feeling and your pulse do not go together.',
  points: [
    { text: 'After «light», «good» or «hard» a quiet line says «The 2nd hard session this week» and how the last time of the same sport went', go: { href: '#/flow', where: 'Shows on Aktiv in the card «Wie war’s?» right after you tap a word.' } },
    { text: 'On a training page under «How hard was it?»: «Harder than usual: at Ø Puls 128 you usually say «good»», measured only against your own answers', go: { href: '#/flow/training?view=list', where: 'Open an activity with an answer from the list; the line stands under the answer once you have given enough answers for that sport.' } },
    { text: 'In Auswerten › Week, «How you felt»: your words of the period and up to three sessions where word and pulse do not go together', go: { href: '#/auswerten/woche', where: 'Unfold «How you felt» on the page; the words of the period stand under the three values.' } },
  ],
  small: [
    { box: 'new', text: 'On Heute in «Dein Körper heute»: one quiet line when you called three or more sessions of the week «hard», without any advice', go: { href: '#/', where: 'Shows under the values of «Dein Körper heute» once three sessions of the week were «hard».' } },
    { box: 'new', text: 'The words for the workouts of your watch (treadmill, tennis) count like the ones for Strava', go: { href: '#/me/weiss', where: 'In «Where your answers go» and in the sentence about rides after short nights.' } },
    { box: 'fixed', text: 'The card no longer says «Only on this device»: your answer travels with the sync and the backup', go: null },
  ],
  test: [
    'On Aktiv answer a session with «hard» in the card «Wie war’s?»: under the word a line says which hard session of the week it is.',
    'Open Auswerten › Woche, unfold «How you felt»: the words of the period stand under the three values.',
    'Ich › Was die App über dich weiss: the card «Wie war’s?» after training says where the words count.',
  ],
  since: [],
  de: {
    'Your «How was it?» answers give something back': 'Deine Antworten auf «Wie war’s?» geben etwas zurück',
    'After a tap the app says what it makes of it, and over the weeks it shows where your feeling and your pulse do not go together.': 'Nach dem Tipp sagt die App, was sie daraus macht, und über die Wochen zeigt sie, wo dein Gefühl und dein Puls nicht zusammenpassen.',
    'After «light», «good» or «hard» a quiet line says «The 2nd hard session this week» and how the last time of the same sport went': 'Nach «leicht», «gut» oder «hart» sagt eine ruhige Zeile «Die 2. harte Einheit diese Woche» und wie das letzte Mal derselben Sportart war',
    'Shows on Aktiv in the card «Wie war’s?» right after you tap a word.': 'Steht auf Aktiv in der Karte «Wie war’s?» gleich nach dem Tipp auf ein Wort.',
    'On a training page under «How hard was it?»: «Harder than usual: at Ø Puls 128 you usually say «good»», measured only against your own answers': 'Auf der Seite eines Trainings unter «Wie anstrengend war es?»: «Härter als sonst: bei Ø Puls 128 sagst du sonst «gut»», gemessen nur an deinen eigenen Antworten',
    'Open an activity with an answer from the list; the line stands under the answer once you have given enough answers for that sport.': 'Öffne aus der Liste ein Training mit einer Antwort; die Zeile steht unter der Antwort, sobald du für diese Sportart genug Antworten gegeben hast.',
    'In Auswerten › Week, «How you felt»: your words of the period and up to three sessions where word and pulse do not go together': 'In Auswerten › Woche, «Wie du dich gefühlt hast»: deine Wörter des Zeitraums und bis zu drei Einheiten, bei denen Wort und Puls nicht zusammenpassen',
    'Unfold «How you felt» on the page; the words of the period stand under the three values.': 'Klappe auf der Seite «Wie du dich gefühlt hast» auf: die Wörter des Zeitraums stehen unter den drei Werten.',
    'On Heute in «Dein Körper heute»: one quiet line when you called three or more sessions of the week «hard», without any advice': 'Auf Heute in «Dein Körper heute»: eine ruhige Zeile, wenn du drei oder mehr Einheiten der Woche «hart» genannt hast, ohne jeden Rat',
    'Shows under the values of «Dein Körper heute» once three sessions of the week were «hard».': 'Steht unter den Werten von «Dein Körper heute», sobald drei Einheiten der Woche «hart» waren.',
    'The words for the workouts of your watch (treadmill, tennis) count like the ones for Strava': 'Die Wörter zu den Trainings deiner Uhr (Laufband, Tennis) zählen wie die zu Strava',
    'In «Where your answers go» and in the sentence about rides after short nights.': 'In «Wohin deine Antworten fliessen» und im Satz über Fahrten nach kurzen Nächten.',
    'The card no longer says «Only on this device»: your answer travels with the sync and the backup': 'Die Karte sagt nicht mehr «Nur auf diesem Gerät»: deine Antwort reist mit dem Abgleich und der Sicherung',
    'On Aktiv answer a session with «hard» in the card «Wie war’s?»: under the word a line says which hard session of the week it is.': 'Beantworte auf Aktiv in der Karte «Wie war’s?» eine Einheit mit «hart»: unter dem Wort sagt eine Zeile, die wievielte harte Einheit der Woche es ist.',
    'Open Auswerten › Woche, unfold «How you felt»: the words of the period stand under the three values.': 'Öffne Auswerten › Woche und klappe «Wie du dich gefühlt hast» auf: die Wörter des Zeitraums stehen unter den drei Werten.',
    'Ich › Was die App über dich weiss: the card «Wie war’s?» after training says where the words count.': 'Ich › Was die App über dich weiss: die Karte «Wie war’s?» nach dem Training sagt, wo die Wörter zählen.',
  },
};
