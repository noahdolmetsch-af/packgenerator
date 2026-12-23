# Deine Meditationen als Tabelle

PR (nach Bildern) · 23.12.2026 · Auftrag: Noah «1c 2b 3a» (Thread «Länger meditiert automatisch erfassen»)

## Was ist neu
- Bei **Meditation › Sitzungen** gibt es den Reiter **«Protokoll»**: jede abgeschlossene Meditation als Zeile mit Datum, Übung, Dauer, Geplant, Zeit nach dem Gong, Aufgestanden, Tiefe, Stimmung vorher und nachher, Puls vorher, tiefstem Puls, Pulsabfall, Ort, was geholfen hat, Vorlage und Notiz (alle Spalten von Anfang an an).
- Ein Tipp auf einen Spaltenkopf sortiert; «Spalten» schaltet Spalten aus; Suche, Monat und Chips (Länger gesessen, mit Notiz, je Übung) grenzen ein, die Zeile darunter zählt die Auswahl zusammen («In deiner Auswahl: …»).
- **«Als Datei»** speichert die gewählten Zeilen und Spalten als Datei für Excel.
- Ein Tipp auf eine Zeile öffnet die Sitzung; das ⋯ ändert oder löscht sie (mit «Rückgängig»), wie in der Liste.
- «Alle Aktivitäten» sieht gleich aus und sortiert gleich: Die Tabelle, die Werkzeugzeile und das Spaltenfenster sind jetzt je ein gemeinsamer Baustein (`DatenTabelle`, `TabellenLeiste`, `AlleSpalten`).
- Nebenbei (Wackelliste): Der Test «Training › Nächste Woche» las die Stunden vom Knopf zu früh und war lokal unter Last einmal rot; er liest jetzt, bis zwei Lesungen gleich sind. Keine Änderung an der App.

## Was fällt weg oder rutscht tiefer
- nichts. Die Liste und die Übersicht bei Sitzungen bleiben, wie sie sind.

## Selbst entschieden
- Am Handy zeigt die Zeile die Zahlen der gewählten Spalten in einer Zeile (alle sind an, also bis zu zwei Zeilen), nicht alle Spalten einzeln; die Einzelheiten stehen auf der Seite der Sitzung.
- Eine Sitzung ohne Minuten (nur abgehakt) steht auch im Protokoll, mit «–» in den leeren Spalten.
- Selbsterklärend (Regel 1): der Reiter steht in der Reihe der anderen Reiter, nichts kommt über den Inhalt; ohne Sitzung steht der Leerzustand mit «Zur Meditation».
- Fertig-Regel: Funktion `f.medprotocol` mit Handbuch, So-geht's, Gut zu wissen und Moment; der Absprung ist der Reiter bei Sitzungen; Leerzustand ja; nächster Schritt: ein Tipp auf die Zeile.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 23.12.2026: Meditationsprotokoll als Tabelle (siehe `docs/decisions/meditations-protokoll.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Meditation › Sitzungen › «Protokoll»: die neuste Meditation steht zuerst, mit Dauer, Tiefe, Stimmung und Puls.
2. Kopf «Tiefe» antippen: die tiefsten zuerst; «Spalten»: eine Spalte ausschalten, sie fehlt.
3. «Als Datei»: eine Datei mit den gewählten Zeilen und Spalten wird gespeichert.
