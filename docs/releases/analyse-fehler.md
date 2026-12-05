# Analyse: sechs Fehler behoben

PR (Nummer folgt beim Öffnen) · 05.12.2026 · Auftrag: Noah «1a 2a» auf die Prüfung der Analyse-Seiten (Fehler 1 bis 6)

## Was ist neu
- **1 Verschleiss:** Ein Monat steht nur, wenn das Teil in etwa 3 Jahren fällig wird (`dueShown`, `src/lib/wear.js`). Sonst steht nur «noch X km». Gilt in Analyse › Velos, auf der Pflegekarte und auf der Verschleiss-Seite.
- **2 Velos und Kachel:** unter den km-Balken steht «Zusammen X km in N Tagen», dazu der Satz, dass das km-Buch nur zugeordnete Fahrten zählt und Strava im Überblick darum mehr zeigen kann. Velos ohne gezählte Fahrt im Zeitraum werden genannt (so fehlt «Mtb Fully Spark» nicht mehr einfach).
- **3 Zeiträume im Text:** Kachel «längste Serie in 30 Tagen», Rekorde «letzte 2 Jahre, egal welcher Zeitraum», Serien und Lücken «alle deine Haken».
- **4 Rundung:** «Vor und nach einer Tour» rechnet die Änderung aus den angezeigten Zahlen (51 zu 49 ist −2).
- **5 Zeitraum-Wahl:** das Diagramm der Velos sagt, dass es immer 12 Wochen zeigt, egal welcher Zeitraum.
- **6 Lücke 0:** «Längste Lücke» zeigt einen Strich statt 0, der Hinweis darunter erklärt ihn.

## Was fällt weg oder rutscht tiefer
- Nichts. Es kommen nur kurze Zeilen dazu, kein Block über dem Inhalt.

## Selbst entschieden
- Die Schweizer Schreibweise mit Punkt bleibt («3.3»): sie gilt seit 20.10.2026 überall in der App. Ein Komma wäre ein eigenes Paket für alle Zahlen und bleibt Noahs Entscheid.
- `dueDay` selbst bleibt unverändert (Kettenplan und Kosten brauchen es); nur die Anzeige schneidet bei 3 Jahren ab.
- Der Zeitraum wirkt nicht auf die Rekorde (Bestwerte sind nur über lange Zeit sinnvoll) und nicht auf das 12-Wochen-Diagramm: beides steht jetzt im Text.
- Navigation und leere Fläche (Punkt 2a) gehören dem Design-Thread.

## Entscheide (eigene Datei `docs/decisions/analyse-fehler.md`)
- 05.12.2026: Noah «1a 2a».

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge)
1. Auswerten › Analyse › Velos: unter den Balken «Zusammen … km», ein Velo ohne Fahrt wird genannt, kein Monat in ferner Zukunft.
2. Rekorde: «Längste Lücke» zeigt einen Strich, wo es keine Lücke gibt.
3. Überblick: die Kachel heisst «längste Serie in … Tagen».
