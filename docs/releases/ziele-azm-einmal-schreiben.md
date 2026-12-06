# Ziele: Aktivzonenminuten des Jahres in einem Schritt eintragen

Auftrag: Reparatur des Handy-Tests «Jahr von Fitbit laden» (rot im Prüflauf von PR 2105, Koordinator 06.12.2026).

## Was ist neu
- Nichts Sichtbares geändert, nur: «Jahr von Fitbit laden» sammelt die Werte aller Zeitfenster und schreibt sie einmal am Ende (auch nach einem Abbruch). Vorher schrieb es nach jedem der rund zehn Fenster, und die Seite rechnete jedes Mal neu; auf einem langsamen Handy-Lauf war die Anzeige beim Prüfen noch nicht fertig («Noch 26:40 Std», «Noch 100:00 Std»).
- Der Test wartet jetzt bis zu 30 Sekunden auf den Zustand «nicht mehr so weit bekannt». Er ist nicht gelockert: dieselbe Aussage, nur mit Zeit für das Nachrechnen.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Ursache war Timing (viele Schreibvorgänge), kein Datenfehler: die Werte sind am Ende immer gleich und es wird weiterhin nur `azm` in Tage ohne diesen Wert geschrieben.

## Entscheide (für decisions)
- keine neuen.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
