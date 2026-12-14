# Stand beginnt mit deiner Antwort

PR #(offen) · 14.12.2026 · Auftrag: Noah «2a» 14.12.2026 (Frage 2 «Stand-Kopf», Thread «Bereich Auswerten verbessern»)

## Was ist neu
- Auswerten › Stand: Die Zeile «Was du hier tun kannst» steht am Seitenende (vor den Kacheln), nicht mehr unter dem Titel. Die Antwort des Tages folgt direkt auf den Titel (Handy 390: Karte ab etwa 270 statt 345 px).
- Neu im gemeinsamen Baustein `src/lib/ui/nachtitel.js`: Eine Seite, die ein leeres `<div data-hilfe-ende></div>` trägt, bekommt die Zeile dort statt hinter dem Titel. Alle anderen Seiten bleiben, wie sie sind.

## Was fällt weg oder rutscht tiefer
- «Was du hier tun kannst» rutscht auf Stand ans Seitenende. Dieselbe Hilfe öffnet weiter das «?» oben.

## Selbst entschieden
- Nur Stand, wie gefragt; die Marke ist eine Möglichkeit für andere Seiten, keine Pflicht.
- Prüfung: Die Seite erklärt sich (Titel, dann Antwort), nichts ist überladen, nichts schlechter (Hilfe bleibt über «?» und am Ende erreichbar). Content-first-Regel bleibt erfüllt: keine Hilfe vor dem Inhalt.
- Tests lokal grün: hilfe-waechter, seiteninhalt, inhalt, heimat, auswerten-heute, handy-dichte, guard und weitere (56 Tests).

## Entscheide (eigene Datei `docs/decisions/stand-hilfe-ende.md`)
- 14.12.2026: Noah «2a».

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Stand: unter dem Titel steht die Antwort des Tages.
2. Am Seitenende: «Was du hier tun kannst»; ein Tipp öffnet die Hilfe.
