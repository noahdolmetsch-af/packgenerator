# Antworten überall nutzen

- **08.12.2026, Noah:** «Noch mehr Daten aus Wi gaht's in alle Auswertungen miteinfliessen lassen. Zeig mir und schlage vor, wie es im besten Fall ist, wie der Nutzer sieht, dass seine Antworten sinnvoll und nutzbringend verwendet werden.» Antwort **«1a 2a 3a 4a 5b»**, danach **«jetzt»** (online vor dem Funktionsstopp am 17.12.2026 um 18 Uhr).
  1. (1a) Zuerst Form, Woche und Touren zusammen. Geteilt in zwei PRs: Auswerten (dieser) und Touren/Heute (folgt).
  2. (2a) Das Zeichen «Aus deinen Antworten · n von m Tagen» steht bei jeder Zahl und Aussage, die aus Antworten kommt; ein Tipp zeigt die Rechnung (`src/lib/antworten/AusAntworten.svelte`).
  3. (3a) Nach dem Antworten ein Satz im Toast und «Neu gelernt» nur bei wirklich Neuem, mit Stimmt/Stimmt nicht (Teil 2).
  4. (4a) Übersicht «Wohin deine Antworten fliessen» bei «Was die App über dich weiss», Fragen ohne Nutzen mit dem Weg zu «Deine Abfragen».
  5. (5b) Alle Fragebereiche von Anfang an (nicht nur die vier Kernfragen): die Übersicht und die Liste der Orte (`nutzung.js`) gelten für jede Frage.
- **Regeln für alles:** nur Beobachtung, nie eine Ursache; Aussagen erst mit genug Tagen; «Stimmt nicht» blendet aus; das Zeichen steht unter der Zahl, nie über dem Inhalt; keine Datenänderung.
- **«Wie war's?» (Noah «1b 2a 3b 4a 5a» 08.12.2026):** der Kartentext bleibt (1b); der Muster-Satz zur Anstrengung der Fahrten steht in «Was die App über dich weiss» mit Stimmt/Stimmt nicht (2a, in diesem PR); kein «locker»-Vorschlag nach harten Fahrten (3b); dass Pläne die Skala lernen (4a) und die Frage auch nach Uhr-Trainings und beim Abhaken kommt (5a), kommt auf die Liste nach dem 21.12.2026.
- **Korrektur der Bestandsaufnahme:** Form nutzte das Schlaf- und Akku-Gefühl schon (Spiegel `MIRROR` nach `flowChecks`), der Wochenrückblick zeigt Antworten aller Bereiche; neu ist die Sichtbarkeit, das Zeichen und die Übersicht.
