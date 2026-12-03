# Kurze Prüfung bei reinen News-Bildern

03.12.2026 · Auftrag: Noah «a» 03.12.2026 06:53 (Thread «Regeln und Anweisungen auf neuen Stand bringen»; der Koordinator bat um den Eintrag in Block 7)

- Vorschlag und Antwort «a»: «Reine Bilder für «Was ist neu» lösen die lange Prüfung nicht mehr aus. Am Code wird nichts weniger geprüft.» Den Wortlaut kenne ich aus der Nachricht, die Noahs Antwort begleitete.
- Ein PR, der **nur** Bilder für «Was ist neu» ändert (`public/news`, Regel «Bilder in «Was ist neu»» in Block 5, `docs/decisions/update-bilder-pflicht.md`), löst die lange Prüfung nicht mehr aus.
- Sobald ein PR auch nur eine Code-Datei ändert, gilt die Prüf-Auswahl wie bisher (`scripts/ci-scope.mjs`).
- Die Umsetzung in der Auswahl gehört zum Thread «Tests schneller machen»; dieser Eintrag hält nur die Regel fest.
