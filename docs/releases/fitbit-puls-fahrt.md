# Puls von deiner Fitbit auf der Fahrt

PR #<Nummer> · 07.12.2026 · Auftrag: Noah «Ja» (Thread «Puls der Zwift-Fahrt»)

## Was ist neu
- Eine Fahrt ohne eigenen Puls (zum Beispiel Zwift ohne Pulsgurt) zeigt den Puls der Fitbit, wenn die Uhr dieselbe Einheit aufgezeichnet hat: «Ø / max Puls (Fitbit)» bei den Werten, die Zeit in den Pulszonen und der Pulsverlauf, mit dem Satz «Puls von deiner Fitbit» und dem Link «Einheit der Uhr öffnen».
- Ohne Puls heisst der Wert in «Belastung» nur noch «Relative Effort (Strava)».

## Was fällt weg oder rutscht tiefer
- nichts. Der Satz «Diese Aktivität hat keinen Puls.» bleibt für Fahrten, zu denen auch die Uhr nichts hat.

## Selbst entschieden
- Die Pulskurve kommt aus demselben Speicher wie auf der Seite der Uhr-Einheit (`loadCurve`), also nur einmal geholt und offline da.
- Kommt die Kurve nicht, steht der Ø der Uhr mit dem Satz, dass der Verlauf gerade nicht da ist.
- Nur auf der Seite der Fahrt; Listen, Wochenzahlen und Belastung bleiben unverändert (eine Zahl, eine Stelle).
- Prüfregel: Die Seite erklärt sich selbst (die Herkunft steht beim Wert und unter den Zonen), nichts ist überladen (nur bei Fahrten ohne Puls), nichts ist schlechter.

## Entscheide (eigene Datei `docs/decisions/fitbit-puls-fahrt.md`)
- 07.12.2026: Fahrt ohne Puls nimmt den Puls der Fitbit derselben Einheit, nur zum Ansehen.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Training › Aktivitäten: die Zwift-Fahrt vom 06.12. öffnen.
2. Bei den Werten steht «Ø / max Puls (Fitbit)», darunter die Zeit in den Pulszonen mit «Puls von deiner Fitbit» und der Pulsverlauf.
3. «Einheit der Uhr öffnen» öffnet die Spinning-Einheit der Fitbit.
4. In «Belastung» steht «Relative Effort (Strava)».
