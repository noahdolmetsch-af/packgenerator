# Heute merkt, wann Ruhe guttut

PR #2508 · 19.12.2026 · Auftrag: Noah «1a 2a 3a 4b 5b» (Thread «Meditation merkt, wann Ruhe guttut»), Schritt 1 von 2

## Was ist neu
- An einem Tag mit deutlichem Anlass (kurze Nacht, tiefe HFV, hoher Ruhepuls, tiefer Akku, aktive Woche, am Abend vor einer Tour) nennt die Karte «Für heute» genau eine Übung: «Heute: 3 Minuten Ruhe», «Jetzt starten · 3 min», «Andere Übung».
- «Warum?» zeigt dazu die ersten drei Übungen für diesen Anlass mit Tiefe und Puls, sobald es zwei Sitzungen an solchen Tagen gibt («lernt noch» vorher, «an so einem Tag noch nicht probiert» ohne Sitzung).
- Drei kurze Vorlagen kommen am ersten Ruhe-Tag dazu: Atem 3 (mit der Atem-Uhr), Body Scan 10, Gehmeditation draussen 15.
- Eine Gehmeditation zählt mit ihren Minuten für die Challenge «Draussen».

## Was fällt weg oder rutscht tiefer
- An einem Ruhe-Tag steht auf der Karte «Für heute» statt «Heute erholen» mit «Erholung abhaken» die Ruhe-Übung; «Erholung» bleibt in «Heute abhaken».
- An einem Ruhe-Tag fehlt die Meditations-Zeile unten in der Karte (die Karte nennt die Übung schon).

## Selbst entschieden
- Prüfregel: Die Seite erklärt sich selbst (Titel sagt Minuten, Satz sagt Grund und Übung), nichts kommt dazu (kein neuer Block), nichts wird schlechter (nach einer Meditation sagt die Karte wie bisher «Heute erholen»).
- Die drei kurzen Vorlagen kommen erst am ersten Ruhe-Tag, damit die Meditationsseite für alle anderen gleich bleibt.
- Die Karte wartet kurz auf die Meditationsdaten, damit sie nicht erst «Heute erholen» und dann «Ruhe» sagt.
- `tests/e2e/tagessatz.spec.js`: die Tests der Erholungs-Karte haben am schlechten Tag eine Meditation am Morgen, damit sie weiter die Erholungs-Karte prüfen; die Ruhe-Karte prüft `tests/e2e/ruhe-vorschlag.spec.js`.
- Im «Warum?» eines Ruhe-Tags fehlt der Regler «Wie mutig soll es sein?»: er hätte dort nichts verändert.
- «Andere Übung» wird für den Tag gespeichert; die erste Wahl kommt erst, wenn die drei kurzen Vorlagen da sind (sonst blieb eine alte Vorlage hängen, beim Bilder-Machen gefunden).
- Fertig-Regel: keine neue Seite und keine neue Funktion in `features.js` (eine Ausbaustufe von «Für heute»); Absprung ist die Karte selbst.

## Entscheide (eigene Datei `docs/decisions/ruhe-vorschlag.md`)
- 19.12.2026: Noah «1a 2a 3a 4b 5b».
- 19.12.2026: Noah «Ja, auf 5,1 MB anheben»: die Start-Grenze in `scripts/size-guard.mjs` steigt von 5,0 auf 5,1 MB (`main` allein lag bei etwa 5,00 MB).

## Stand im Plan
- Schritt 2 (Lernen in «Was dir hilft», Frage am Morgen, Erinnerung 6:45) folgt.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. An einem Morgen nach einer kurzen Nacht (oder mit tiefem Akku in der Morgenfrage) Heute öffnen: «Für heute» sagt «Heute: N Minuten Ruhe» mit einer Übung.
2. «Andere Übung» tippen: eine andere Vorlage steht da, auch nach dem Neuladen.
3. «Warum?» öffnen: der Block «Warum diese Übung?» mit drei Übungen.
4. «Jetzt starten»: die Sitzung läuft; danach verschwindet der Vorschlag für heute.
