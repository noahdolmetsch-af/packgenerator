# Stern auf der Titelzeile

Auftrag: Noah 01.01.2027 «1a» (Antwort auf die Frage aus dem Impeccable-Test der Vorlagen-Seite): Am Handy steht der blaue Stern einer Seite auf der Titelzeile, nie in der Zeile darunter.

## Was ist neu
- **Stern auf der Titelzeile (Handy):** Der Stern, der eine Seite zum Favoriten macht, stand auf vielen Seiten in der Zeile unter dem Titel (Vorlagen, Diese Woche, Touren). Jetzt steht er auf der Titelzeile, gleich hinter den Worten oder am rechten Ende. Vorher liess der Kopf-Wächter bis 30 px Abstand zu; jetzt prüft er am Handy, dass der Stern auf der Titelzeile steht (±6 px).
- **Grund:** Die Überschrift nimmt den Fokus per Programm (`tabindex="-1"`) und zählte für die Platzsuche des Sterns fälschlich als «antippbar»; darum fand er auf der Titelzeile keinen freien Platz. Das ist behoben.

## Was fällt weg oder rutscht tiefer
- nichts. Am Computer bleibt der Stern wo er war.

## Selbst entschieden
- Zwei Seiten am Handy bleiben wie vorher (`#/debrief/technik`, `#/trips/compare`): ihr Titel füllt die ganze Zeile, der Stern hätte Buchstaben gedeckt; sie stehen mit Grund in `STERN_OFFEN` des Kopf-Wächters.
- Selbsterklärend geprüft: nichts kommt über den Inhalt, nichts wird mehr oder schwerer; der Stern wandert nur auf die Titelzeile.
