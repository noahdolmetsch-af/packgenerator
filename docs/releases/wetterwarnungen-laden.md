# Wetterwarnungen laden wieder (und der Erinnerungs-Weckruf bekommt eine Zeitgrenze)

Auftrag: Noahs Bild vom Handy 31.12.2026, 09:48 (Thread «Hinweise und Warnungen wieder laden»). Reparatur, ohne Frage (Regel 4).

## Was ist neu
- Ich › Erinnerungen › Hinweise zeigt die Wetterwarnungen von MeteoSchweiz wieder. Vorher stand «Die Quelle antwortet gerade nicht».
- Ursache, am 31.12.2026 an der echten Quelle gemessen: Der Server «packgen» (`api/news.js`) lief und war nicht ausgefallen, auch kein Limit und keine alte App-Version. Die Quelle (MeteoAlarm, `feeds.meteoalarm.org`) antwortet auf unsere enge `Accept`-Liste mit «406 Not Acceptable» und liefert mit `Accept: */*` 200. Dahinter lag ein zweiter Fehler: Der Feed ist heute 2,1 MB gross (alle Warnungen aller Regionen), unser Limit war 1,5 MB, er wäre als «zu gross» abgewiesen worden.
- Der Wetter-Feed wird jetzt mit offenem `Accept` geholt und darf bis 6 MB gross sein; andere Feeds bleiben bei 1,5 MB.
- Die lange Meldung oben («Der Server antwortet gerade nicht») kam, weil Wetter und Lawinen zusammen geholt werden und ein Fehler beide stoppt. Das ist unverändert; nur die Ursache ist weg.
- Zur Lawinenstufe: Lässt sich das SLF-Bulletin nicht lesen, sagt der Server das jetzt (`unavailable`) und schreibt den Grund ins Protokoll (`console.error`). Bisher wurde der Fehler verschluckt und es sah aus wie «keine Gefahrenstufe». Am 31.12. kam vom Server «Stufe: keine», obwohl das Bulletin von aussen gelesen Stufe 3 zeigt: Der Grund steht nach dem Deploy im Protokoll.
- Erinnerungs-Weckruf (`api/push.js`, Noah 31.12.2026: cron-job.org meldete um 11:38 einen Timeout): Das war **nicht** dieselbe Ursache (der Weckruf ruft MeteoAlarm nicht ab). Der Server antwortete danach wieder normal, im Protokoll war nichts mehr zu finden. Gefunden habe ich eine Schwäche: Kein Abruf nach aussen (Upstash, Push-Dienste, Open-Meteo, Google) hatte eine Zeitgrenze; ein einziger hängender Abruf liess den ganzen Weckruf über die 30 Sekunden von cron-job.org laufen. Jetzt gibt jeder Abruf nach 8 Sekunden auf, und der Weckruf fängt nach 20 Sekunden keine neue Person mehr an. Was liegen bleibt, ist weiter fällig und geht beim nächsten Weckruf (zwei Minuten später) raus. Die eigentliche Ursache des einen Timeouts bleibt unbewiesen.
- Technik: `api/news.js` (`WEATHER_ACCEPT`, `WEATHER_MAX_BYTES`), `api/push.js` (`withTimeout`, `FETCH_MS`, `TICK_BUDGET_MS`), Tests `tests/news-server.test.js`, `tests/push-server.test.js`.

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
