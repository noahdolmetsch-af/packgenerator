# Orte bei den Favoriten

13.12.2026 · Auftrag: Noah (im Thread «Routenbuch für das Hope1000 erstellen», 10:40) «Als Nächstes kommt der Stern in die Einkehr, die Live-Navigation und die Favoriten»; Absprache der beiden Threads (Routenbuch und «Lieblingsinhalte besser sichtbar machen»)

- Die Orte, denen ein Mensch im Routenbuch einen Stern gegeben hat (`ort-sterne`, `src/lib/orte/sterne.js`), stehen auf der Seite Favoriten als eigene Gruppe «Orte» unter der Liste. Derselbe Stern, nichts doppelt gehalten: die Gruppe liest den gespeicherten Wert (`starsQuery`).
- **Nur lesen:** die Art des Sterns (Muss, Wenn ich zu müde bin, Vielleicht), die Notiz und der Weg auf den Radcomputer bleiben beim Routenbuch. Hier: Muss zuerst, dann «zu müde», dann «Vielleicht», innerhalb der Art der neueste Stern zuerst.
- Eine Zeile öffnet den Ort in der Karte (derselbe Link wie bei Touren), ein Telefonknopf ruft an, «⋯» nimmt den Stern weg (mit Rückgängig, `toggleStar` der Routenbuch-Stelle).
- Orte stehen nicht unter «Oft gebraucht», in den Bereichs-Chips und in der Seitenleiste: es sind Dinge einer Strecke, keine Seiten der App. Die Gruppe erscheint nur, wenn mindestens ein Ort einen Stern hat.
