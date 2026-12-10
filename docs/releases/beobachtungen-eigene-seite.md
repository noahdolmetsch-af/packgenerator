# Alle Beobachtungen: eine eigene Seite nach Thema

PR (Nummer nach dem Öffnen) · 09.12.2026 · Auftrag: Noah «Eigene Seite für alle», «3a», «4a» (Thread «Mehr Beobachtungen der Woche bauen»)

## Was ist neu
- Neue Seite «Alle Beobachtungen» unter Auswerten › Wochenblick: alles, was deine Daten über eine Woche sagen, nach Thema (Sport, Körper und Erholung, Stimmung und Gewohnheiten), jeder Satz mit «Alle Zahlen dahinter».
- Am Ende der Karte «Beobachtungen der Woche» steht der ruhige Link «Alle Beobachtungen». Die Karte zeigt weiter nur die drei besten.
- «Alle Zahlen dahinter» öffnet jetzt auch eine Beobachtung, die nicht unter den dreien der Karte steht.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Selbsterklärend, nichts überladen, nichts schlechter: Die Karte bekommt nur eine Link-Zeile am Ende, nichts über dem Inhalt; die Seite hat keine Diagramme (ruhig), nur Satz, Art und Link.
- Die Seite rechnet live aus den Daten und speichert nichts; die drei der Karte bleiben eingefroren, darum können sie sich von der Reihenfolge der Seite unterscheiden.
- Fertig-Regel: wie «Alle Zahlen dahinter» eine Unterseite ohne eigene Funktionskarte (kein `features.js`-Eintrag, kein neuer Hilfetext; Absprung ist der Link auf der Karte, Weg weiter über `weiter.js`). Leer-Zustand sagt «noch zu wenig Daten».
- Bilder aus der echten gebauten App, neuer Teil umrahmt (Handy 390, Laptop 1440×800, Computer 1440×900).

## Entscheide
- 09.12.2026: eigene Seite für alle Beobachtungen, Noah (`docs/decisions/beobachtungen-eigene-seite.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- Mehr Beobachtungen der Woche: Seite (dieser PR), danach Sportarten, Körper, Muster.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Öffne Auswerten › Wochenblick, geh zur Woche davor, scrolle zu «Beobachtungen der Woche» und tippe unten auf «Alle Beobachtungen».
2. Die Seite zeigt die Beobachtungen nach Thema; tippe bei einer auf «Alle Zahlen dahinter»: die Zahlen öffnen sich.
3. «Zurück zum Wochenblick» führt in die Woche zurück.
