# Widersprüche-Jagd Runde 6: zwei Zahlen stimmen überein

Noah 28.12.2026 «fortfahren mit anderen bereichen der app» (Thread «Widersprüche auf der ganzen Live-Seite finden und beheben»). 79 Adressen (Velos, Material, Packen, Auswerten, Check, Körper, Meditation) mit einem Backup bei Handy 390 und Laptop gelesen; keine Fehlerseiten, keine Browserfehler.

## Was ist neu
- **Fahrten-Buch:** Der Satz unter den km sagt jetzt «Die km sind die Summe der Fahrten und der Zähler-Einträge» und zählt die Zähler-Einträge (Anfangsstand und Änderungen am Zähler) mit (`ledgerCounts` in `src/lib/kmbook.js`, `readings`). Vorher hiess es «Summe der Fahrten», obwohl Zähler-Änderungen und der Anfangsstand km dazubrachten: Das Buch zeigte mehr km als der Jahresrückblick aus den Fahrten.
- **«Dein Normal» für Schlaf, Ruhepuls und HFV** auf Erholung und in der Werte-Karte (`widgetValues` in `src/lib/wohl.js`) ist jetzt wie in Check und Auswerten die Mitte der letzten 12 Monate (`normalOf`, `src/lib/health.js`). Vorher rechneten Erholung (30 Tage), Check und «Bereit für heute» (30 bis 40 Tage) mit einem kürzeren Zeitraum und zeigten andere Zahlen als Auswerten; Check sagte «letzte 12 Monate», las aber nur 30 Tage.

## Was fällt weg oder rutscht tiefer
- Der 30-Tage-Schnitt als «dein Normal» fällt weg.

## Selbst entschieden
- Beide Reparaturen sind klare Fehler und brauchten keine Frage; die Zähl-Frage Erholung (6 oder 5) geht als Frage an Noah.
- Selbsterklärend: keine neue Karte, nur genauere Wörter und dieselbe Zahl.

## Entscheide (eigene Datei `docs/decisions/widersprueche-jagd-6.md`)
- Reparatur ohne Frage; offene Frage zu Erholung.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge)
1. Velos › Pflege › dein Velo › Fahrten-Buch: Der Satz nennt Fahrten und Zähler-Einträge.
2. Training › Erholung und Check › Morgen zeigen für Schlaf, Ruhepuls, HFV dasselbe «Normal».
