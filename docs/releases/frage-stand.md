# Die Zeile «Daten bis» stimmt

PR #<Nummer> · Auftrag: Noah «1-5a» vom 30.11.2026 (Thread «Wie geht's-Fragen täglich sichtbar machen»), Thema B der Datenanalyse (Datenbasis, erster kleiner Schritt)

## Was ist neu
- Auswerten › Frag deine Daten: die ruhige Zeile unter einer Antwort («Stand heute, Daten bis …») reicht jetzt so weit, wie die Quelle zuletzt geholt wurde (Strava, Fitbit), mindestens aber bis zum letzten Tag mit einem Wert. Vorher war es nur der letzte Tag mit einem Wert eines einzigen Signals: eine Woche ohne Fahrt sah aus wie veraltete Daten («bis 16. Nov.», obwohl Strava am 27. Nov. geholt war).
- Neue reine Regel `src/lib/datenstand.js` (`standDay`, `standKind`), gelesen aus `settings.health.lastSync` und `settings.strava.lastSync`; kein neuer Text, keine neue Datenbank-Tabelle.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Die grosse «Tagestabelle» aus Noahs «1-5a» kommt nicht in diesem Schritt: zuerst nur der einheitliche Stand. Grund: Die Bestandsaufnahme zeigt rund 40 Dateien, die die Fitbit-Tage selbst lesen; eine gemeinsame Tabelle wäre ein grosser Umbau, der Stand ist der sichtbare Fehler.
- Der Stand einer Karte ist der spätere von «zuletzt geholt» und «letzter Tag mit Wert», damit ein Datei-Import ohne Abgleich seine Zeile behält.
- Zuordnung Karte → Quelle: Körper, Tour, Zusammenhänge = Fitbit; Tempo, Jahr = Strava.

## Entscheide (eigene Datei `docs/decisions/frage-stand.md`)
- 30.11.2026: der Stand kommt von der letzten Abgleichszeit der Quelle, nicht vom letzten Wert eines Signals.

## Stand im Plan (roadmap.md / vorhaben.md)
- Datenanalyse: Thema A gemergt (Frage des Moments); Thema B erster Schritt hier; Tagestabelle, Thema C bis E folgen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Frag deine Daten: unter jeder Antwort steht «Stand heute, Daten bis …».
2. Nach «Strava holen» sagen die Karten «Tempo» und «Jahr» «Daten bis heute», auch nach einer Woche ohne Fahrt.
