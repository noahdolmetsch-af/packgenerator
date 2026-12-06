# Weniger Kopien unter «Vor Updates»

PR · 06.12.2026 · Auftrag: Noah «a» (Thread «Sicherheitskopien auf zwei begrenzen», `docs/decisions/kopien-vor-updates-zwei.md`) · Gruppe: Klarheit (Speicher)

## Was ist neu
- Die App behält unter «Vor Updates» nur noch die **2 neuesten Kopien**, egal welcher Art (vor einem Update, Import, Abgleich, Zurückgehen oder «Neu beginnen»). Vorher galt eine Kopie je Art (Import bis 3), das waren bis zu 7 volle Kopien. Noahs Einstellungen zeigten «4 Kopien, 216 MB» bei 55 MB Daten; mit 2 Kopien spart das rund 100 MB.
- Ältere Kopien räumt die App beim nächsten Start weg (`pruneNow` in `src/lib/maintenance/snapshots.js`, nur über die Indizes, ohne eine Kopie zu lesen), nicht erst beim nächsten Update.
- Der Satz unter «Vor Updates» sagt es: «Die 2 neusten Kopien deiner Daten, gemacht vor einem Update, einem Import oder vor «Neu beginnen», nur auf diesem Gerät. Ältere gehen von selbst weg.»

## Sicherheit (Wie bleibt der Rückweg?)
- Eine neue Kopie wird zuerst ganz geschrieben (Kopie und Notiz), erst danach wird aufgeräumt. Schlägt das Schreiben fehl, wird nichts gelöscht.
- Die zuletzt geschriebene Kopie bleibt immer. Gezählt wird nach der Reihenfolge des Schreibens (die Nummer der Kopie), nicht nach der Uhr des Geräts; springt die Uhr zurück, geht trotzdem nie die frischeste Kopie weg. Es bleibt immer mindestens eine Kopie.
- «Zurückgehen»: die Kopie, aus der gelesen wird, bleibt, bis die Daten zurück sind; erst danach gilt die Grenze. Die Kopie vom Stand davor bleibt, damit man das wieder rückgängig machen kann.

## Was fällt weg oder rutscht tiefer
- Von den bis zu 7 Kopien bleiben die 2 neuesten. Man kann also zum Beispiel nicht mehr zwei Imports plus ein Update zurück. Das hat Noah am 06.12.2026 mit «a» gewählt. Deine Daten, das Backup-Format und die Hauptdatenbank bleiben unberührt; es werden nur Sicherheitskopien weggeräumt.

## Selbst entschieden
- «Neuste» heisst «zuletzt geschrieben», nicht «jüngste Uhrzeit» (Grund: falsche Geräteuhr darf keine frische Kopie löschen).
- Der Wortlaut in der App bleibt «Vor Updates» (nicht «Sicherung»).
- Backup: Noahs letztes Backup (06.12.2026 08:16) liegt privat bereit; geprüft mit einer Kopie davon (siehe unten), nichts davon im Repo.

## Entscheide (eigene Datei `docs/decisions/kopien-vor-updates-zwei.md`)
- 06.12.2026: 2 neueste Kopien in allen Arten zusammen (Noah «a»).

## Stand im Plan
- Speicher senken: nach «Nur 1 Kopie vor Updates» (24.11.) jetzt auch die übrigen Arten begrenzt; offen bleibt nur Noahs neue Speicherzeile nach dem Update.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Daten › Mehr › «Vor Updates» öffnen: höchstens 2 Kopien, die neuste oben, der neue Satz steht darunter.
2. «Speicher messen» tippen: Zeile «Vor Updates» zeigt höchstens 2 Kopien und eine kleinere Grösse (nach dem ersten Start mit dem Update).
3. Optional: Eine Kopie antippen, «Zurückgehen», bestätigen: die Daten sind zurück, die Kopie vom Stand davor steht oben.

## Geprüft (Noahs Backup vom 06.12.2026, privat, nur in der gebauten App)
- Backup eingespielt (412 Teile, 61 Touren, 4 Velos, 1450 Aktivitäten), 3 kleine ältere Kopien verschiedener Art angelegt, dann ein Start mit neuer Version: die echte Kopie vor dem Update (11413 Einträge) wurde geschrieben, 2 Kopien blieben (die neue und die jüngere der alten), Daten identisch. Zweiter Start: nichts ging weiter weg.
