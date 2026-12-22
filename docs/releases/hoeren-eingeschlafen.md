# Eingeschlafen und Lesezeichen

22.12.2026 · Auftrag: Noah «hörbücher ausbauen», Idee 3, Antworten «Schlaf-Timer lief ab», «5 Minuten fest», «Knopf im Player, Liste im Buch», «Hörbücher und Podcasts», «Eine Zeile im Player» (Thread «Hören und Hörbücher ausbauen»)

## Was ist neu
- **Eingeschlafen:** Stoppt der Schlaf-Timer ein Hörbuch-Kapitel oder eine Podcast-Folge, geht es beim nächsten Abspielen 5 Minuten früher weiter.
- **Eine Zeile im Player** sagt es: «Du bist wohl eingeschlafen: weiter ab 23:10.» mit «Doch ab 28:10».
- **Lesezeichen:** ein Knopf in der Player-Karte behält die Stelle. Das Fenster «Buch» zeigt die Lesezeichen des Buchs, der Reiter Favoriten alle; ein Tipp spielt ab dort, ⋯ löscht mit Rückgängig.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Nur der Timer mit Minuten springt zurück, nicht «Ende der Folge».
- Der Hinweis bleibt eine Woche auf dem Gerät; Lesezeichen sind im Backup (höchstens 200).
- Selbsterklärend, nichts überladen, nichts schlechter: ein Knopf mehr in der Zeile mit Tempo und Schlaf-Timer; die Zeile erscheint nur nach dem Timer.

## Entscheide (eigene Datei `docs/decisions/hoeren-eingeschlafen.md`)
- 22.12.2026: Noahs fünf Antworten zu Idee 3.

## Stand im Plan (roadmap.md / vorhaben.md)
- Hörbücher: Seite, Ideen 1 bis 3 gebaut; als Nächstes die Fragen zu Idee 4 (mehr davon, passend zum Ort der Tour).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ein Hörbuch abspielen, Schlaf-Timer 5 Minuten: nach dem Stopp sagt der Player «Du bist wohl eingeschlafen: weiter ab …»; «Doch ab …» springt zur alten Stelle.
2. «Lesezeichen» tippen, dann das Fenster des Buchs öffnen: oben «Lesezeichen» mit Kapitel und Zeit; unter Favoriten steht es auch.
