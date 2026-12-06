# Favoriten verlässlich

PR #2112 · 06.12.2026 · Auftrag: Noah «favoriten besser … verlässlicher, besser und schöner machen» (10:35), Antworten «1a 2a 3a 4a 5a» (Thread «Lieblingsinhalte besser sichtbar machen»)

Ein Thema, ein PR. Datenänderung: eine gemeinsame Favoriten-Liste für Handy und Computer (Noah gab sie mit «3a» ausdrücklich frei).

## Was ist neu
- **Ein neuer Favorit steht zuoberst** (`addPin` / `addView` in `src/lib/quick/quicklinks.js`): auf der Seite «Favoriten», auf Heute (die ersten sechs) und im Fenster «Alle». Vorher kam er ans Ende der ersten Gruppe, bei Noah auf Platz 16, und Heute zeigt nur sechs. Die Liste ist in der Reihenfolge der Einträge (`flatPins`), eine Gruppe ändert sie nicht.
- **Eine gemeinsame Liste für Handy und Computer** (`src/lib/quick/store.js`, Einstellung `quickLinks.all`): die zwei alten Listen werden einmal vereint (`quickFrom` / `mergeQuick`, jede Funktion und Ansicht nur einmal) und bleiben unverändert liegen. Der Knopf «Favoriten von dem Handy übernehmen» und der Satz «Diese Favoriten gelten für diesen Computer» fallen weg. Alle Stellen (Stern, Seite, Heute, Suche, Fenster «Alle») lesen und schreiben dieselbe Liste.
- **Eine Liste «Alle», Gruppen als Filter** (`src/lib/quick/FavList.svelte`, auf der Seite und im Fenster «Alle»): die Chips zeigen nur Gruppen mit Favoriten; «Gruppen ordnen» öffnet Umbenennen, Löschen (mit der Frage, wohin die Favoriten gehen), Ordnen und «Neue Gruppe». Neue Favoriten stehen in keiner Gruppe.
- **Ort als zweite Zeile** (`src/lib/quick/place.js`): unter dem Namen steht die Notiz, sonst der Ort in der App («Training › Ziele») statt «Heute abhaken». Auch in «Zuletzt geöffnet».
- **«Zuletzt geöffnet» stimmt mit dem Stern überein** (`pinsAt`): ein Favorit zeigt «Favorit», nicht «+ Merken».
- **Das eine ⋯-Menü** (Noah «Jedes Ding hat ein ⋯»): jede Zeile hat Ändern (Name, Notiz, Gruppe), Verschieben und Löschen mit Rückgängig; «Bearbeiten» zeigt zusätzlich die Pfeile.
- **Spalten nach Breite** am Computer (`fl-cols`): die Liste füllt die Breite statt einer schmalen Spalte (Dichte-Wächter: 150 statt 120 Wörter auf dem ersten Bildschirm, `tests/dichte-basis.json`).
- **Ruhiger:** höchstens ein leiser Vorschlag («Merken» oder «Entfernen») unter der Liste statt zweier Karten darüber.

## Was fällt weg oder rutscht tiefer
- Weg: der Knopf «Favoriten von dem Handy übernehmen», der Satz über «das andere Gerät», die Spalten je Gruppe mit leeren Gruppen («Noch keine Favoriten in dieser Gruppe»), die zwei Vorschlagskarten über der Liste.
- Tiefer: die Pflege der Gruppen (Umbenennen, Löschen, Ordnen) liegt hinter «Gruppen ordnen» statt neben jeder Gruppe.
- Bestehende Favoriten bleiben in ihrer Reihenfolge, kein Favorit wird verschoben oder gelöscht.

## Selbst entschieden
- Prüfregel (Block 1): (1) Die Seite erklärt sich selbst: eine Liste, Chips, Ort unter dem Namen. (2) Nichts ist überladen: zwei Vorschlagskarten und leere Spalten sind weg. (3) Nichts ist schlechter: alle Favoriten, Gruppen und Pflege-Funktionen sind noch da.
- Neue Favoriten stehen in keiner Gruppe (nicht in der ersten): eine falsche Gruppe war die Ursache für die Verwirrung.
- «Zuletzt geöffnet» und «Oft genutzt» bleiben pro Gerät, weil sie zählen, was dieses Gerät öffnet.
- Streiten zwei Geräte um die eine Liste, gilt wie bei jeder Einstellung die neuere Änderung; eine eigene Zusammenführungsregel würde einen entfernten Favoriten zurückbringen.
- Im Bearbeiten-Modus am Handy steht der Stern nicht, damit die Zeile (⋯, Pfeile) in 390 px passt.

## Backup
- **Datenänderung:** neue Einstellung `quickLinks.all` (im Backup und im Abgleich wie jede Einstellung). Die alten `quickLinks.phone` und `quickLinks.computer` bleiben unverändert (ein älteres Backup lässt sich weiter einspielen, es wird beim ersten Start vereint). Kein Dexie-Schema, kein `api/`.
- Getestet mit der Kopie von Noahs Backup vom 06.12.2026 08:16 (nur Zahlen): 30 + 15 Favoriten → 33, keiner geht verloren; Unit-Test `tests/quicklinks.test.js` und `tests/e2e/favoriten-verlaesslich.spec.js` mit erfundenen Daten.

## Entscheide (eigene Datei `docs/decisions/favoriten-verlaesslich.md`)
- 06.12.2026: «1a 2a 3a 4a 5a» (zuoberst; eine Liste mit Gruppen als Filter; gemeinsame Liste für Handy und Computer; ein leiser Vorschlag; Ort als zweite Zeile).

## Stand im Plan (roadmap.md / vorhaben.md)
- Favoriten: Noahs Konzept «1-5a» ist abgeschlossen, dies ist die Verlässlichkeits-Runde dazu. Nichts offen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine Seite mit Stern am Titel öffnen (zum Beispiel «Ziele im Blick»), den Stern tippen, «Favoriten» öffnen: die Seite steht zuoberst; auf Heute ist sie der erste Chip.
2. Auf «Favoriten» einen Gruppen-Chip tippen (nur diese Gruppe), dann «Alle»; «Gruppen ordnen» öffnet Umbenennen, Löschen, «Neue Gruppe».
3. Am Handy und am Computer «Favoriten» öffnen: dieselbe Liste; unter «Zuletzt geöffnet» zeigt die gestern gemerkte Seite «Favorit».
