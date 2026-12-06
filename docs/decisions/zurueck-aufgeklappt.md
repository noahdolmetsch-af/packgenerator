# Zurück bringt aufgeklappte Teile zurück

06.12.2026 · Auftrag: Noah «1b 2a 3a» (Thread «Sichtbares Neuladen und Scroll-Sprünge beheben»), Punkt 2: «Reiter, Filter und aufgeklappte Teile beim Zurück mitmerken (pro Seite, nur dieses Gerät)».

- Entscheid: Aufgeklappte und zugeklappte Teile (`<details>`) im Inhalt einer Seite werden pro Adresse gemerkt (`src/lib/nav/uimem.js`, Sitzungsspeicher dieses Geräts, höchstens 40 Seiten). Nach «Zurück» (und nach den Zurück-Links und den Orten, die schon die Stelle wiederherstellen) stehen sie wieder so, wie man sie verlassen hat. Ein neuer Link vorwärts beginnt wie die Seite gebaut ist.
- Reiter und Filter, die in der Adresse stehen, kamen schon mit der Adresse zurück. Was nur im Zustand der Seite liegt (ein gewählter Chip, ein Auswahlfeld), merkt dieser PR nicht allgemein: das geht Seite für Seite, nicht mit einer Regel für alle. Als Folge offen, auf Wunsch von Noah.
- Nicht gemerkt: Menüs («⋯»), Fenster und alles in der Leiste: ein Menü, das eine Seite geöffnet hat, soll nicht wieder aufspringen.
