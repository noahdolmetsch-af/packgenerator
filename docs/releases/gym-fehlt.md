# Deine Trainings von der Uhr gehen nicht mehr verloren

PR (Nummer folgt) · 27.11.2026 · Auftrag: Noah «1a 2a 3a 4a» (Thread «Fehlende Gym-Einheiten wiederfinden»)

## Was ist neu
- Trainings der Uhr mit dem Namen «Sport» oder «Aerobic Workout» wurden bisher still verworfen. Jetzt bietet «Zählen?» sie fürs Gym an, mit ihren Minuten (nie von selbst gezählt, «Nicht zählen» bleibt möglich).
- «Zählen?» steht auf Aktiv unter den Kacheln. Auf Heute sagt eine ruhige Zeile unter «Heute abhaken», wie viele Trainings noch nicht zählen; ein Tipp führt nach Aktiv.
- Gibt es dieselbe Sportart zweimal (zum Beispiel Gym oder Eishockey), schlägt Aktiv «Zusammenlegen …» vor; die mit mehr Haken bleibt, danach 8 Sekunden Rückgängig.
- Der Haken-Verlauf in Auswerten › Woche beginnt mit 30 Tagen statt 10.
- Sportjahr bei «Alles»: unter dem Zeitraum steht «Alles von 29. August 2022 bis heute», und jede Sportart nennt «davon n aus Strava». Die Zahlen selbst sind unverändert (Strava seit 2022 plus deine Haken seit Oktober 2026).
- «Dauer nachtragen» findet die Uhr-Dauer jetzt auch beim eigenen Gym, wenn es neben dem Standard-Gym steht.

## Was fällt weg oder rutscht tiefer
- nichts. «Zählen?» bleibt zusätzlich in «Meine Aktivitäten»; der Schalter für 10 Tage bleibt.

## Selbst entschieden
- «Zählen?» und die Zeile auf Heute lesen nur die letzten 90 Tage über den Tagesindex (Tempo auf Heute).
- Keine neue Funktion in `features.js` (bestehende Funktionen werden sichtbarer), daher kein neuer Absprung, kein «Gut zu wissen», kein neuer leerer Zustand; die Teile stehen in den vorhandenen Orten (Aktiv, Heute, Meine Aktivitäten).
- Die Zeile «Zusammenlegen?» zeigt nur Paare (genau zwei gleiche Namen); pausierte Sportarten zählen nicht mit.
- Sport und Aerobic gehen nur im «Zählen?» ans Gym, nicht beim Import der Fitbit-Datei (dort bleibt die Zuordnung wie bisher).

## Entscheide (eigene Datei `docs/decisions/gym-fehlt.md`)
- 27.11.2026: Sport und Aerobic zählen als Gym; Zählen? auf Aktiv und Heute; Zusammenlegen auf Aktiv; Haken-Verlauf 30 Tage.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung (Reparatur zu Klarheit und Auffindbarkeit)

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Aktiv: unter den Kacheln steht «Zählen?» mit den Trainings der Uhr; ein Tipp auf «Zählen» macht den Haken mit den Minuten, «Rückgängig» nimmt ihn zurück.
2. Heute: unter «Heute abhaken» steht «Die Uhr kennt … Trainings, die noch nicht zählen», ein Tipp öffnet Aktiv.
3. Aktiv: bei zwei Gym steht «Gym steht zweimal in deiner Liste» mit «Zusammenlegen …».
4. Auswerten › Woche: der Haken-Verlauf zeigt 30 Tage.
5. Auswerten › Sportjahr › «Alles»: unter dem Zeitraum steht «Alles von … bis heute», bei Velo draussen steht «davon n aus Strava».
