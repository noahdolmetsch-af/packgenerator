# Rennsetups: einfügen, vergleichen, dein Rennen

PR (nach dem Öffnen eintragen) · 01.01.2027 · Auftrag: Noah «1a 2a 3a 4a» (Thread «Bikepacking-Setups und beste Ausrüstung sammeln», Paket 2)

## Was ist neu
- **Liste einfügen:** auf einer Rennsetup-Karte eine ganze Liste einfügen, ein Teil pro Zeile. Eine Zeile mit «:» am Ende ist die Tasche der Zeilen darunter, das Gewicht steht als «240 g» oder «1,2 kg» in der Zeile. Das Fenster zeigt vorher, was es erkannt hat, und nimmt alles in einem Schritt (ein Rückgängig).
- **Vergleichen:** ab zwei Setups mit Teilen ein Knopf im Kopf der Seite. Zwei Setups nebeneinander: Gesamtgewicht, Gewicht je Bereich, «Nur in …», wie viele Teile in beiden sind.
- **Für mein Rennen:** auf der Karte wählst du eines deiner kommenden Rennen. Auf der Seite dieses Rennens steht dann eine ruhige Zeile «Setup «x»: du hast 9 von 12 Teilen, 3 fehlen» mit Weg zum Setup. Ohne verbundenes Setup erscheint dort nichts.
- **Summe des Fehlenden:** am Ende von Bestes Material «Auf deiner Wunschliste: 3 Teile, CHF 449,50» mit der Summe je Bereich. Ein Teil ohne Preis wird als «ohne Preis» gezählt, nie geschätzt.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Die Rennseite bekommt keinen neuen Block: nur eine Zeile, und nur wenn ein Setup verbunden ist (Content first).
- Verglichen wird je Bereich von Bestes Material, weil die Taschen von Video zu Video anders heissen; gleiche Teile erkennt die App am Namen.
- Die Verbindung zum Rennen ist ein neues Feld `tripId` am Setup (kein zweiter Speicher); wird das Rennen gelöscht, verschwindet die Zeile, das Setup bleibt.
- Selbsterklärend: keine neue Hilfe über dem Inhalt; die Schritte stehen im Handbuch der Funktion, ein Satz in der Funktionsbeschreibung.

## Entscheide (eigene Datei `docs/decisions/rennsetups-mehr.md`)
- 01.01.2027: Noah «1a 2a 3a 4a».

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts zu ändern.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Rennsetups › Karte öffnen › «Liste einfügen»: drei Zeilen mit einer Tasche als Überschrift einfügen, das Fenster nennt die Zahl der Teile, «Hinzufügen» nimmt sie auf, «Rückgängig» entfernt alle zusammen.
2. Zwei Setups mit Teilen: «Vergleichen» zeigt das Gewicht je Bereich.
3. Auf der Karte unter «Für mein Rennen» ein Rennen wählen, dann das Rennen unter «Rennen detailliert planen» öffnen: die Zeile zum Setup steht unter dem Packen von A bis Z.
4. Bestes Material: ein Teil mit Preis auf «Will ich» stellen: unten steht die Summe.
