# Frag deine Daten, Gemini mit Haken

PR (Nummer folgt) · 10.12.2026 · Auftrag: Noah «1 alle 4 ideen jetzt, 4a» und «mit gemini», «b» (Thread «KI-Ideen: Umsetzung prüfen»), Idee 1

## Was ist neu
- Die Frage-Zeile (Suche und Assistent, «Frag die App») beantwortet feste Fragen zu deinen Zahlen selbst: «Wie viele Stunden habe ich diese Woche trainiert?» (mit der Vorwoche), «Wie habe ich geschlafen?», «Wie ist mein Ruhepuls?», «Wie ist meine HFV?» (letzte 7 Tage gegen die 4 Wochen davor). Gratis, auf dem Gerät, dieselbe Zahl wie auf Heute und im Wochenrückblick.
- «Frag Gemini» hat den Haken «Meine Zahlen mitschicken (du siehst vorher alles)», jedes Mal aus. Mit Haken zeigt die Seite den ganzen Text, der an Google geht, mit dem Hinweis zum Gratis-Tarif, und schickt erst nach «An Gemini senden».

## Was fällt weg oder rutscht tiefer
- nichts. Ohne Haken geht wie bisher nur die Frage (und das Foto) hinaus.

## Selbst entschieden
- Selbsterklärend, nicht überladen, nichts schlechter: eine Zeile mit Haken unter den Knöpfen von «Frag Gemini», sonst keine neue Fläche; die Antworten erscheinen in der bestehenden Antwortkarte.
- Die Zahlenliste ist enger als die Freigabekarte: nur Stunden pro Woche, Schlaf, Ruhepuls und HFV; keine Zahl pro Sportart (die bräuchte Namen).
- Ist keine Zahl da, sagt die Seite es und setzt den Haken zurück; ist der Text zu lang, wird nichts abgeschnitten, «Senden» ist gesperrt.
- Fertig-Regel: keine neue Seite, deshalb keine neue Funktion in `features.js`; `docs/app-stand.md` ist ergänzt.

## Entscheide (eigene Datei `docs/decisions/ki-frag-daten.md`)
- 10.12.2026: 4a feste Fragen in der App; Gemini nur mit Haken und Vorschau (Noah «b»).

## Stand im Plan (roadmap.md / vorhaben.md)
- KI-Ideen: 1 und Gemini-mit-Haken gebaut (PR 2); Idee 4 (Wochenbrief) läuft ausserhalb der App.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Suchfeld oder «Frag die App»: «Wie viele Stunden habe ich diese Woche trainiert?» tippen: die Antwort nennt die Stunden bis heute und die Vorwoche; «Woche öffnen» führt zur Wochenansicht.
2. «Wie habe ich geschlafen?»: Schnitt der letzten 7 Tage gegen die 4 Wochen davor (ohne Fitbit-Daten steht «Verbindungen öffnen» da).
3. «Frag Gemini»: Frage schreiben, Haken «Meine Zahlen mitschicken» setzen, «Frag Gemini»: es erscheint «Das geht an Google, genau dies:» mit deiner Frage und den Zahlen. «Nicht senden» schickt nichts. Erst «An Gemini senden» schickt; danach ist der Haken wieder aus.
