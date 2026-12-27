# Karte «Datum vorbei» am Handy, Datum änderbar, Skitour zählt erst nach «Ja»

Noah 27.12.2026 11:47–11:53, Thread «Karte «Datum vorbei» am Handy reparieren» (zwei Handy-Bilder): «Für geplante touren soll das datum geändert werden können. Zudem zählt eine geplante skitour nie automatisch als gemacht - nur bestätigte touren ausgewertet und auch als abgeschlossen markiert.»

## Befund
1. `FrageTour.svelte` zeichnet bis zu zwei Geschwister (Zeile «Ich sehe eine Fahrt …» und die Knöpfe); in `StateNote.svelte` steht es in `.rowacts`, das nicht umbricht: die Zeile wurde eine schmale Spalte links der Knöpfe und lief über den Bildschirmrand.
2. Nach «Ja»: die drei Knöpfe («Rückblick ausfüllen», «Wieder öffnen», «Nicht gemacht») sind Btn mit `nowrap` und `min-width: 0`; am Handy zu breit für eine Reihe, sie überlappten.
3. `Pack.svelte`: `locked = fixed || over` sperrte Datum, Dauer, Velo und Wetter bei jeder Tour mit vergangenem Datum, auch bei einer, die noch geplant und unbeantwortet ist.
4. `ski.js`: `isPastSki` zählte eine Skitour als gemacht, sobald ihr Starttag vorbei war; `seasonStats` und `skiWeeks` (Saison-Zahlen, Skitage) übernahmen das. Die allgemeine Regel von 21.12. (`tripstate.js`, `docs/decisions/tour-nachfragen.md`) galt dort nicht.

## Regel
- Eine Tour, die auf die Antwort wartet (`waitsForAnswer`), bleibt geplant und änderbar.
- Eine Skitour zählt in Saison-Zahlen und Skitagen nur als gemacht (`isDoneSki`), wenn sie beendet ist («Ja», «Tour beenden»), aus einer Fahrt entstand oder «Nach der Tour»-Notizen hat. `isPastSki` bleibt die Frage «Ist es Zeit zu fragen oder zu notieren?».

## Selbst entschieden
- Die Knöpfe nach «Ja» brechen am Handy in Reihen um und teilen sich die Breite, statt zu schrumpfen.
- Bei einer unbeantworteten Tour ist alles änderbar (nicht nur das Datum), weil sie «Geplant» ist.
- «Letztes Mal hier» (`skiday.js`) bleibt bei `isPastSki`: es zeigt Notizen einer früheren Tour und zählt nichts. Auswerten, Jahresübersicht und Serien folgen schon `tripstate.js`; weitere Stellen, die Skitouren nach Datum zählen, habe ich nicht gesucht.
