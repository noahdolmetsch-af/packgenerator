# Ziele im Blick: ein Blick über alle Ziele

05.12.2026 · Auftrag: Noah «A und B und C», «1c 2c 3b 4a 5a 6a 7c 8b» (Thread «Motivierendes Ziel-Dashboard»)

## Entscheide von Noah
- **1c Ort:** eine Karte auf Heute unter «Für heute» (Satz, Segmentbalken, höchstens drei Angebote «Jetzt etwas Gas», Link «Alle Ziele», nie über dem Inhalt); die ganze Sicht liegt als Seite dahinter (`#/flow/ziele`), erreichbar im Reiter «Ziele» von Woche.
- **2c Form:** A (Wochen-Cockpit) als Start, ein Tipp auf ein Ziel öffnet den Verlauf aus B (Plan, Prognose «so weiter wie bisher», «Ziel realistisch?» nur als Angebot), dazu ein Satz aus C («Heute passt: locker»).
- **3b Welche Ziele:** alles, was einen Zeitraum hat, zählt im Satz; die Liste zeigt nur, was etwas braucht; der Rest steht in einer geschlossenen Zeile («15 im Soll · 4 brauchen noch etwas»).
- **4a Lautstärke:** höchstens drei Gas-Vorschläge, nur Angebote, bei Form «Ruhe» keine («Erholen zählt»).
- **5a Aktivzonen-Jahr:** die Jahressumme von Fitbit nachladen (nur lesen), vorher eine Datenkarte. **Entschieden und gebaut (Datenkarte 06.12.2026 «Ja, nachladen (Backup vorher)»):** ein Knopf «Jahr von Fitbit laden» unter «Dieses Jahr», nur solange Tage fehlen und Fitbit verbunden ist; liest die älteren Tage des Jahres (30-Tage-Fenster, neueste zuerst, höchstens zwei Minuten), schreibt nur `azm` in Tage ohne diesen Wert, überschreibt nichts, nie von selbst. Backup vorher: das vom 05.12.2026 23:21 (`/mnt/project-files/private/backups/`) ist das aktuelle; getestet mit einer Kopie-Datenbank (`tests/ziele-azmjahr.test.js`).
- **6a Ordnung:** nach Zeitraum: Heute, Diese Woche, Bis zum Termin, Dieses Jahr, Fast geschafft, Nebenbei.
- **7c Stufe 1:** alle Bereiche gleich (Challenges, Trainingsplan, Meilensteine, Rennen, Weg zum Ziel, Wochenziele, Jahresziele, Gemeinden …).
- **8b:** keine Karte «Bereit für die nächste Tour?»; Velo und Packen bleiben auf Touren und Velos.

## Ersetzt
- Den Entscheid vom 29.11.2026 «1a keine Seite Meine Ziele» (`docs/decisions/auf-kurs.md`) nur für diese **Gesamtsicht**: Es gibt jetzt eine Seite, sie heisst aber «Ziele im Blick» (Reiter «Ziele»), nicht «Meine Ziele». Die Karten mit den Kurs-Zeilen und die Rechnungen (`kurs.js`, `yeargoals.js`, `outdoor.js`) bleiben, nichts davon fällt weg.

## Regeln der Sicht
- Nie rot, nie «verpasst»; «Auf Kurs» und «Etwas dahinter». Eine Prognose ist nie ein Urteil. Ein neues Ziel gibt es nur als Angebot. Gemeinden bekommen nie ein Datum.
- Die Sicht liest nur und schreibt nichts; kein neues Datenformat, kein Backup-Teil.
- Quellen stehen in einer Liste (`QUELLEN`, `src/lib/ziele/quellen.js`); ein Wächter-Test (`tests/ziele-quellen.test.js`) prüft, dass jede Quelle eine Zeile liefert, ohne zu werfen, und dass ein kaputter Speicher nur seinen Teil ausblendet.

## Selbst entschieden (Kleinigkeiten, «Ändern» stoppt)
- Reiter: ein fünfter Reiter bräche die Handy-Regel der Tableiste, darum ein Chip «Ziele» im Reiter Training der Woche.
- Karte auf Heute: Platz unter «Für heute» und «Gestern» (Slot `unter-gruss`, Order 46); sie lädt erst nach 900 ms und erscheint nur, wenn mindestens ein Ziel zählt.
- Wochenstunden: das Grössere aus den Aufzeichnungen der Woche und den im Wochenplan abgehakten Einheiten (nicht doppelt gezählt).
- Aktivitäten: «Etwas dahinter» nur, wenn im Fenster noch kein Haken steht und das Ziel noch offen ist; sonst «Auf Kurs».
- Aktivzonen im Jahr: aus den gespeicherten Gesundheitstagen; unter 90 % Abdeckung ohne Wertung («so weit bekannt»).
- Gemeinden nur aus dem gespeicherten Stand (`gemeinden.stand`); Meilensteine nur auf der Seite, nicht auf Heute.
- Muster (Stufe 3): höchstens drei, fester Ablauf (Wochentag, Serie, Wochen), jedes mit «Woher kommt die Zahl?»; der Wochentag zählt nur ab 12 Haken in 8 Wochen und wenn er mindestens anderthalb Mal so häufig ist wie bei gleicher Verteilung.
- Der Link zum Wochenrückblick steht am Seitenende («Wie die ganze Woche lief»), nicht oben.

## Stand
- Stufe 1 (Seite und Karte), Stufe 2 (Fenster mit Verlauf, Prognose, «Ziel realistisch?») und Stufe 3 (Muster, Link) gebaut. Auch das Nachladen der Aktivzonen-Jahressumme von Fitbit (5a) ist gebaut.
