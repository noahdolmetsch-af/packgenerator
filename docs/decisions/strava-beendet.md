# «Strava ist beendet»: ein Schalter, und angetippte Anfragen bleiben ohne Zeitgrenze

08.12.2026 · Noah «1a 2a» (zwei Fragen aus dem Ausfall-Test, Thread «Prüfen, ob die App bei Ausfällen ruhig weiterläuft»)

- **1a Ja, Schalter:** Auf der Strava-Seite gibt es unter «Fahrten holen» eine dritte Wahl «Strava ist beendet» (neben «Automatisch beim Öffnen» und «Nur per Knopf»). Ist sie gewählt, fragt die App Strava nie mehr: kein Knopf «Jetzt holen», kein Holen beim Start, beim Zurückkehren in die App oder beim Ziehen auf Heute, und keine Fehlermeldung. Die geholten Fahrten und Kilometer bleiben. Der Weg zurück ist «Automatisch beim Öffnen». Gedacht für Juni 2027, wenn Strava die alte Schnittstelle abschaltet.
- Die Einstellung wird beim Holen aus der Datenbank gelesen, nicht aus der lebenden Kopie, die gleich beim Start noch fehlen kann (der Browser-Test hat das gezeigt: Heute fragte einmal, bevor die Einstellung da war).
- **2a So lassen:** Anfragen, die erst nach einem Tipp starten (Fahrplan suchen, Link lesen, Hochladen), bekommen keine Zeitgrenze. Der Knopf zeigt «lädt», die Person kann die Seite verlassen.
- Nicht berührt: die Freundesliste der Strava-Seite fragt den eigenen Server (nicht Strava) und bleibt; `api/` bleibt unverändert.
- Hinweis aus dem Zeitsprung-Test (08.12.2026): Der Wartungs-Check (`stravaStatus` in `src/lib/maintenance/run.js`) fragt bei «beendet» Strava auch nicht mehr; Heute zeigt dann nie «Strava braucht ein neues Login». Da nichts mehr fragt, kann «unauthorized» den gemeinsamen Geräteschlüssel nicht mehr löschen, den Fitbit mitbenutzt. Der Fall, dass Fitbit selbst einen unbekannten Schlüssel meldet, bleibt unverändert.
