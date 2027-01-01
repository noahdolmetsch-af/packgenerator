// «Demnächst» und «Serviceheft» auf der Seite Werkstatt (Noah «1 a b c» 01.01.2027, Ideen b und c; eine Datei, weil ein Merge eine Nummer bekommt)
export default {
  "title": "Coming up and the service book",
  "lead": "On the page Workshop a closed line «Coming up» shows what falls due soon and about what it costs, and the sheet «Warranty and receipts» is now the service book of the bike, by year.",
  "points": [
    {
      "text": "«Coming up» lists the jobs that are close (a fork service in three weeks, sealant in ten days) per bike, with the date and how many days are left",
      "go": {
        "href": "#/bikes?tab=shop",
        "where": "Workshop, under «Order for the bike shop»: «Coming up»."
      }
    },
    {
      "text": "Every job shows what the shop charged you last time and when; without a receipt it says «no price yet». The line adds it up: «about CHF …»",
      "go": {
        "href": "#/bikes?tab=shop",
        "where": "Workshop › Coming up, open the line."
      }
    },
    {
      "text": "Per year every visit stands there with the shop, the km, the work and the amount; the year says how many visits and what they cost",
      "go": {
        "href": "#/bikes?tab=shop",
        "where": "Workshop, choose a bike: «Service book» under the order."
      }
    }
  ],
  "test": [
    "Open Workshop: under the order there is a closed line «Demnächst» with a number (only if something is close).",
    "Open the line: per job the date, the days left and «etwa CHF …, zuletzt …».",
    "Open Workshop, choose a bike and tap «Service book» under the order.",
    "Look at the part «Serviceheft»: the visits by year with km, photo and amount."
  ],
  "since": [],
  "de": {
    "«Coming up» lists the jobs that are close (a fork service in three weeks, sealant in ten days) per bike, with the date and how many days are left": "«Demnächst» führt die Arbeiten auf, die nah sind (Gabel-Service in drei Wochen, Dichtmilch in zehn Tagen), je Velo, mit Datum und den Tagen, die noch bleiben",
    "Every job shows what the shop charged you last time and when; without a receipt it says «no price yet». The line adds it up: «about CHF …»": "Jede Arbeit zeigt, was die Werkstatt dir letztes Mal berechnet hat und wann; ohne Quittung steht «noch kein Preis». Die Zeile rechnet es zusammen: «etwa CHF …»",
    "Per year every visit stands there with the shop, the km, the work and the amount; the year says how many visits and what they cost": "Pro Jahr steht jeder Besuch mit Werkstatt, Kilometern, Arbeit und Betrag da; das Jahr sagt, wie viele Besuche es waren und was sie gekostet haben",
    "Workshop, under «Order for the bike shop»: «Coming up».": "Werkstatt, unter «Auftrag für den Velomech»: «Demnächst».",
    "Workshop › Coming up, open the line.": "Werkstatt › Demnächst, die Zeile öffnen.",
    "Workshop, choose a bike: «Service book» under the order.": "Werkstatt, ein Velo wählen: «Serviceheft» unter dem Auftrag.",
    "Open Workshop: under the order there is a closed line «Demnächst» with a number (only if something is close).": "Öffne Werkstatt: unter dem Auftrag steht eine geschlossene Zeile «Demnächst» mit einer Zahl (nur wenn etwas nah ist).",
    "Open the line: per job the date, the days left and «etwa CHF …, zuletzt …».": "Öffne die Zeile: je Arbeit das Datum, die Tage, die bleiben, und «etwa CHF …, zuletzt …».",
    "Open Workshop, choose a bike and tap «Service book» under the order.": "Öffne Werkstatt, wähle ein Velo und tippe unter dem Auftrag auf «Serviceheft».",
    "Look at the part «Serviceheft»: the visits by year with km, photo and amount.": "Schau den Teil «Serviceheft» an: die Besuche nach Jahr mit Kilometern, Foto und Betrag.",
    "Coming up and the service book": "Demnächst und das Serviceheft",
    "On the page Workshop a closed line «Coming up» shows what falls due soon and about what it costs, and the sheet «Warranty and receipts» is now the service book of the bike, by year.": "Auf der Seite Werkstatt zeigt eine geschlossene Zeile «Demnächst», was bald fällig wird und was es etwa kostet, und das Blatt «Garantie und Belege» ist jetzt das Serviceheft des Velos, nach Jahr."
  }
};
