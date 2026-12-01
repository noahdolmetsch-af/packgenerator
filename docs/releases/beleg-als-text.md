# Quittung als Text

PR #<Nummer> · 01.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5b» (Thread «Werkstatt-Belege digitalisieren und Verschleiss erinnern»)

## Was ist neu
- Im Besuchsfenster gibt es den Abschnitt «Quittung als Text»: «Quittung lesen» macht aus dem Foto Zeilen (Menge, Einheit, Einzelpreis, Betrag, Details). Gelesen wird auf dem Gerät mit tesseract.js nach einer Aufbereitung des Fotos (grau, doppelt so gross, Schatten weg, Schrift schwarz); das Foto selbst bleibt unverändert.
- Das Fenster «Quittung als Text» zeigt die Zeilen zum Ändern. Die Probe rechnet mit: die Zeilen müssen zur Summe passen, Menge × Preis muss jede Zeile ergeben; eine falsch gelesene Ziffer wird markiert. Vor «Übernehmen» wird nichts gespeichert; der Entwurf bleibt als `receiptDraft` am Besuch. «Übernehmen» kann den Betrag des Besuchs und die Rechnungsnummer nachziehen und je Zeile eine Auftragszeile für die Teile anlegen (dann wirken Verschleiss und Zeit-Erinnerungen wie bei einer von Hand erfassten Arbeit). «Rückgängig» steht im Besuchsfenster.
- Neue Quittungsfotos (Neuer Besuch, «Ablegen als Quittung» aus dem Eingang) werden im Hintergrund gelesen; ein Hinweis sagt «Quittung gelesen: Zeilen prüfen».
- Die km des Besuchs lassen sich mit einem Tipp aus dem Kilometerbuch übernehmen.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Das Wort heisst «Quittung» (wie bisher in der App), nicht «Beleg».
- PDF-Quittungen werden in der App nicht gelesen (nur Fotos); sie lassen sich von Hand tippen.
- Der Entwurf liegt im Feld `receiptDraft` am Besuch, die bestätigte Quittung in `receipt`; beide sind im Backup.
- Die Texte der Funktion «Besuche und Quittungen» (`f.workshop`) bleiben, nur die Suchwörter sind erweitert; ein neuer Absprung ist der Abschnitt im Besuchsfenster selbst.
- Keine neue Gut-zu-wissen-Zeile: das Fenster erklärt sich selbst.

- Daten: die neuen Felder `receipt` und `receiptDraft` am Besuch brauchen keine Schema-Änderung; `tests/beleg-backup.test.js` prüft mit einer Testkopie (erfundene Daten), dass alte Backups unverändert laden und die Felder durch Export und Import gehen.

## Entscheide (eigene Datei `docs/decisions/beleg-als-text.md`)
- 01.12.2026: Lesen auf dem Gerät, Prüfung durch Summe und Menge × Preis, Noah bestätigt (Noah «4a»)

## Stand im Plan (roadmap.md / vorhaben.md)
- Verschleiss-Erinnerungen aus Werkstattdaten: Grundlage steht (Quittung als Text, Auftragszeilen, km aus dem Kilometerbuch)

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Velos › Werkstatt: einen Besuch mit Quittungsfoto öffnen, «Quittung lesen» tippen.
2. Zeilen prüfen, eine ändern, «Übernehmen»: die Zeilen stehen im Besuch, «Rückgängig» nimmt sie zurück.
