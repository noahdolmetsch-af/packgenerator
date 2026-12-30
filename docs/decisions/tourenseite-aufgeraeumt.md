# Tourenvorschlag-Seite aufgeräumt

29.12.2026 · Auftrag: Noah «alle befunde lösen. und auch vorschläge machen für Worth thinking about» (Thread «Tourenvorschlag-Seite mit impeccable testen», Bericht `notes/impeccable-vorschlag-sm450-2026-12-29/bericht.md`)

- Alle acht Funde und die Kleinigkeiten des Impeccable-Tests werden gebaut. Die drei Fragen unter «Worth thinking about» (ein Satz als erste Antwort, Urteil für den gewählten Tag, Breite am Laptop) werden NICHT gebaut, sie gehen als a/b/c/d-Fragen an Noah (Regel 3).
- Die Warnung steht einmal: als erste (rote) Zeile in «Passt die Tour zu mir?». Der rote Kasten kommt nur noch, wenn Noah die Zeile unter «Zeilen wählen» abgeschaltet hat oder die Route eine eigene ist. Behalten wurde Noahs Reihenfolge Zahlen, Passt zu mir, Einkehr (07.12.2026 und 21.12.2026); das Höhenprofil rückt deshalb nicht nach oben, stattdessen steht ein kleines Profil in der Zahlenkarte (Tipp öffnet das grosse).
- Die Kartengrund-Chips sind weg, der Ebenen-Knopf der Karte macht dasselbe. Die Karte ist am Handy 300 statt 420 px hoch.
- Am Handy: «Auf die Merkliste» neben «Als Tour planen», alles andere hinter «…» (`MoreActions`); der Satz «Als Nächstes» entfällt dort.
- Offen, als Frage: die «Weiter zu»-Zeile am Laptop ist breiter als der Inhalt (gemeinsamer Baustein, nicht angefasst).

## Nachtrag: die drei Fragen «Worth thinking about» (Noah «1a 2a 3a» 29.12.2026 22:09)
- 1a: Unter dem Titel steht ein Satz (Art der Tour, Zeit im eigenen Tempo, das Eine, was dagegen spricht, sonst «passt zu deinen Fahrten»; `src/lib/vorschlaege/ein-satz.js`).
- 2a: Die Seite beurteilt die Tour für einen Tag: den Wunschtag aus dem Chip «Wetter?», sonst den Tag des besten Starts, sonst heute. Freie Zeit, Wetter und der Satz folgen diesem Tag, die Form ist nur für heute bekannt und fehlt an einem anderen Tag; die Karte sagt «Beurteilt für …». Verworfen: nur die freie Zeit nach dem Tag richten (b).
- 3a: Am Computer ab 1000 px zwei Spalten (links Karte, rechts Zahlen und «Passt die Tour zu mir?»), die Seite ist bei einer geöffneten Tour so breit wie der Inhalt (1440 px Grenze); darunter stehen die Karten in voller Breite. Die Karte links bleibt beim Scrollen stehen. Die «Weiter zu»-Zeile bleibt unverändert (gemeinsamer Baustein).
