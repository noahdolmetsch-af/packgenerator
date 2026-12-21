# Dein Meditations-Puls bleibt bei dir und steht an mehr Stellen

PR #<Nummer> · 21.12.2026 · Auftrag: Noah «1b 2a 3a 4b 5a» (Thread «Meditations-Puls speichern und auswerten»)

## Was ist neu
- Der Puls jeder Meditation steht jetzt in der Sitzung selbst (Feld `puls`: Zahlen und eine feine Kurve, ein Punkt alle 30 Sekunden, etwa 1 KB). Damit ist er im Backup und im Abgleich und wird nach einer Leerung des Handys nicht mehr verloren. Alte Sitzungen holt die App einmal automatisch nach (mit Fortschrittszeile, höchstens einmal in 10 Minuten, hört bei einem Fehler auf).
- Das Protokoll zeigt «Puls 72 → 41» und eine kleine Kurve je Sitzung. Die Sitzungsseite nennt «Ruhe nach» und den Ruhepuls des Tages und vergleicht auf Tipp mit der typischen Sitzung.
- Gestern auf Heute, die Woche (in der Kachel «Meditation»), der Rückblick und die Abschlussseite nennen den Puls in einer Zeile. Es gibt keinen neuen Block über dem Inhalt.
- Muster: «Was deinen Puls sinken lässt» (Übung, Stimmung vorher, Schlaf, HFV, Wochentag), dein üblicher Abfall und Tage unter dem Ruhepuls.
- «Zusammenhänge»: der Puls-Abfall ist ein neuer Wert (mit Schlaf, HFV, Ruhepuls, Stimmung, Akku).
- Mitteilung am nächsten Morgen (7:30), wenn der Puls einer Meditation noch fehlt und die Uhr inzwischen Daten hat. Sie nennt nie einen Wert und ist in «Erinnerungen auf dem Handy › Alltag › Meditations-Puls» ausschaltbar.

## Was fällt weg oder rutscht tiefer
- nichts. Die alte Ablage (`db.meta` `med.puls.<id>`) bleibt als Lesequelle und wird in die Sitzung übernommen.

## Selbst entschieden
- Selbsterklärend, nichts überladen, nichts schlechter: Der Puls steht dort, wo die Sitzung schon steht (eine Zeile oder ein kleiner Teil einer Karte), kein neuer Block über dem Inhalt; auf schmalen Handys (unter 350 px) entfällt nur die Mini-Kurve.
- Die Mitteilung ist von Anfang an an, sobald Mitteilungen an sind (wie Nebel und Bestwerte), und einzeln ausschaltbar.
- Wurde eine Sitzung auf einem Gerät geändert und der Puls auf dem anderen ergänzt, gewinnt der neuere Datensatz; die Nachtragung holt `puls` dann neu.
- Keine neue Seite: Fertig-Regel Teile (1) und (2) entfallen, es gibt keinen neuen Eintrag in `features.js`.
- Die Zahlen-Wächter-Liste `allowed` bekommt zwei Dateien, weil der übliche Abfall über die gemeinsame Stelle `auswerten/normal.js` läuft.

## Entscheide (eigene Datei `docs/decisions/meditations-puls-speichern.md`)
- 21.12.2026: ein Paket, feine Kurve, automatisches Nachtragen, Mitteilung ausschaltbar, Abfall in «Zusammenhänge».

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert (Ausbau von Meditation und Fitbit/Puls).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Meditation › Protokoll › Liste: Sitzungen mit Puls zeigen «Puls 72 → 41» und eine kleine Kurve.
2. Eine Sitzung öffnen: Karte «Puls» mit «Ruhe nach» und unter dem Diagramm «Mit deiner typischen Sitzung vergleichen».
3. Meditation › Wann es am tiefsten geht: «Was deinen Puls sinken lässt» erscheint bei genug Sitzungen; oben läuft ggf. die Nachtragszeile.
4. Ich › Erinnerungen auf dem Handy › Alltag: Schalter «Meditations-Puls» an und ausschaltbar.
