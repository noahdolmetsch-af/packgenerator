/**
 * «Jedes Ding hat ein ⋯» (Noah 06.12.2026 «1b 2a 3a 4b», thread «Alles mit einem Klick anpassen»): every thing a person made or
 * chose (a chip, a row, a card) has the one menu of the app: ui/ItemMenu.svelte with the verbs of ui/itemverbs.js (Change,
 * Replace with …, Copy, Move …, Hide, Delete, always in this order, Delete red and last with Undo).
 *
 * This list names the places that have it and which verbs each gives. The guard test (tests/itemplaces.test.js) checks that
 * each file really offers them (the marker is in the file, every verb is wired, Delete goes through askDelete / offerDone /
 * deleteWithUndo, never confirm()), and a ratchet (tests/itemmenu-basis.json): a file that draws a list AND deletes things but has no
 * menu is only allowed while it stands in that basis file, which may only get shorter. A new card with a list and no menu
 * fails the pull request: give it the menu and add it here, or (rarely, say why) add it to the basis file by hand.
 */
export const ITEM_PLACES = [
  // Own speed templates in the window «Tempo» (Noah «beides» 02.01.2027): every chip has the menu (change the name, replace by the sections now, delete with Undo)
  { name: 'Own speed templates (window Speed on the treadmill)', file: 'src/lib/flow/TempoVorlagen.svelte', marker: 'ItemMenu', verbs: ['rename', 'replace', 'remove'] },
  // Rennsetups (Noah «1a» 01.01.2027): every setup card and every part of it has the menu (change, copy, move to another bag, delete with Undo; a setup with parts asks first)
  { name: 'Race setups and their parts', file: 'src/pages/Rennsetups.svelte', marker: 'ItemMenu', verbs: ['rename', 'copy', 'move', 'remove'] },
  // Bestes Material (Noah «2a» 01.01.2027): every card of a best piece has the menu (change, copy, move to another area, delete with Undo; the piece in Material stays)
  { name: 'Best gear (the cards of the eight areas)', file: 'src/pages/BestesMaterial.svelte', marker: 'ItemMenu', verbs: ['rename', 'copy', 'move', 'remove'] },
  // Verschleiss (Noah «1-5a» 01.01.2027, Impeccable-Test): every part on the page Wear has the menu (change how long it lasts, take it off the page with Undo; crash or noise and start point as extra entries)
  { name: 'Parts of the page Wear (Bike care › Wear)', file: 'src/lib/care/WearPage.svelte', marker: 'ItemMenu', verbs: ['rename', 'hide'] },
  // «Meine Werkstatt» (Noah «1a» 01.01.2027): every bike shop of the page Workshop has the menu (change opens its window, delete only for saved details, with the question and Undo)
  { name: 'My bike shops (Workshop)', file: 'src/lib/werkstatt/Shops.svelte', marker: 'ItemMenu', verbs: ['rename', 'remove'] },
  // «Immer so?» (UX mutiger, Probe 5): every rule you made with «Ja» has the menu; «Löschen» puts the thing back as it was (with Undo)
  { name: 'Rules «Always like this?» (What the app learned)', file: 'src/lib/immerso/ImmerSoListe.svelte', marker: 'ItemMenu', verbs: ['remove'] },
  // Kursblick Leitsatz (Noah «1a» 19.12.2026): the own reason of a title and every wish fund have the menu (change, delete with Undo)
  { name: 'Why I watch this (Kursblick, page of a title)', file: 'src/lib/kurse/Notiz.svelte', marker: 'ItemMenu', verbs: ['rename', 'remove'] },
  { name: 'Wish funds (Kursblick › My numbers)', file: 'src/lib/kurse/WunschKasse.svelte', marker: 'ItemMenu', verbs: ['rename', 'remove'] },
  // Parts of Heute (Noah «1-5a» 14.12.2026): a right click or a long press on a part opens up, down, to the very top, hide and the window «Arrange Today»
  { name: 'Parts of Heute', file: 'src/lib/home/heute/TeilMenu.svelte', marker: 'itemActions', verbs: ['move', 'up', 'down', 'top', 'hide'] },
  // Templates (Noah «alles verbessern» 01.01.2027): every row has the one menu, a right click and a long press open it too; «Hide» = archive
  { name: 'Rows of the templates (Velos und Material › Vorlagen)', file: 'src/pages/Templates.svelte', marker: 'ItemMenu', verbs: ['rename', 'copy', 'hide', 'remove'] },
  // Race planning (Noah «2a» 10.12.2026): every point of the planning can be hidden for this race; nothing is deleted, «Hidden» brings it back
  { name: 'Points of the race planning', file: 'src/lib/race/Planung.svelte', marker: 'ItemMenu', verbs: ['hide'] },
  // Heute › «Swim or sauna today?» (Heute): the words of the tile; the same tile in Aktiv and Meditation comes with the next places
  { name: 'Words of the suggestion tile on Heute', file: 'src/lib/home/TodaySuggest.svelte', marker: 'wordVerbs', verbs: ['rename', 'replace', 'remove'] },
  // the own words of the tiles of Aktiv and Meditation: the page holds the tile, ui/OwnWords.svelte holds the verbs
  { name: 'Own words of the suggestion in Aktiv', file: 'src/pages/flow/Activity.svelte', marker: 'OwnWords', verbs: [] },
  { name: 'Own words of the suggestion in Meditation', file: 'src/pages/flow/MedMore.svelte', marker: 'OwnWords', verbs: [] },
  // Collections of the kept tours (Noah «1a und b» 17.12.2026, «3a»): every collection chip has the menu (rename, delete with the question where its tours go, then Undo)
  { name: 'Collections of the kept tours', file: 'src/lib/vorschlaege/Sammlungen.svelte', marker: 'ItemMenu', verbs: ['rename', 'remove'] },
  // Saved searches of the tour suggestions (Noah «fortfahren» 18.12.2026): every search chip has the menu (rename, replace by the filters now, delete with Undo)
  { name: 'Saved searches of the tour suggestions', file: 'src/lib/vorschlaege/Suchen.svelte', marker: 'ItemMenu', verbs: ['rename', 'replace', 'remove'] },
  // «Träume und Wünsche» (Noah «alle Funde» 29.12.2026): every row of the three words has the menu (change, delete with Undo; a wish is changed in Material); the page also makes new ones
  { name: 'Dreams, wishes and ideas (the page Dreams and wishes)', file: 'src/pages/Wuensche.svelte', marker: 'ItemMenu', verbs: ['rename', 'remove'] },
  // Favoriten (Noah «1-5a» 06.12.2026): one list; every row has the one menu, the page holds the list
  { name: 'Favourites list (rows with the menu)', file: 'src/lib/quick/FavList.svelte', marker: 'ItemMenu', verbs: ['rename', 'move', 'remove'] },
  { name: 'Favourites: starred places (read only)', file: 'src/lib/quick/FavOrte.svelte', marker: 'ItemMenu', verbs: ['remove'] },
  { name: 'Favourites: starred pieces of gear (Favourite pieces)', file: 'src/lib/quick/FavTeile.svelte', marker: 'ItemMenu', verbs: ['rename', 'remove'] },
  { name: 'Favourites (the page)', file: 'src/pages/Quick.svelte', marker: 'FavList', verbs: [] },
  // Meditation › Sitzungen (Noah «1-4a» 13.12.2026): every row of the log has the menu (Change opens the note, Delete is gone at once with Undo)
  { name: 'Sessions in the log of the meditation', file: 'src/pages/flow/MedLog.svelte', marker: 'ItemMenu', verbs: ['rename', 'remove'] },
  // Meditation › Sitzungen › Protokoll (Noah «1c» 23.12.2026): the same menu on every row of the table
  { name: 'Sessions in the protocol of the meditation (table)', file: 'src/lib/flow/hobby/MedProtokoll.svelte', marker: 'ItemMenu', verbs: ['rename', 'remove'] },
  // Hören (Noah 05.12.2026): every episode row has its own ⋯ (save, heard, do not show again; each can be taken back, with Undo); the page holds the list
  { name: 'Episode row with its menu (Hören)', file: 'src/lib/hoeren/EpisodeRow.svelte', marker: 'MoreActions', verbs: [] },
  { name: 'Podcast episodes (the page Hören)', file: 'src/pages/Hoeren.svelte', marker: 'EpisodeRow', verbs: [] },
  // Hören › «Browse» (Noah «1b 2a 3b 4a 5a» 19.12.2026): a built-in collection link can be hidden (it comes back with «Show hidden links again»); your own links: change the name, another address, delete with Undo
  { name: 'Links to podcast collections (Hören › Browse)', file: 'src/lib/hoeren/Stoebern.svelte', marker: 'ItemMenu', verbs: ['rename', 'replace', 'hide', 'remove'] },
  // Hören › Radio (Noah «1a» 19.12.2026): every station under «My stations» has the menu (change the name, delete with Undo); the tab holds the list
  { name: 'My radio stations (Hören › Radio)', file: 'src/lib/hoeren/RadioTab.svelte', marker: 'StationRow', verbs: ['rename', 'remove'] },
  { name: 'Station row with its menu (Hören › Radio)', file: 'src/lib/hoeren/StationRow.svelte', marker: 'ItemMenu', verbs: [] },
  { name: 'My bookshelf (Hören › Audiobooks)', file: 'src/lib/hoeren/BuecherTab.svelte', marker: 'BookRow', verbs: ['move', 'remove'] },
  { name: 'Audiobook row with its menu (Hören › Audiobooks)', file: 'src/lib/hoeren/BookRow.svelte', marker: 'ItemMenu', verbs: [] },
  // Hörbuch-Idee 3 (Noah 22.12.2026 «Knopf im Player, Liste im Buch»): the bookmarks of a book in its window, delete with Undo
  { name: 'Bookmarks of a book (Hören › Audiobooks › window «Book»)', file: 'src/lib/hoeren/BuchInfo.svelte', marker: 'ItemMenu', verbs: ['remove'] },
  // Hören › Exercises (Noah «5a» 20.12.2026): your own breathing exercises: change (the same form), copy, delete with Undo
  { name: 'Own breathing exercises (Hören › Exercises)', file: 'src/lib/hoeren/UebungenTab.svelte', marker: 'ItemMenu', verbs: ['rename', 'copy', 'remove'] },
  { name: 'My videos (Hören › Videos)', file: 'src/lib/hoeren/VideoTab.svelte', marker: 'VideoRow', verbs: ['rename', 'remove'] },
  { name: 'Video row with its menu (Hören › Videos)', file: 'src/lib/hoeren/VideoRow.svelte', marker: 'ItemMenu', verbs: [] },
  { name: 'My films (Hören › Videos › Free films)', file: 'src/lib/hoeren/FilmeTab.svelte', marker: 'ItemMenu', verbs: ['rename', 'remove'] },
  // «Als Nächstes» (Noah 20.12.2026 «4a»): the list of what comes next in Hören; drag or Move up / down / To the very top, Delete with Undo
  { name: 'Next up (Hören)', file: 'src/lib/hoeren/AlsNaechstes.svelte', marker: 'ItemMenu', verbs: ['up', 'down', 'top', 'remove'] },
  { name: 'Verbs of the own words (Aktiv, Meditation)', file: 'src/lib/ui/OwnWords.svelte', marker: 'verbs(', verbs: ['rename', 'replace', 'remove'] },
  // Wi gaht's (Noah «2a» 13.12.2026): «Bearbeiten» on the page of a round; every question has the menu, the arrows sort them
  { name: 'Questions on the page of a round (Wi gaht\'s)', file: 'src/lib/abfragen/RoundQuestions.svelte', marker: 'ItemMenu', verbs: ['rename', 'hide', 'remove'] },
  // Gipfelbuch als Sammelalbum (Noah «1b 2a 3a 4a 5a» 19.12.2026): every card of the album has the menu (Change opens the sheet, Delete asks and offers Undo); the page holds the verbs, the card the menu
  { name: 'Cards of the summit book album', file: 'src/pages/flow/Gipfelbuch.svelte', marker: 'AlbumKarte', verbs: ['rename', 'remove'] },
  { name: 'One card of the summit book album', file: 'src/lib/flow/AlbumKarte.svelte', marker: 'ItemMenu', verbs: [] },
  { name: 'Pages of the collections (summit book album)', file: 'src/lib/flow/AlbumSeite.svelte', marker: 'AlbumKarte', verbs: [] },
  // «Fragen ohne Antwort» auf der Seite Fragen (Noah «alle Ideen 1-9» 29.12.2026, Idee 8): every question the app could not answer has the menu (Delete is gone at once with Undo)
  { name: 'Questions without an answer (page Questions)', file: 'src/lib/assistent/OffeneFragen.svelte', marker: 'ItemMenu', verbs: ['remove'] },
  // «Nicht gemacht» (Noah 23.12.2026 «1d 2a 3a 4a»): the ⋯ of everything that counts as done has the verb `notdone` (flow/nichtgemacht.js, trip/nichtgefahren.js)
  { name: 'Ticks in the tick history (list and «Where does the number come from?»)', file: 'src/lib/flow/HakenZeile.svelte', marker: 'ItemMenu', verbs: ['notdone'] },
  { name: 'Page «Done» of one tick', file: 'src/pages/flow/Geschafft.svelte', marker: 'ItemMenu', verbs: ['notdone'] },
  { name: 'Done chips of the calendar week on Aktiv', file: 'src/pages/flow/Week.svelte', marker: 'ItemMenu', verbs: ['notdone'] },
  { name: 'Card «Last activity» on Heute', file: 'src/lib/home/LetzteAktivitaet.svelte', marker: 'ItemMenu', verbs: ['notdone'] },
  { name: 'List of the finished activities (All activities)', file: 'src/pages/flow/AlleAktivitaeten.svelte', marker: 'ItemMenu', verbs: ['notdone'] },
];

/** A file that draws a list and deletes things (the things a person made): it needs the menu. */
export const DRAWS_LIST = /\{#each/;
export const DELETES = /deleteWithUndo|askDelete|offerDone|DeleteSheet|\.delete\(/;
/** What counts as «has the menu of the app» (the new one or an older menu of the same kind). */
export const HAS_MENU = /ItemMenu|itemActions|MoreActions|RowMenu|GroupActions|SwipeRow/;
