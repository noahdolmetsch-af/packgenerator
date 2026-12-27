# Reparatur: Stern neben «Touren» und lange Namen in «Alle Aktivitäten»

27.12.2026 · Volle Prüfung 52154414821 (Handy): `pinmarks.spec.js:96` und Gesamttest `#/flow/alle` rot; Noahs Regel «Reparatur von main geht vor» (22.12. «a»)

- Der Stern neben dem Titel «Touren» fand keinen Platz, weil die Tippfläche des Links «5 Touren gefahren in 12 Monaten» (PR 2700) 1 bis 3 Pixel in seine Fläche ragt (in einer breiteren Systemschrift als Inter, wie auf dem Prüfrechner). `titleRowPin` (`src/lib/quick/pinmarks.js`) nahm dann den Platz über dem Titel, auf den Reitern. Jetzt gilt zuerst ein Platz ohne Buchstaben und ohne Tippfläche, dann einer, an dem der etwas kleinere Punkt nichts berührt, erst zuletzt der alte Notplatz.
- Der Test `pinmarks.spec.js` bleibt unverändert (auf dem Prüfrechner mit derselben Systemschrift 6 von 6 rot vorher, 12 von 12 grün nachher).
- `#/flow/alle` (PR 2678): Namen ohne Leerzeichen (`test_data_gtp_Ausfahrt 1`) brachen bei 320 px mitten im Wort. Der Name in der gemeinsamen Tabellenzeile (`src/lib/ui/DatenTabelle.svelte`, auch Meditationsprotokoll) bekommt `hyphens: auto` (die Prüfung lässt bewusste Silbentrennung zu, die Seite hat eine Sprache); die Testdaten bleiben unverändert.
