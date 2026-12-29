# Daten und Backup: ein Hauptknopf

Auftrag: Noah «1-5a» 29.12.2026 18:38 (Thread «Wenig geprüfte Bereiche mit impeccable testen»), nach dem Impeccable-Test der wenig geprüften Bereiche (Bericht `/mnt/project-files/notes/impeccable-wenig-geprueft-2026-12-29/bericht.md`).

## Was ist neu
- Die Warnkarte «Backup fehlt / fällig» in Ich › Daten und Backup (`DataPanel.svelte`) hat **einen** Hauptknopf «Backup speichern» und «Einzelheiten». «Backup prüfen», sein Erklärsatz und das Ergebnis stehen jetzt in der Karte «Backup-Datei» neben «Backup importieren».
- Solange die Warnung steht, ist «Backup speichern» in der Karte «Backup-Datei» ein einfacher Knopf; ohne Warnung bleibt er dort der Hauptknopf.

## Was fällt weg oder rutscht tiefer
- «Backup prüfen» wandert aus der Warnkarte in die Karte «Backup-Datei».

## Selbst entschieden
- «Einzelheiten» bleibt in der Warnkarte (die Liste der Lichter gehört zu der einen Zeile oben); Noahs Auftrag nannte es auch als Umzug, aber die Liste lässt sich nicht trennen, ohne die Karte zu zerreissen.
- Die Selektoren `data-status-save`, `data-check-file`, `data-check-result` bleiben, damit alle Backup-Prüfungen ihre Stellen finden.

## Entscheide (eigene Datei `docs/decisions/backup-ein-knopf.md`)
- 29.12.2026: Die Warnung zum Backup trägt einen Knopf; Prüfen und Importieren stehen bei der Datei (Noah «1-5a», Fund 5; verworfen: nur den doppelten Knopf weglassen).

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts betroffen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Daten und Backup ohne Backup öffnen: die rote Warnkarte hat «Backup speichern» und «Einzelheiten»; darunter in «Backup-Datei» steht «Backup prüfen».
2. «Backup prüfen» antippen und eine Backup-Datei wählen: das Ergebnis steht in der Karte «Backup-Datei».
