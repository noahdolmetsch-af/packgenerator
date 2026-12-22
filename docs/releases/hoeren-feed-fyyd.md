# Podcasts: ältere Folgen aus dem Feed und Sendungen von fyyd

21.12.2026 · Auftrag: Noah «bei hören: in allen bereichen … noch mehr episoden, folgen, etc laden können und noch mehr quellen», Karten «Dazu alle Folgen per RSS» und «Dazu fyyd (deutsch)»; Paket B von fünf (Thread «Hören und Hörbücher ausbauen»)

## Was ist neu
- **Ältere Folgen:** Im Fenster einer Sendung steht am Ende «Ältere Folgen laden». Der eigene Server liest dann den Feed der Sendung und bringt alle Folgen, die Apple nicht mehr listet (bis 1000). Doppelte (gleiche Klangdatei oder gleicher Titel) kommen nicht zweimal.
- **fyyd:** Die Suche über alle Podcasts zeigt nach Apples Sendungen auch die aus fyyd.de, einem freien deutschen Verzeichnis, klein mit «fyyd» markiert. Ihr Fenster lädt die Folgen seitenweise (50 pro Tipp).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur die Nummer der Sendung geht an den Server; die Adresse des Feeds holt der Server selbst bei Apple. So kann niemand dem Server eine fremde Adresse unterschieben. Adressen von Geräten in einem inneren Netz (localhost, IP-Zahlen) liest er nie.
- Ein Feed wird höchstens bis 15 MB gelesen, höchstens 1000 Folgen. Antworten bleiben 6 Stunden im Cache von Vercel; Tagesgrenzen `feed` 300 und `fyyd` 400 halten den Server gratis.
- Sendungen von fyyd haben keinen Stern: Die Favoriten-Sendungen fragt die App bei Apple nach neuen Folgen, das geht mit fyyd-Nummern nicht. Folgen daraus lassen sich trotzdem abspielen, merken und aufs Handy laden.
- Fällt fyyd aus, sucht die Suche wie bisher nur bei Apple.
- Selbsterklärend, nichts überladen, nichts schlechter: der Knopf steht erst am Ende der Liste, fyyd-Sendungen stehen unter Apples.

## Daten
- Kein neues Feld, keine Datenbank-Änderung, nichts im Backup ändert sich. Geprüft mit der Kopie eines Backups: Zeilen pro Tabelle vorher und nachher gleich.

## Entscheide (eigene Datei `docs/decisions/hoeren-feed-fyyd.md`)
- 21.12.2026: Noahs Karten «Dazu alle Folgen per RSS» und «Dazu fyyd (deutsch)».

## Stand im Plan (roadmap.md / vorhaben.md)
- Hören: A und B gebaut; danach C (Radio), D (Videos), E (Hörbücher-Quellen).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Hören › Podcasts: oben eine Sendung suchen, die es lange gibt (zum Beispiel «Echo der Zeit»), antippen, ganz nach unten: «Ältere Folgen laden» bringt ältere Folgen.
2. Oben «Velo» suchen: unter Apples Sendungen stehen welche mit «fyyd»; eine antippen: ihre Folgen erscheinen, «Mehr laden» bringt weitere.
