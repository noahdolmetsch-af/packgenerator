# Zurück zeigt kurz, wo man war

06.12.2026 · Auftrag: Noah «1b 2a 3a» (Thread «Sichtbares Neuladen und Scroll-Sprünge beheben»)

## Was ist neu
- Nach «Zurück» leuchtet die Karte oder der Link, den du zuletzt geöffnet hattest, kurz auf. So findest du den Faden sofort wieder (`src/lib/nav/uimem.js`).
- Das Aufleuchten bewegt die Seite nicht und tippt nichts an.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- 2,4 Sekunden, der bekannte Ring der App (wie bei «Link auf den Abschnitt»); bei «weniger Bewegung» steht der Ring ruhig.
- Nur Links im Inhalt der Seite; Menüs, Fenster und die Leisten leuchten nicht.
- Selbstprüfung (Vision): erklärt sich selbst (der Ring zeigt, wo man war), nichts überladen (ein Ring, danach nichts), nichts schlechter (nichts wird bewegt oder verdeckt).
- Bilder: Handy 390 und Computer 1440, der leuchtende Teil umrahmt (im Projekt-Chat).

## Entscheide
- 06.12.2026: die zuletzt geöffnete Karte nach «Zurück» kurz hervorheben (`docs/decisions/zurueck-hervorheben.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte
1. Auf Ich eine Karte oder einen Link antippen, dann «Zurück»: der Link leuchtet kurz.
2. Einen neuen Link vorwärts öffnen: nichts leuchtet.
