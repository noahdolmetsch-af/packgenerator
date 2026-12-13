# Jede Seite endet mit einem Weg weiter

PR folgt · 13.12.2026 · Auftrag: Noah «1a 2b 3a 4a 5a danach K1-K5» (Thread «App vereinfachen: kompletter Navigationstest»), Vorschlag 1 von 10

## Was ist neu
- **«Weiter zu» für ganze Seitenfamilien:** `src/lib/nav/weiter.js` kennt jetzt neben einzelnen Adressen auch Familien (`PREFIX`): jede Unterseite unter einem Anfang bekommt dieselbe Zeile, zum Beispiel alle Werkzeuge (`#/me/tools/…` → Werkzeugkasten, Touren; Übersetzungen und Sitzposition → Mein Setup), alle Seiten unter «Ruhig und persönlich», die Trainingspläne (`#/flow/plans/…` → Wochenplan, Training), die Sportarten im Sportjahr, die Werkstattbesuche (`#/bikes?tab=shop…` → Pflege, Velos), Kochen, Abos, Menschen, Sammlungen, Dokumente, Zahlungen, Tennis, Tour-Vorschläge, Material und Kleider im Einzelnen. Die Hauptseiten selbst (Werkzeugkasten, Material, Velos …) bekommen keine Zeile, sie haben ihre eigenen Wege.
- **Neuer Sackgassen-Wächter** `tests/e2e/sackgassen-waechter.spec.js` (Noah «5a»): öffnet jede Adresse der App-Karte am Handy und schaut ans Ende der Seite. Dort muss «Weiter zu», «Hängt zusammen mit», «Als Nächstes» oder ein Link auf eine andere Seite stehen; Reiter und Pfadzeile zählen nicht. Die Altliste `tests/sackgassen-basis.json` hält, was heute noch offen ist, und wird nur kürzer. Eine neue Seite ohne nächsten Schritt macht den Test rot.

## Was fällt weg oder rutscht tiefer
- nichts. Die Zeile «Weiter zu» steht unter dem Inhalt, nie darüber.

## Selbst entschieden
- Der Name bleibt «Weiter zu» (Zeile 74 in `docs/namen.md`) und nicht «Als Nächstes»: «Als Nächstes» heisst schon der Abenteuer-Chip (Zeile 70) und die Bestätigung nach dem Abhaken; zwei Dinge mit demselben Namen wären verwirrend.
- Die Ziele sind fest je Familie (die zwei, drei Orte, die meistens folgen), nicht berechnet («was ist gerade fällig»). Das bleibt eine mögliche Folge-Idee.
- Der Wächter misst am Handy (Noahs Hauptgerät); am Computer steht die Seitenleiste immer da.
- Selbsterklärend-Prüfung: jede Seite sagt am Ende, wohin es weitergeht; nichts kommt über den Inhalt, nichts ist schlechter.

## Entscheide (eigene Datei `docs/decisions/weiter-ueberall.md`)
- 13.12.2026: Noah «1a 2b 3a 4a 5a danach K1-K5».

## Stand im Plan (roadmap.md / vorhaben.md)
- Kompletter Navigationstest 13.12.: Vorschlag 1 gebaut; Vorschläge 2 bis 10 und Kleinigkeiten K-1 bis K-5 folgen der Reihe nach.

## Prüfschritte (nach dem Merge, am Handy)
1. Ich › Werkzeugkasten › ein Werkzeug öffnen, ans Ende scrollen: «Weiter zu» nennt Werkzeugkasten und Touren.
2. Training › Wochenplan › einen Plan öffnen: am Ende «Weiter zu» Wochenplan und Training.
3. Velos › Pflege › einen Werkstattbesuch öffnen: am Ende «Weiter zu» Pflege und Velos.
