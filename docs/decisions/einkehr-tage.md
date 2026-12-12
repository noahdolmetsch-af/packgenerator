# Einkehr je Tag bei Touren über mehrere Tage

- 07.12.2026 (Noah «a»: Einkehr je Tag bei Mehrtages-Touren) und 12.12.2026 («1-5a», Idee 3).
- Selbst entschieden: Die Tage ergeben sich aus `tour.cuts` (den Kilometern, wo eine Etappe endet; `dayRanges`, `dayOfKm`, `reachInDay`, `gapsByDay` in `src/lib/vorschlaege/einkehr.js`). Ein Ort genau am Etappenende gehört noch zum Abend dieses Tages. Jeder Tag beginnt zur gleichen Uhrzeit wie der erste (ein Satz sagt es), weil die App den Start des zweiten Tages nicht kennt. «Zwei Arten, sie zu fahren» wird bei Mehrtagestouren ausgeblendet. Nichts wird gespeichert, keine neue Anfrage.
- Nicht geändert: Der Einkehr-Satz in der Packliste («Orte unterwegs», `einkehrNote` in `einkehr.js`) rechnet weiter über die ganze Strecke; er kommt in einem späteren Schritt dran, wenn Noah das will.
