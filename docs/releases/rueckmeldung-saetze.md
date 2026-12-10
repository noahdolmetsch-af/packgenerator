# Sätze aus deinen eigenen Zahlen bei «Letzte Aktivität» (Schritt 3)

PR (Nummer steht im PR) · 09.12.2026 · Auftrag: Noah «4a» (Thread «App reagiert auf jeden Haken»)

## Was ist neu
- Nach einer Aktivität kann die Karte «Letzte Aktivität» auf Heute einen ruhigen Satz aus deinen eigenen Zahlen sagen: «Deine weiteste Strecke seit 4 Monaten: 61,4 km.», «Der 4. Velo-Tag in diesem Monat.», «Die 4. Woche in Folge mit Velo.»
- 24 Vorlagen, je Tatsache drei Formulierungen; welche kommt, hängt von der Aktivität ab (kein Zufall, kein Speicher).
- Ein Schalter «Sätze zu deinen Zahlen» in Ich › Darstellung › Bedienung schaltet sie aus (nur dieses Gerät).
- Es bleibt bei einer Zeile: Die Rangfolge (`src/lib/rueckmeldung/rang.js`) wählt Serie, Rekord, «Fast geschafft», …, Satz, Häufigkeit.

## Was fällt weg oder rutscht tiefer
- nichts (die Zeile «Wie oft diese Woche» rutscht hinter den neuen Satz, wenn einer da ist)

## Selbst entschieden
- Selbsterklärend-Prüfung: weiterhin höchstens eine Zeile in der bestehenden Karte, nichts über dem Inhalt, kein Urteil.
- Fenster 120 Tage (die Liste der Karte), deshalb «4 Monate»; Rekord erst ab 5 früheren Aktivitäten derselben Sportart; Zählungen ab 3.
- Keine Summen von Stunden oder Kilometern (zu klein bei Hand-Haken ohne Minuten).
- Die Pflege-Zeile nach der Velofahrt entfällt (Noah 09.12.): Heute und die Tour-Seite sagen es schon.
- Fertig-Regel: keine neue Seite, ein Schalter in der vorhandenen Bedienung-Liste; Absprung ist die Karte selbst.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 09.12.2026: siehe `docs/decisions/app-reagiert-haken-saetze.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute öffnen: Hast du heute oder gestern etwas gemacht und dabei etwas Besonderes erreicht (weiteste Strecke seit 4 Monaten, 4. Woche in Folge …), steht unter den Zahlen der Karte ein Satz.
2. Ich › Darstellung › Bedienung › «Sätze zu deinen Zahlen» ausschalten: der Satz verschwindet, die Karte bleibt.
