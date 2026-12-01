# Zwei Tests hängen nicht mehr an der Jahreszeit (Neue Tour: Licht; Touren: Reihenfolge der Reiter)

PR #1952 · 01.12.2026 · Auftrag: Meldung des Bündlers (v0550.spec.js:202 rot auf reinem main nach Mitternacht Zürich)

## Was ist neu
- Nichts Sichtbares geändert, nur der Test `tests/e2e/v0550.spec.js` (Neue Tour: Biwak + Zelt, Licht im Dunkeln, Rennen).
- Ursache: Es war keine Tageszeit, sondern die Jahreszeit. Die feste Uhr der Tests steht auf dem Monat des echten Tages; mit dem Monatswechsel am 1. Dezember geht die Sonne dort um etwa 08:00 auf. Eine Tour «4 Stunden ab 08:00» fällt dann in die 30 Minuten «Licht früh am Morgen» (`darkBuffer`), und die Stirnlampe kam von selbst in die Liste (der Test erwartet in diesem Fall keine). Der Test wäre bis etwa Februar rot geblieben.
- Behebung: Der Test wählt als Startdatum den nächsten 17. Juni (`summer()`), an dem es in jeder Jahreszeit sicher hell ist; «14 Stunden am Tag» geht dann auch im Sommer ins Dunkle. Kein Warten, keine gelockerte Prüfung.
- Geprüft im Dezember-Stand: `v0550` am Handy und am Computer grün, dazu 52 weitere Tests mit Licht, Dämmerung und Nacht am Handy grün (dayride, licht, nachtfahrt, nachtlicht, bausteinemehr, context, regeln, ankunft, generalprobe, paket-h, hg1, einzeln-material, lastshop, listen, setup-rig, naechste-stunden, nacht-push). Tests mit festem Datum ohne feste Uhr: keine gefunden (Suche nach «2026-11-» ohne Uhr).
- Zweiter Test, gleiche Ursache: `tests/anpassen.test.js` («without a choice a place opens as before») las die echte Uhr. `seasonTabs` in `src/lib/nav.js` rückt «Skitouren» von Dezember bis April unter die ersten vier Reiter von Touren; der Test erwartete die Sommer-Reihenfolge. Seit 1. Dezember war er rot auf main und in der Prüfung jedes Pull Requests (build). Jetzt setzt der Test die Uhr (nur `Date`) auf den 15. Juli 2026. Alle 11'836 Unit-Tests laufen im Dezember grün.
- `docs/wackelliste.md`: zwei neue Zeilen, Stand «stabil».

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Sommertag im Test statt die feste Uhr der ganzen Testwelt zu ändern: die Uhr gilt für hunderte Tests, die Änderung wäre viel grösser.
- Die Reparatur von `anpassen.test.js` liegt in diesem Pull Request, weil dessen Prüfung (build) sonst an derselben roten Stelle hängt und beides dieselbe Ursache hat (Jahreszeit); sonst stehen Test-Reparaturen einzeln.
- Kein Neuigkeiten-Eintrag und keine Entscheidungsdatei: keine neue Regel.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
