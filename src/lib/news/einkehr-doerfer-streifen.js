// «Einkehr entlang der ganzen Strecke», Schritt 2 (Noah «1-5a» 20.12.2026): Dörfer, Kaffee und Mittag, der Streifen, die Warnzeile.
export default {
  title: 'Stops: villages, coffee and lunch, a strip along the tour',
  lead: 'A stop on the way bundles the places of a village, says where lunch or a coffee fits, shows a dot for every place along the tour and warns before a long stretch without an open place.',
  points: [
    { text: 'A strip with a dot for every place: tap a part of the tour to see only the places there', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour › A stop on the way.' } },
    { text: 'Several places close together are one row with the name of the village; «Good for lunch» and «Good for a coffee» follow your start and your pace', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour › A stop on the way.' } },
    { text: 'A red row in the list where a long stretch without an open place begins, with the last chance before it', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour › A stop on the way.' } },
  ],
  test: ['Open Tour suggestions and a tour, scroll to «A stop on the way»: under the chips there is a strip with dots; tap a part: only its places stay, «whole tour» brings all back.', 'A place you reach between 11:30 and 13:30 says «Good for lunch»; change the start time and the sign moves.', 'On a tour with a long stretch without a stop a red row says «From km … to km … no open place. Last chance: …».'],
  since: [],
  de: {
    'Stops: villages, coffee and lunch, a strip along the tour': 'Einkehr: Dörfer, Kaffee und Mittag, ein Streifen entlang der Tour',
    'A stop on the way bundles the places of a village, says where lunch or a coffee fits, shows a dot for every place along the tour and warns before a long stretch without an open place.': '«Eine Einkehr unterwegs» bündelt die Orte eines Dorfes, sagt, wo Mittagessen oder ein Kaffee passt, zeigt einen Punkt je Ort entlang der Tour und warnt vor einer langen Strecke ohne offenen Ort.',
    'A strip with a dot for every place: tap a part of the tour to see only the places there': 'Ein Streifen mit einem Punkt je Ort: Tippe auf ein Stück der Tour, dann siehst du nur die Orte dort.',
    'Several places close together are one row with the name of the village; «Good for lunch» and «Good for a coffee» follow your start and your pace': 'Mehrere Orte nah beieinander sind eine Zeile mit dem Namen des Dorfes; «Passt fürs Mittagessen» und «Passt für einen Kaffee» richten sich nach deinem Start und deinem Tempo.',
    'A red row in the list where a long stretch without an open place begins, with the last chance before it': 'Eine rote Zeile in der Liste dort, wo eine lange Strecke ohne offenen Ort beginnt, mit der letzten Möglichkeit davor.',
    'Open Tour suggestions and a tour, scroll to «A stop on the way»: under the chips there is a strip with dots; tap a part: only its places stay, «whole tour» brings all back.': 'Öffne die Tourenvorschläge und eine Tour, scrolle zu «Eine Einkehr unterwegs»: Unter den Chips steht ein Streifen mit Punkten; tippe auf ein Stück: Nur seine Orte bleiben, «ganze Tour» holt alle zurück.',
    'A place you reach between 11:30 and 13:30 says «Good for lunch»; change the start time and the sign moves.': 'Ein Ort, den du zwischen 11:30 und 13:30 erreichst, sagt «Passt fürs Mittagessen»; ändere die Startzeit, dann wandert das Zeichen.',
    'On a tour with a long stretch without a stop a red row says «From km … to km … no open place. Last chance: …».': 'Bei einer Tour mit einer langen Strecke ohne Einkehr sagt eine rote Zeile «Von km … bis km … nichts Offenes. Letzte Möglichkeit: …».',
  },
};
