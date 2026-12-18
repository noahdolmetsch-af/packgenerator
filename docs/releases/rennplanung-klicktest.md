# Rennplanung: leichter zurechtfinden

PR (Nummer nach dem Öffnen) · 18.12.2026 · Auftrag: Noah «1-5a» (Thread «Rennplanung online als Nutzer durchklicken»)

## Was ist neu
- Ein Rennen öffnet auf dem ersten Reiter «Bereit?» (früher «Planung»). Der frühere Reiter «Plan» heisst «Zeitplan».
- Die Reiterleiste eines Rennens scrollt den offenen Reiter in die Mitte und blendet die Seite aus, hinter der noch Reiter warten (am Handy waren 6 von 10 unsichtbar).
- Im Fenster eines Punktes hakt der Hauptknopf «Erledigt» den Punkt ab (mit Rückgängig); vorher schloss «Fertig» nur das Fenster.
- Ein Punkt ohne Stand nennt den nächsten Schritt statt «Noch nichts»; ein selbst abgehakter Punkt sagt «Von dir abgehakt»; «Anmeldung» nennt den Tag aus dem Papierkram.
- «Dorthin gehen» öffnet beim Rennen-Check das Blatt oder die Karte des Punktes und lässt sie aufleuchten.
- «Von anderem Rennen übernehmen» und «Stand merken» stehen als zwei ruhige Chips in einer Reihe.

## Was fällt weg oder rutscht tiefer
- nichts (die Adresse `#/race/<id>/plan` und alle Daten bleiben; nur die Namen der zwei Reiter und der Reiter, auf dem ein Rennen öffnet, ändern sich)

## Selbst entschieden
- Selbsterklärend, nichts überladen, nichts schlechter: Die Seite hat nicht mehr Teile als vorher; sie sagt in jeder offenen Zeile, was zu tun ist; die Reiter sind sichtbar.
- Wächter-Tests angepasst, nicht gelockert: Das Fenster schloss vorher mit «Fertig», jetzt mit ✕; das Rennen öffnet auf dem ersten Reiter.
- Die Funde 7, 8 und 9 (Muster-Kasten, Spalten am Laptop, leere Rennen-Seite) folgen als zweiter Schritt, siehe `docs/decisions/rennplanung-klicktest.md`.

## Entscheide (eigene Datei `docs/decisions/rennplanung-klicktest.md`)
- 18.12.2026: Standard-Reiter, Namen «Bereit?» und «Zeitplan», Knopf «Erledigt», Sprung zum Blatt (Noah «1-5a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts geändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Rennen › Muster-Rennen: öffnet auf «Bereit?»; am Handy blendet die Reiterleiste rechts aus.
2. «Vorbereiten» antippen, dann wieder «Bereit?»: der offene Reiter steht in der Mitte der Leiste.
3. «Taschen» antippen, dann «Erledigt»: abgehakt, Meldung mit «Rückgängig».
4. «Hygiene» antippen, «Dorthin gehen»: der Rennen-Check öffnet auf «3 Grundliste».
