# Der Plan kennt deine Form

PR #<Nummer> · 07.12.2026 · Auftrag: Noah «danach 1 und 2» (Thread «Training rückwärts vom Rennen planen»)

## Was ist neu
- **Trainingspläne (Velo-Rennpläne):** Unter den Stunden steht, sobald es etwas ändert, «Die Wochen richten sich nach: Deiner Form | Der Vorlage». «Deiner Form» rechnet vom Mittel deiner letzten vier ganzen Wochen (abgehakt und aufgezeichnet) los, steigert höchstens 8 % pro Woche und nimmt jede Woche das Kleinere von «was der Plan will» und «was du kannst». Ein Satz sagt, ob es aufgeht («Du trainierst schon so viel …», «Es geht auf, wenn du jede Woche etwas mehr machst …», «Die Wochen bis zum Rennen reichen nicht für … Std …», «Zu spät für einen Aufbau …»).
- **Wenig Zeit:** Sind es weniger Wochen bis zum Renntag, als der Plan hat, fallen die ersten Wochen nicht mehr einfach weg: der Plan beginnt diese Woche, passt in die verbleibenden Wochen und sagt, welche Spitze er erreicht.
- Die Dauer des Taperings hängt von der Länge des Rennplans ab (1, 2 oder 3 Wochen).

## Was fällt weg oder rutscht tiefer
- Der Hinweis «Das Rennen ist nah: die ersten n Wochen fallen weg» erscheint nur noch, wenn du «Der Vorlage» wählst. Ohne Form und mit allen Wochen ändert sich nichts. Pläne für ein Datum (Skitour, Wanderung, 10 km Lauf) und andere Sportarten bleiben unverändert.

## Selbst entschieden
- Selbstprüfung (Block 1): Erklärt sich die Seite selbst? Ja, Überschrift, zwei Wörter zur Wahl und ein Satz zur Form. Überladen? Nein, die Gruppe steht nur, wenn die Form etwas ändert; sonst erscheint nichts. Schlechter? Nein, «Der Vorlage» gibt den alten Plan, und der Plan in Gebrauch wird nie von selbst überschrieben.
- 8 % und die Tapering-Längen je Plan habe ich festgelegt (`RAMP` in `aufbau.js`, `TAPER_KM` in `aufbauplan.js`).
- Die Form kommt aus der gemeinsamen Wochenrechnung (`formHours` in `wochenzahlen.js`), keine neue Rechenstelle neben der Seite.
- Fertig-Regel: keine neue Seite, sondern ein Abschnitt auf «Trainingspläne»; kein neuer Eintrag in `features.js`, `app-stand.md` ergänzt.

## Entscheide (eigene Datei `docs/decisions/trainingsplaene-form.md`)
- 07.12.2026: Noah «danach 1 und 2».

## Stand im Plan (roadmap.md / vorhaben.md)
- Keine Änderung an Plan oder Vorhaben.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Training › Woche › Trainingspläne › «Mehrtagesrennen», «Rückwärts ab Renntag», ein Rennen in etwa 6 Wochen wählen.
2. Unter den Stunden steht «Die Wochen richten sich nach: Deiner Form» mit deinem Wochenmittel und einem Satz; «Die Wochen» zeigt nur noch die verbleibenden Wochen bis zur Rennwoche.
3. «Der Vorlage» tippen: der alte Plan mit dem Hinweis «die ersten Wochen fallen weg».
