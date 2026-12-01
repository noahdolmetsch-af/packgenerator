# Vergangene Updates besser dokumentieren: fünf Vorschläge, alle gebaut

Noah 30.11.2026 23:36 «vergangene updates noch besser dokumentieren. was können wir noch tun?», Antwort «1a 2a 3a 4a 5a» (23:38) auf fünf Vorschläge (Thread «Alle Releases mit Testanleitung auflisten»).

| Frage | Antwort | Folge |
|---|---|---|
| 1 Wochenrückblick | **a** jede Woche, drei Sätze «Das hat sich diese Woche geändert», oben in Was ist neu und im Wochenbrief | Paket C |
| 2 «Warum» pro Update | **a** Satz «Warum» und «Das hast du entschieden» (mit Datum), aufgeklappt, nie über dem Inhalt, für alle neuen Updates | Paket A, `news.mjs` liest Release- und Entscheid-Datei |
| 3 Bilder | **a** ab jetzt bei jedem sichtbaren Update ein Vorher/Nachher-Bild aus den Freigabe-Bildern | Paket B |
| 4 Geschichte | **a** `docs/geschichte.md` jede Woche fortschreiben, mit dem Wochenrückblick | Paket C |
| 5 «Das hat sich hier geändert» | **a** geschlossene Zeile im «?»-Fenster jeder Seite, die letzten drei Updates dieser Seite | Paket A |

Reihenfolge: A (sichtbar, hilft beim Testen am meisten), B, C. Jedes Paket ein eigener PR (Noah 29.11.: ein Thema = ein PR; hier drei Themen mit eigener Freigabe).

Paket A, Einzelheiten: «Warum» kommt aus den Dateien gleichen Namens: `docs/decisions/<name>.md` (erster Punkt der Entscheidung) und die Zeile «Auftrag» in `docs/releases/<name>.md` (Datum, Noahs Antwort, Thread); die Texte sind Noahs eigene Worte aus dem Projekt und gehen nicht durch `t()`. Die Zeile «Das hat sich hier geändert» zählt ein Update zu einer Seite, wenn eine seiner Zeilen dorthin führt (Adresse der «Zeig mir»-Zeile); ohne Treffer fehlt die Zeile.

Verworfen: «Warum» für Updates vor 27.10. (keine Entscheid- oder Release-Dateien in dieser Form); die Zeile «Das hat sich hier geändert» als Block oben auf der Seite (Inhalt zuerst).
