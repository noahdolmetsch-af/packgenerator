# Kursblick: Leitsatz (lernt, was du willst)

PR (Nummer beim Öffnen) · 20.12.2026 · Auftrag: Noah «1a» 19.12.2026 (Thread «Kursblick mit vielen neuen Ideen ausbauen», Paket «Leitsatz», Ideen 30, 33, 37)

Vorher: Kursblick zeigte Kurse und deine Einträge, wusste aber nicht, warum du einen Titel beobachtest oder kaufst, und hatte keine Verbindung zu deinen Wünschen im Rest der App.
Nachher: Jeder Titel kann deinen Grund tragen («Warum ich das beobachte»), nach einem Jahr fragt Kursblick ruhig, ob er noch stimmt. Ein Kauf oder Verkauf kann einen Satz «Warum?» haben; unter dem Depot steht, was der Kurs 3 und 12 Monate später tat. Unter Meine Zahlen legst du in der «Wunsch-Kasse» Geld für einen Wunsch aus «Träume und Wünsche» beiseite.

## Was ist neu
- **«Warum ich das beobachte»** im Kopf der Titel-Seite (`src/lib/kurse/Notiz.svelte`, Regeln `src/lib/kurse/leitsatz.js`, Einstellung `kurse.notizen`): eine Zeile «+ Warum ich das beobachte» öffnet ein Feld; die Notiz hat das ⋯ (Ändern, Löschen mit Rückgängig); nach 12 Monaten «Stimmt dein Grund noch?» mit «Stimmt noch» und «Ändern».
- **Satz «Warum?»** im Fenster eines Kaufs oder Verkaufs (Feld `warum` in `kurse.journal`, höchstens 200 Zeichen); er steht kursiv im Journal. Die Karte **«Deine Gründe und was danach kam»** unter dem Depot (`src/lib/kurse/Tagebuch.svelte`) zeigt jeden Eintrag mit Satz und den Kurs 3 und 12 Monate später gegenüber deinem Preis (noch offen: «am …»).
- **Wunsch-Kasse** unter Meine Anlagen › Meine Zahlen (`src/lib/kurse/WunschKasse.svelte`, Einstellung `kurse.wunschkasse`): Wofür (Vorschläge aus «Träume und Wünsche» oder eigene Worte), Betrag, schon beiseite, Balken, «Zum Wunsch»; ⋯ mit Ändern und Löschen samt Rückgängig.

## Was fällt weg oder rutscht tiefer
- Nichts. Auf der Titel-Seite kommt im Kopf eine ruhige Zeile dazu; Meine Zahlen bekommt eine Karte am Ende.

## Selbst entschieden
- Prüfregel (Block 1): Die Seiten erklären sich selbst (jedes Feld sagt, wofür es ist, die Karte «danach» nennt ihren Vergleich); nichts ist überladen (ohne Notiz nur eine Zeile, ohne Satz keine Tagebuch-Karte); nichts ist schlechter (bestehende Teile bleiben, wie sie sind).
- Notizen in einer eigenen Einstellung statt im Format der Märkte-Liste: so bekommen auch Gold und SMI einen Grund, und die Märkte-Liste bleibt unverändert.
- Die Wunsch-Kasse wird von Hand geführt (kein Depot als Quelle): so bleibt sie einfach und zählt nie Geld doppelt. Die Verbindung zum Wunsch ist der Name aus «Träume und Wünsche» und der Weg dorthin; der Wunsch selbst wird nicht verändert.
- Der Vergleich «danach» nimmt den eigenen Preis des Eintrags (nicht den Schlusskurs des Tages) und den Schlusskurs 3 und 12 Monate später; Splits danach sind nicht eingerechnet (selten, und die Zahl ist nur eine Beobachtung).
- Die Wunsch-Kasse steht unter Meine Zahlen (dort stehen schon die Ziele), kein neuer Reiter.
- Fertig-Regel: keine neue Funktion im Katalog, es sind Teile bestehender Seiten; `docs/app-stand.md` beschreibt sie; `docs/namen.md` hat die neuen Wörter.

## Entscheide (eigene Datei `docs/decisions/kursblick-leitsatz.md`)
- 19.12.2026: Noah «1a» (Paket Leitsatz mit 30, 33, 37) und «5b» (nichts zählen).

## Stand im Plan (roadmap.md / vorhaben.md)
- Kursblick: alle Pakete aus Noahs «1a» gebaut (Aufräumen, Hintergrund, Analysen, Leitsatz); «Werte am 31.12.» bleibt für später.

## Backup
- Zwei neue Einstellungen (`kurse.notizen`, `kurse.wunschkasse`) und das freiwillige Feld `warum` in `kurse.journal`; sie gehen mit der Einstellungs-Tabelle ins Backup und in den Abgleich. Geprüft mit der Kopie eines Backups (Einlesen, Kursblick öffnen, Einträge bleiben).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Kursblick › Gold antippen: im Kopf «+ Warum ich das beobachte», einen Satz schreiben, speichern; das ⋯ zeigt Ändern und Löschen.
2. Meine Anlagen › Depot › Eintragen: beim Kauf «Warum kaufst du?» ausfüllen; unter dem Depot steht «Deine Gründe und was danach kam».
3. Meine Anlagen › Meine Zahlen: «Für einen Wunsch sparen», einen Wunsch aus der Liste wählen, Betrag eintragen.
