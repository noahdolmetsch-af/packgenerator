# «Fast geschafft» und «Ziel erreicht» bei «Letzte Aktivität» (Schritt 2)

PR (Nummer steht im PR) · 08.12.2026 · Auftrag: Noah «3a» (Thread «App reagiert auf jeden Haken»)

## Was ist neu
- Hat eine Aktivität von heute ein Ziel nah herangebracht (Stunden der Woche, Wochenziel einer Sportart, eigene Challenge: ab 80 %, Jahresziel ab 95 %), sagt die Karte «Letzte Aktivität» auf Heute: «Fast geschafft: Wochenstunden, noch 15 Min.» mit dem Link «Alle Ziele».
- Hat sie das Wochenziel gerade erreicht, steht dort «Damit hast du die … h der Woche erreicht.» mit «Nächstes Ziel setzen».
- Es bleibt bei einer Zeile: Die zentrale Rangfolge (`src/lib/rueckmeldung/rang.js`) wählt Wochenziel, Serie, «Fast geschafft» oder die übrigen Sätze.
- Die Ziele werden nur noch einmal gelesen und von Karte, Seite und «Letzte Aktivität» geteilt (schneller, weniger Last).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Selbsterklärend-Prüfung: weiterhin höchstens eine Zeile in der bestehenden Karte, nichts kommt über den Inhalt, nichts fällt weg.
- Nur für Aktivitäten von heute, nur in der Karte (nicht als Meldung nach dem Haken, dort steht schon «Fast geschafft» für Sterne).
- «Draussen» und Sterne sind ausgenommen (stehen schon in «Für heute» und «Heute entdecken»).
- Fertig-Regel: keine neue Funktion, sondern eine Zeile in `f.lastactivity`.
- Die Pflege-Zeile nach der Fahrt, die Velo-Frage und der Rennen-Haken folgen als eigene Schritte; die zwei mit Daten brauchen vorher Noahs Ja.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 08.12.2026: «Fast geschafft» und «Ziel erreicht» in der einen Rückmeldung, siehe `docs/decisions/app-reagiert-haken-ziele.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute öffnen: Steht bei «Letzte Aktivität» eine Aktivität von heute und fehlt dir nur noch wenig bis zum Wochenziel (oder einem anderen Ziel), steht eine Zeile «Fast geschafft: …, noch …».
2. Tippe «Alle Ziele»: «Ziele im Blick» öffnet sich.
3. Hat die Aktivität das Wochenziel erreicht, steht «Damit hast du die … h der Woche erreicht» mit «Nächstes Ziel setzen».
