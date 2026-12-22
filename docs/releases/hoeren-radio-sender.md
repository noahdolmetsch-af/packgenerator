# Radio: alle Sender mit Filtern und Sendungen nachhören

21.12.2026 · Auftrag: Noah «Paket C Radio: alle Sender mit Filtern + Sendungen nachhören» (Karte «Radio» «Alle + Sendungen nachhören»; Thread «Alle Radiosender mit Filtern hören»)

## Was ist neu
- **«Alle Sender»** im Reiter Radio: die ganze Liste des offenen Verzeichnisses radio-browser.info (nur sichere Streams), zuerst Schweizer Sender nach Beliebtheit.
- **Filter** für Land (Schweiz, Deutschland, Österreich, Liechtenstein, Frankreich, Italien, Grossbritannien, USA, alle), Sprache (Deutsch, Französisch, Italienisch, Englisch, Spanisch), Art (Pop, Rock, Nachrichten, Klassik, Jazz, Schlager, Volksmusik, für Kinder …) und Reihenfolge (beliebt, A–Z). Am Computer stehen sie in einer Spalte links, am Handy hinter der Zeile «Filter», die nennt, was gewählt ist.
- **«Mehr laden»**: je 24 Sender, bis das Verzeichnis keine weiteren hat.
- **Chips mit ×** für Suchwort und gewählte Filter, «Alle zeigen» setzt alles zurück. Ein Suchwort stellt die Liste direkt unter das Suchfeld.
- **«Sendungen nachhören»** unter «Sender für dich»: Sendungen von SRF (30), Deutschlandfunk (13), Deutschlandfunk Kultur (15) und Deutschlandfunk Nova (15) aus Apples Podcast-Verzeichnis, je Sender ein Chip, acht zuerst, «Alle … Sendungen zeigen». Ein Tipp öffnet das Sendungsfenster von Podcasts mit allen Folgen; sie spielen im selben Player, lassen sich aufs Handy laden, und der Stern macht die Sendung zur Lieblingssendung.

## Was fällt weg oder rutscht tiefer
- Der Block «Sender zu …» über Meine Sender wird zur Liste «Gefunden» (gleiche Stelle, gleiche Sender, jetzt mit Filtern und «Mehr laden»). Ohne Suchwort steht «Alle Sender» ganz unten, unter «Sender für dich».

## Selbst entschieden
- Schweiz vorgewählt, Sprache «alle»; 24 Sender pro Seite; feste Listen für Land und Art.
- Selbsterklärend, nichts überladen, nichts schlechter: Meine Sender und «Sender für dich» bleiben oben unverändert; die neue Liste kommt darunter und fragt das Verzeichnis erst beim Öffnen des Reiters Radio.
- Die Sendungs-Liste steht fest in der App (die Nummern kommen aus Apples Verzeichnis, gefunden vom Thread «Hörspiele und neue Hörbuch-Quellen» am 22.12.2026); gefragt wird das Verzeichnis erst, wenn eine Sendung aufgeht. Für ganze Sender (SRF 1, SRF 3 …) gibt es dort keine Feeds, nur einzelne Sendungen.

## Entscheide (eigene Datei `docs/decisions/hoeren-radio-sender.md`)
- 21.12.2026: Noah «Alle + Sendungen nachhören» (Karte Radio).

## Stand im Plan (roadmap.md / vorhaben.md)
- Hören: Paket C (Radio, beide Teile) gebaut; B (RSS und fyyd über Vercel), D (Videos), E (Hörbücher-Quellen) folgen in eigenen Threads.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Hören › Radio: ganz unten «Alle Sender» mit Schweizer Sendern, «Mehr laden» zeigt 24 weitere.
2. Am Handy die Zeile «Filter» öffnen, Deutschland und Jazz wählen: oben erscheinen zwei Chips, die Liste zeigt deutsche Jazz-Sender.
3. Oben «Radio 24» suchen: die Liste steht direkt unter dem Suchfeld; ein Chip mit × nimmt das Wort wieder weg; «Alle zeigen» setzt alles zurück.
4. Weiter unten bei «Sendungen nachhören» «Deutschlandfunk Kultur» wählen und eine Sendung tippen: das Fenster zeigt ihre Folgen, der Stern macht sie zur Lieblingssendung.
5. Bei einem Sender «Live hören» tippen: er spielt im Player; der Stern behält ihn unter «Meine Sender».
