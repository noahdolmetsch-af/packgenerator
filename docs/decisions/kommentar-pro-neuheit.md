# Kommentar pro Neuheit

05.12.2026 · Noah «1-5a» (Punkt 4a «Kleinkram-Liste jetzt»), Thread «Merken und Kleinkram aufräumen». Der Plan stammt vom 27.11.2026 (`docs/decisions/release-liste-in-app.md`); Noah schob ihn am 30.11.2026 mit «1a» auf «später» (`docs/decisions/link-waechter.md`).

- Neben «Klappt» und «Klappt nicht» steht unter jeder Neuheit «Kommentar». Er öffnet dasselbe Fenster wie «Verbessern», mit der Neuheit (Version, PR) schon darin und der Art «Gut so» vorgewählt (änderbar). Dort gibt es Text, Diktat und Art wie bei jedem Logbuch-Eintrag.
- Der Kommentar ist ein Logbuch-Eintrag mit `source: 'comment'`. Er zählt **nicht** als Antwort («Klappt» / «Klappt nicht» bleiben unberührt) und bleibt wie das ganze Logbuch auf dem Gerät.
- «Zum Logbuch machen» ist damit schon erfüllt (der Kommentar steht im Logbuch); «Auftrag kopieren» schreibt «betrifft Release …, PR #…» wie bisher dazu.
- Nicht gebaut: ein eigener Kommentar pro Testschritt (ein Kommentar gehört zur Neuheit, den Schritt kann man dazuschreiben) und ein Foto (das Fenster macht beim Weg über «Klappt nicht» auch keins).
