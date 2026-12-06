// «Favoriten verlässlich» (Noah «1a 2a 3a 4a 5a» 06.12.2026, Thread «Lieblingsinhalte besser sichtbar machen»): ein Thema, ein PR
export default {
  title: 'Favourites you can rely on',
  lead: 'A new favourite stands first, on its page, on Today and in the window «All». The phone and the computer share one list.',
  points: [
    { text: 'Tap a star anywhere: the new favourite stands at the top of your favourites and in the first place on Today', go: { href: '#/quick', steps: [{ sel: '[data-fav-list]' }] } },
    { text: 'One list for the phone and the computer: what you star on one device is there on the other too, nothing is lost', go: { href: '#/quick', steps: [{ sel: '[data-fav-list]' }] } },
    { text: 'The groups are filters above one list, and under every name stands where the page lives, for example «Training › Goals»', go: { href: '#/quick', where: 'The chips «All · …» above the list; «Order groups» below it.' } },
  ],
  small: [{ box: 'nicer', text: 'At most one quiet suggestion stands under the list; «Opened lately» says «Favourite» next to a filled star' }],
  test: [
    'Open a page with a star at its title (for example «Goals at a glance») and tap the star. Open Favourites: the page stands first. Open Today: it is the first chip.',
    'On Favourites tap a group chip: only that group shows. Tap «All»: everything is back. Tap «Order groups»: rename, delete or add a group.',
    'Under «Opened lately» a page you starred shows «Favourite», no «Pin» button.',
  ],
  since: [],
  de: {
    'Favourites you can rely on': 'Favoriten, auf die du dich verlassen kannst',
    'A new favourite stands first, on its page, on Today and in the window «All». The phone and the computer share one list.': 'Ein neuer Favorit steht zuoberst, auf seiner Seite, auf Heute und im Fenster «Alle». Handy und Computer teilen sich eine Liste.',
    'Tap a star anywhere: the new favourite stands at the top of your favourites and in the first place on Today': 'Tippe irgendwo einen Stern: der neue Favorit steht zuoberst bei deinen Favoriten und an erster Stelle auf Heute',
    'One list for the phone and the computer: what you star on one device is there on the other too, nothing is lost': 'Eine Liste für Handy und Computer: was du auf einem Gerät mit einem Stern merkst, ist auch auf dem anderen da, nichts geht verloren',
    'The groups are filters above one list, and under every name stands where the page lives, for example «Training › Goals»': 'Die Gruppen sind Filter über einer Liste, und unter jedem Namen steht, wo die Seite wohnt, zum Beispiel «Training › Ziele»',
    'The chips «All · …» above the list; «Order groups» below it.': 'Die Chips «Alle · …» über der Liste; «Gruppen ordnen» darunter.',
    'At most one quiet suggestion stands under the list; «Opened lately» says «Favourite» next to a filled star': 'Höchstens ein leiser Vorschlag steht unter der Liste; «Zuletzt geöffnet» sagt «Favorit» neben einem gefüllten Stern',
    'Open a page with a star at its title (for example «Goals at a glance») and tap the star. Open Favourites: the page stands first. Open Today: it is the first chip.': 'Öffne eine Seite mit einem Stern am Titel (zum Beispiel «Ziele im Blick») und tippe den Stern. Öffne Favoriten: die Seite steht zuoberst. Öffne Heute: sie ist der erste Chip.',
    'On Favourites tap a group chip: only that group shows. Tap «All»: everything is back. Tap «Order groups»: rename, delete or add a group.': 'Tippe bei Favoriten einen Gruppen-Chip: nur diese Gruppe zeigt sich. Tippe «Alle»: alles ist wieder da. Tippe «Gruppen ordnen»: eine Gruppe umbenennen, löschen oder hinzufügen.',
    'Under «Opened lately» a page you starred shows «Favourite», no «Pin» button.': 'Unter «Zuletzt geöffnet» zeigt eine Seite mit Stern «Favorit», keinen Knopf «Merken».',
  },
};
