# Eine laufende Tour steht nur einmal auf Heute

- **08.12.2026, Noah «3a»** (impeccable-Test Heute, Antwort «1 anderer vorschlag? 2a 3a 4a»): Die Tour steht nur noch in «Meine Tour». An den anderen Stellen bleibt eine Zahl mit Link; die doppelten Knöpfe fallen weg.
- **Umsetzung:** «Diese Woche» (`src/lib/home/WeekTile.svelte`) nennt die Tour nicht mehr in «Heute laut Plan» und «Morgen:», sondern zeigt eine Zeile «N Tour(en) heute · N morgen» mit Link zu Touren. «Jetzt dran» fasst «Auch heute: …» (eine zweite Tour am selben Tag) zu «Noch N Touren heute.» zusammen (`src/pages/Home.svelte`). Die Favoriten auf Heute lassen «Heute fahren» (nur solange der Chip der Begrüssung an ist) und «Was ziehe ich an?» weg, weil die Begrüssung beides schon hat (`FavoritenOben.svelte`, `PinsTile.svelte` `without`).
- **Gilt nur, solange «Meine Tour» die Tour nennt** (`tourOnce`); ohne die Karte stehen die Touren wie bisher.
- **Nicht angefasst (Noah beantwortete sie getrennt, andere Threads):** der «Abschnitte»-Knopf, «Für morgen: noch nichts geplant», «Heute abhaken» weiter oben. Der Fund «Wochenzahlen widersprechen sich» in Training › Woche liegt beim Wochenplan-Thread.
