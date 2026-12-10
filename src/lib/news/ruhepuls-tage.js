// «Tage bis Ruhepuls normal» (Noah 09.12.2026 «alle 1-12», Idee 12)
export default {
  title: 'How many days your resting pulse needs after a long ride',
  lead: 'Under «After a long ride» Auswerten now says how many days your resting pulse needed to be back at your usual, next to the line for your HRV.',
  points: [
    { text: 'After a ride of 3 hours or more: the number of days until your resting pulse is back at or under your usual, the middle of your rides of the last 12 months', go: { href: '#/auswerten/verlauf', where: 'Auswerten › Course: the card «Your highest HRV days», under «After a long ride».' } },
  ],
  small: [],
  test: [
    'Open Auswerten › Course and scroll to the card «Your highest HRV days»: under «After a long ride» a second line names your resting pulse.',
    'It needs at least 4 long rides with a resting pulse afterwards and shows only while the HRV hint is on.',
  ],
  since: [],
  de: {
    'How many days your resting pulse needs after a long ride': 'Wie viele Tage dein Ruhepuls nach einer langen Fahrt braucht',
    'Under «After a long ride» Auswerten now says how many days your resting pulse needed to be back at your usual, next to the line for your HRV.': 'Unter «Nach einer langen Fahrt» sagt Auswerten jetzt, wie viele Tage dein Ruhepuls brauchte, bis er wieder bei deinem Üblichen war, neben der Zeile zur HFV.',
    'After a ride of 3 hours or more: the number of days until your resting pulse is back at or under your usual, the middle of your rides of the last 12 months': 'Nach einer Fahrt von 3 Stunden oder mehr: die Zahl der Tage, bis dein Ruhepuls wieder bei deinem Üblichen oder darunter ist, die Mitte deiner Fahrten der letzten 12 Monate',
    'Auswerten › Course: the card «Your highest HRV days», under «After a long ride».': 'Auswerten › Verlauf: die Karte «Deine höchsten HFV-Tage», unter «Nach einer langen Fahrt».',
    'Open Auswerten › Course and scroll to the card «Your highest HRV days»: under «After a long ride» a second line names your resting pulse.': 'Öffne Auswerten › Verlauf und scrolle zur Karte «Deine höchsten HFV-Tage»: Unter «Nach einer langen Fahrt» nennt eine zweite Zeile deinen Ruhepuls.',
    'It needs at least 4 long rides with a resting pulse afterwards and shows only while the HRV hint is on.': 'Es braucht mindestens 4 lange Fahrten mit Ruhepuls danach und erscheint nur, solange der HFV-Hinweis an ist.',
  },
};
