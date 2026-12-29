# Der Puls deiner Uhr zu jedem Haken

PR #<Nummer> · 29.12.2026 · Auftrag: Noah «1a 2a» (Thread «Detaillierten Pulsverlauf überall zeigen»)

## Was ist neu
- Die Seite «Geschafft» einer abgehakten Aktivität mit Dauer zeigt den Puls der Uhr: Ø, höchster, tiefster Wert, am Ende, und den Verlauf als Linie zum Antippen. Eine Meditation vom Timer zeigt dort ihre volle Pulskarte (Tiefpunkt, Zeit im Tief, Einordnung).
- In «Alle Aktivitäten» ist «Ø Puls» auch bei abgehakten Dingen gefüllt (Meditation, Yoga, Sauna, Spaziergang mit Dauer).
- Heute holt den Puls der Haken und Sitzungen der letzten 10 Tage im Stillen (höchstens alle 10 Minuten, nur mit einer Uhr, die zuletzt Daten lieferte). Man muss die Sitzung nicht mehr zuerst öffnen.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Seiten-Check «erklärt sich selbst, nichts überladen, nichts schlechter»: auf «Geschafft» kommt eine Karte «Puls» in die rechte Spalte unter «Dieses Mal» (nur mit Dauer und Uhr), nichts steht über dem Inhalt; sie nennt die benutzten Minuten.
- Pulse der übrigen Haken liegen unter eigenem Schlüssel (`tick.puls.`), damit die Muster der Meditation gleich bleiben.
- Fertig-Regel: (1) Seite/Funktion: Teil der bestehenden Seiten «Geschafft» und «Alle Aktivitäten», kein neuer Eintrag in `features.js`; (2) Absprung: die Seiten sind schon erreichbar; (3) «Gut zu wissen»: nicht nötig, die Karte sagt selbst, woher die Zeit kommt; (4) leerer Zustand: «Die Uhr hat den Puls dieser Zeit noch nicht geliefert» mit «Noch einmal prüfen»; (5) nächster Schritt: nicht nötig; (6) `docs/app-stand.md` angepasst.

## Entscheide (eigene Datei `docs/decisions/tick-puls-ueberall.md`)
- 29.12.2026: Puls zu jedem Haken, von selbst geholt (Noah «1a 2a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auf Heute Yoga abhaken, auf «Geschafft» «30 min» tippen: die Karte «Puls» erscheint (sobald die Uhr abgeglichen hat).
2. Alle Aktivitäten öffnen: Meditation und Yoga haben einen Ø Puls.
3. Heute öffnen, einige Minuten warten, die Meditation von gestern öffnen: der Puls ist da.
