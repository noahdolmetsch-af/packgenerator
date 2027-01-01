// «Notizen aufgeräumt» (Noah «1-5a» 01.01.2027, Impeccable-Test der Seite Notizen)
export default {
  title: 'Notes are tidier',
  lead: 'The checklist keeps going when you press Enter, on a phone you see at once that a note is saved, and the templates live in one place.',
  points: [
    { text: 'Checklist: Enter starts the next point, an empty point ends the list, a hint line says how it works', go: { href: '#/notes', where: 'Notes, the writing field: tap the checklist button and write.' } },
    { text: 'On a phone «Saved under …» stands right under «Save», the templates are one closed line and the search stands above the list', go: { href: '#/notes', where: 'Notes, right under the writing field (from 1000 px wide the search stays in the right column).' } },
    { text: 'One place for all templates («Choose templates» also holds the ones without fields), one row of small chips in the window of a note, and the filter «With trip or bike» instead of «Linked»', go: { href: '#/notes', where: 'Notes › Choose templates, and any open note.' } },
  ],
  test: [
    'Open Notes, tap the checklist button, write «Rain jacket», press Enter, write «Charger»: the next line starts with «- » by itself; press Enter on an empty point: the list ends.',
    'On a phone write a note and tap «Save»: «Saved under …» stands right under the button.',
    'On a phone type something into the search field above the list: the hits show right below it.',
    'Open «Choose templates»: at the bottom stand the templates without fields with rename and delete.',
  ],
  since: [],
  de: {
    'Notes are tidier': 'Notizen sind aufgeräumter',
    'The checklist keeps going when you press Enter, on a phone you see at once that a note is saved, and the templates live in one place.': 'Die Checkliste geht mit Enter weiter, am Handy siehst du sofort, dass eine Notiz gespeichert ist, und die Vorlagen sind an einem Ort.',
    'Checklist: Enter starts the next point, an empty point ends the list, a hint line says how it works': 'Checkliste: Enter beginnt den nächsten Punkt, ein leerer Punkt beendet die Liste, eine Hinweiszeile sagt, wie es geht',
    'Notes, the writing field: tap the checklist button and write.': 'Notizen, das Schreibfeld: Tippe auf den Checklisten-Knopf und schreibe.',
    'On a phone «Saved under …» stands right under «Save», the templates are one closed line and the search stands above the list': 'Am Handy steht «Gesichert unter …» gleich unter «Speichern», die Vorlagen sind eine zugeklappte Zeile und die Suche steht über der Liste',
    'Notes, right under the writing field (from 1000 px wide the search stays in the right column).': 'Notizen, gleich unter dem Schreibfeld (ab 1000 px Breite bleibt die Suche in der rechten Spalte).',
    'One place for all templates («Choose templates» also holds the ones without fields), one row of small chips in the window of a note, and the filter «With trip or bike» instead of «Linked»': 'Ein Ort für alle Vorlagen («Vorlagen auswählen» enthält auch die ohne Felder), eine Reihe kleiner Chips im Fenster einer Notiz und der Filter «Mit Tour oder Velo» statt «Verknüpft»',
    'Notes › Choose templates, and any open note.': 'Notizen › Vorlagen auswählen, und jede geöffnete Notiz.',
    'Open Notes, tap the checklist button, write «Rain jacket», press Enter, write «Charger»: the next line starts with «- » by itself; press Enter on an empty point: the list ends.': 'Öffne Notizen, tippe auf den Checklisten-Knopf, schreibe «Regenjacke», drücke Enter, schreibe «Ladegerät»: Die nächste Zeile beginnt von selbst mit «- »; drücke auf einem leeren Punkt Enter: Die Liste endet.',
    'On a phone write a note and tap «Save»: «Saved under …» stands right under the button.': 'Schreibe am Handy eine Notiz und tippe «Speichern»: «Gesichert unter …» steht gleich unter dem Knopf.',
    'On a phone type something into the search field above the list: the hits show right below it.': 'Tippe am Handy etwas ins Suchfeld über der Liste: Die Treffer stehen gleich darunter.',
    'Open «Choose templates»: at the bottom stand the templates without fields with rename and delete.': 'Öffne «Vorlagen auswählen»: Unten stehen die Vorlagen ohne Felder mit Umbenennen und Löschen.',
  },
};
