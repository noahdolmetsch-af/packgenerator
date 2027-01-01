# Mein Jahr: der Rückblick auf das Velo-Jahr mit Ziel-Vorschlägen

01.01.2027 · Auftrag: Noah «1-5a» (Thread «Neue Ideen für die App gemeinsam entwickeln», Idee a «Mein Jahr 2026»), gebaut im Thread «Mein Jahr 2026 bauen»

- **Entscheid 1a:** «Mein Jahr» ist eine eigene Seite (`#/flow/jahr`, Reiter «Erreicht» in Auswerten). Sie verlinkt das Sportjahr und bindet den Gipfelbuch-Baustein `GipfelJahr.svelte` (Gipfelbuch-Thread, PR 2871) ein und rechnet nichts nach (verworfen: die Zahlen des Sportjahrs hier nochmals rechnen).
- **Entscheid 2a:** Drei Ziel-Vorschläge aus den Zahlen (Velo-km, Höhenmeter, die Sommer-Lücke), je mit «Übernehmen»; gespeichert als Jahresziele in Aktiv › Ziele. Ohne Tippen ändert sich nichts; «Rückgängig» nimmt es zurück.
- **Selbst entschieden (Umsetzung):**
  - Das Jahresziel «Mindestens km pro Sommermonat» (Schlüssel `min`, April bis Oktober) ist ein viertes Jahresziel im bestehenden Eintrag `yearGoals`, weil die «Sommer-Lücke» sonst keinen Ort in Aktiv › Ziele hätte. Es beginnt ohne Zahl und steht dort mit dem anderen Jahreszielen.
  - Die Vorschläge kommen nur im gerade vergangenen Jahr (Jahresziele gelten ohne Jahreszahl für das laufende Jahr; ein Vorschlag im Juli für das Vorjahr würde ein laufendes Ziel überschreiben).
  - Km und Höhenmeter sind die Zahlen der Jahresziele (alle Fahrten, auch auf der Rolle), nicht «ohne Rolle» wie in der Skizze, damit der Vorschlag und das Ziel dieselbe Zahl messen.
  - «Tage mit Aktivität» und «Andere Sportarten» stehen nicht auf der Seite: sie gehören dem Sportjahr (Regel «Neue Zahl nur an der gemeinsamen Stelle»); die Karte «Dein Sportjahr» öffnet es auf diesem Jahr.
  - Der Ruhepuls im Frühling und im Herbst steht nicht auf der Seite (er wäre eine neue Zahl der Körperwerte und kommt, wenn Noah ihn will, als Frage).
