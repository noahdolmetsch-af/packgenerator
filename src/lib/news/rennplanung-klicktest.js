// «Rennplanung klarer» (Noah «1-5a» 18.12.2026, Klicktest Rennplanung): the race opens on its checklist, the tabs of a race are no longer hidden on the phone, «Erledigt» ticks off
const WHERE = { href: '#/race', where: 'In a single race under Trips › Races: it now opens on the first tab. The tab lives inside a race, so it cannot light up on the list of races.' };
export default {
  ohneBild: 'The tabs live inside a single race, which the picture tool cannot open from the list of races.',
  title: 'Race planning: easier to find your way',
  lead: 'A race opens on its checklist «Ready?», every tab can be seen on the phone, and a point says what to do next.',
  points: [
    { text: 'A race opens on the first tab «Ready?» (before «Planning»); the day plan with the scenarios is now called «Time plan»', go: WHERE },
    { text: 'The row of tabs scrolls to the open tab and fades out on the side where more tabs wait', go: WHERE },
    { text: 'In the window of a point «Mark as done» ticks it off (with Undo); points without an answer say what to do next, and «Open the place» lands on the right sheet of the race check', go: WHERE },
  ],
  test: [
    'Open the sample race under Trips › Races: it opens on «Ready?» with its points. On the phone the row of tabs fades out on the right, because more tabs wait there.',
    'Tap «Prepare» in the row of tabs, then «Ready?» again: the open tab stands in the middle of the row.',
    'Tap «Bags», then «Mark as done»: the point is ticked off and a message offers «Undo». Tap «Hygiene» and «Open the place»: the race check opens on its sheet «3 Basic list».',
  ],
  since: [],
  de: {
    'In a single race under Trips › Races: it now opens on the first tab. The tab lives inside a race, so it cannot light up on the list of races.': 'In einem einzelnen Rennen unter Touren › Rennen: Es öffnet jetzt auf dem ersten Reiter. Der Reiter liegt in einem Rennen, darum kann er in der Liste der Rennen nicht aufleuchten.',
    'The tabs live inside a single race, which the picture tool cannot open from the list of races.': 'Die Reiter liegen in einem einzelnen Rennen, das das Bilder-Werkzeug von der Liste der Rennen aus nicht öffnen kann.',
    'Race planning: easier to find your way': 'Rennplanung: leichter zurechtfinden',
    'A race opens on its checklist «Ready?», every tab can be seen on the phone, and a point says what to do next.': 'Ein Rennen öffnet auf seiner Checkliste «Bereit?», am Handy sieht man jeden Reiter, und ein Punkt sagt, was als Nächstes zu tun ist.',
    'A race opens on the first tab «Ready?» (before «Planning»); the day plan with the scenarios is now called «Time plan»': 'Ein Rennen öffnet auf dem ersten Reiter «Bereit?» (vorher «Planung»); der Tagesplan mit den Szenarien heisst jetzt «Zeitplan»',
    'The row of tabs scrolls to the open tab and fades out on the side where more tabs wait': 'Die Reiterleiste scrollt zum offenen Reiter und blendet die Seite aus, hinter der noch Reiter warten',
    'In the window of a point «Mark as done» ticks it off (with Undo); points without an answer say what to do next, and «Open the place» lands on the right sheet of the race check': 'Im Fenster eines Punktes hakt «Erledigt» ihn ab (mit Rückgängig); Punkte ohne Antwort sagen, was als Nächstes zu tun ist, und «Dorthin gehen» landet auf dem richtigen Blatt des Rennen-Checks',
    'Open the sample race under Trips › Races: it opens on «Ready?» with its points. On the phone the row of tabs fades out on the right, because more tabs wait there.': 'Öffne das Muster-Rennen unter Touren › Rennen: Es öffnet auf «Bereit?» mit seinen Punkten. Am Handy blendet die Reiterleiste rechts aus, weil dort noch Reiter warten.',
    'Tap «Prepare» in the row of tabs, then «Ready?» again: the open tab stands in the middle of the row.': 'Tippe in der Reiterleiste auf «Vorbereiten», dann wieder auf «Bereit?»: Der offene Reiter steht in der Mitte der Leiste.',
    'Tap «Bags», then «Mark as done»: the point is ticked off and a message offers «Undo». Tap «Hygiene» and «Open the place»: the race check opens on its sheet «3 Basic list».': 'Tippe auf «Taschen», dann auf «Erledigt»: Der Punkt ist abgehakt und eine Meldung bietet «Rückgängig» an. Tippe auf «Hygiene» und «Dorthin gehen»: Der Rennen-Check öffnet auf seinem Blatt «3 Grundliste».',
  },
};
