# Welches Velo, wie viele Kilometer? (nach dem Haken von Hand)

PR #(folgt) · 10.12.2026 · Auftrag: Noah «1-5a» (07.12.2026, Zusatzpunkt der Übersichtsseite), «1-7 alle umsetzen» (10.12.2026), Thread «App reagiert auf jeden Haken»

## Was ist neu
- Hakst du «Velo draussen» von Hand ab, fragt die Seite «Geschafft» unter «Wie war es?» freiwillig: Welches Velo, wie viele Kilometer? Velo wählen, Kilometer tippen, «Setzen».
- Die Kilometer stehen als eine Fahrt im Fahrten-Buch des Velos (Quelle «Von Hand») und zählen für dessen Kilometerstand. «Zurücknehmen» entfernt sie wieder, ebenso das Zurücknehmen des ganzen Hakens.
- Strava-, Pendel- und Uhr-Haken bekommen die Frage nie. Wer sie überspringt, verliert nichts.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Eine Zeile im bestehenden Kästchen «Wie war es?» der Seite, kein neuer Block oben (Inhalt zuerst); sie erscheint nur, wenn es ein Velo gibt.
- Das zuletzt gewählte Velo merkt sich nur dieses Gerät (`meta`, nicht im Backup); gibt es nur ein Velo, ist es vorgewählt.
- Neues Feld `tickId` auf dem Fahrten-Buch-Eintrag und `kmId` auf dem Haken (nur wenn beantwortet); alte Daten bleiben gültig.
- Prüfregel: Die Seite erklärt sich selbst, nichts ist überladen (eine freiwillige Zeile), nichts ist schlechter geworden.

## Entscheide (eigene Datei `docs/decisions/velo-km-frage.md`)
- 07.12.2026 «1-5a», 10.12.2026 «1-7 alle umsetzen»: Frage nach Velo und Kilometern, freiwillig; Daten-Test an der Kopie des Backups vom 09.12.2026 bestanden (Eintrag buchen, zurücknehmen, wiederherstellen: Velo-Stände wie vorher).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auf Aktiv «Velo draussen» von Hand abhaken: Die Seite «Geschafft» zeigt unter «Wie war es?» «Welches Velo, wie viele Kilometer?».
2. Velo wählen, 32 tippen, «Setzen»: «32 km auf … stehen im Fahrten-Buch».
3. Velos › Fahrten-Buch: Die Fahrt von heute steht dort. «Zurücknehmen» entfernt sie wieder.
