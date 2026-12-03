// «App schöner» Paket 4 (Noah 03.12.2026 «1a 2b 3a»): Kursblick als Liste, Hilfe und Inhalt zuerst, Bausteine gleich, Träume/Wunschliste/Ideen, ein Anpassen, fester Kopf in Fenstern: fertige Teile in einem PR
export default {
  "title": "A calmer, more even app",
  "lead": "Kursblick is one list, help sits in one place, buttons and lists read the same everywhere, and windows keep their head.",
  "points": [
    {
      "text": "Each row shows the close, a small line of the last 90 days and the change; «Change since» switches between the day before, your reference day, 3 months, 12 months and your purchase",
      "go": {
        "href": "#/kurse",
        "steps": [
          {
            "sel": "[data-ansicht]"
          }
        ],
        "where": "In Kursblick, on the first page, under «Change since»"
      }
    },
    {
      "text": "The card «How it works» is gone from the pages: its steps, the tip of the day and the tour offer are in the «?» window",
      "go": {
        "href": "#/flow/goals",
        "where": "Active › My sports: the «?» at the top."
      }
    },
    {
      "text": "A button that makes something new says «New …» everywhere («New tour», «New contract», «New part»); «Add» stays in the input field of a list",
      "go": {
        "href": "#/trips",
        "where": "Tours: the button at the top says «New tour»."
      }
    }
  ],
  "small": [
    {
      "box": "new",
      "text": "Me › Dreams, wishlist, ideas: three words, each with all its places and a way back to each row",
      "go": {
        "href": "#/me/ideen",
        "steps": [
          {
            "sel": "[data-wuensche]"
          }
        ],
        "where": "Me › Dreams, wishlist, ideas: the page with its three words."
      }
    },
    {
      "box": "new",
      "text": "At the end of a page «Customise this page» now also has «Add a tile» and «Adjust tiles»",
      "go": {
        "href": "#/flow",
        "steps": [
          {
            "sel": "[data-anp-open]"
          }
        ],
        "where": "At the end of a page with tiles (for example Active): «Customise this page»."
      }
    },
    {
      "box": "nicer",
      "text": "In the window «New» and in «Help for this page» the title and the ✕ stay at the top while the middle scrolls",
      "go": {
        "href": "#/",
        "where": "Today, then the «+» button or the «?» button."
      }
    }
  ],
  "test": [
    "Open Kursblick: under «My reference value» the list «What I follow» shows Gold, SMI and your titles, each with its close and the change since the day before.",
    "Tap a row, then slide the slider under the chart: the lines start at 100 on another day; «Save as reference day» keeps it, and «Undo» takes it back.",
    "Open Material › Supplies: under the title stands one sentence, no card «How it works».",
    "Tap the «?» at the top: the steps, the tip and «Good to know» are there.",
    "Open Tours: the button at the top says «New tour».",
    "Open Me › Dreams, wishlist, ideas: three words with their rows.",
    "Open a page with tiles at its end (for example Aktiv) and tap «Customise this page» at the bottom.",
    "On a small phone open «+» (New) and scroll the list to the bottom: the title «New» and the ✕ stay at the top."
  ],
  "since": [
    "f.wuensche"
  ],
  "de": {
    "Me › Dreams, wishlist, ideas: the page with its three words.": "Ich › Träume, Wunschliste, Ideen: die Seite mit den drei Wörtern.",
    "At the end of a page with tiles (for example Active): «Customise this page».": "Am Ende einer Seite mit Kacheln (zum Beispiel Aktiv): «Diese Seite anpassen».",
    "A calmer, more even app": "Eine ruhigere, gleichmässigere App",
    "Kursblick is one list, help sits in one place, buttons and lists read the same everywhere, and windows keep their head.": "Kursblick ist eine Liste, die Hilfe sitzt an einem Ort, Knöpfe und Listen lesen sich überall gleich, und Fenster behalten ihren Kopf.",
    "Each row shows the close, a small line of the last 90 days and the change; «Change since» switches between the day before, your reference day, 3 months, 12 months and your purchase": "Jede Zeile zeigt den Schlusskurs, eine kleine Linie der letzten 90 Tage und die Veränderung; «Veränderung seit» schaltet zwischen Vortag, deinem Referenztag, 3 Monaten, 12 Monaten und deinem Einkauf um",
    "In Kursblick, on the first page, under «Change since»": "In Kursblick auf der ersten Seite, unter «Veränderung seit»",
    "The card «How it works» is gone from the pages: its steps, the tip of the day and the tour offer are in the «?» window": "Die Karte «So geht's» steht nicht mehr auf den Seiten: ihre Schritte, der Tipp des Tages und das Tour-Angebot sind im «?»-Fenster",
    "Active › My sports: the «?» at the top.": "Aktiv › Meine Sportarten: das «?» oben.",
    "A button that makes something new says «New …» everywhere («New tour», «New contract», «New part»); «Add» stays in the input field of a list": "Ein Knopf, der etwas Neues anlegt, sagt überall «Neue/r/s …» («Neue Tour», «Neuer Vertrag», «Neues Teil»); «Hinzufügen» bleibt im Eingabefeld einer Liste",
    "Tours: the button at the top says «New tour».": "Touren: der Knopf oben heisst «Neue Tour».",
    "Me › Dreams, wishlist, ideas: three words, each with all its places and a way back to each row": "Ich › Träume, Wunschliste, Ideen: drei Wörter, je mit allen Orten und einem Weg zu jeder Zeile",
    "At the end of a page «Customise this page» now also has «Add a tile» and «Adjust tiles»": "Am Seitenende hat «Diese Seite anpassen» jetzt auch «Kachel hinzufügen» und «Kacheln anpassen»",
    "In the window «New» and in «Help for this page» the title and the ✕ stay at the top while the middle scrolls": "Im Fenster «Neu» und in «Hilfe zu dieser Seite» bleiben Titel und ✕ oben stehen, während die Mitte scrollt",
    "Today, then the «+» button or the «?» button.": "Heute, dann der Knopf «+» oder der Knopf «?».",
    "Open Kursblick: under «My reference value» the list «What I follow» shows Gold, SMI and your titles, each with its close and the change since the day before.": "Öffne Kursblick: Unter «Mein Referenzwert» zeigt die Liste «Was ich verfolge» Gold, SMI und deine Titel, jeden mit Schlusskurs und der Veränderung seit dem Vortag.",
    "Tap a row, then slide the slider under the chart: the lines start at 100 on another day; «Save as reference day» keeps it, and «Undo» takes it back.": "Tippe auf eine Zeile und schieb den Schieber unter dem Verlauf: Die Linien beginnen an einem anderen Tag bei 100; «Als Referenztag speichern» behält ihn, und «Rückgängig» nimmt ihn zurück.",
    "Open Material › Supplies: under the title stands one sentence, no card «How it works».": "Öffne Material › Vorrat: unter dem Titel steht ein Satz, keine Karte «So geht's».",
    "Tap the «?» at the top: the steps, the tip and «Good to know» are there.": "Tippe oben auf das «?»: die Schritte, der Tipp und «Gut zu wissen» stehen dort.",
    "Open Tours: the button at the top says «New tour».": "Öffne Touren: der Knopf oben heisst «Neue Tour».",
    "Open Me › Dreams, wishlist, ideas: three words with their rows.": "Öffne Ich › Träume, Wunschliste, Ideen: drei Wörter mit ihren Zeilen.",
    "Open a page with tiles at its end (for example Aktiv) and tap «Customise this page» at the bottom.": "Öffne eine Seite mit Kacheln am Ende (zum Beispiel Aktiv) und tippe unten auf «Diese Seite anpassen».",
    "On a small phone open «+» (New) and scroll the list to the bottom: the title «New» and the ✕ stay at the top.": "Öffne am kleinen Handy «+» (Neu) und scrolle die Liste ganz nach unten: Der Titel «Neu» und das ✕ bleiben oben stehen."
  }
};
