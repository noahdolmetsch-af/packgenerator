// «Abgehakt zählt mit» (Noah «1a 2b 3a» 05.12.2026, Thread «Wochenplan-Vorschläge verlässlich machen»)
export default {
  title: 'Ticked-off units count',
  lead: 'A unit of your weekly plan that you ticked off with the real time now counts at «Done» in Training › Week.',
  points: [
    { text: 'When you tick off a unit and give how long it took, that time counts at «Done». A recording of the same sport on the same day (Strava, your watch) takes its place by itself, so nothing counts twice. Under «Done» a small line says how much is only ticked off', go: { href: '#/flow/training', where: 'Training › Week, in the card «This week».' } },
  ],
  small: [
    { box: 'new', text: 'A tick without a time, the small daily habits and the sauna do not count towards «Done»' },
  ],
  test: [
    'Open Training › Week, tick off a unit (for example tennis) and choose how long it took, then open the card «This week»: «Done» shows the time and under it «of which … only ticked off».',
    'When a recording of the same sport from the same day arrives, the line disappears and only the recording counts.',
  ],
  since: [],
  de: {
    'Ticked-off units count': 'Abgehakte Einheiten zählen mit',
    'A unit of your weekly plan that you ticked off with the real time now counts at «Done» in Training › Week.': 'Eine Einheit deines Wochenplans, die du mit der echten Zeit abgehakt hast, zählt jetzt in Training › Woche bei «Erledigt» mit.',
    'When you tick off a unit and give how long it took, that time counts at «Done». A recording of the same sport on the same day (Strava, your watch) takes its place by itself, so nothing counts twice. Under «Done» a small line says how much is only ticked off': 'Wenn du eine Einheit abhakst und angibst, wie lange sie gedauert hat, zählt diese Zeit bei «Erledigt». Eine Aufzeichnung derselben Sportart am selben Tag (Strava, deine Uhr) ersetzt sie von selbst, so zählt nichts doppelt. Unter «Erledigt» steht eine kleine Zeile, wie viel nur abgehakt ist.',
    'Training › Week, in the card «This week».': 'Training › Woche, in der Karte «Diese Woche».',
    'A tick without a time, the small daily habits and the sauna do not count towards «Done»': 'Ein Haken ohne Zeit, die kleinen täglichen Gewohnheiten und die Sauna zählen bei «Erledigt» nicht mit.',
    'Open Training › Week, tick off a unit (for example tennis) and choose how long it took, then open the card «This week»: «Done» shows the time and under it «of which … only ticked off».': 'Öffne Training › Woche, hake eine Einheit ab (zum Beispiel Tennis) und wähle, wie lange sie gedauert hat. In der Karte «Diese Woche» zeigt «Erledigt» die Zeit und darunter «davon … nur abgehakt».',
    'When a recording of the same sport from the same day arrives, the line disappears and only the recording counts.': 'Kommt eine Aufzeichnung derselben Sportart vom selben Tag dazu, verschwindet die Zeile und nur die Aufzeichnung zählt.',
  },
};
