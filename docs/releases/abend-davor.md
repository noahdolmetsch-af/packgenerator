# Der Abend davor

PR folgt · 13.12.2026 · Auftrag: Noah «1a 2a 3a» (Thread «Abend vor der Fahrt melden»)

## Was ist neu
- Am Abend vor jeder geplanten Tour kommt um 20 Uhr eine einzige Mitteilung aufs Handy: «Morgen 85 km: Einsiedeln. Ab 14 Uhr Regen, also kommt die Regenjacke mit. Die Kette will Öl: 310 km seit dem letzten Mal. Noch zu laden: Edge, Licht.» Es ist die bisherige «Vorabend»-Mitteilung, jetzt mit Inhalt; was nichts zu sagen hat, fehlt.
- Ein Tipp darauf öffnet die Packliste dieser Tour: die Karte «Bereit zur Abfahrt?» ist aufgeklappt, die Gruppe «Vorher und am Abend» offen, und dort zeigt die schon vorhandene Karte «Bereit für morgen?» den Schlaf (er steht nie in der Mitteilung selbst).
- Die Zeit ist 20:00 am Anfang (vorher 19:00) und bleibt in Ich › Eigene Werte änderbar. Der Schalter heisst «Der Abend davor».

## Was fällt weg oder rutscht tiefer
- nichts. Der alte Satz «Der Vorabend-Check wartet» bleibt, wenn es nichts zu melden gibt; der Vorabend-Check in der Tour heisst und bleibt so. Wer die Zeit schon selbst eingestellt hat, behält sie; wer sie nie eingestellt hat, bekommt 20:00 statt 19:00.

## Selbst entschieden
- Selbsterklärend? Ja: kein neuer Block auf einer Seite, die Karte «Bereit zur Abfahrt?» gab es schon und kommt nur nach dem Tipp aufgeklappt. Nichts überladen (eine Mitteilung statt mehrerer), nichts schlechter (ohne Neuigkeit bleibt der alte Satz).
- Schlaf nur in der vorhandenen Karte «Bereit für morgen?», nie in der Mitteilung (Gesundheitswerte gehen nicht über den Server). Kein «Edge zuletzt geladen»: die App kennt kein Ladedatum; stattdessen die noch nicht geladenen Geräte der Tour.
- Die frische Vorhersage holt das Handy selbst (3 Sekunden, nichts gespeichert); `api/` ist nicht geändert.
- Fertig-Regel: Seite und Absprung gab es schon (Schalter und Karte), «Gut zu wissen» steht im Handbuch-Beispiel von «Erinnerungen aufs Handy», ein leerer Zustand entfällt, «Als Nächstes» ist die Karte selbst, `docs/app-stand.md` ist nachgeführt.

## Entscheide (eigene Datei `docs/decisions/abend-davor.md`)
- 13.12.2026: «1a 2a 3a» (jetzt bauen, 20 Uhr änderbar, nur geplante Touren).

## Stand im Plan (roadmap.md / vorhaben.md)
- Leitsatz «Schluss mit vergessenen Regenjacken und leeren Akkus»: die Mitteilung zieht Regen, Kette und Laden am Abend zusammen. Offen (eigener Daten-PR, braucht Noahs Ja): frischer Regen vom Server zur Sendezeit.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Erinnerungen aufs Handy › «Rund um die Tour»: «Der Abend davor» ist an, Test senden zeigt eine Mitteilung.
2. Eine Tour für morgen mit Velo und Geräten planen; um 20 Uhr kommt die Mitteilung mit Tour, Regen, Kette und Ladeliste.
3. Auf die Mitteilung tippen: die Packliste dieser Tour öffnet sich, «Bereit zur Abfahrt?» ist aufgeklappt, darunter «Vorher und am Abend» mit «Bereit für morgen?».
