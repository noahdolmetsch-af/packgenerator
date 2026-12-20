// «Kopfleiste im Handschuh-Modus» (Wochenlauf 20.12.2026, Reparatur mit Vorrang; Koordinator-Auftrag nach dem Zahlen-Abgleich, Thread «Gesamtklicktest mit meinen Daten»)
// Ohne Stelle: Reparatur ohne eigene Seite (Knöpfe der Kopfleiste und der Stern im Handschuh-Modus)
export default {
  title: 'The top bar fits again in glove mode',
  lead: 'With glove mode on, the round buttons at the top and the star next to a page title no longer stick out over the screen edge.',
  points: [
    {
      text: 'Phone: the round buttons in the top bar grow to 48 px in glove mode instead of 56 px, so «Me» stays fully on the screen and the page no longer wobbles sideways',
      go: null,
    },
    {
      text: 'Computer: the star next to a page title («Pin this view») keeps its 44 px target in glove mode and no longer pushes the page 12 px wider',
      go: null,
    },
  ],
  small: [],
  test: [
    'Open Me › Look › Glove mode and switch it on (or open «Ride»: it switches on by itself).',
    'Open Week or Rides on the phone: the top bar shows all seven buttons, «Me» is not cut off, and the page does not move sideways.',
    'On the computer open Rides › Adventure: the star next to the title is fully visible and the page does not move sideways.',
  ],
  since: [],
  de: {
    'The top bar fits again in glove mode': 'Die Kopfleiste passt im Handschuh-Modus wieder',
    'With glove mode on, the round buttons at the top and the star next to a page title no longer stick out over the screen edge.': 'Bei eingeschaltetem Handschuh-Modus ragen die runden Knöpfe oben und der Stern neben dem Seitentitel nicht mehr über den Bildschirmrand.',
    'Phone: the round buttons in the top bar grow to 48 px in glove mode instead of 56 px, so «Me» stays fully on the screen and the page no longer wobbles sideways': 'Handy: Die runden Knöpfe der Kopfleiste werden im Handschuh-Modus 48 px gross statt 56 px, so bleibt «Ich» ganz im Bild und die Seite wackelt nicht mehr seitlich',
    'Computer: the star next to a page title («Pin this view») keeps its 44 px target in glove mode and no longer pushes the page 12 px wider': 'Computer: Der Stern neben dem Seitentitel («Diese Ansicht als Favorit merken») behält im Handschuh-Modus seine 44 px Tippfläche und macht die Seite nicht mehr 12 px breiter',
    'Open Me › Look › Glove mode and switch it on (or open «Ride»: it switches on by itself).': 'Ich › Aussehen › Handschuh-Modus öffnen und einschalten (oder «Fahrt» öffnen: er schaltet sich von selbst ein).',
    'Open Week or Rides on the phone: the top bar shows all seven buttons, «Me» is not cut off, and the page does not move sideways.': 'Am Handy Woche oder Touren öffnen: Die Kopfleiste zeigt alle Knöpfe, «Ich» ist nicht abgeschnitten, und die Seite lässt sich nicht seitlich schieben.',
    'On the computer open Rides › Adventure: the star next to the title is fully visible and the page does not move sideways.': 'Am Computer Touren › Abenteuer öffnen: Der Stern neben dem Titel ist ganz zu sehen, und die Seite lässt sich nicht seitlich schieben.',
  },
};
