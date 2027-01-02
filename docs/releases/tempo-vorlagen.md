# Eigene Tempo-Vorlagen und Tempo-Frage auf Aktiv

PR folgt · 02.01.2027 · Auftrag: Noah «beides» 02.01. 13:53 (Thread «Laufband-Tempo erfassen, Aktivitäten kürzen»)

## Was ist neu
- **«Meine Vorlagen» im Fenster «Tempo»** (`src/lib/flow/TempoVorlagen.svelte`, Rechenstelle `src/lib/flow/tempovorlagen.js`, Einstellung `training.tempovorlagen`, im Backup): «Diese Abschnitte merken» fragt nach einem Namen und hält Minuten und Tempo jedes Abschnitts (mit Stufe locker/zügig/schnell, wo es eine gibt). Ein Tipp auf den Namen legt die Abschnitte auf den Lauf; die Minuten werden an dessen Länge angepasst, das letzte Stück nimmt den Rest. Jede Vorlage hat das eine Menü der App (⋯, Rechtsklick, langes Drücken): Ändern (umbenennen), Ersetzen durch … (die Abschnitte im Fenster jetzt), Löschen, alles mit Rückgängig.
- **Tempo-Frage in «Wie war's?»** (`src/lib/training/plans/FeelAsk.svelte`): bei einem Laufband-Training der Uhr steht «Mit welchem Tempo bist du auf dem Laufband gelaufen?» in derselben Zeile, vor und nach dem Wort (so beantwortet ein Besuch beides). «Nein, danke» fragt nicht mehr (dasselbe Feld wie auf der Seite des Trainings), «Rückgängig» nimmt das Tempo zurück.

## Was fällt weg oder rutscht tiefer
- nichts. Die eingebauten Vorlagen bleiben, «Meine Vorlagen» steht darunter.

## Selbst entschieden
- «Heute» heisst hier die Karte «Wie war's?», die auf Aktiv («Heute abhaken») steht; die Startseite Heute hat keine solche Karte (`docs/decisions/tempo-vorlagen.md`).
- Eine Vorlage hat mindestens zwei Abschnitte (ein Tempo für die ganze Zeit ist keine Vorlage), höchstens 20 Vorlagen, Name bis 30 Zeichen, jeder Name nur einmal.
- Kein neues Verb im Menü der Dinge; Eintrag in `ITEM_PLACES`.
- Kein neuer Katalog-Eintrag (Heimat-Wächter voll); `f.allactivities` nennt das Tempo schon.
- Selbstprüfung «erklärt sich die Seite selbst»: besser (die Frage steht dort, wo man schon antwortet), nichts über dem Inhalt, die Karte wächst nur bei einem Laufband-Training um eine Zeile.

## Entscheide (eigene Datei `docs/decisions/tempo-vorlagen.md`)
- 02.01.2027: Noah «beides».

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts betroffen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ein Laufband-Training öffnen › «Tempo …» › Abschnitt hinzufügen, beiden ein Tempo geben › «Diese Abschnitte merken», Namen eingeben.
2. Ein anderes Training öffnen › «Tempo …»: unter «Meine Vorlagen» steht die Vorlage; ein Tipp füllt die Abschnitte. Rechtsklick (Handy: lang drücken) öffnet das Menü.
3. Nach einem Laufband-Training Aktiv öffnen: «Wie war's?» fragt auch nach dem Tempo.
