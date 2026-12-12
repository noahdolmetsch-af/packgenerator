# «Neu für dich»

- 07.12.2026 «5a», 10.12.2026 «1-7 alle umsetzen» (Thread «App reagiert auf jeden Haken», Schritt 4): Hat eine Auswertung zum ersten Mal genug Daten, sagt die Karte «Letzte Aktivität» das einmal und führt mit «Ansehen» dorthin.
- Heute eine Art: Normalbereich einer Sportart (Velo und Lauf; `normalRange`, ab 9 Aktivitäten der letzten 12 Monate). Weitere Arten tragen sich in `rueckmeldung/neu.js` ein, das Gerüst ist fertig.
- Neue Datenspeicherung: `meta`-Schlüssel `neu.gezeigt` ({ Kennung: Zeile }), nur dieses Gerät, nicht im Backup, wie «Was die App über dich weiss». Die Zeile bleibt für die Aktivität, bei der sie zuerst erschien, und kommt für die nächste nicht wieder.
- Hängt am Schalter «Sätze zu deinen Zahlen»: aus heisst kein Satz, auch kein «Neu für dich».
- Prüfung mit der Kopie des Backups vom 09.12.2026: für Velo und Lauf wird die Zeile angeboten, die Seite der Sportart zeigt den Bereich; andere Tabellen unverändert (nur ja/nein, keine Zahlen im Repo).
