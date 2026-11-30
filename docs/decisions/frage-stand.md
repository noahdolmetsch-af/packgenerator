# Stand der Daten

30.11.2026 · Auftrag: Noah «1-5a» vom 30.11.2026 (Thread «Wie geht's-Fragen täglich sichtbar machen»), Datenanalyse Thema B

- Der Stand («Daten bis …») einer Quelle ist die Zeit ihres letzten Abgleichs (Fitbit `settings.health.lastSync`, Strava `settings.strava.lastSync`), mindestens der letzte Tag mit einem Wert. Verworfen: den Stand vom letzten Wert eines einzelnen Signals ableiten (eine Woche ohne Fahrt sah wie alte Daten aus).
- Zuerst nur der einheitliche Stand, danach erst die gemeinsame Tagestabelle (Grund: rund 40 Dateien lesen die Fitbit-Tage selbst, eine Tabelle wäre ein grosser Umbau).
