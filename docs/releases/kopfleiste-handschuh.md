# Kopfleiste im Handschuh-Modus passt wieder

Auftrag: Koordinator nach dem Sonntags-Abgleich vom 20.12.2026 (Thread «Gesamtklicktest mit meinen Daten»), Reparatur mit Vorrang. Nur Stil und ein Wächter-Test.

## Was ist neu
- Handy (390 px): Im Handschuh-Modus werden die runden Knöpfe der Kopfleiste (Menü, «?», Favoriten, Suche, «Neu») 48 px gross statt 56 px. Bisher ragte der «Ich»-Knopf 15 px über den Rand und die ganze Seite liess sich seitlich schieben. Auf sehr schmalen Bildschirmen (Zeile unter 340 px) bleiben sie bei 44 px.
- Computer (1440 px): Der Stern neben dem Seitentitel («Diese Ansicht als Favorit merken») und der Info-Punkt behalten im Handschuh-Modus ihre 44 px Tippfläche. Bisher wurden sie 56 px breit und machten die Seite 7 bis 12 px breiter (Ski, Stopps, Abenteuer).
- Neuer Wächter `tests/e2e/kopfleiste-breite.spec.js`: öffnet jede Adresse der App bei eingeschaltetem Handschuh-Modus am Handy (390 px) und am Computer (1440 px) und verlangt: kein seitliches Scrollen, jeder Knopf der Kopfleiste ganz im Bild. Er läuft nachts und bei jedem PR, der einen gemeinsamen Teil oder `handschuh.css` ändert.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Ursache gefunden im Wochenlauf mit Noahs Daten: Der Handschuh-Modus schaltet sich unterwegs (Seite «Fahrt») von selbst ein und bleibt den Tag über an; dann wackelten am Handy alle 297 Adressen seitlich (im Lauf ab der Seite «Fahrt» 39 von 297 sichtbar, davor lief der Modus noch nicht). Ohne Noahs Daten nachgestellt, nur mit erfundenen Daten.
- 48 px statt 44 px, damit der Handschuh-Modus in der Kopfleiste grösser bleibt als normal; mehr passt bei 390 px nicht in die Zeile (sieben Knöpfe).
- Selbstprüfung (Block 1): die Seiten erklären sich wie vorher, nichts Neues, nichts überladen, am Handy ist «Ich» wieder ganz zu sehen.
- Tests: nichts gelockert; ein neuer Wächter, der alle Adressen prüft.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- `docs/decisions/kopfleiste-handschuh.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Aussehen › Handschuh-Modus auf «An» stellen. Am Handy (Breite 390) Woche öffnen: die Kopfleiste zeigt PG, Menü, «?», Stern, Suche, «Neu» und «Ich» ganz im Bild, die Seite lässt sich nicht seitlich schieben.
2. Am Computer (Breite 1440) Touren › Abenteuer öffnen: der Stern rechts neben dem Titel ist ganz sichtbar, nichts ragt über den rechten Rand.
3. Handschuh-Modus wieder auf «Automatisch» stellen.
