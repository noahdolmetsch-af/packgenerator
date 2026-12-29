# Pflanzenpass und Mail sagen, was zu tun ist

Auftrag: Noah «1-5a» 29.12.2026 18:38 (Thread «Wenig geprüfte Bereiche mit impeccable testen»), nach dem Impeccable-Test der wenig geprüften Bereiche (Bericht `/mnt/project-files/notes/impeccable-wenig-geprueft-2026-12-29/bericht.md`).

## Was ist neu
- Der leere Pflanzenpass (`#/calendar/pflanzen`) hat statt des Satzes «unter Kalender › Merken › Pflanze» den Knopf **«Pflanze hinzufügen»**; er öffnet dasselbe Fenster «Pflanze» wie in Merken (`PlantPass.svelte`, `KindSheet`), mit «Gespeichert» und Rückgängig.
- Der Satz «Dieses Gerät braucht einmal den App-Schlüssel. Er kommt mit der Strava-Anmeldung» steht auf drei Seiten (Mail, Trello in Termine und Aufgaben, Termine). Jede sagt jetzt in ihren Worten, wofür das Freischalten ist, dass es über eine Strava-Anmeldung geht und was man antippt.

## Was fällt weg oder rutscht tiefer
- Der Satz mit dem nicht mehr vorhandenen Ort «Kalender» im leeren Pflanzenpass.

## Selbst entschieden
- Der Pflanzenpass legt keine eigene Eingabe an; er öffnet das bestehende Fenster aus Merken. So gibt es eine Stelle, die Pflanzen anlegt.
- Kein neuer Funktionseintrag im Katalog, nur zwei Stellen mit neuem Wortlaut (Leerzustand und Hilfesatz).

## Entscheide (eigene Datei `docs/decisions/pflanzenpass-knopf-mail-satz.md`)
- 29.12.2026: Ein leerer Ort bietet immer den Knopf zur nächsten Handlung, kein Satz mit einem Pfad (Fertig-Regel 4).

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts betroffen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Pflanzenpass ohne Pflanze öffnen: «Pflanze hinzufügen» antippen, Namen eingeben, speichern; die Pflanze erscheint und «Gespeichert» bietet Rückgängig.
2. Ich › Mail auf einem nicht freigeschalteten Gerät: der Text nennt die Strava-Anmeldung und den Knopf «Gerät freischalten (einmal)».
