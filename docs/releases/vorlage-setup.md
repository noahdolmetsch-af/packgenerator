# Taschen-Setup und Vorlage sind eine Sache (Packvorlagen auffindbar, Schritt 7)

Auftrag: Noah 19.12.2026 Karte «Ja, so umsetzen» (Schritt 6 im Vorschlag, Daten) und «ja» 20.12.2026, Thread «Packvorlagen einfach auffindbar machen».

## Was ist neu
- In der Vorlage unter «Velo und Taschen» steht nach dem Velo die Wahl «Taschen-Setup» mit den Setups des Velos (dieselben wie unter Mein Setup) und ein Link «Zu Mein Setup ›». Die Zeile im Rahmen zeigt «Velo · Setup · n Taschen».
- Die Vorlage zeigt auf das Setup: Ändert man es unter Mein Setup, zieht die Vorlage mit. Eine Tour aus der Vorlage startet auf diesem Velo mit diesem Setup (Taschen, Plätze, `setupId`).
- Mein Setup zeigt bei jedem Taschen-Setup «In Vorlagen:» mit Links zu den Vorlagen, die es nutzen.
- Passen die Taschen einer Vorlage zu keinem Setup, steht «Eigene Taschen dieser Vorlage», bis man ein Setup wählt.

## Was fällt weg oder rutscht tiefer
- nichts. Keine Daten werden auf einen Schlag umgeschrieben; eine Vorlage speichert `setupId` erst, wenn man ein Setup antippt.

## Selbst entschieden
- Selbsterklärend-Prüfung: die Wahl steht dort, wo man die Taschen der Vorlage sieht, mit einem Satz, was sie bewirkt; unter Mein Setup eine ruhige Zeile pro Setup; nichts steht über dem Inhalt.
- Lazy statt Migration: die Verbindung ergibt sich beim Lesen (gleiche Taschen = dieses Setup), damit nichts verloren gehen kann.
- Backup-Kopie (lokal): 15 Vorlagen × 4 Velos = 60 Tour-Starts, alle gleich wie vorher; die eine Vorlage mit Velo zeigt auf «Standard».

## Entscheide (eigene Datei `docs/decisions/vorlage-setup.md`)
- 19.12.2026 «Ja, so umsetzen»; 20.12.2026 «ja».

## Stand im Plan (roadmap.md / vorhaben.md)
- Damit ist der Vorschlag «Vorlagen: Klicktest mit deinen Daten und ein roter Faden» ganz umgesetzt.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine Vorlage mit Velo öffnen › «Velo und Taschen»: unter «Taschen-Setup» ist ein Setup gewählt.
2. Velos › Mein Setup: beim Setup «In Vorlagen:» mit der Vorlage, Tipp öffnet sie.
