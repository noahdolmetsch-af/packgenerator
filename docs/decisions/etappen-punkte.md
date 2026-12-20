# Etappen-Karte: antippbare Punkte und Ankunftszeit

- 20.12.2026 (Noah «ja» auf die Frage, ob die antippbaren Punkte und die Ankunftszeit pro Tag ins Touren-Fenster kommen; Vorgeschichte: `docs/decisions/etappen-karte-schlafen.md`, Noah «1-5a» 18.12.).
- Befund: Auf der grossen Karte waren nur die Anstiege antippbar, die Nächte waren Rauten ohne Tipp (SVG, nicht klickbar); im Fenster «Etappen planen» gab es die Betten nur als Liste, und die Ankunftszeit pro Tag fehlte (nur bei Rennen).
- Selbst entschieden: Die Nächte sind dunkle Punkte N1, N2 … (HTML-Knöpfe wie die Anstiegsnummern, `kind: 'night'`), die Betten helle Punkte mit B (`kind: 'bed'`, gewählt = gefüllt); in `spur/TourMap.svelte` nur zwei Punktarten und ihr Aussehen ergänzt, sonst nichts geändert. Die Rauten mit Namen entfallen dafür; die Namen stehen als Knopfzeile unter der grossen Karte (ein Tipp öffnet dasselbe) und in der Liste des Fensters. Ein Tipp auf eine Nacht in der grossen Karte öffnet «Etappen planen» bei diesem Tag (`CalmPack.openEtappen(n)`, Prop `focus`); im Fenster zeigt der Tipp den Tag (Balken links), ein Tipp auf ein Bett wählt es wie in der Liste.
- Ankunft: Start (Feld im Fenster, Standard 08:00, nicht gespeichert) plus Fahrzeit im eigenen Tempo plus 25 % Pausen (`PAUSE_PCT`, derselbe Standard wie `pausePct` im Rennplan). Ein Richtwert; der Satz im Fenster sagt es.
- Keine neue Datenart, kein Daten-PR.
- Nicht gemacht: Absprung von «Wo schlafen» (Tourvorschläge) und Routenbuch auf dasselbe Fenster.
