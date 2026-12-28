# Kursblick: Gebühren der Käufe aus dem Nettobetrag der Bank

Auftrag: Noah «A» (27.12.2026), Entscheid in `docs/decisions/kursblick-gebuehr-netto.md`. Baut auf `docs/releases/kursblick-bank.md` auf.

## Was ist neu
- **Gebühren aus dem Nettobetrag** (`bank.js`: `gebuehrenAusNetto`, `betragEin`; `ListeSheet.svelte`; `Portfolio.svelte`): beim Einlesen von Bank-Zeilen liest Kursblick den Nettobetrag und die «Zahlung»-Zeilen, rechnet alle Gebühren aus und trägt sie bei den Käufen ein. Das Feld «Nettobetrag deiner Bank (freiwillig)» erlaubt, ihn selbst zu schreiben. Eine Zeile im Fenster sagt, wie hoch die Gebühren zusammen sind.

## Was fällt weg oder rutscht tiefer
- nichts. Ohne Nettobetrag liest «Liste einlesen» wie bisher ohne Gebühren ein.

## Selbst entschieden
- **Selbsterklärend, nicht überladen:** ein freiwilliges Feld und eine Zeile im bestehenden Fenster; nichts neu auf einer Seite.
- Verteilung nach dem, was jeder Auftrag nach Gebührentabelle und Stempelsteuer kosten würde (sonst nach Wert), damit der Fixbetrag je Auftrag und die Stempelsteuer richtig auf die Käufe fallen.
- Grenze 5 % als Plausibilitätsprüfung: darüber wird nicht eingetragen.
- Fertig-Regel: Absprung ist «Liste einlesen» (besteht); die Zeile im Fenster ist der leere Zustand («Ohne ihn werden die Käufe ohne Gebühren eingelesen»); Zeile in `docs/app-stand.md` ergänzt.

## Entscheide
- 27.12.2026: Noah «A» (`docs/decisions/kursblick-gebuehr-netto.md`).

## Backup
- Keine neue Einstellung. Die Gebühr steht im Feld `gebuehr` der Journal-Einträge, das es schon gibt.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Kursblick › Meine Anlagen › Depot › «Liste einlesen»: Transaktionen samt Nettobetrag darüber einfügen; eine Zeile nennt die Gebühren zusammen.
2. Nach dem Einlesen zeigt «Echter Gewinn» die Gebühren der Käufe als eingetragen (nicht «geschätzt»).
