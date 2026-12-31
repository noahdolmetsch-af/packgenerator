# Wetterwarnungen laden wieder

Auftrag: Noahs Bild vom Handy 31.12.2026, 09:48 (Thread «Hinweise und Warnungen wieder laden»). Reparatur, ohne Frage (Regel 4).

## Was ist neu
- Ich › Erinnerungen › Hinweise zeigt die Wetterwarnungen von MeteoSchweiz wieder. Vorher stand «Die Quelle antwortet gerade nicht».
- Ursache, am 31.12.2026 an der echten Quelle gemessen: Der Server «packgen» (`api/news.js`) lief und war nicht ausgefallen, auch kein Limit und keine alte App-Version. Die Quelle (MeteoAlarm, `feeds.meteoalarm.org`) antwortet auf unsere enge `Accept`-Liste mit «406 Not Acceptable» und liefert mit `Accept: */*` 200. Dahinter lag ein zweiter Fehler: Der Feed ist heute 2,1 MB gross (alle Warnungen aller Regionen), unser Limit war 1,5 MB, er wäre als «zu gross» abgewiesen worden.
- Der Wetter-Feed wird jetzt mit offenem `Accept` geholt und darf bis 6 MB gross sein; andere Feeds bleiben bei 1,5 MB.
- Die lange Meldung oben («Der Server antwortet gerade nicht») kam, weil Wetter und Lawinen zusammen geholt werden und ein Fehler beide stoppt. Das ist unverändert; nur die Ursache ist weg.
- Zur Lawinenstufe: Lässt sich das SLF-Bulletin nicht lesen, sagt der Server das jetzt (`unavailable`) und schreibt den Grund ins Protokoll (`console.error`). Bisher wurde der Fehler verschluckt und es sah aus wie «keine Gefahrenstufe». Am 31.12. kam vom Server «Stufe: keine», obwohl das Bulletin von aussen gelesen Stufe 3 zeigt: Der Grund steht nach dem Deploy im Protokoll.
- Technik: `api/news.js` (`WEATHER_ACCEPT`, `WEATHER_MAX_BYTES`), Tests `tests/news-server.test.js`.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Die Meldung oben nennt bei einer Quelle, die nicht antwortet, trotzdem «der Server». Ich habe sie nicht umgeschrieben, das wäre eine eigene Idee (Frage an Noah).
- Die Zeile unter «Wetterwarnungen» zeigt ohne eigene Region die Warnungen der ganzen Schweiz (höchstens 8) und schreibt grau «Zurich, Canton of Zurich, Switzerland» als Platzhalter. Die Namen der Warnregionen (z. B. «Limmattal», «Zurzach-Bülach») und die englischen Warntexte von MeteoAlarm («Very strong gale») sind eigene Ideen, nicht gebaut (Frage an Noah).

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- keiner

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge, Server «packgen» muss READY und neu deployt sein)
1. Ich › Erinnerungen › Hinweise › «Aktualisieren»: Bei «Wetterwarnungen (MeteoSchweiz)» steht keine Fehlermeldung mehr.
2. Region leeren: Es erscheinen Warnungen für die ganze Schweiz.
