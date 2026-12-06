# Neue Tour: Welcher Berg? (Skitouren)

- 05.12.2026, Noah: «neue skitour intelligenter. wir haben routenvorschläge von sac etc in der app. dies sollten wir dem nutzer besser verfügbar machen beim planen einer tour. wie sieht es idealerweise aus? mach vorschläge». Entwurf mit Bildern und fünf Fragen; Noahs Antwort «1-5a» (alle a):
  1. **1a** Der Block «Welcher Berg?» steht direkt im Fenster unter «Sportart» (nur bei Skitour), kein zweites Fenster.
  2. **2a** Wunschtouren stehen zuoberst in der Liste, mit dem Etikett «Wunschtour».
  3. **3a** Antippen trägt Name, Tage (Hütte = 2) und Route ein; das Fenster bleibt, «Tour erstellen» macht die Tour.
  4. **4a** Die Zahlen des Wettermodells für den Tag erscheinen nach der Wahl (nur Zahlen, Link zum Lawinenbulletin).
  5. **5a** «Vorschlag in einer Minute» nimmt bei Skitour ohne Wahl die erste passende Route.
- Abstimmung mit dem MTB-Thread: derselbe Block (`RouteBlock.svelte`, PR 2079), nur Titel, Quelle der Zeilen und der Text von «Anderen Berg wählen» unterscheiden sich; die Zeile unter der gewählten Route kommt über den Platz `selected`.
- Nie eine Wertung (kein «gut», «sicher»): Zahlen des Wettermodells und das Lawinenbulletin als Link (wie auf der Skiseite).
