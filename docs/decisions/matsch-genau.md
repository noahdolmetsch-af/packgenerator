# Matsch genau sagen bei den Tourenvorschlägen

- 12.12.2026 (Noah «1-5a» auf die fünf Ausbau-Ideen, Idee 2 «Matsch genau sagen»): Nach Regen nennt die Wetterzeile der Tour die rutschigen Kilometer Singletrail.
- Selbst entschieden: Gerechnet wird aus `single` (Anteil Singletrail der Tour in Prozent) mal `km` (`slipperyKm` in `src/lib/vorschlaege/wetter.js`), gerundet. Die Schwelle (5 mm in zwei Tagen) und die Ampel bleiben wie vorher; nur der Satz wird genauer. Kein neuer Datenstrom, keine Speicherung. Bei einer technischen Tour ohne messbaren Singletrail-Anteil bleibt der alte Satz. Eine gut fahrbare Tour nennt die Kilometer nur ab 2 km, sonst wäre der Hinweis Lärm.
