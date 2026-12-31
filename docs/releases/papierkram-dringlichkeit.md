# Papierkram ruhiger und nach Dringlichkeit

31.12.2026 · Auftrag: Noah «Papierkram schöner, also im Design besser», Wahl «b» (Thread «La-Gloria-Rennplanung live durchklicken»)

## Was ist neu
- **Papierkram nach Dringlichkeit:** Im Kasten «Papierkram» (Rennen › Vorbereiten) stehen die offenen Papiere in drei Gruppen: «Jetzt dran», «Bald» und «Später». Erledigtes ist zugeklappt. Oben steht «2 von 8 erledigt» mit einem Balken und, wenn nötig, «1 überfällig».
- **Ruhigere Zeilen:** ein grosser runder Haken links, darunter das Datum in Worten («überfällig seit 6 Tagen», «in 3 Tagen», «ab heute»). Glocke, Ändern, Kopieren und Löschen sind im ⋯ der Zeile (Löschen mit Rückgängig); ein Tipp auf den Namen öffnet das Ändern-Fenster mit dem Datum.

## Was fällt weg oder rutscht tiefer
- Die Pfeile «rauf und runter» und das Ziehen der Zeilen im Papierkram: die Reihenfolge richtet sich nach dem Tag.
- Die Glocke und der Stift sind nicht mehr einzeln sichtbar, sondern im ⋯.

## Selbst entschieden
- Seiten-Check «erklärt sich selbst, nichts überladen, nichts schlechter»: weniger Knöpfe pro Zeile (vorher sechs, jetzt Haken, Name, ⋯), Hilfe bleibt in der geschlossenen «?»-Zeile.
- «Ab heute» (späte Anmeldung) zählt unter «Jetzt dran», nie als überfällig.
- `ItemMenu` bekommt `extra` für eine Zeile des Menüs, die kein Verb der App ist («Zu meinen Erinnerungen»).
- Keine neue Funktion im Katalog; `docs/app-stand.md` ergänzt den Satz bei «Rennen planen».

## Entscheide (eigene Datei `docs/decisions/papierkram-dringlichkeit.md`)
- 31.12.2026: Wahl b (nach Dringlichkeit).

## Stand im Plan (roadmap.md / vorhaben.md)
- Keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Rennen › Vorbereiten › Papierkram: «Jetzt dran», «Bald», «Später» mit Zahlen, oben «n von 8 erledigt».
2. Einen Haken setzen: das Papier wandert in «Erledigte zeigen (1)»; im ⋯ «Zu meinen Erinnerungen» legt es mit Datum in die To-dos.
