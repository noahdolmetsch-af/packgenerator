# Karte und Betten bei den Rennen

PR · 19.12.2026 · Auftrag: Noah «1c 2a 3a» (Thread «Etappen, Übernachtung und Karte bündeln»)

## Was ist neu
- Unter den Etappen eines Rennens (Reiter «Strategie») steht der Knopf «Karte und Betten»: Er zeigt die Nächte des Plans auf der Karte, ein Tag je Farbe.
- Zu jeder Nacht stehen die Betten nahe dem Tagesende (aus den Orten des Rennens). Ein Tipp macht ein Bett zum Ort der Nacht; die Strategie rechnet sofort neu (Tageslängen, Ankunft). Ein zweiter Tipp nimmt es zurück.
- Auf dem Handy sind die Tage Karten untereinander statt einer breiten Tabelle, die rechts abgeschnitten war.

## Was fällt weg oder rutscht tiefer
- nichts. Die Auswahl «Nacht» (wie geplant, Biwak) bleibt; sie zeigt zusätzlich den Namen eines gewählten Betts.

## Selbst entschieden
- Siehe `docs/decisions/etappen-rennen.md`.
- Selbstprüfung (Block 1): Die Seite erklärt sich selbst (Knopf «Karte und Betten», Satz im Fenster); nichts ist überladen (ein Knopf unter den Etappen, kein neuer Block über dem Inhalt); nichts ist schlechter (die Tabelle am Computer bleibt, das Handy verliert nur das seitliche Wischen).
- Fertig-Regel: (1) Seite: Teil der Strategie, kein eigener Eintrag in `features.js`; (2) Absprung: Knopf unter den Etappen; (3) Wissen: keine neue Seite; (4) leerer Zustand: ohne bekannte Betten verweist das Fenster aufs Routenbuch; (5) nächster Schritt: das Fenster schliesst auf die Strategie, die das Ergebnis zeigt; (6) App-Stand: neue Zeile.
- Daten: ein gewähltes Bett steht im bestehenden Feld `fixedNights` des Rennens (neue Form des Werts, keine neue Datenart). Prüfung mit der Kopie eines Backups: siehe PR.

## Entscheide (eigene Datei `docs/decisions/etappen-rennen.md`)
- 19.12.2026: Noah «1c 2a 3a».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Das Muster-Rennen öffnen (Touren › Rennen), Reiter «Strategie», unter den Etappen «Karte und Betten» antippen.
2. Bei Nacht 2 ein Bett antippen: Es ist markiert. Fenster schliessen: Die Etappe endet am Bett, die Ankunftszeit hat sich bewegt.
3. Im Fenster dasselbe Bett nochmals antippen: Der Plan ist wie vorher.
4. Auf dem Handy: die Tage sind Karten, nichts läuft nach rechts weg.
