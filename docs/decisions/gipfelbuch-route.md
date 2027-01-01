# Gipfelbuch: offene Orte auf der geplanten Route

01.01.2027 · Auftrag: Noah «alles umsetzen» und «1-5a» (01.01.2027 14:41, Thread «Gipfelbuch mit impeccable testen»), Idee a.

- **Die Regel:** `routeGaps()` in `src/lib/gipfelroute.js` legt die Linie der geplanten Tour gegen den Katalog des Gipfelbuchs. Ein Ort zählt, wenn die Linie höchstens 600 m an ihm vorbeiführt (`SURE_KM`, dieselbe Regel wie beim Finden auf Fahrten, «Eine Regel für Pässe») und wenn er in einer Sammlung steht, die nicht ausgeblendet ist. Hat das Gipfelbuch den Ort (nach Name oder nach einem Besuch in der Nähe, `placeFor`), fehlt er nicht.
- **Die Anzeige:** eine ruhige Zeile unter der Karte einer geplanten Tour (`RouteGaps.svelte`): «1 Ort auf dieser Route fehlt dir in «Pässe über 2000 m»: Furkapass.» mit «Sammlungen ansehen». Höchstens drei Namen, dann «und n weitere». Gehören die Orte zu verschiedenen Sammlungen, steht «noch nicht in deinem Gipfelbuch». Ohne Lücke keine Zeile (nichts Neues über dem Inhalt, Content first).
- **Nur ein Hinweis:** es wird nichts geschrieben. Den Besuch trägt man nach der Fahrt ein, wie bisher über «Gefunden in deinen Fahrten».
- **Nicht gebaut:** eigene Listen zählen nicht mit (sie haben nur Namen, keine Lage); mehrtägige Touren zeigen die Zeile auch, die Linie ist die ganze Route.
