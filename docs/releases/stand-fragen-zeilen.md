# Stand: deine Fragen als Zeilen

PR #(offen) · 15.12.2026 · Auftrag: Fund F-12 des täglichen impeccable-Tests, Noah «Freigeben» 15.12.2026 10:04 (Karte im impeccable-Thread), gebaut im Thread «Bereich Auswerten verbessern»

## Was ist neu
- Auswerten › Stand › «Deine Fragen»: Auch beantwortete Fragen sind jetzt je eine Zeile (Frage und Anfang der Antwort in einer Zeile, `FrageKarte` mit `row`); ein Tipp öffnet Antwort, Grenze, «Stand heute», wie gerechnet und «Mehr dazu». Fragen, die noch Daten brauchen, waren schon Zeilen.
- Gemessen mit erfundenen Daten: Handy 390 3003 → 2686 px, «Dein Normal» ab 1049 statt 1458 px; Laptop 2011 → 1759 px, «Dein Normal» ab 598 statt 930 px. Die Seite «Fragen» (`#/auswerten/fragen`) und der Assistent zeigen weiter die ganzen Karten.

## Was fällt weg oder rutscht tiefer
- Die offenen Antwort-Karten auf Stand: die Antwort steht einen Tipp tiefer (der Anfang bleibt in der Zeile sichtbar). Ganz offen bleiben sie auf «Fragen».

## Selbst entschieden
- Die geöffnete Zeile zeigt «wie gerechnet» direkt (wie die schmalen Zeilen), nicht noch einmal hinter einer Klappzeile.
- Prüfung: Die Seite erklärt sich (Frage plus Anfang der Antwort), nichts überladen, nichts schlechter (alles einen Tipp entfernt, ganz auf «Fragen»).
- Tests lokal grün: auswerten-heute, fragen, frage-stand, form-uebersicht, form-klueger, hilfe-waechter, dichte-waechter (Desktop) und handy-dichte (Handy).

## Entscheide (eigene Datei `docs/decisions/stand-fragen-zeilen.md`)
- 15.12.2026: Noah «Freigeben» auf den Vorschlag zu F-12.

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Stand: «Deine Fragen» sind Zeilen.
2. Ein Tipp öffnet die ganze Antwort.
