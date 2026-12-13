# Reparatur: Neuigkeit zu «Fragen bearbeiten» ohne das Wort «anlegen»

PR folgt · 13.12.2026 · Auftrag: Bündler/Koordinator «Reparatur vorrangig (main rot)», Thread «Wi gaht's + Datenanalyse»

## Was ist neu
- Der Bausteine-Wächter (`tests/e2e/bausteine-waechter.spec.js`) meldete auf `#/me/news` einen neuen Fund «Knopfwort»: der Text der Neuigkeit zu «Fragen bearbeiten» (PR 2332) enthielt «anlegen», und eine Neuigkeit ist ein Knopf. Der Text sagt jetzt «schreiben» und nennt den echten Knopf «Neue eigene Frage». Nichts anderes ändert sich.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Selbsterklärend, nicht überladen, nichts schlechter: nur drei Wörter in einem Neuigkeits-Text; der Wächter bleibt unverändert, es kommt kein Eintrag in eine `*_OFFEN`-Liste.
- Kein neues Bild nötig (Text einer Neuigkeit).

## Entscheide (eigene Datei)
- Keine neue Entscheidung.

## Stand im Plan (roadmap.md / vorhaben.md)
- Keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. «Ich › Neuigkeiten» öffnen: die Neuigkeit «Ändere deine Fragen direkt auf der Morgenseite» sagt «eine eigene Frage schreiben».
2. Morgenseite › «Bearbeiten»: der Knopf heisst weiter «Neue eigene Frage».
