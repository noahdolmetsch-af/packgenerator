# Feinschliff nach der Testrunde

PR #TODO · 14.12.2026 · Auftrag: Noah «kleinere Fehler direkt beheben» (Thread «App bis Mittwoch durchtesten und polieren»)

Gefunden in einer eigenen Testrunde mit erfundenen Daten: 221 Adressen, Handy 390, Handy quer, Tablet, Laptop 1440×800, hell und dunkel, mit Testdaten und mit leerer App, dazu Handy mit Schrift 130 %.
Gemessen wurden Konsolenfehler, abgeschnittene Knöpfe, seitliches Schieben, Platzhaltertexte («undefined», «NaN»), Kontrast, Beschriftungen, doppelte Kennungen, tote Links und alle sichtbaren Texte (Zeit, Datum, Zahlen).

## Was ist neu
- Vier Auswahllisten «Für welche Tour» (Strom, Stopps, Rennen, Foto zum Packen) und die Liste «Frühere Versuche» im Rennen zeigten das Datum roh als «2026-12-16». Jetzt steht «16. Dez.» (ein anderes Jahr nennt das Jahr dazu). Neue gemeinsame Stelle: `src/lib/kurzdatum.js`.
- Packen › Himmel: «Dunkel auf dieser Tour: etwa 0.2 h» heisst jetzt «etwa 12 min» (gleiche Schreibweise wie überall, `dauer()`).
- Zwei doppelte Kennungen (`id`) behoben: das «i»-Fenster (jedes Fenster hat seine eigene Überschrift-Kennung) und «Lieblingsteile» auf Favoriten (hiess wie «Oft gebraucht»). Screenreader lesen so die richtige Überschrift.
- Der kleine Text «Regen» bei vergangenen Touren und das Versionsschild in «Was ist neu» sind minimal dunkler (Kontrast war 4.1 und 4.45 zu 1, jetzt über 4.5 zu 1; Light und Dark).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Ein PR für alle kleinen, eindeutigen Funde (Regel «Reparaturen einzeln» gelesen als: ein Reparatur-PR statt eines pro Ort, weil es nur einen Zweig gibt und alles Texte und Kennungen sind).
- Selbstprüfung (Block 1): erklärt sich die Seite selbst? Ja, nichts Neues auf einer Seite. Nichts überladen, nur Schreibweisen. Nichts schlechter: Datum und Dunkelzeit lesen sich besser; die Tabelle «Geplant und gefahren» blieb unverändert (siehe Sammelseite).
- Bewusst nicht angefasst, weil es Noahs Entscheid braucht: Dezimalkomma gegen Punkt (rund 60 Texte), Reste von «Min» und «Std.» gegen «min» und «h» (über 100 Stellen), die Uhrzeit-Schreibweise «1:50» auf Fahrten › Tempo.
- Kein Bild über «Was ist neu» (jede Zeile hat nur `where`, keinen genauen Ort); Bilder vorher/nachher liegen im Thread.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Material › Strom › «Für welche Tour» aufklappen: jede Tour zeigt «16. Dez.», nicht «2026-12-16».
2. Rennen › «Tour zum Rennen machen»: dieselbe Schreibweise; im Rennen unter «Frühere Versuche» ebenso.
3. Packen einer Tour mit Ort: «Dunkel auf dieser Tour: etwa 12 min» (oder «1 h 20»), kein «0.2 h».
4. Favoriten (Handy und Computer): unverändert aussehend; in der Konsole keine doppelte Kennung.
