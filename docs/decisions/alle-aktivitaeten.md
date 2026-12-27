# Alle Aktivitäten als Tabelle

23.12.2026 · Auftrag: Noah «1c 2a 3a 4a b c d 5a» und «A Tabelle» (Thread «Alle Aktivitäten als Tabelle zeigen»)

- **Ort (1c):** Es gibt eine eigene Seite «Alle Aktivitäten» (`#/flow/alle`). Die alte Liste unter Training › Aktivitäten (`?view=list`) hat keinen eigenen Inhalt mehr und führt nur noch dorthin; der Reiter «Aktivitäten» in Training öffnet die neue Seite. Die Liste von `src/lib/flow/abgeschlossen.js` bleibt die Grundlage (dieselbe wie die Karte «Letzte Aktivität» auf Heute).
- **Spalten (2a):** wenige Standard-Spalten (Datum, Aktivität, Dauer, km, Hm, Ø Puls, Ruhepuls, Notiz), «Spalten wählen» schaltet die übrigen zu; die Wahl liegt in der Einstellung `aktivitaeten.spalten` und damit im Backup.
- **Filter (3a):** eine Taste pro echte Sportart (Strava, Uhr und Haken derselben Sportart sind eine Taste), dazu «Rennen» (Strava-Typ «Rennen» oder «Rennen/Race» im Namen) und Suche über Name, Sportart und Notiz. **«Ruhe» (Meditation und Sauna) ist dabei**: Noah hat Meditation ausdrücklich genannt, und der Koordinator hat «ja» gewählt, weil Noah dazu nichts sagte. Meditation und Sauna zählen weiterhin nicht als Sport (nicht in Wochenstunden); in der Summe der Tabelle steht ihre Zeit in «Alles», und die Summe sagt, was sie zählt («In deiner Auswahl»).
- **Ergänzungen (4a bis d):** Summe der Auswahl, Datei für Excel (CSV mit Semikolon), Ruhepuls des Tages und Schlaf der Nacht davor je Zeile (aus den Tagesdaten der Uhr), Notiz-Spalte (liest die Notiz am Haken und bei Strava; die Notiz am Haken ist eine andere Aufgabe).
- **Aktuell (5a):** Beide Abrufe liefen schon beim Öffnen der App und bei der Rückkehr (höchstens alle 15 Minuten, `watchAutoFetch`); die Seite zeigt zusätzlich «Strava vor n min · Google Health vor n min» und den Knopf «Jetzt holen».
- **Aussehen (A):** Noah wählte Variante A, die Tabelle. Karten nach Monat (B) und Zeilen zum Aufklappen (C) wurden gezeigt und nicht gebaut.
