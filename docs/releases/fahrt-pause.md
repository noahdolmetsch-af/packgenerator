# Fahrt pausieren und später fortsetzen

PR # · 17.12.2026 · Auftrag: Noah 17.12.2026 «lösung für angefangene touren pausieren und später fortfahren (nutzer soll aufzeichnung aktiver steuern können)» (Thread «Fahrt pausieren und später fortsetzen»)

## Was ist neu
- Live-Karte, eigene Pause: neuer Knopf **«Pause bis später»**. Er legt die Fahrt beiseite: GPS und Bildschirm-Sperre gehen aus, das Handy darf schlafen und die App darf zu sein. Die Fahrt bleibt offen und wartet; nichts nimmt sie von selbst wieder auf.
- Neue Karte **«Eine Fahrt, die du angefangen hast»** auf der Live-Karte (vor dem Start): für jede Fahrt, die offen ist, aber nicht läuft (nach «Pause bis später» oder wenn die App mitten in der Fahrt zu war). Sie zeigt km, Fahrzeit und den Start und bietet **«Fortsetzen»**, **«Beenden»** (bleibt in Touren, km aufs Velo wie sonst) und **«Fahrt verwerfen»** (fragt zuerst, dann Rückgängig, die Punkte landen in «Zuletzt gelöscht»).
- «Fortsetzen» nach Stunden: die Zeit seit dem letzten Punkt (oder seit «Pause bis später») ist eine Pause und zählt nicht als Fahrzeit; der Weg über die Lücke wird nie als km gezählt.
- Heute, Zeile «Weiter, wo du warst»: sagt «Fahrt pausiert seit …» oder «Fahrt nicht beendet, letzter Punkt …», solange keine Fahrt wirklich aufzeichnet (vorher stand immer «läuft»).

## Was fällt weg oder rutscht tiefer
- Der blasse Knopf «Fahrt von 22:43 weiterführen» neben «Ausfahrt starten» ist jetzt «Fortsetzen» in der Karte; bei einer wartenden Fahrt ist sie der Hauptknopf und «Ausfahrt starten» steht daneben als normaler Knopf.

## Selbst entschieden
- Prüfregel (Block 1): Erklärt sich die Seite selbst? Ja: die Karte sagt in einem Satz, was los ist. Überladen? Nein: die Karte steht nur, wenn eine Fahrt wartet, und ersetzt den alten Knopf. Schlechter geworden? Nein: «Ausfahrt starten» und alles Alte bleibt; das automatische Aufnehmen nach dem Neuladen (bis 3 Stunden) bleibt für alles, was nicht mit «Pause bis später» beiseitegelegt wurde.
- «Pause bis später» steht nur in der eigenen Pause, nicht in der leisen Auto-Pause (die geht von selbst weiter).
- Eine neue Fahrt starten speichert eine wartende Fahrt wie bisher (seit 27.10.2026) in Touren; neu ist nur, dass man es vorher selbst entscheiden kann.
- Nur Live-Karte und Heute-Zeile; die Tour-Seite «Unterwegs» und «Aufzeichnen» in der Reise-Spur behalten ihre Knöpfe, nehmen die Fahrt aber mit demselben «Fortsetzen» (Pause endet, Lücke ist Pause) wieder auf.
- Fertig-Regel: Seite = bestehende Live-Karte (keine neue Funktion in `features.js`), Absprung = Live-Karte selbst und Heute-Zeile, Inhalt/Gut zu wissen = die Karte erklärt sich selbst, Leerzustand entfällt, Nächster Schritt = die Karte nennt «Fortsetzen», app-stand.md ergänzt.

## Entscheide (eigene Datei `docs/decisions/fahrt-pause.md`)
- 17.12.2026: Fahrt pausieren und später fortsetzen, aktive Steuerung einer offenen Fahrt (Noah, Thread «Fahrt pausieren und später fortsetzen»)

## Stand im Plan (roadmap.md / vorhaben.md)
- Live-Navigation: kein eigener Eintrag; Leitsatz «Schluss mit … leeren Akkus»: das Handy darf bei längerer Pause schlafen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Live-Karte, Fahrt starten, Pause-Knopf, «Pause bis später»: die Karte schliesst, Hinweis «Fahrt pausiert».
2. Live-Karte neu öffnen: Karte «Eine Fahrt, die du angefangen hast» mit km und Fahrzeit; auf Heute steht «Fahrt pausiert seit …».
3. «Fortsetzen»: die Fahrt läuft, die Pause zählt nicht. Danach «Beenden»: in Touren gespeichert; «Fahrt verwerfen»: fragt, dann Rückgängig.
