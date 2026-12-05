# Upstash-Gratislimit: Server sparsamer, Weckruf alle 2 Minuten

04.12.2026 · Auftrag: Noah «1a 2b 3b» (Thread «Upstash-Gratislimit nicht überschreiten»), nach der Upstash-Mail vom 30.11.2026

- **Anlass:** Upstash meldete am 30.11.2026 90 % des Monatslimits (450'046 von 500'000 Befehlen, ca. 15'000 pro Tag). Kein Upgrade, keine Zahlungsangabe (Regel «0 Kosten»). Der Zähler beginnt jeden Monat neu.
- **Ursache (aus dem Code, nicht gemessen):** der Weckruf von cron-job.org (jede Minute, 1440 pro Tag) kostete im Leerlauf 5 Befehle (Tageszählung, VAPID-Schlüssel lesen, Weckruf-Code lesen, «letzter Weckruf» schreiben, «nächste Erinnerung» lesen) = ca. 7'200 pro Tag. Der Abgleich fragt bei offener App alle 20 s / 60 s / 3 min und kostete 3 bis 4 Befehle je Frage.
- **1a: Weckruf und Abgleich schlank.**
  - Der Weckruf zählt nicht mehr in der Tagesgrenze (`UNCAPPED` in `api/_lib/daycap.js`, eigene Grenze 1600 entfällt). Er füllte auch die Gesamtgrenze (23.11.2026: 1440 von 4594 Aufrufen). Ein falscher Code kostet höchstens einen Lesebefehl.
  - Die zwei Schlüssel, die sich nie ändern (VAPID-Paar, Weckruf-Code), hält der Server 10 Minuten im Speicher einer warmen Instanz (`MEMO_MS` in `api/push.js`). Ein falscher Code löst einen frischen Blick in den Speicher aus, ein neuer Code gilt sofort; der alte bleibt auf einer warmen Instanz höchstens 10 Minuten gültig (der Code darf nur fällige Erinnerungen anstossen, mehr nicht).
  - «Letzter Weckruf» wird höchstens alle 10 Minuten geschrieben (`LAST_TICK_EVERY_MS`); der Wächter meldet erst nach 30 Minuten «spät».
  - Abgleich: Ist nichts Neues da (`since >= seq`), liest der Server nur den Zähler und nicht die Liste der Änderungen (`api/sync.js`, Schritt `pull`).
  - Ergebnis: Weckruf im Leerlauf 5 → 1,1 Befehle; ruhige Abgleich-Frage 1 Befehl weniger.
- **2b: Weckruf alle 2 Minuten statt jede Minute.** Erinnerungen kommen bis zu 2 Minuten nach ihrer Zeit. Noah stellt es bei cron-job.org selbst um (Klick für Klick in der «Online»-Meldung). Die App-Texte unter Ich › Erinnerungen aufs Handy sagen jetzt «alle 2 Minuten» und «höchstens 2 Minuten nach der Zeit».
- **3b: normal in die Warteliste** (kein Vorziehen).
- **Tennis-Gutschein (PR «Tennis: Gutschein für eine Lektion»):** verschärft nichts, kein Polling, ein Zusatzaufruf pro App-Start nur mit Gutscheinen.
- **Verworfen:** Upgrade auf einen bezahlten Tarif (Regel «0 Kosten»); Abgleich-Takt noch länger (Funktion würde spürbar langsamer); Weckruf-Code fest in Vercel setzen (Schlüssel in die Umgebung zu legen bringt gegenüber dem Speicher im Server nichts und wäre ein Schritt für Noah).
- **Offen:** Ob Upstash Befehle innerhalb eines Lua-Skripts einzeln zählt, ist nicht belegt; die echte Tageszahl zeigt die Upstash-Konsole unter «Usage».
