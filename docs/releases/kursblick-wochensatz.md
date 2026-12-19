# Kursblick: ein ruhiger Satz pro Woche

PR (Nummer beim Öffnen) · 19.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5b» (Thread «Kursblick mit ruhigem Wochensatz»)

Vorher: Im Kursblick stand nur in Wochen mit einer Bewegung über 5 % ein Satz, und zwar in der Karte «Die Woche in Zahlen» unter der Liste; in den meisten Wochen sagte die App nichts. Die Karte zählte die letzten 7 Tage, jeden Tag neu.
Nachher: Ganz oben im Kursblick steht jede Woche «Die Woche bis Freitag, …» mit einem ruhigen Satz zu den Märkten, darunter leiser ein Satz zu Noahs eigenen Sachen, und «Frühere Wochen» mit den acht Wochen davor. Die Karte zählt dieselbe feste Woche von Freitag bis Freitag.

## Was ist neu
- **Satz der Woche** (`src/lib/kurse/Wochensatz.svelte`, Regeln in `wochensatz.js`, Wörter in `satztext.js`), erster Block auf `#/kurse` unter den Reitern. Die App nimmt die erste Regel, die passt: (1) eine Bewegung über 5 % (die grösste); (2) SMI, Welt-ETF oder Gold so hoch oder tief wie seit einem Jahr nicht mehr; (3) drei Wochen oder mehr in Folge im Plus oder Minus (die längste Folge); (4) sonst «Ruhige Woche: am meisten bewegte sich …» oder «Sehr ruhige Woche: alles blieb unter 1 %». Regel 2 und 3 lassen einen Wert zwei Wochen ruhen, damit nicht Woche für Woche dasselbe dasteht.
- **Dein Satz** (nur für diese Woche, nur auf dem Gerät): ein Ziel aus «Meine Zahlen», das erreicht oder weniger als 3 % entfernt ist, sonst Gold gegenüber dem Referenztag, in Prozent, nie mit Beträgen.
- **Frühere Wochen**: zugeklappt, acht Wochen, die neuste zuerst, jedes Mal neu aus den Schlusskursen gerechnet (nichts gespeichert).
- **Eine Woche für alles**: «Die Woche in Zahlen» rechnet jetzt dieselbe Woche Freitag gegen den Freitag davor (`woche.js`: `freitagBis`, `gemeinsamesEnde`), auch Preis und Linie jeder Zeile enden am Freitag. Die Zusatzkurse (Welt-ETF, Metalle) holen Satz und Karte zusammen einmal (`wochenreihen.js`).

## Was fällt weg oder rutscht tiefer
- Die Zeile «Mehr als 5 % in der Woche: …» oben in der Karte «Die Woche in Zahlen» fällt weg; dieselbe Bewegung steht jetzt im Satz der Woche ganz oben (und bleibt in ihrer Zeile unterstrichen).
- Die Liste «Was ich verfolge» rutscht um den Satz (etwa drei Zeilen) tiefer.

## Selbst entschieden
- Prüfregel (Block 1): Die Seite erklärt sich selbst («Die Woche bis Freitag, …» sagt, wovon die Rede ist), nichts ist überladen (ein Satz, ein leiser Satz, eine zugeklappte Zeile; die 5-%-Zeile der Karte fällt dafür weg), nichts ist schlechter (die Karte bleibt, sie zählt nur dieselbe Woche wie der Satz).
- Die Werte im Satz heissen wie in der Karte, mit Doppelpunkt («SMI: so tief wie seit einem Jahr nicht mehr …»), damit kein Artikel falsch steht.
- Ein Hoch oder Tief seit einem Jahr nur für SMI, Welt-ETF und Gold; die Metalle und der Dollar kommen über grosse Bewegungen und Folgen vor.
- Ziele auf «Mein Bestand» zählen im Satz nicht mit (dafür bräuchte es alle Kurse und Wechselkurse am Freitag); Ziele auf Gold, SMI und einen Titel schon, mit dem Schlusskurs vom Freitag.
- Satz und Karte zählen eine Woche (Regel «Neue Zahl nur an der gemeinsamen Stelle»): die Wochenrechnung bleibt in `woche.js`, der Satz liest sie dort.
- Die Samstagszeile in der Tageskarte (Antwort 5b) kommt als eigener PR für den Ort Heute (Block 4: ein PR pro Ort), sobald dieser PR online ist.
- Fertig-Regel: Kursblick hat keine Einträge in `features.js` (kleine App); Seite und Inhalt stehen in `docs/app-stand.md`, der Absprung kommt mit der Zeile auf Heute, das leere Bild zeigt Kursblick schon («Gerade keine Kurse»), ohne Kurse fehlt der Satz einfach.

## Entscheide (eigene Datei `docs/decisions/kursblick-wochensatz.md`)
- 19.12.2026: Noah «1a 2a 3a 4a 5b» (feste Woche, eigener Satz, auch ruhige Wochen, frühere Wochen, zusätzlich Samstag auf Heute).

## Stand im Plan (roadmap.md / vorhaben.md)
- Kursblick (vorhaben.md 19): Satz der Woche oben gebaut; folgt: Samstagszeile in der Tageskarte auf Heute.

## Backup
- Keine Änderung an Daten, Backup, Sync oder `api/`. Liest nur die Einstellung `kurse.ziele` und `kurse.referenz`.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Kursblick öffnen: ganz oben steht «Die Woche bis Freitag, …» mit einem Satz und darunter, kleiner, einem Satz zu Gold oder einem Ziel.
2. «Frühere Wochen» antippen: acht Wochen, die neuste zuerst, jede mit eigenem Satz.
3. Zu «Die Woche in Zahlen» scrollen: «Schlusskurs vom <Freitag> gegen eine Woche davor», die Prozente passen zum Satz oben.
