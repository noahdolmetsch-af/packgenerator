# Woche planen einfacher

Noah 07.12.2026 (Thread «Wochenplan-Vorschläge verlässlich machen»): «woche planen besser. heute ist es viel zu kompliziert … die app soll dabei intelligent vergangene abgehakte aktivitäten vorschlagen, zb. zu ähnlichen zeiten oder in gleichen wochenvolumen», «alles auf einer maske», später «alle Sportarten per Drag and Drop in den Wochenplan». Antwort auf den Vorschlag: **«1-6a»**; «alles in 1 PR».

- (1a) Eine Seite mit der ganzen Woche und «Alles übernehmen» statt vier Schritten.
- (2a) Start «Wie meistens»: Haken der letzten 4 Wochen (Tag, Uhrzeit, Minuten), Gesamtstunden wie sonst; umschaltbar auf «Wie letzte Woche» und «Leer».
- (3a) Die übliche Uhrzeit kommt mit dem Vorschlag, im Fenster änderbar (ersetzt für diese Seite «nur der Tag», 06.12. 2b bei den Einzel-Vorschlägen).
- (4a) To-dos und Velo-Service unten als «Noch ohne Tag», höchstens 2 pro Tag, nichts landet von allein.
- (5a) Eine Zahl: «Eingeplant …, üblich …» mit Balken, Wochenziel als Marke; «mehr als sonst» erst bei deutlich mehr als üblich (ab 20 %), ohne Prozentzahl.
- (6a) «Meine Aktivitäten»: jede Sportart aus Aktiv auf einen Tag ziehen oder antippen; das bekannte Fenster (`PlanSheet`) fragt Tag, Uhrzeit, Minuten.
- Keine zweite Rechnung: Stunden aus `training/wochenzahlen.js`, «üblich» aus `doneWeek` der letzten vier vollen Wochen (`usualWeekMins`), Vorschläge aus den Haken (`usualWeek`), der Trainingsplan wird nur gelesen. `nav.js`, Seitenleiste und Reiter bleiben unberührt (Menü-Umbau).
- Der Hinweis «much more than last week» (`jump`) rechnet nur noch gegen die übliche Woche: gegen die wenigen Fahrten der Vorwoche kam «401 %» und «1242 %» heraus (Noahs Bilder 08.12.).
