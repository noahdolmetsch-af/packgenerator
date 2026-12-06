# Vor Updates bleiben die 2 neuesten Kopien

Noah, 06.12.2026 07:22 («a», Thread «Sicherheitskopien auf zwei begrenzen»). Anlass: in den App-Einstellungen stand «Vor Updates: 4 Kopien, 216 MB», obwohl die eigentlichen Daten nur 55 MB gross sind (der Browser zählt 198 MB).

**Frage:** Wie viele Kopien «Vor Updates» soll die App behalten? Seit 24.11.2026 galt eine Kopie je Art (Update, Zurückgehen, Abgleich, Neu beginnen je 1, Import bis 3). Das können bis zu 7 volle Kopien sein.

**Entscheid:** a) Nur die 2 neuesten Kopien bleiben, egal welcher Art. Das spart rund 100 MB, und ein Rückweg bleibt trotzdem immer da ★.

**Gilt für:** alle Arten zusammen. Ersetzt «1 Kopie vor Updates, bis 3 vor einem Import» aus `docs/decisions/kopien-vor-updates-eine.md` (diese Datei bleibt als Verlauf).

**Wie es sicher bleibt:** Eine neue Kopie wird zuerst ganz geschrieben, erst danach räumt die App auf; schlägt das Schreiben fehl, wird nichts gelöscht. Die zuletzt geschriebene Kopie bleibt immer (gezählt wird nach der Reihenfolge des Schreibens, nicht nach der Uhr des Geräts). Beim «Zurückgehen» bleibt die Kopie, aus der gelesen wird, bis die Daten zurück sind.
