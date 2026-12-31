# Die Lawinenstufe zeigt sich wieder

Auftrag: Reparatur im Thread «Hinweise und Warnungen wieder laden» (Noah 31.12.2026). Folge von PR 2816 «Wetterwarnungen laden wieder».

## Was ist neu
- Ich › Erinnerungen › Hinweise › «Lawinenbulletin (SLF)» zeigt wieder «Heute Gefahr bis Stufe …» statt «Die Stufe liess sich nicht lesen».
- Ursache, nach dem Deploy von PR 2816 im Server-Protokoll gelesen (`news: avalanche bulletin not readable: too_big`) und an der echten Quelle gemessen: Das SLF-Bulletin (`aws.slf.ch`) ist entpackt 2,1 MB gross (135 Regionen-Bulletins, übertragen nur 111 KB), unser Limit war 1,5 MB. Der Server meldete deshalb seit das Bulletin so gross ist «keine Stufe». Heute zeigt die echte Quelle Stufe 3.
- Das Limit für das Bulletin ist jetzt 6 MB (`AVALANCHE_MAX_BYTES` in `api/news.js`), wie beim Wetter-Feed. Andere Feeds bleiben bei 1,5 MB.
- Test in `tests/news-server.test.js` (Bulletin über 2 MB liefert Stufe 3).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Bilder: gebaute App, die Server-Antwort ist mit den echten Daten von heute (SLF-Stufe 3, MeteoAlarm-Warnungen) nachgestellt.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- keiner

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge, Server «packgen» READY und neu deployt)
1. Ich › Erinnerungen › Hinweise › «Aktualisieren»: Unter «Lawinenbulletin (SLF)» steht «Heute Gefahr bis Stufe …».
