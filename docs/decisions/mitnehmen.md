# Mitnehmen: wer heisst wie?

Noah 01.12.2026 «1a 2a 3a 4a 5a» (Punkt 6 der Vereinfachungen «Material und Packen: wer heisst wie?»); Thread «Packen nach Taschen am Bike ausbauen».

- **Zwei Fragen statt eines Reiters «Sets»:** «Was besitze ich?» ist der Reiter Material, «Was nehme ich mit?» ist der Reiter «Mitnehmen» (1a, 2a).
- **Hauptausrüstung** (Ski, Felle, LVS) heisst nur noch «Hauptausrüstung» und ist ein Chip unter Material; das Wort «Set» fällt als Name einer Seite weg (1a).
- **Mitnehmen** hat die Chips «Bausteine» und «Vorlagen» (2a). Die Vorlagen sind an beiden Orten erreichbar, unter Touren und unter «Mitnehmen»; es ist dieselbe Seite (`#/pack/templates`), unter «Mitnehmen» mit `?von=mitnehmen`, damit der Reiter leuchtet (3a).
- **Ein Satz im «?»-Fenster** erklärt den Unterschied: «Ein Baustein ist eine kleine Gruppe von Sachen, die zusammengehören. Eine Vorlage ist eine ganze gespeicherte Tour: Bausteine plus Extras.» Nichts steht oben auf der Seite (Content first) (4a).
- **«Kit» heisst überall «Outfit»** (5a).

Selbst entschieden:
- Der Reiter behält im Code den Schlüssel `sets` (Adressen, Suche und Tests bleiben stabil); nur Name und Inhalt ändern sich.
- «Kleider-Sets» auf Heute («Was ziehe ich an?») bleiben unverändert: das sind die Sets für Temperaturbereiche, nicht die gespeicherten Kits des Kleiderschranks. Ändert Noah das, ist es eine Texte-Änderung.
- «Repair-Kit», «Service-Kit» und «Erste-Hilfe-Set» sind Dinge, keine Outfits, und bleiben. «Alte Kits (jetzt Vorlagen)» in Material (alte Kits der Packliste, keine Kleider) bleibt; frühere «Was ist neu»-Texte bleiben unverändert (Verlauf).
- Die Seite der Hauptausrüstung heisst jetzt auch oben «Hauptausrüstung» (vorher «Ausrüstung»), damit Chip und Titel gleich lauten (Namen, Zeile 23).

Ersetzt: den Reiter «Sets» mit dem Chip «Sets» (Noah 18.11.2026 «2a», Zeile 23 in `docs/namen.md`).
