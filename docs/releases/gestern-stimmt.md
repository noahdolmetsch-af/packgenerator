# Gestern stimmt

PR (Nummer folgt) · 30.11.2026 · Auftrag: Noah «falsch? aktivzonenminten gestern. was sonst noch?», Antwort «1-4a» (Thread «Abhaken auf einen Blick verbessern»)

## Was ist neu
- **Aktivminuten nur Sport:** Die Karte «Gestern» zählte Erholung (Sauna, Kaltwasser, Meditation, auch geschätzt) in die Aktivminuten, «gemacht» aber nur den Sport. Jetzt zählen beide nur Sport, Erholung steht in ihrer eigenen Zeile. Dieselbe Regel gilt für den Erkenntnis-Satz, den Tipp und die «Stunden in Bewegung» der Meilensteine.
- **«Nur abhaken» je Sportart:** Der Haken zählt als Haken, es werden keine Minuten angenommen. Kaltwasser startet so. Gewählt im Bearbeiten-Fenster der Sportart (Übliche Dauer); in der Liste «Übliche Dauer» stellt «Minuten annehmen» es zurück, im Bearbeiten-Fenster auch eine Zahl.
- **Ehrlicher Tipp:** «Gestern war ruhig» kommt nur noch, wenn nichts bewegt wurde. Bei Bewegung ohne Draussen steht «Gestern hast du dich bewegt, aber nicht draussen».
- **Draussen-Zeile:** Draussen-Sportarten ohne Dauer zählen für die Challenge nicht mit; die Karte nennt sie und verweist auf «Dauer nachtragen».
- **Zone 2:** statt «kein Wert» steht der Grund (braucht eine Aufzeichnung mit Puls / Pulszonen nicht eingerichtet).

## Was fällt weg oder rutscht tiefer
- Erholung zählt nicht mehr in den Aktivminuten und den Stunden in Bewegung. Geschätzte 60 Minuten für einen Kaltwasser-Haken entfallen.

## Selbst entschieden
- Keine neue Funktion mit eigener Seite: Fertig-Regel über `docs/app-stand.md`, die Neuigkeiten und «Übliche Dauer».
- «Nur abhaken» ist der Wert `only` in der bestehenden Einstellung `sport.usualMin` (kein Schema-Wechsel, im Backup).
- Draussen-Sportarten erkennt die Zeile an den Wörtern im Namen der Sportart (Velo, Wandern, Laufen …), nie Indoor; sie zählt nichts, sie zeigt nur den Hinweis.

## Entscheide (eigene Datei `docs/decisions/gestern-stimmt.md`)
- 30.11.2026: 1a, 2a, 3a, 4a.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute › Gestern: die Aktivminuten passen zur Zeile «Sport», Sauna und Kaltwasser stehen unter «Erholung».
2. Aktiv › Meine Aktivitäten › Übliche Dauer: Kaltwasser steht auf «Nur abhaken».
