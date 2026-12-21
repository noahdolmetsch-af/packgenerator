# Nachttest: App nur einmal bauen

- 21.12.2026, Noah «b ja» (Antwort auf zwei Wege) und «priorisiert»: Der Nachtlauf baut die App einmal in einem eigenen Job und gibt sie den Teilen weiter. Der Umbau geht vor allem anderen in diesem Thema und vorne in die Reihe beim Bündler.
- Beides (Noah «A und B»): die Frist des webServers steigt von 300 auf 480 s (`docs/decisions/nacht-21-12.md`) und der Bau wird einmal gemacht. Die längere Frist allein hätte den Bau in jedem Teil gelassen.
- Schalter: Repository-Variable `NACHT_EIN_BAU` = `aus` bringt den alten Weg zurück; fehlt das Artefakt, baut jeder Teil selbst.
- Erster Lauf als Probe von Hand (workflow_dispatch), danach zählt die Nacht wieder.
