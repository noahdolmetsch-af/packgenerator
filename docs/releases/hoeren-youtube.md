# Hören: Videos einfach suchen, schauen, behalten

20.12.2026 · Auftrag: Noah «ja youtube schlüssel», «1a danach b … 3a», dann «videos mit youtube ist noch zu kompliziert für den nutzer» und die Antworten «1a 2b 3a 4b 5a» (Thread «Hören mit mehr kostenlosen Inhalten ausbauen»)

## Was ist neu
- **Reiter Videos neu:** ein Feld sucht bei YouTube, hier in der App; die Treffer stehen als eigener Abschnitt zuoberst (✕ schliesst ihn). Ein eingefügter YouTube-Link kommt weiter unter «Meine Videos».
- **Ein Abschnitt pro Thema** (4b): «Für dich» (passend zur Tour und Tageszeit, wie der Hör-Tipp), dann die Themen von Hören und «Velopflege». Jeder Abschnitt zeigt vier Videos als Karten mit Bild (direkt von YouTube, 1a), Länge, Kanal und Tag; «Mehr Videos» zeigt die nächsten. Ein Tipp spielt das Video oben (eingebettet, erst nach dem Tipp), mit «Ganzer Bildschirm».
- **☆ behält** ein Video unter «Meine Videos» und im Reiter «Favoriten», ohne Link zu kopieren.
- **Video-Podcasts von Apple** (2b): zugeklappt am Ende des Reiters, fragen erst beim Öffnen.
- **An der Tour und bei der Velopflege:** eine zugeklappte Zeile «Videos: Tipps für …» (Karte «Bereit für heute?») und «Video: so geht’s, Bremsbeläge vorne» (unter «Jetzt fällig»); ein Tipp zeigt drei Videos, die gleich dort spielen; «Mehr in Hören ›».
- **Server** (`api/lake.js`): `?action=youtube&q=…` sucht mit Noahs Schlüssel aus Vercel (`YOUTUBE_API_KEY`, Tagesgrenze 80 Suchen, Antwort einen Tag im Cache) und gibt die Länge mit.

## Was fällt weg oder rutscht tiefer
- Im Reiter Videos: die Knöpfe «Auf YouTube suchen» (das Suchfeld tut das jetzt in der App) und das Feld «Name» beim Einfügen eines Links (umbenennen geht über ⋯). Die Video-Podcasts von Apple rutschen zugeklappt ans Ende, ihre eigene Suche fällt weg.

## Selbst entschieden
- Jeder Abschnitt fragt YouTube erst, wenn er in die Nähe des Bildschirms kommt (die ersten zwei sofort): eine Suche kostet 100 der 10 000 Gratis-Einheiten am Tag, so kostet die lange Seite nur, was man anschaut.
- Handy: Karten als Zeile mit kleinem Bild links, damit ein Abschnitt kurz bleibt; Computer: Raster mit grossem Bild.
- Ohne Schlüssel auf dem Server (503) steht statt aller Abschnitte ein einziger ruhiger Hinweis; ein Link spielt trotzdem.
- Velopflege: vorne und hinten teilen ein Suchwort (Bremsbeläge, Bremsscheibe, Laufrad), damit die Zeile auch bei «Bremsbeläge vorne» erscheint.
- Selbsterklärend, nichts überladen, nichts schlechter: ein Feld, Abschnitte mit Überschrift wie überall in der App, Meine Videos, Apple zugeklappt.

## Entscheide (eigene Datei `docs/decisions/hoeren-youtube.md`)
- 20.12.2026: «ja youtube schlüssel», «3a», «Videos einfacher» «1a 2b 3a 4b 5a».

## Stand im Plan (roadmap.md / vorhaben.md)
- Hören: danach «Als Nächstes» (eine Liste) und Ruhe-Klänge mit eigener Atemübung.

## Prüfschritte (nach dem Merge auf der echten Seite; Vercel «packgen» muss neu gebaut sein)
1. Ich › Hören › Videos: «Für dich» zeigt Videos mit Bild und Länge; nach unten scrollen, jedes Thema hat seinen Abschnitt.
2. «Kette ölen» ins Feld, «Suchen»: Abschnitt mit Videos dazu zuoberst. Auf ein Bild tippen: es spielt oben; «Ganzer Bildschirm».
3. ☆ bei einem Video: steht unter «Meine Videos» und im Reiter «Favoriten». Ganz unten «Video-Podcasts von Apple» aufklappen.
