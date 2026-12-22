# Geplante Touren zählen erst nach «Ja» (Bist du gefahren?)

Noah 21.12.2026 21:08, Thread «Vergangene geplante Touren nachfragen»: «geplante touren dürfen nicht als gemachte touren gelten. heute ist eine geplante tour automatisch eine gemachte tour. für geplante touren, die abgelaufen sind, soll die App aktiv fragen, ob ich diese tour gemacht habe oder nicht. in allen wichtigen stellen der app integrieren und die logik dazu berücksichtigen.»

## Befund
`tripStateInfo` (`src/lib/tripstate.js`) machte aus einer Tour, deren letzter Tag vorbei war, sofort «Abgeschlossen» (mit dem Merkmal `ask`). Damit zählte sie im Rückblick, in der Jahresübersicht, in den Serien, im Gipfelbuch und bei den Sportarten als gefahren. Die Frage «Datum vorbei. Bist du gefahren?» gab es nur in einer Zeile auf Heute (für die neuste Tour) und im Band der Tour-Seite. In Noahs Backup vom 21.12. war genau eine Tour betroffen.

## Noahs Antworten (21.12.2026 21:13, «1b 2d 3a 4b»)
1. **b:** Die Frage steht auf Heute (für jede offene Tour), in der Touren-Liste und auf der Tour-Seite, dazu am Morgen nach der Tour eine Mitteilung.
2. **d:** Vier Antworten: Ja, Nicht gefahren, Verschoben (neuer Starttag), Nur ein Teil (gefahrene Tage).
3. **a:** Hat die App an den Tagen eine Fahrt gesehen (Strava, Uhr, Datei, Aufnahme), nennt sie sie in der Frage, ein Tipp «Ja, das war sie».
4. **b:** Nach 14 Tagen ohne Antwort markiert die App die Tour als «nicht bestätigt» und fragt nicht mehr (nichts wird gespeichert, ein Tipp auf «Ja» stellt es richtig). Die frühere Variante «nach 3 Tagen rot» wurde nicht gewählt.

## Regel
Eine Tour, deren letzter Tag vorbei ist und die niemand beendet hat, bleibt «Geplant» mit `ask`, zählt als nicht gefahren und wird gefragt. Ein angefangener Rückblick gilt als «Ja» (wie bisher «Abgeschlossen»). Die Regel steht an einer Stelle (`tripstate.js`); `tripDone`, `toDebrief`, `todayFocus` und `sportDays` folgen ihr.

## Selbst entschieden
- «Nur ein Teil» heisst: die ersten n Tage; die Tour endet am n-ten Tag, `days` wird n, die geplante Länge bleibt in `daysPlanned`. Lücken (Tag 1 und 3) kennt es nicht. Bei eintägigen Touren fehlt die Wahl.
- «Verschoben» setzt nur `startDate` (Vorschlag: in einer Woche); Packliste und Rest bleiben.
- «Nicht bestätigt» wird nicht gespeichert, sondern aus dem Datum berechnet.
- Die Phase «Zurück» im Moment der App (`moment.js`) bleibt unverändert; die Frage steht trotzdem zuerst auf Heute.
