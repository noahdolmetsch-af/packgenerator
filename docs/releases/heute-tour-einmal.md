# Eine laufende Tour steht nur einmal auf Heute

PR #2229 · 08.12.2026 · Auftrag: Noah «3a» (impeccable-Test Heute; Thread «Heute «Diese Woche» gleich zählen»)

## Was ist neu
- Eine laufende oder anstehende Tour stand bis zu viermal auf Heute (Meine Tour, Jetzt dran, «Heute laut Plan», «Morgen:»). Jetzt nennt nur «Meine Tour» sie. «Diese Woche» zeigt eine Zeile «1 Tour heute · 1 Tour morgen ›» mit Link zu Touren; «Jetzt dran» sagt bei einer zweiten Tour am selben Tag «Noch 1 Tour heute.» mit dem Link zu ihrem Schritt (bei mehreren «Touren öffnen»).
- «Heute fahren» und «Was ziehe ich an?» standen zweimal (Begrüssung und Favoriten). Die Favoriten auf Heute zeigen sie nicht mehr, solange die Begrüssung sie hat. In der Seite Favoriten und unter «Alle» bleiben sie.
- Wächter: `tests/e2e/tour-nur-einmal-heute.spec.js`; angepasst: `tests/e2e/woche-planen.spec.js` (Morgen-Zeile).

## Was fällt weg oder rutscht tiefer
- Der Name der Tour in «Heute laut Plan» und in «Morgen:» und die Zeile «Auch heute: <Tour>» in «Jetzt dran» (bei «Meine Tour» auf Heute). Alles Genannte steht in «Meine Tour» bzw. hinter dem Link.

## Selbst entschieden
- Die Regel gilt nur, solange die Karte «Meine Tour» auf Heute steht; ohne sie bleibt alles wie bisher.
- «Heute fahren» fällt bei den Favoriten nur weg, wenn der Chip der Begrüssung an ist; wer den Chip ausschaltet, behält den Favoriten.
- Nicht in diesem PR: «Abschnitte»-Knopf, «Für morgen», Reihenfolge «Heute abhaken» (andere Antworten von Noah, anderer Besitzer).

## Entscheide (eigene Datei `docs/decisions/heute-tour-einmal.md`)
- 08.12.2026: Tour nur einmal auf Heute (Noah «3a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Keine Änderung. Dient «Klarheit».

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute mit einer laufenden Tour: «Diese Woche» nennt die Tour nicht, zeigt «1 Tour heute ›».
2. Favoriten unter «Heute abhaken»: kein «Heute fahren» und kein «Was ziehe ich an?» mehr; beides steht unter der Begrüssung.
