# Hören: Podcast-Folgen zu deinen Themen

Auftrag: Noah «1a und b später 2a 3a» (05.12.2026), «1b 3a 4a 5b» (Runde 2), «andere Vorschläge laden», «und auch andere Themen», «1 ok 2 sendungen vorschlagen 3 heute auch» (Thread «Podcast-Bibliothek»).

## Was ist neu
- Neuer Ort Ich › Hören (`#/hoeren`): frische Podcast-Folgen zu den Themen der App (Bikepacking und Rennen, Training, Erholung und Schlaf, Meditation, Skitouren, Tennis, Kochen, Inspiration draussen).
- Jedes Thema hat Suchwörter, eine Sprache (Deutsch, Englisch, beide) und eine Liste von Wörtern zum Weglassen; eigene Sendungen kommen zusätzlich dazu. Filter: mindestens 5 Minuten, Genre-Liste des Themas, nicht älter als 4 Monate (bei wenig Neuem bis zu einem Jahr), doppelte Folgen nur einmal, höchstens 2 pro Sendung.
- «Anhören» öffnet die Folge in der Podcast-App (Link, kein eigener Server). Folgen lassen sich für später merken, als gehört markieren oder ausblenden, jeweils mit Rückgängig.
- «Andere Vorschläge» unter jedem Thema zeigt die nächsten Folgen und fragt bei Bedarf das Verzeichnis nach mehr (bis 100 Treffer pro Suchwort). Im Fenster «Themen und Sendungen»: Themen anlegen, umbenennen, löschen; 21 weitere Themen zum Hinzufügen («Andere Themen»); «Sendungen vorschlagen» pro Thema.
- Auf Heute eine ruhige Zeile «Heute hören» weiter unten (Ordnung 86), abwählbar, mit «Mehr», «Andere» und «Heute nicht». Sie nimmt den Erholungswert (tief oder leichter Tag: etwas Ruhiges bis 45 Minuten; fit: Inspiration draussen), eine nahe Tour (Rennen und Touren) und den Abend (Runterkommen).
- Keine Cover (Noah «4a»).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Quelle: Apples kostenloses Podcast-Verzeichnis (iTunes Search und Lookup), ohne Konto, ohne Schlüssel; gesendet werden nur Suchwörter oder Sendungsnummern. Die Antworten liegen für 6 Stunden in `db.meta` (nicht im Backup, kein neues Dexie-Schema) und dienen offline als Rückfall. Die Einstellung `hoeren` (Themen, Markierungen) liegt im Backup.
- Die Suche findet manchmal Unpassendes (Erholung → Golf). Darum die Filter und die Weglassen-Liste; Sprache wird aus den Wörtern erraten und lässt im Zweifel durch.
- Von Heute aus geht nichts nach aussen, bevor du Hören einmal geöffnet hast: die Zeile fragt Apples Verzeichnis erst, wenn schon eine gespeicherte Antwort da ist (der Assistent-Test «nichts geht raus» ist deshalb unverändert grün; Apples Verzeichnis steht nicht in `PUBLIC_DATA`).
- Das Abspielen in der App und offline kommt später (braucht einen kleinen Vermittler in `api/`; Noah «1a und b später»).
- Fertig-Regel: Seite (`f.hoeren` in `features.js`), Absprung (Zeile auf Ich und die Zeile auf Heute), «Gut zu wissen» (`wissen/planen.js`), leere Ansicht (Hinweis und Knopf), Folgeschritt («Andere Vorschläge», «Themen und Sendungen»), Zeile in `docs/app-stand.md`. Kein «Passt hier»-Ort, weil Ich und Heute selbst auf die Seite führen.
- Neben dem bestehenden «Hörtipp» (`f.listentip`, ein Link pro Tourenart) bleibt Hören eigenständig; der Hörtipp wurde nicht verändert.
- Neue Gruppenart? Nein: Themen sind benennbar und löschbar (mit Rückgängig); sie enthalten nur Wörter und Sendungsnummern, kein Inhalt geht verloren.

## Entscheide (eigene Datei `docs/decisions/hoeren.md`)
- 05.12.2026: Hören mit Suchwörtern, Filtern und Erholungswert; Abspielen per Link (Verweis).

## Stand im Plan (roadmap.md / vorhaben.md)
- Podcast-Bibliothek: Schritt 1 (Link in die Podcast-App) fertig; Abspielen in der App und offline folgt später; Lernen aus «Gehört» und «Merken» folgt.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Hören öffnen: die Themen zeigen je 3 Folgen; «Anhören» öffnet die Folge in der Podcast-App.
2. Unter einem Thema «Andere Vorschläge» tippen: andere Folgen erscheinen.
3. «Themen und Sendungen»: Suchwörter, Sprache oder «Weglassen» ändern; Thema hinzufügen; «Sendungen vorschlagen».
4. Auf Heute die Zeile «Heute hören» suchen; «Andere» und «Heute nicht» probieren.
