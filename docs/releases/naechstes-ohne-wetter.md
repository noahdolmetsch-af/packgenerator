# «Als Nächstes» ohne Wetter sagt es ehrlich

Auftrag: Impeccable-Test «Touren» (Thread «Touren mit impeccable prüfen», 24.12.2026), Punkt 5, Noah «1-5a» (24.12.2026 14:27).

## Was ist neu
- Touren › Abenteuer › Als Nächstes: Fehlt das Wetter für alle sieben Tage (kein Internet und noch nichts gemerkt), steht in der Karte «Diese Woche passt» eine Zeile: «Das Wetter fehlt. Die Woche braucht einmal Internet.» Vorher kamen sieben leere Tage mit «–» und die Karte «Los» sagte «Noch passt kein Tag dieser Woche zu einer Runde», was nicht stimmte: es fehlte das Wetter (wie bei den Skitouren-Vorschlägen: «Die Wetterzahlen sind nicht geladen»).
- Die Karte «Los» zeigt sich nur noch, wenn es eine Woche gibt, aus der ein Tag gewählt werden kann.
- Neuer Test `tests/e2e/abenteuer-ohne-wetter.spec.js` (Bereich Neuland, Träume und Abenteuer).

## Was fällt weg oder rutscht tiefer
- Ohne Wetter fallen die leere Wochenreihe und die Karte «Los» weg; mit Wetter ändert sich nichts.

## Selbst entschieden
- Ein einzelner Tag ohne Wetter (Wetter nur für einige Tage bekannt) bleibt wie bisher ein «–» in der Reihe; die Zeile gilt nur, wenn alle Tage ohne Wetter sind.
- «Träume mit Auslöser» bleibt unverändert (sagt dort schon «Kann passen: etwas ist noch nicht bekannt»).
- Selbst-erklärend-Prüfung: nichts überladen, eine ehrliche Zeile statt zwei irreführender Karten.
- `docs/app-stand.md`: Zeile «Abenteuer: Als Nächstes und «Los»» um den Satz ergänzt.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- Noah «1-5a» 24.12.2026: Punkt 5 (diese Änderung).

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Handy ohne Netz (Flugmodus, Wetter nie geladen): Touren › Abenteuer › Als Nächstes zeigt die Zeile statt der leeren Woche.
2. Mit Netz: die Woche ist da wie bisher.
