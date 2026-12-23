# Alle Aktivitäten in einer Tabelle

Auftrag: Noah «1c 2a 3a 4a b c d 5a» und «A Tabelle» (Thread «Alle Aktivitäten als Tabelle zeigen»), 23.12.2026.

## Was ist neu
- Neue Seite «Alle Aktivitäten» (`#/flow/alle`, Training › Aktivitäten): alles, was du gemacht hast, die neuste zuerst. Strava, die Fitbit-Uhr (Google Health) und deine Haken stehen in einer Tabelle, auf dem Handy als Zeilen mit einer Zeile Zahlen.
- Filter: ein Chip je Sportart (Strava, Uhr und Haken derselben Sportart sind ein Chip), dazu «Rennen», «Ruhe» (Meditation und Sauna), «Indoor / Zwift», ein Monat und die Suche über Name, Sportart und Notiz.
- «Spalten wählen»: Standard sind Datum, Aktivität, Dauer, km, Hm, Ø Puls, Ruhepuls und Notiz; dazu kommen Schlaf davor, Zonen, Max-Puls, Watt, NP, Kalorien, Tempo, Kadenz, Temperatur, Velo, Gefühl und Quelle. Die Wahl wird gemerkt und liegt im Backup.
- Summe der Auswahl unter den Chips («In deiner Auswahl: …», sonst «Alles: …»), gerechnet an einer Stelle (`src/lib/flow/alle-aktivitaeten.js`).
- «Als Datei»: die Zeilen deiner Auswahl und die gewählten Spalten als CSV für Excel (Semikolon, mit Umlauten).
- Oben eine Zeile «Strava vor n min · Google Health vor n min» und der Knopf «Jetzt holen». Die Abrufe liefen schon beim Öffnen der App; die Seite macht sie nur sichtbar.
- Alle Links auf die alte Liste (Heute-Karte «Letzte Aktivität», Reiter «Aktivitäten», Geschafft, Suche, Krümel) führen jetzt auf die neue Seite; die alte Adresse `?view=list` leitet um.

## Was fällt weg oder rutscht tiefer
- Die alte Liste unter Training › Aktivitäten ist weg; ihre Adresse führt auf die neue Seite.
- Die Chips «Velo», «Lauf» und «Wandern» (nach Art) sind durch einen Chip je Sportart ersetzt; der Knopf «Indoor / Zwift» ist ein Chip der neuen Seite.
- Die Hinweiszeile unter der alten Liste («Der Balken füllt sich …») entfällt; die Zonen-Spalte füllt sich weiterhin von selbst.

## Selbst entschieden
- «Ruhe» zeigt Meditation und Sauna, weil Noah Meditation nannte und dazu keine Wahl getroffen hat; in der Summe zählen sie bei «Alles» mit, die Zeile sagt «Alles» bzw. «In deiner Auswahl». Sie zählen weiter nicht als Sport in den Wochenstunden.
- Reiter «Aktivitäten» und Kopfzeile von Training stehen auch auf der neuen Seite, damit man nicht verloren geht.
- Das Handy zeigt eine Zeile je Aktivität mit den gewählten Zahlen in einer Zeile statt einer breiten Tabelle.
- Notizen am Haken liest die Spalte schon (Notiz-Aufgabe ist online); nichts Neues gespeichert.
- Selbst-Prüfung (Regel 1): die Seite beginnt mit dem Inhalt, die Hilfe bleibt in den bestehenden Stellen; nichts ist überladen, nichts wird schlechter.
- Neues Wort «Ruhe» und «Alle Aktivitäten» in `docs/namen.md` (Nummer folgt nach dem «go» des Bündlers).
- Kein eigener Eintrag in «Gut zu wissen»: die Seite steht nicht in `ON_PAGES`.

## Entscheide (eigene Datei `docs/decisions/alle-aktivitaeten.md`)
- 23.12.2026: Eigene Seite statt Erweiterung der alten Liste, Variante A «Tabelle» (Noah «1c», «A Tabelle»).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Training › Aktivitäten: die Seite «Alle Aktivitäten» zeigt die neuste zuerst, Strava, Uhr und Haken zusammen.
2. Chip «Tennis» tippen: nur Tennis, darunter die Summe.
3. «Spalten wählen»: eine Spalte zuschalten, die Seite neu laden: die Wahl bleibt.
4. «Als Datei» öffnen: die Zeilen stehen in Excel.
