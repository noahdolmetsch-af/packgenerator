# Im Vorlagen-Editor nur die Bausteine, die zur Sportart passen (Packvorlagen auffindbar, Schritt 6)

Auftrag: Noah 19.12.2026 Karte «Ja, so umsetzen», Abschnitt «Ein Editor»: «Bausteine: nur die zur Sportart passenden», Thread «Packvorlagen einfach auffindbar machen».

## Was ist neu
- Auf der Seite einer Vorlage stehen bei den Bausteinen zum Dazunehmen nur die, die zur Sportart der Vorlage passen. Ein Baustein mit vor allem Ski-Teilen steht bei einer Velo-Vorlage nicht mehr in Sicht.
- Die übrigen stehen am Ende in der zugeklappten Zeile «Für andere Sportarten» mit einem Satz, warum sie dort sind; ein Tipp nimmt einen trotzdem dazu.
- Regel (`sportFit` in `src/lib/tpl/view.js`): passt, wenn der Baustein schon in einer anderen Vorlage desselben Bereichs steckt, oder wenn dieser Bereich mindestens 80 % so viele seiner Teile hat wie sein Hauptbereich. Standard passt immer.

## Was fällt weg oder rutscht tiefer
- Bausteine anderer Sportarten rutschen in «Für andere Sportarten». Nichts wird gelöscht, keine Daten ändern sich.

## Selbst entschieden
- Selbsterklärend-Prüfung: die Liste wird kürzer, die neue Zeile ist zugeklappt und erklärt sich mit einem Satz; nichts steht über dem Inhalt.
- Zuklappen statt ausblenden, weil Teile ihre Sportart nicht immer sauber tragen.
- Mit einer Kopie des Backups geprüft (nur lokal): bei Velo-Vorlagen wandern 4 Ski-Bausteine nach «Für andere Sportarten», kein anderer.

## Entscheide (eigene Datei `docs/decisions/bausteine-sportart.md`)
- 19.12.2026: Noah «Ja, so umsetzen».

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert. Damit ist der Vorschlag bis auf Schritt «Taschen-Setup und Vorlage zusammenführen» (Daten, nur mit Noahs Ja) umgesetzt.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Velos und Material › Vorlagen › eine Velo-Vorlage öffnen: bei den Bausteinen kein Ski-Baustein in Sicht.
2. «Für andere Sportarten» aufklappen und einen antippen: er steht danach bei den Bausteinen der Vorlage.
