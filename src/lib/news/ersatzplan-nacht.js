// «Ersatzplan» im Rennmodus (Noah «1a 2a 3a 4b 5b» 20.12.2026, Thread «Etappen, Übernachtung und Karte bündeln»).
const WHERE = { href: '#/race', where: 'In a single race under Trips › Races: tab «Race mode», box «Hotels for tonight», the closed line «Backup plan if there is no bed».' };
export default {
  ohneBild: 'The tab «Race mode» lives inside a single race, which the picture tool cannot open from the list of races.',
  title: 'A backup plan when no hotel is in reach',
  lead: 'Below «Hotels for tonight» a closed box helps when the app knows no bed near your evening target.',
  points: [
    { text: 'Look further: the places to sleep up to 60 km around your evening target (also guest houses, hostels, campsites) and a live search within 30 km of your position', go: WHERE },
    { text: 'The train: the nearest station on the route and the next train home', go: WHERE },
    { text: 'The last resort: two links that open a search of beds for tonight on Booking.com or Google Maps in your browser', go: WHERE },
  ],
  small: [{ box: 'nicer', text: 'The box «Hotels for tonight» now shows itself after midnight (until 05:00), not only from 12:00', go: WHERE }],
  test: [
    'Open a race with loaded places, tab «Race mode». Under «Hotels for tonight» tap «Show now» if the box is closed.',
    'Open «Backup plan if there is no bed»: step 1 lists places around your evening target, «Search within 30 km now» looks live.',
    'Step 2 names the nearest station; «Next train home» shows the next departure (your home place is under «Me»).',
    'Step 3: the two links open Booking.com or Google Maps in your browser.',
  ],
  since: [],
  de: {
    'The tab «Race mode» lives inside a single race, which the picture tool cannot open from the list of races.': 'Der Reiter «Renn-Modus» liegt in einem einzelnen Rennen, das das Bildwerkzeug von der Rennliste aus nicht öffnen kann.',
    'A backup plan when no hotel is in reach': 'Ein Ersatzplan, wenn kein Hotel in Reichweite ist',
    'Below «Hotels for tonight» a closed box helps when the app knows no bed near your evening target.': 'Unter «Hotels für heute Nacht» hilft ein zugeklappter Kasten, wenn die App in der Nähe deines Abendziels kein Bett kennt.',
    'Look further: the places to sleep up to 60 km around your evening target (also guest houses, hostels, campsites) and a live search within 30 km of your position': 'Weiter suchen: die Schlafplätze bis 60 km um dein Abendziel (auch Gasthöfe, Hostels, Camping) und eine Live-Suche im Umkreis von 30 km um deine Position.',
    'The train: the nearest station on the route and the next train home': 'Der Zug: der nächste Bahnhof an der Strecke und der nächste Zug nach Hause.',
    'The last resort: two links that open a search of beds for tonight on Booking.com or Google Maps in your browser': 'Die letzte Lösung: zwei Links, die in deinem Browser eine Bettensuche für heute Nacht auf Booking.com oder Google Maps öffnen.',
    'In a single race under Trips › Races: tab «Race mode», box «Hotels for tonight», the closed line «Backup plan if there is no bed».': 'In einem einzelnen Rennen unter Touren › Rennen: Reiter «Renn-Modus», Karte «Hotels für heute Nacht», die zugeklappte Zeile «Ersatzplan, wenn kein Bett da ist».',
    'The box «Hotels for tonight» now shows itself after midnight (until 05:00), not only from 12:00': 'Die Karte «Hotels für heute Nacht» zeigt sich jetzt auch nach Mitternacht (bis 05:00) von selbst, nicht erst ab 12:00.',
    'Open a race with loaded places, tab «Race mode». Under «Hotels for tonight» tap «Show now» if the box is closed.': 'Öffne ein Rennen mit geladenen Orten, Reiter «Renn-Modus». Tippe unter «Hotels für heute Nacht» auf «Jetzt zeigen», falls die Karte zu ist.',
    'Open «Backup plan if there is no bed»: step 1 lists places around your evening target, «Search within 30 km now» looks live.': 'Öffne «Ersatzplan, wenn kein Bett da ist»: Stufe 1 listet Orte um dein Abendziel, «Jetzt im Umkreis von 30 km suchen» sucht live.',
    'Step 2 names the nearest station; «Next train home» shows the next departure (your home place is under «Me»).': 'Stufe 2 nennt den nächsten Bahnhof; «Nächster Zug nach Hause» zeigt die nächste Abfahrt (dein Heimatort steht unter «Ich»).',
    'Step 3: the two links open Booking.com or Google Maps in your browser.': 'Stufe 3: Die zwei Links öffnen Booking.com oder Google Maps in deinem Browser.',
  },
};
