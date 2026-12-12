# Dependabot und Auto-Merge aus

07.12.2026 · Auftrag: Noah «jetzt ausschalten» (Thread «App bis 21.12. fertig und wartungsfrei machen»)

- Dependabot (`.github/dependabot.yml`) und der Auto-Merge (`.github/workflows/dependabot-automerge.yml`) sind weg. Die Bausteine der App ändern sich nach dem Merge nicht mehr von selbst (Grund: Nach dem 21.12. schaut niemand mehr zu; ein Sprung eines Bausteins könnte etwas brechen, das kein Test sieht). Dependabot-Alerts waren schon aus.
- Ersetzt den Entscheid vom 18.10.2026 «2 immer sofort ohne Bilder und ohne mein Ok» (Paket B «Server») und vom 26.10.2026 (Auto-Merge ohne Freigabe) für diesen Dienst.
- Die genauen Versionen halten `package-lock.json` und `npm ci` fest. Die Abfrage `botTitle` in `scripts/news.mjs` bleibt, damit alte Merges des Bots ihren Titel behalten.
- Verworfen: Dependabot nur für Sicherheits-Updates weiterlaufen lassen (auch das ändert die Live-App ohne Aufsicht).
