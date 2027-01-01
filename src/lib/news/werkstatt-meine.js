// «Meine Werkstatt» (Noah «1 a b c» 01.01.2027, Idee a): the bike shops with phone, mail and address; the order goes to the shop with one tap
export default {
  title: 'My bike shops',
  lead: 'At the end of the page Workshop the shops you go to now have a list: phone, mail and address, and how often you were there and what it cost.',
  points: [
    { text: '«My bike shops» lists every shop from your visits. Tap one to add phone, mail, address and a note; «Call», «Write a mail» and «Show on the map» sit in the same window', go: { href: '#/bikes?tab=shop', where: 'Workshop, at the end of the page: «My bike shops».' } },
    { text: 'If a shop has a mail, «Send» in the order window opens a mail to it with the order; with a phone number there is «Call» right above the list', go: { href: '#/bikes?tab=shop', where: 'Workshop, choose a bike, open the order.' } },
    { text: 'Renaming a shop writes the new name on all its visits (with Undo); taking it off the list keeps the visits', go: { href: '#/bikes?tab=shop', where: 'Workshop › My bike shops › the three dots.' } },
  ],
  test: [
    'Open Workshop, scroll to the end and open «My bike shops»: one row per shop with visits and costs.',
    'Tap a shop, type a phone number and a mail, save: the row shows them.',
    'Choose a bike, open the order: «Call …» is there, and «Send» opens a mail to the shop.',
  ],
  since: [],
  de: {
    'My bike shops': 'Meine Werkstätten',
    'At the end of the page Workshop the shops you go to now have a list: phone, mail and address, and how often you were there and what it cost.': 'Am Ende der Seite Werkstatt haben die Werkstätten, zu denen du gehst, jetzt eine Liste: Telefon, Mail und Adresse, und wie oft du dort warst und was es gekostet hat.',
    '«My bike shops» lists every shop from your visits. Tap one to add phone, mail, address and a note; «Call», «Write a mail» and «Show on the map» sit in the same window': '«Meine Werkstätten» führt jede Werkstatt aus deinen Besuchen auf. Tippe eine an und trage Telefon, Mail, Adresse und eine Notiz ein; «Anrufen», «Mail schreiben» und «Auf der Karte zeigen» stehen im selben Fenster',
    'Workshop, at the end of the page: «My bike shops».': 'Werkstatt, am Ende der Seite: «Meine Werkstätten».',
    'If a shop has a mail, «Send» in the order window opens a mail to it with the order; with a phone number there is «Call» right above the list': 'Hat eine Werkstatt eine Mail, öffnet «Senden» im Auftragsfenster eine Mail an sie mit dem Auftrag; mit einer Telefonnummer steht «Anrufen» gleich über der Liste',
    'Workshop, choose a bike, open the order.': 'Werkstatt, ein Velo wählen, den Auftrag öffnen.',
    'Renaming a shop writes the new name on all its visits (with Undo); taking it off the list keeps the visits': 'Eine Werkstatt umzubenennen schreibt den neuen Namen auf alle ihre Besuche (mit Rückgängig); sie von der Liste zu nehmen lässt die Besuche stehen',
    'Workshop › My bike shops › the three dots.': 'Werkstatt › Meine Werkstätten › die drei Punkte.',
    'Open Workshop, scroll to the end and open «My bike shops»: one row per shop with visits and costs.': 'Öffne Werkstatt, scrolle ans Ende und öffne «Meine Werkstätten»: eine Zeile je Werkstatt mit Besuchen und Kosten.',
    'Tap a shop, type a phone number and a mail, save: the row shows them.': 'Tippe eine Werkstatt an, gib eine Telefonnummer und eine Mail ein, speichere: die Zeile zeigt sie.',
    'Choose a bike, open the order: «Call …» is there, and «Send» opens a mail to the shop.': 'Wähle ein Velo, öffne den Auftrag: «… anrufen» steht da, und «Senden» öffnet eine Mail an die Werkstatt.',
  },
};
