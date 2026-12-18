# Material: fünf Fehler aus dem Klicktest repariert

PR #<Nummer> · 18.12.2026 · Auftrag: Noah «reparatur bauen» (Thread «Material online als Nutzer durchklicken»)

## Was ist neu
- Das Fenster eines Teils öffnet sich oben und nicht mehr schon halb nach unten gescrollt (A1). Ursache: ein leeres Meldungsfeld am Fussende wurde als «neue Meldung» in Sicht gerollt; leere Meldungen rollen nicht mehr.
- Die Leiste «Auswählen» am Computer überdeckt die Seitenleiste nicht mehr, sie beginnt rechts davon (A2).
- Das Menü ⋯ einer Zeile beginnt mit «Ändern» und «Kopieren», wie überall in der App (A4). «Kopieren» legt eine Kopie mit dem Namen «Kopie von …» an, ohne Foto, Favorit und Verlauf.
- Der Hinweis «Teil antippen» sagt, dass das Antippen das Teil zum Ändern öffnet und es danach rechts steht (A5).
- Die Meldung nach «Mit Foto» sagt «Ohne Kategorie» statt «Keine Kategorie» (A3, nur der Wortlaut).

## Was fällt weg oder rutscht tiefer
- Im Zeilenmenü rutschen «Zuordnen …» und «Favorit» unter «Ändern» und «Kopieren».

## Selbst entschieden
- Nicht geändert, weil es frühere Entscheide von Noah und bestehende Tests berühren: «Neues Teil» verlangt weiter eine Kategorie (Einheitliche Formulare 19.10.2026), ein benutztes Teil bekommt im Zeilenmenü weiter nur «Archivieren». Beides geht als a/b-Frage an Noah.
- Selbsterklärend, nichts überladen, nichts schlechter: die Seite bekommt keinen neuen Block; ein Satz im vorhandenen Hinweis und zwei Menüzeilen mehr, die in jeder anderen Liste schon dort stehen.

## Entscheide (eigene Datei `docs/decisions/material-reparatur.md`)
- 18.12.2026: A3 und «Löschen» im Zeilenmenü benutzter Teile bleiben bis zu Noahs Antwort wie sie sind.

## Stand im Plan (roadmap.md / vorhaben.md)
- Klicktest Material: A1 bis A5 erledigt (A3 teilweise); danach das Paket «Material ruhiger» (B1 bis B14).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Material › Alle: ein Teil antippen. Das Fenster beginnt oben beim Namen.
2. Computer: «Auswählen» antippen. Die Leiste unten steht rechts der Seitenleiste.
3. ⋯ an einer Zeile: «Ändern» und «Kopieren» stehen oben; «Kopieren» öffnet ein neues Teil «Kopie von …».
