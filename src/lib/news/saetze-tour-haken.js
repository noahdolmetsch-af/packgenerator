// «Sätze verstehen» (Noah «1 alle 4 ideen jetzt, 2a» 10.12.2026): the search reads a sentence about a trip or a tick, by rules on the device
export default {
  title: 'Say a trip, say a tick',
  lead: 'Type or say «3 days bikepacking in the Engadin, rain» or «30 min gym, then sauna» and the search does the rest.',
  points: [
    {
      text: 'A sentence about a trip opens «Help me plan» with the kind, days, place, start and rain filled in',
      go: { href: '#/me/suche', steps: [{ sel: '[data-suche-saetze]' }], where: 'Me › Search, the example sentences. Try them in the search field at the top.' },
    },
    {
      text: 'A sentence with minutes ticks your activities, with Undo for all of them',
      go: { href: '#/me/suche', steps: [{ sel: '[data-suche-saetze]' }], where: 'Me › Search, the example sentences. Try them in the search field at the top.' },
    },
  ],
  small: [{ box: 'new', text: 'A part of the sentence that is not one of your activities is shown as «not understood», never guessed' }],
  test: [
    'Tap the search field and type «3 days bikepacking in the Engadin, rain»: under «Do it now» a line offers the plan. Tap it: «Help me plan» opens with 3 days, the kind of trip and «You said rain» filled in.',
    'Type «30 min gym and sauna» (with activities of these names): the line says «Tick today: Gym 30 min · Sauna». Tap it: two ticks are made, «Undo» takes both back.',
  ],
  since: [],
  de: {
    'Say a trip, say a tick': 'Tour sagen, Haken sagen',
    'Type or say «3 days bikepacking in the Engadin, rain» or «30 min gym, then sauna» and the search does the rest.': 'Tippe oder sage «3 Tage Bikepacking im Engadin, Regen» oder «30 Min Gym, danach Sauna», und die Suche macht den Rest.',
    'A sentence about a trip opens «Help me plan» with the kind, days, place, start and rain filled in': 'Ein Satz über eine Tour öffnet «Hilf mir planen» mit Sportart, Tagen, Ort, Start und Regen ausgefüllt',
    'A sentence with minutes ticks your activities, with Undo for all of them': 'Ein Satz mit Minuten hakt deine Aktivitäten ab, mit Rückgängig für alle',
    'Me › Search, the example sentences. Try them in the search field at the top.': 'Ich › Suche, die Beispielsätze. Probiere sie im Suchfeld oben aus.',
    'A part of the sentence that is not one of your activities is shown as «not understood», never guessed': 'Ein Teil des Satzes, der keine deiner Aktivitäten ist, steht als «nicht verstanden» da und wird nie geraten',
    'Tap the search field and type «3 days bikepacking in the Engadin, rain»: under «Do it now» a line offers the plan. Tap it: «Help me plan» opens with 3 days, the kind of trip and «You said rain» filled in.': 'Tippe ins Suchfeld und schreibe «3 Tage Bikepacking im Engadin, Regen»: unter «Jetzt erledigen» steht der Plan. Tippe darauf: «Hilf mir planen» öffnet sich mit 3 Tagen, der Sportart und «Du hast Regen gesagt».',
    'Type «30 min gym and sauna» (with activities of these names): the line says «Tick today: Gym 30 min · Sauna». Tap it: two ticks are made, «Undo» takes both back.': 'Schreibe «30 Min Gym und Sauna» (mit Aktivitäten dieser Namen): die Zeile sagt «Heute abhaken: Gym 30 Min · Sauna». Tippe darauf: zwei Haken sind gemacht, «Rückgängig» nimmt beide zurück.',
  },
};
