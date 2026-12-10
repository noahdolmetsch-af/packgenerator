# Keine Fotos auf Heute

PR folgt · 08.12.2026 · Auftrag: Noah «keine fotos»

## Was ist neu
- Heute zeigt kein Foto mehr oben; der flach zugeschnittene, am Handy und am Computer verschieden aussehende Streifen ist weg. Die Fotos bleiben im Fotoalbum (Ich › Fotoalbum) und im Rückblick der Tour.

## Was fällt weg oder rutscht tiefer
- Der Foto-Streifen auf Heute fällt weg; alles darunter rutscht nach oben.
- Die Schalter «Foto auf Heute» (im Fotoalbum und unter Ich › Was mir gut tut) und «Auf Heute zeigen» im Foto-Fenster fallen weg, ebenso das Etikett «nicht auf Heute».

## Selbst entschieden
- Die Daten bleiben unverändert (Felder `greet` und Einstellung `album` bleiben liegen, werden nicht mehr gelesen).
- Texte, die den Gruss mit Foto nannten (Funktionsliste, Handbuch, Tipp), sind angepasst.
- Fertig-Regel: Seite, Absprung, Inhalt, leerer Zustand, nächster Schritt entfallen (nichts Neues); Zeile in `docs/app-stand.md` angepasst.

## Entscheide (eigene Datei `docs/decisions/keine-fotos-heute.md`)
- 08.12.2026: Noah «keine fotos» (Option c).

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient Klarheit (Block 1); keine Änderung an `roadmap.md` oder `vorhaben.md`.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Öffne Heute: Oben steht kein Foto, der Gruss kommt zuerst.
2. Öffne Ich › Fotoalbum: Deine Fotos sind alle da; es gibt keinen Schalter «Foto auf Heute» mehr, auch nicht unter Ich › Was mir gut tut.
