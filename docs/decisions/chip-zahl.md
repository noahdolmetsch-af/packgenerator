# Die Zahl im Chip «Das brauchst du heute» bleibt sichtbar

18.12.2026 · Auftrag: Meldung des Wackel-Threads (Zahl bei langem Velo-Namen abgeschnitten); Noah gab die Bilder am 18.12. frei.

- Name und Zahl stehen im Chip in zwei Teilen (`splitName`, `src/lib/home/brauchst.js`): der Name wird mit «…» gekürzt (Handy 10, Computer 16 Zeichen), die Zahl nie.
- Der volle Text steht als `title` am Chip. Es werden keine Daten geändert.
