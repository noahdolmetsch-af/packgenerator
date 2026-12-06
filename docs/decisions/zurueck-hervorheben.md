# Zurück zeigt kurz, wo man war

06.12.2026 · Auftrag: Noah «1b 2a 3a» (Thread «Sichtbares Neuladen und Scroll-Sprünge beheben»), Punkt 3: «Zuletzt geöffnete Karte nach «Zurück» kurz hervorheben».

- Entscheid: Der Link oder die Karte im Inhalt, die man zuletzt angetippt hat, leuchtet nach «Zurück» einmal kurz auf (2,4 Sekunden, derselbe Ring wie «Link auf den Abschnitt»; bei «weniger Bewegung» steht der Ring ruhig). Sie wird nicht angeklickt, nichts bewegt sich, die Seite scrollt dafür nicht (die Stelle bleibt, wie sie wiederhergestellt wurde).
- Gemerkt wird pro Adresse, nur auf diesem Gerät, nur der letzte Tipp (`src/lib/nav/uimem.js`). Gleiche Ziele auf einer Seite: der wievielte mit derselben Adresse, damit die richtige leuchtet.
- Nicht gemerkt und nicht hervorgehoben: Menüs, Fenster, Leiste unten und Seitenleiste.
