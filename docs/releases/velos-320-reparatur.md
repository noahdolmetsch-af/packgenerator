# Velos bei 320 px: nichts mehr abgeschnitten, nichts schiebt seitlich

Auftrag: Noah «jetzt» (12.12.2026, Funde des täglichen Tests vom 12.12.; Thread «Kleine Funde aus dem Nachtlauf reparieren»)

## Was ist neu
- Velos › Pflege › «Jetzt fällig»: Bei sehr schmalen Handys (320 px) liegen «Ersetzen», «Erledigt» und «…» nebeneinander ganz im Bild; vorher ragte die Knopfreihe links aus der Karte und «Ersetzen» war abgeschnitten.
- Velos › Material › Werte erfassen: Die Seite lässt sich bei 320 px nicht mehr seitlich schieben; die Karten sind so breit wie die Seite.

## Was fällt weg oder rutscht tiefer
- nichts. Auf Handys ab 360 px sieht alles gleich aus; die Knopfreihen aller Karten dürfen bei 320 px schmaler werden, statt über den Rand zu laufen.

## Selbst entschieden
- Die Ursache bei den Knöpfen lag in einer Regel für alle Zeilen mit Knöpfen (`.rowacts`, `src/app.css`): Die Mindestbreite von 128 px wurde auf dem Handy nicht aufgehoben, weil eine Regel genauer war. Ich habe die Handy-Regel genauso genau gemacht; so profitieren auch andere Karten mit Knopfreihe.
- Selbsterklärend, nicht überladen, nicht schlechter: nur Breiten, keine neuen Texte, nichts Neues auf der Seite.

## Entscheide (eigene Datei `docs/decisions/velos-320-reparatur.md`)
- 12.12.2026: Noah schreibt «jetzt» zu den kleinen Reparaturen.

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Handy oder Browserfenster auf 320 px schmal: Velos › Pflege öffnen, bei «Jetzt fällig» sind «Ersetzen», «Erledigt» und «…» ganz sichtbar.
2. Velos › Material › «Werte erfassen» öffnen: Die Seite lässt sich nicht nach links und rechts schieben.

## Nachtrag: Wortbruch-Wächter

Die Seitenlayout-Prüfung (`guard.spec.js`, Gruppe 3) meldete nach der ersten Fassung zwei abgebrochene Wörter («Rahmengrösse», «Sattelüberhöhung») bei 320 px, weil die Karte jetzt so breit bleibt wie die Seite. Darum sind die Eingabefelder bei sehr schmalen Handys (bis 340 px) etwas schmaler und die Karte etwas enger gepolstert, damit die Beschriftung ihr längstes Wort ganz zeigt. Die Prüfung blieb unverändert.
