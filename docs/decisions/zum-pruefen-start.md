# Zum Prüfen: Fahrten vor dem Startwert und Kopien

30.11.2026 · Auftrag: Noah «warum sind diese fahren auf "zum prüfen"?» (238 Fahrten, 7'182 km), Antwort «1a 2b» (20:01)

- Befund mit Noahs Backup vom 29.11.: die 238 Zeilen sind 205 verschiedene Fahrten (Strava wurde seit Oktober mehrmals vollständig geladen, jede Fahrt steht bis zu viermal im km-Buch). 200 von 205 sind schon im Startwert oder doppelt gezählt; 53 Zeilen (20 Fahrten) hielt die Prüfung «ungewöhnlich lang» fest, weil das Velo seit dem Start erst 3 bis 18 kurze Fahrten kannte, auch Fahrten vor dem Startwert. Wirklich offen ist 1 Fahrt.
- **1a** Fahrten vor dem Startwert sind immer «schon drin»; «ungewöhnlich lang» gilt erst, wenn das Velo mindestens 10 eigene gezählte Fahrten kennt (`MIN_USUAL_RIDES`). Verworfen: so lassen (1b).
- **2b** Kein Hinweis «x Fahrten nicht geprüft» in Auswerten. Die Regel «Fahrten in Zum Prüfen zählen erst nach der Prüfung» bleibt unverändert (Noah «b»).
- Selbst entschieden: eine Fahrt, die mehrfach im km-Buch steht, wartet nur einmal; die weiteren offenen Kopien (oder eine offene Kopie, deren andere Kopie schon erledigt ist) bekommen den Zustand «removed» mit dem Grund «Kopie». Nichts wird gelöscht, die Zeile «Automatisch zugeordnet» nennt die Zahl und hat Rückgängig. Mit Noahs Backup bleibt von 1368 offenen Zeilen 1 Fahrt (die Fahrt vom 14.10., 61 km, nach dem Startwert und für das Velo wirklich lang).
- Nicht in diesem Paket: die bestehenden Doppelten unter «gezählt» (7 Fahrten, rund 63 km, `stravaDoubles`) und das Aufräumen der Kopien mit «Entfernt»; die Bereinigung der Doppelten gibt es schon im km-Buch.
