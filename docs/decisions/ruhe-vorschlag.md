# Meditation merkt, wann Ruhe guttut

**Datum:** 19.12.2026 · **Auftrag:** Noah «1 3 6 5 3» (Idee 3 aus dem Brainstorming «Nebenfunktionen ausbauen», Projekt-Chat 19.12.2026 19:52), Antwort «1a 2a 3a 4b 5b» (19.12.2026 21:22, Thread «Meditation merkt, wann Ruhe guttut»).

## Die Fragen und Noahs Antworten
1. Wie oft darf die App Ruhe vorschlagen? **a) höchstens zweimal pro Woche und nur bei deutlichen Zeichen** (gewählt) · b) an jedem Tag mit einem Zeichen.
2. Welche Anlässe zählen? **a) Körper (Schlaf, HFV, Ruhepuls), aktive Woche, tiefer Akku und der Abend vor einer Tour** (gewählt) · b) nur Körper und Uhr.
3. Welche Übungen? **a) eigene Vorlagen plus drei kurze neue (Atem 3, Body Scan 10, Gehmeditation draussen, zählt für «Draussen») und später die geführten aus Hören** (gewählt) · b) nur eigene Vorlagen.
4. Woran lernt sie? a) nur an dem, was sie schon misst · **b) zusätzlich am nächsten Morgen eine kurze Frage «Hat es geholfen?»** (gewählt; kommt in Schritt 2).
5. Erinnerung 6:45? a) nein · **b) ja, an Ruhe-Tagen «Heute passen 10 Minuten Ruhe», nie mit Schlafwerten** (gewählt; kommt in Schritt 2).

## Befund vor dem Bau (Noahs Backup, nur privat ausgewertet)
- Eine einfache Regel («unter der üblichen Spanne») hätte an 33 von 60 Tagen angeschlagen. Darum zählen nur deutliche Zeichen: Schlaf mindestens 90 Minuten unter der Mitte, HFV mindestens 20 % unter der Mitte, Ruhepuls mindestens 5 Schläge über der Mitte (je ausserhalb der üblichen Spanne), oder zwei dieser Werte zugleich ausserhalb der Spanne.
- An genau solchen Tagen wurde fast nie meditiert: hier kann der Vorschlag helfen.

## Entscheide
- **Kein neuer Block** (Inhalt zuerst): Die bestehende Karte «Für heute» nennt an einem Ruhe-Tag genau eine Übung («Heute: 3 Minuten Ruhe», «Jetzt starten», «Andere Übung», «Warum?», «Nicht jetzt»). Die Meditations-Zeile derselben Karte sagt es dann nicht ein zweites Mal.
- **Höchstens 2 Tage in 7**, nie nach einer Meditation am selben Tag. Ein Tag behält seinen Anlass bis Mitternacht; am Abend nur der Abend vor einer Tour.
- **Lernen ohne neue Datenfelder an Sitzungen**: Die Einstellung `ruhe` merkt sich die Ruhe-Tage (Tag, Anlass, genannte Übung). Jede Meditation an so einem Tag zählt für diesen Anlass, mit ihrer Tiefe und dem Pulsabfall der Uhr. Ab 2 Sitzungen mit Tiefe kommt die beste Übung zuerst.
- **Die drei kurzen Übungen** kommen als Vorlagen am ersten Ruhe-Tag (`flow.medSeed3`), löschbar und änderbar wie alle Vorlagen. Eine Gehmeditation zählt mit ihren Minuten für die Challenge «Draussen», solange sie läuft.
- **Abstimmung mit Hören:** Der Thread «Hören mit mehr kostenlosen Inhalten ausbauen» baut die geführten Übungen (`src/lib/hoeren/uebungen.js`, `GUIDED`). Dieser Teil wählt nur aus, wann und welche Übung.

## Schritte
1. Vorschlag auf Heute mit «Warum?», die drei kurzen Übungen, Gehmeditation zählt für «Draussen» (dieser PR).
2. «Was dir hilft» im Meditations-Rückblick pro Anlass, die Frage «Hat es geholfen?» am nächsten Morgen (4b), die Erinnerung 6:45 an Ruhe-Tagen (5b) (PR «ruhe-lernen», Noah 19.12.2026 22:24 «kannst du damit schon beginnen?»).
3. Die geführten Übungen aus Hören als Vorschläge (PR «ruhe-gefuehrt», eigene Datei `docs/decisions/ruhe-gefuehrt.md`).

## Schritt 2: Entscheide
- **Die Frage am Morgen danach** steht als eine Zeile in der Karte «Für heute» (kein neuer Block), nur wenn am Ruhe-Tag eine Meditation war, einmal; die Antwort («ja» / «nein») steht am Tag im Record `ruhe` (Feld `helped`), Rückgängig in der Meldung.
- **Lernen aus der Antwort:** Eine Übung mit mindestens 2 Antworten und weniger als der Hälfte «Ja» kommt zuletzt (auch hinter die kurzen, die zum Anlass passen).
- **«Was dir hilft»** im Rückblick: pro Anlass eine Zeile mit der Übung mit den meisten «Ja», dann der grössten Tiefe; nur Beobachtung.
- **Erinnerung 6:45:** Das Handy baut seine Erinnerungen meist am Abend davor. Darum kennt die Nachricht nur, was dann schon feststeht: eine aktive Woche oder ein Tag, den die Karte schon als Ruhe-Tag genannt hat. Eine kurze Nacht oder eine tiefe HFV desselben Morgens kann sie nicht kennen; sie nennt nie einen Wert.

## Start-Grenze (19.12.2026)
- Noah tippte «Ja, auf 5,1 MB anheben» (Karte im Thread): `MAX_START_JS_BYTES` in `scripts/size-guard.mjs` 5,0 → 5,1 MB. Grund: `main` allein lag auf der Prüfung bei etwa 5,00 MB; die Ruhe-Karte bringt nach dem Auslagern per `import()` noch etwa 7 KB. Platz schaffen geht im Thread «App kleiner und schlanker machen» weiter (PR 2515).
