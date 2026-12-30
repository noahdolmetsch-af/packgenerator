# Wetter › Jetzt kürzer

PR folgt · 29.12.2026 · Auftrag: Noah «1-5a», Frage 1a (Thread «Wetter-Bereich mit impeccable testen»), Befund F3 des Berichts `notes/impeccable-wetter-2026-12-29/bericht.md`

## Was ist neu
- Im Reiter «Jetzt» der Wetterseite sind «Regen in den nächsten 3 Stunden» und «Die nächsten Stunden» (Wettermodelle) eine Karte mit zwei Teilen statt zwei Karten.
- Die Karte «Heute» wiederholt nicht mehr, was die Kurzantwort ganz oben sagt (Temperatur von bis, «trocken» oder «Regen ab …»). Sie zeigt Wind, Warnungen, Hinweise und die drei Links.

## Was fällt weg oder rutscht tiefer
- Weg: Temperatur-Spanne und Regenwort in der Zeile der Karte «Heute» (stehen in der Kurzantwort).
- Rutscht tiefer: nichts. Aus zwei Karten wird eine; die Überschrift «Die nächsten Stunden» gilt jetzt für beide Teile.

## Selbst entschieden
- Neue Unterüberschrift «Wettermodelle nebeneinander» über dem zweiten Teil (vorher trug die Karte «Die nächsten Stunden» diesen Satz in der Einleitung).
- Selbstprüfung «erklärt sich die Seite selbst»: besser (eine Karte weniger, nichts doppelt), nichts Neues, nichts überladen.

## Entscheide (eigene Datei `docs/decisions/wetter-jetzt-kuerzer.md`)
- 29.12.2026: Frage 1 nur mit a; Test `wetter-aufraeumen` bewusst angepasst.

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts betroffen

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Wetter › Jetzt: Unter «Daraus folgt» steht EINE Karte «Die nächsten Stunden» mit «Regen in den nächsten 3 Stunden» oben und «Wettermodelle nebeneinander» darunter.
2. Die Karte «Heute» zeigt keine Temperatur-Spanne und kein «trocken» mehr, nur Wind, Hinweise und die Links.
