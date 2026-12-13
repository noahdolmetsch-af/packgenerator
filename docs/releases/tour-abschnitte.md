# Die Abschnitte unter der Einkehr klappen zu

PR · 13.12.2026 · Auftrag: Noah «3a» (Thread «Lange Seiten einklappen und vereinfachen»)

## Was ist neu
- Am Handy sind «Wo schlafen», «Höhe und Untergrund», «Anreise mit dem Zug» und «Neuland auf dieser Tour» auf der Tourseite je eine Zeile mit einem Satz Inhalt (zum Beispiel «94 km · +1 120 m · höchster Punkt 640 m»). Ein Tipp öffnet den Teil, die App merkt es sich.
- «Springe zu» (Wo schlafen, Anreise) öffnet einen zugeklappten Teil von selbst und scrollt dorthin.
- «Tour planen» nimmt Schlafplatz und Verbindung auch mit, wenn der Teil zu ist.

## Was fällt weg oder rutscht tiefer
- Das Profil, die steilen Stücke, die Plätze zum Schlafen, die Zugverbindung und das Neuland liegen am Handy einen Tipp tiefer (nur beim ersten Mal; die Wahl bleibt).
- Am Computer ändert sich nichts.

## Selbst entschieden
- Selbsterklärend: dieselbe Kartenzeile wie auf Wochenblick und Packen (`CardFold`), mit Namen und Hinweis. Nicht überladen: vier Blöcke weniger auf einmal. Nichts schlechter: Tests bekamen nur den Schritt «Teil öffnen», keine Prüfung wurde gelockert.

## Entscheide (eigene Datei `docs/decisions/tour-abschnitte.md`)
- 13.12.2026 Noah «3a».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Handy Tourenvorschläge, eine Tour öffnen: unter der Einkehr stehen vier Zeilen.
2. «Höhe und Untergrund» antippen: Profil und steile Stücke erscheinen; Seite neu laden: der Teil bleibt offen.
3. «Springe zu» › «Wo schlafen» bei zugeklapptem Teil: er öffnet sich, die Seite scrollt hin.
