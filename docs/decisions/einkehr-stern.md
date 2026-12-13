# Der Stern bei der Einkehr und beim Schlafen

13.12.2026 · Auftrag: Noah «Stern 1-5» (Thread «Lange Seiten einklappen und vereinfachen»); Speicher und Garmin-Export gehören dem Routenbuch-Thread (`orte/sterne.js`, PR 2325)

- Jeder Ort der Einkehr und jedes Bett auf der Tourseite hat den gemeinsamen Stern (`StarButton`); dieser Thread schreibt nur über `updateStars` und `toggleStar`, kein eigener Speicher.
- Idee 1: Orte mit Stern sind im Fenster «Tour planen» schon angehakt (`suggestPicks` mit `musts`; ein zu Ort ist nie angehakt) und tragen dort einen kleinen Stern; die kurze Variante dreht am weitesten Stern um, der passt (`variantsOf` mit `starIds`); im GPX trägt ein Stern-Ort die Marke seiner Art (`!`, `Z`, `?`).
- Idee 2: der Chip «Mit Stern n» zeigt nur die Orte mit Stern (alle Arten, auch Brunnen), ohne Stern fehlt der Chip.
- Idee 4: ein Stern, der bei der Ankunft zu ist, bekommt eine ruhige Zeile unter den Chips.
- Nicht in diesem Paket: «Nächster Stern» unterwegs (Idee 3, Live-Navigation: eigener PR nach Absprache mit dem Live-Thread) und «Wie war's?» je Stern nach der Tour.
