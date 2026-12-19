# Eine Skitour vom Planen bis zur Abfahrt: fünf Kleinigkeiten

Auftrag: Noah 19.12.2026 «Neue skitour planen bis abfahrt» (Thread «Skitour planen bis Abfahrt vereinfachen»): den Weg als neuer Nutzer mit einer Kopie des Backups durchklicken, Kleinigkeiten gleich selbst bauen, Grosses erst nach Noahs Antwort. Bilder vorher/nachher: `/mnt/project-files/online-bilder/skitour-weg-2026-12-19/`.

## Was ist neu
- Packliste in Schritten: Auf einer Tour ohne Nacht heisst der Schritt «Schlafen» jetzt «Pflege und Erste Hilfe» (dort lagen Sonnencreme, Rettungsdecke, Blasenpflaster); auf einer Tour, die nicht mit dem Velo geht (Skitour, Wandern), heisst «Velo und Reparatur» jetzt «Ausrüstung und Reparatur» (dort lagen Steigfelle, Schaufel, Sonde). Velotouren mit Nacht bleiben gleich (`stepName` in `src/lib/pack/schritte.js`).
- «Bereit für morgen?» am Vorabend einer Skitour: Die Bulletin-Zeile öffnet «Tour planen» dieser Tour (Gefahrenstufe eintragen) statt den Start-Check; die LVS-Zeile öffnet den Start-Check dieser Tour; «Jetzt packen» öffnet den Rucksack-Check dieser Tour (die fünf Ski-Gruppen) statt der Packliste.
- «Reicht, was du dabeihast?»: Eine Halterung (Halterung, Mount, Holder, Adapter) gilt nicht mehr als Lampe; auf einer Skitour kommt eine Stirnlampe vor den Velolichtern.
- «Tour planen» (Skitour): Das Datumsfeld oben zeigt den ganzen Tag mit Jahr statt «Sa., 26. Dez. …».
- «Neu › Tour planen» sagt «Name, Datum, Sportart und Packliste» statt «Velo».

## Was fällt weg oder rutscht tiefer
- nichts. Die Schritte behalten Reihenfolge, Inhalt und gespeicherte Ordnung; nur ihr Name passt sich der Tour an.

## Selbst entschieden
- Die Namen hängen an der Tour, nicht an einer Einstellung: dieselbe Kategorie, je nach Tour ein passender Name. Eine Hüttentour (mit Nacht) behält «Schlafen».
- «Velo und Reparatur» bleibt auf jeder Tour des Velo-Bereichs, auch ohne Velo-Gruppe.
- Selbsterklärend, nicht überladen, nichts schlechter: nur Wörter und Ziele von Links ändern sich, kein neues Element.

## Entscheide
- `docs/decisions/skitour-weg-klein.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert. Die grösseren Funde des Durchklickens (Weg zur neuen Tour, Tag beim Anlegen, Morgen der Abfahrt auf Heute, ein Ort zum Packen) warten auf Noahs Antworten.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine geplante eintägige Skitour öffnen: Die Packliste in Schritten zeigt «Pflege und Erste Hilfe» und «Ausrüstung und Reparatur».
2. «Tour planen» dieser Skitour: Das Datum oben steht ganz da, mit Jahr.
3. Am Vorabend in «Bereit für morgen?» auf «Tour planen» tippen: die Planungsseite dieser Tour öffnet sich; «Jetzt packen» öffnet ihren Rucksack-Check.
