# Welches Velo, wie viele Kilometer?

- 07.12.2026 «1-5a» (Zusatzpunkt 1 der Übersichtsseite «Was ein Haken auslöst»), 10.12.2026 «1-7 alle umsetzen»: Nach dem Abhaken von «Velo draussen» von Hand fragt die Seite «Geschafft» freiwillig nach Velo und Kilometern.
- Die Antwort ist genau ein Eintrag im Fahrten-Buch (Quelle «Von Hand», Art «Fahrt», `tickId` = der Haken); der Haken merkt sich `kmId`. «Zurücknehmen» und «Rückgängig» des Hakens entfernen den Eintrag, Undo stellt ihn wieder her.
- Zuletzt gewähltes Velo bleibt nur auf diesem Gerät (`meta`, nicht im Backup). Strava-, Pendel- und Uhr-Haken bekommen die Frage nie.
- Daten-Änderung: getestet mit der Kopie des Backups vom 09.12.2026 (nur Zahlen geprüft, nichts im Repo).
