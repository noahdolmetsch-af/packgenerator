# Der Server braucht weniger: Erinnerungen alle 2 Minuten

PR (Nummer folgt beim Öffnen) · 04.12.2026 · Auftrag: Noah «1a 2b 3b» (Thread «Upstash-Gratislimit nicht überschreiten»)

## Was ist neu
- Der Weckruf für die Erinnerungen kostet im Leerlauf etwa 1 statt 5 Befehle beim Gratis-Speicher (Upstash). Er zählt nicht mehr in der Tagesgrenze, der Server merkt sich die zwei festen Schlüssel kurz und schreibt «letzter Weckruf» nur alle 10 Minuten.
- Der Abgleich liest bei einer ruhigen Frage (nichts Neues) nur den Zähler.
- Insgesamt etwa 7'500 statt 15'000 Befehle pro Tag, also rund 45 % statt 90 % des Monatslimits.
- Auf Ich › Erinnerungen aufs Handy steht im Kasten «Weckruf für den Server» jetzt «alle 2 Minuten» (Schritt «Stelle ein, dass er alle 2 Minuten läuft»), und die Zeile unten sagt «höchstens 2 Minuten nach der Zeit».

## Was fällt weg oder rutscht tiefer
- Erinnerungen kommen bis zu 2 Minuten nach der eingestellten Zeit statt auf die Minute (Weckruf alle 2 Minuten statt jede Minute; Noah «2b»). Sonst fällt nichts weg.

## Selbst entschieden
- Die eigene Tagesgrenze des Weckrufs (1600) entfällt ganz, weil er nicht mehr gezählt wird; die Tests dazu wurden durch gleichwertige ersetzt («Weckruf nie gezählt, nie gestoppt»), nicht gelockert.
- Der alte Weckruf-Code gilt nach einer Änderung auf einer warmen Instanz bis zu 10 Minuten weiter (Grund und Risiko in `docs/decisions/upstash-sparen.md`).
- Keine Funktions-Zeile in `features.js`: es gibt keine neue Funktion, nur sparsamere Abläufe.

## Entscheide (eigene Datei `docs/decisions/upstash-sparen.md`)
- 04.12.2026: Weckruf und Abgleich schlank, Weckruf alle 2 Minuten, normal in die Warteliste (Noah «1a 2b 3b»).

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts, kein geplantes Vorhaben betroffen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Vercel «packgen» ist READY; `https://packgen-three.vercel.app/api/health` zeigt «push: ok».
2. Bei cron-job.org den Weckruf auf «alle 2 Minuten» stellen (Schritte in der «Online»-Meldung).
3. In der App Ich › Erinnerungen aufs Handy öffnen, «Send a test»-Knopf: die Testmeldung kommt an.
4. In der Upstash-Konsole unter «Usage» nach 1 bis 2 Tagen: etwa halb so viele Befehle pro Tag wie vorher.
