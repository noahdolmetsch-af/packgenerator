# Vorschlag des Tages

PR folgt · 02.01.2027 · Auftrag: Noah «1-5a» (Thread «Vorschlag des Tages auf Heute bauen», Paket C der Skizze «Tourenplanung: der ideale Ablauf»)

## Was ist neu
- **Vorschlag des Tages** auf Heute: solange keine Tour geplant ist, steht als erste Zeile unter «Heute abhaken», Favoriten und «Für heute» **eine** ruhige Karte mit der Idee, die heute am besten passt: ein Traum, der heute oder morgen passt, der Traum der Woche, ein Ausflugstipp, eine Fahrt in eine neue Gemeinde oder zuletzt eine Runde ab Zuhause («Planen» öffnet Touren › Vorschläge mit dem Fenster «Runde für mich»). Ein Knopf «Planen» öffnet die Planung mit Name und Tag, «Nicht jetzt» legt die Karte bis morgen weg, «Noch eine Idee für dich ›» führt zur nächsten Idee.
- Die Karte ordnet nach **Wetter** (Tipp, Gemeinden und Runde nur an einem trockenen Tag vor 17 Uhr), **freier Zeit** (mindestens 90 Minuten laut Kalenderkopie, wenn es eine gibt) und **Körper**: an einem Tag, an dem deine Zahlen Ruhe verlangen, schweigt sie (dieselbe Stufe wie «Für heute» und «Fenster der Woche»).
- «Fenster der Woche» bleibt: es sagt **wann** (der beste Tag der Woche), der Vorschlag sagt **wohin**. Sie wiederholen sich nie: die Runde ab Zuhause steht nicht, wenn das Fenster heute nennt.
- Der Ausflugstipp braucht die ganze Neuland-Rechnung; sie läuft **einmal am Tag im Ruhezustand nach dem ersten Bild** und nur, wenn kein Traum passt, der Start von Heute wird nicht langsamer.

## Was fällt weg oder rutscht tiefer
- Ohne geplante Tour sind auf Heute drei lose Stellen weg und im Vorschlag aufgegangen: die Zeile «Dein Traum passt», die Kachel «Traum der Woche» (unter «Mehr») und die Zeile «Gemeinden: n von m». Mit einer geplanten Tour stehen alle drei wie bisher. Ihre Seiten (Touren › Träume, Abenteuer › Als Nächstes, Touren › Gemeinden) bleiben.
- Die Zeilen «Seen» und «Sammeln» sind Zähler und bleiben.

## Selbst entschieden
- Selbsterklärend geprüft: eine Karte, ein Knopf, keine neue Kachel über dem Inhalt (sie steht unter den Blöcken des Tages, Content first); ohne Idee, ohne Traum und Gemeinden-Zähler und an Ruhetagen steht nichts da, Heute ist dann kürzer statt länger. Nichts ist schlechter: wo früher drei Stellen dasselbe in drei Formen sagten, steht jetzt eine.
- Ausflugstipps und «Runde für mich» sind dabei, weil Noah beides wollte («beides ja jetzt» 02.01.2027, 1b und 2b). Die Rechnung des Tipps läuft im Ruhezustand statt beim Start (Tempo-Regel); die Runde steht nie doppelt mit dem Fenster der Woche.
- Nicht jetzt: `db.meta` `vorschlag.skip` (wie bei «Dein Traum passt»), kein Eintrag im Backup, keine neue Einstellung.
- Kein ⋯-Menü: die Karte ist keine Sache, die jemand angelegt oder gewählt hat. Im Fenster «Heute anpassen» lässt sie sich wie jeder Baustein verschieben und ausblenden (`BLOCK_INFO`).
- Fertig-Regel: Eintrag `f.vorschlagtag` (featreg) mit Handbuch, Absprung ist Heute selbst, Leerzustand = nichts (die Karte steht nur mit einer Idee), nächster Schritt = die Planung, Zeile in `docs/app-stand.md`; «Gut zu wissen» entfällt (Heute hat keine Karte «Was du hier tun kannst»).

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 02.01.2027: Vorschlag des Tages statt der losen Zeilen (Noah «1-5a», 3a): `docs/decisions/vorschlag-des-tages.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Keine Änderung an `roadmap.md` / `vorhaben.md`. Paket C der Skizze «Tourenplanung: der ideale Ablauf» ist damit gebaut.

## Prüfschritte (nach dem Merge auf der echten Seite)
0. Heute öffnen, solange keine Tour geplant ist, an einem trockenen Tag vor 17 Uhr ohne passenden Traum: nach einigen Sekunden steht ein Ausflugstipp da (oder «Eine Runde ab Zuhause»); «Planen» bei der Runde öffnet Touren › Vorschläge mit dem Fenster «Runde für mich».
1. Heute öffnen, solange keine Tour geplant ist und ein Traum mit Auslöser passt: Die Karte «Vorschlag des Tages» steht unter den ersten Karten des Tages.
2. Tippe auf «Planen»: Die Planung öffnet sich mit dem Namen des Traums und dem Tag.
3. Tippe auf «Nicht jetzt»: Die Karte ist weg und kommt morgen wieder.
4. Lege eine Tour an: Die Karte ist weg, die Zeile «Dein Traum passt» steht wieder wie bisher.
