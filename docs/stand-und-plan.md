# Stand und Plan: was heute geplant und offen ist

**Leitsatz** (Noah 08.12.2026 21:06, «1a 2a und alle 1-4»; `docs/decisions/leitsatz.md`):

> «Schluss mit vergessenen Regenjacken und leeren Akkus. Der Packgenerator weiss, wohin du fährst, was du brauchst und wann deine Kette Öl will. Und mit jeder Fahrt, jeder Nacht und jeder Antwort lernt er dich besser kennen, bis er merkt, was dir guttut, noch bevor du es selbst merkst. Und alles bleibt bei dir.»


Schnappschuss vom **27. Dezember 2026**. Für Noah, in einfachem Deutsch. Der Schnappschuss ist dafür da, dass nichts verloren geht, wenn ein Thread endet. Was die App **heute kann**, steht in [App-Stand](app-stand.md). Wie sie gebaut ist: [Aufbau](aufbau.md) und [Technik-Handbuch](technik-handbuch.md). Was früher geschah und warum: [Verlauf und Entscheide](verlauf-und-entscheide.md). Was du selbst wissen und tun musst: [Noah-Wissen](noah-wissen.md).

**Wie aktuell ist diese Datei?** Sie ist ein Schnappschuss und wird beim Sonntags-Brief nachgeführt (siehe unten, «So bleibt sie aktuell»). Die echte, immer frische Liste der offenen Änderungen steht auf GitHub unter [Pull requests](https://github.com/noahdolmetsch-af/packgenerator/pulls). Wo hier etwas anders steht als dort, gilt GitHub. Eine Versionsnummer steht hier absichtlich nicht (Regel 13): die aktuelle zeigt die App unter Ich › Was ist neu.

**Wörter:** *PR* = eine Änderung, die auf GitHub wartet (Pull Request). *Label «ok»* = du hast freigegeben, der Merge-Bündler führt die Änderung zusammen, sobald die Tests grün sind. *online* = auf der echten Seite (auf `main` gemergt). *Etappe* = ein Teil des grossen Durchklickens.

---

## 1. Offene Änderungen (PRs) am 27.12.2026

Stand: 27.12., Sonntag abends (Zürich). Welche PRs gerade in der Prüfung sind, zeigt GitHub unter [Pull requests](https://github.com/noahdolmetsch-af/packgenerator/pulls). Seit dem letzten Brief (20.12., 18 Uhr) sind **135 Änderungen online** gegangen (darunter 4 Updates von Bibliotheken und 1 Doku-PR); die Woche war wegen der Feiertage kürzer. Was davon wo in der App zu sehen ist, steht unten in Abschnitt 2.0e. Einzelheiten je PR stehen in `docs/releases/`.

**Zum Zeitpunkt des Briefs offen (4 PRs):** Kursblick: Verlauf gegen den Index mit Kauftagen und eine Zeile auf Heute (Teil 2, #2702) und die Gebühren-Hilfe aus dem Nettobetrag (#2705); «Gefahrene Touren: Zahl als Link, Ohne Datum planen» (#2700); Tourenseite «Verkehr und Radweg» und «Wasser und Rast» (#2703); die Regel «Bricht `main` einen Test, geht die Reparatur vor» (Regel 5, #2644, seit dem 22.12. offen). Für #2702 und #2705 hat Noah am 27.12. um 19:12 Uhr eine «Ausnahme» gegeben: Sie gehen trotz rotem Nachtlauf online, sobald ihre Prüfung grün ist; sie warten nur noch auf die Reparatur des roten Tests «pinmarks» auf `main` (Wackel-Thread).

**Nachtlauf:** Der **Nacht-Rundgang** ist seit der Nacht auf den 24.12. jede Nacht rot (fünf Nächte), die **Volle Prüfung** seit der Nacht auf den 24.12. (Block «Ausprobieren» Teil 2 und die Prüfung Teil 6); tagsüber war die Volle Prüfung nach einem Neustart jeweils grün. Die Ursache sucht der Wackel-Thread. Wächter und Live-Check sind grün. Nach zwei roten Nächten in Folge gibt es keine neuen Funktionen (Regel vom 21.12.), ausser mit einer Ausnahme von Noah.

**Arbeitsweise (neu seit dem 20.12.):** Seit dem 22.12. gilt nur noch `docs/regeln.md` mit zehn Regeln, die Abläufe stehen in `docs/ablauf-technik.md` (Noah 21.12., #2590). Noah 21.12.: Threads stellen vor jedem neuen Baustein zuerst zwei bis vier Ideen als a/b/c/d und bauen erst nach seiner Wahl; nur kleine Verbesserungen bauen sie selbst ein und melden sie. Bricht `main` einen Test, hat die Reparatur sofort Vorrang, und der Bündler startet abgebrochene Läufe nach 15 Minuten selbst neu (Noah 22.12.). Dependabot mergt erst nach den echten Tests (#2632, #2634).

---

## 2. Alles, was geplant ist (nach Thema)

Jeder Punkt hat einen Stand: **online** (auf der echten Seite), **offen** (PR wartet), **beschlossen** (du hast ja gesagt, noch nicht gebaut), **Idee** (gesammelt, nicht entschieden). Quelle der Beschlüsse sind deine Antworten («1a 2b …») in den Threads; die Ordner `notes/…` im Projektordner enthalten die Einzelheiten.

### 2.0e Seit dem 20.12. dazugekommen (online, 135 Änderungen)

- **Hören:** «Für die Fahrt» füllt die Fahrzeit und lädt Folgen und Kapitel aufs Handy (#2548); Reiter «Favoriten», «Als Nächstes» und Weiterhören nach einem Update (#2581, #2586, #2569); Hörbücher als grosse Seite mit Quellen, Regalen «Für dich» und Lesezeichen (#2596, #2629, #2640, #2646, #2650); Radio mit allen Sendern (#2621), Videos und Filme (#2582, #2627, #2672), Ruhe-Klänge und eigene Atemübung (#2592), mehr Podcast-Folgen (#2614, #2620); BewusstseinsSchule in Meditation und Hören (#2606).
- **Heute:** «Immer so?» fragt nach dreimal Gleichem (#2570, Probe); «Wi gaht's» mit Mittags-Runde, Runden-Zeile oben und Nachfassen (#2557, #2567, #2670); Notiz zu jedem Haken (#2669); «Nicht gemacht» lässt sich im ⋯ zurücknehmen (#2671); Karte «Datum vorbei» am Handy repariert (#2699); Zeilen für Seen und Sehenswürdigkeiten (#2683, #2688).
- **Touren und Tourenvorschläge:** Etappen-Karte mit antippbaren Betten (#2559); die Einkehr verteilt sich überall gleich (#2562); Höhenprofil und Karte laufen gemeinsam, mit Stopps und kleiner Karte (#2565, #2572, #2593); Flug über die Tour (#2617); Tourenvorschläge mit Karte und Profil auf jeder Karte, ruhigerem Anfang und «Gravel zuerst» (#2605, #2693, #2664); Rennvelo-Sortierung und «Runde für mich» mit Rennvelo (#2681, #2682); Belag und Aufstiegsstufe bei der Technik (#2656) und sechs Kennzahlen im Tour-Blatt (#2657); geplante Touren zählen erst als gefahren, wenn du es bestätigst (#2615); Touren nebeneinander vergleichen (#2655).
- **Klicktest «Tour-Reise»:** vier Fehler, ruhigeres Planen, Rückblick mit der Frage zuerst, Wetter nach dem Monat, Tagestour-Liste, Doppeltes zusammenführen, Live-Karte rät weit weg von der Strecke nicht (#2595, #2607, #2612, #2618, #2622, #2625, #2628, #2638, #2647).
- **Auswerten und Zahlen:** «Zahlen stimmen überall» (#2594), «Mein Fortschritt» als eigene Seite (#2602), «Was bewirkt dieser Haken?» (#2603), «Ziel anpassen?» (#2604), «Diese Woche bisher» statt «Letzte 7 Tage» (#2668), Sportart-Seiten mit Jahr als Start und «Rhythmus» (#2601), alle Aktivitäten als Tabelle (#2678, #2689), Tourenjahr zählt gleich (#2698); «Wie war's?»-Antworten geben etwas zurück (#2676).
- **Meditation:** Puls in der Sitzung speichern und an mehr Stellen zeigen (#2597); ruhiger Tiefpunkt, Rekord-Marke und Wochenverlauf (#2623, #2635, #2636, #2645); «Länger gesessen» und das Meditationsprotokoll als Tabelle (#2673, #2680).
- **Material und Vorlagen:** Teil-Fenster mit dem Wichtigen zuerst (#2560); «Material in Ordnung bringen» statt drei Werkzeugen (#2574, #2580, #2584, #2585); Vorlagen zeigen nur passende Bausteine und das Taschen-Setup des Velos (#2564, #2576); Automatik am Handy kürzer (#2587); Packen und Rückblick mit Bausteinen als Zeile (#2609).
- **Seen und Kursblick:** rund 1060 Seen mit Ziel «alle Seen», Bergseen, Seen-Runde sowie Ziele für Pässe, Hütten, Türme, Brücken und Wasserfälle (#2683, #2686, #2687); Kursblick: Depot wie bei der Bank mit echtem Gewinn und weiteren Analysen (#2701).
- **Skitouren:** Weitere Stimmen bei Skitouren (#2575), Bulletin-Region findet sich selbst (#2649).
- **Technik und Regeln:** zehn Regeln (#2590); Nachtlauf baut die App einmal (#2591, #2610); Dependabot mit echten Tests (#2632, #2634); viele Reparaturen und Wackler-Fixes (#2563, #2566, #2568, #2579, #2589, #2619, #2626, #2630, #2637, #2639, #2642, #2651, #2652, #2653, #2661); Bibliotheken-Erneuerung (#2631, #2665, #2690, #2697).

### 2.0d Seit dem 13.12. dazugekommen (online, 198 Änderungen)

- **Navigation und Orte** (Navigationstest, alle zehn Vorschläge): jede Seite endet mit «Weiter zu» und ein Wächter gegen Sackgassen (#2354); eine Seite pro Sportart mit Reitern Erfassen, Verlauf, Jahr, Rückblick (#2361); «Weitere Orte» unter Ich und «Werkzeuge hier» (#2363, #2380); Träume, Wunschliste und Ideen als eine Liste «Träume und Wünsche» unter Touren (#2364, #2374, #2375, #2385); Favoriten «Lieblingsteile» und Wetter «Daraus folgt» (#2366); eine Velo-Seite pro Velo (#2371); «Ruhig und persönlich» und «Erinnerungen» je eine Seite (#2372, #2497); klarere Namen (#2359).
- **Heute:** frei anordnen im Fenster «Heute anpassen» mit Kurzmenü an jedem Teil (#2396, #2405, #2406); die Skitour zuoberst am Tourtag (#2537); «Und gestern Abend?» am Morgen (#2531); das Heutebild statt der Zahlenzeile (#2540, Probe); der Satz der Woche von Kursblick am Samstag (#2517); die Sonntags-Erinnerung «Nächste Woche planen» (#2430); Meditation: «Für heute» nennt eine Übung (#2508).
- **Woche und Training:** «Mein Mix» (#2357), «Meine Ziele diese Woche» (#2384), «x von y geplanten Einheiten» in allen Wochenzahlen (#2390, #2395, #2403, #2421), Wochenblick mit Ringen pro Art, Serie und den letzten 12 Wochen (#2343, #2440, #2448), «Meine ideale Woche» aus den eigenen Daten (#2542), «Deine Woche als Geschichte» (#2556, Probe).
- **Auswerten:** nach deinen Fragen aufgebaut mit Stand zuerst und fünf Reitern (#2381, #2393), ein «Üblich» für alles (#2422), Erkenntnisse mit Beleg, Sicherheit und Lernkreislauf (#2424, #2428, #2429, #2431), Zeiten überall gleich geschrieben (#2368, #2397), neue Bestwerte bei Ruhepuls und HFV mit Mitteilung (#2369), «Frag deine Daten» mit Sportart und Zeitraum (#2402).
- **Rennen und Routenbuch:** das Routenbuch baut sich aus der Strecke von selbst (#2401, #2546) mit Reitern Anstiege, Anrufe, Buch und Zeitplan (#2373, #2378, #2383, #2387); Rennplanung mit Quelle und «fertig» je Punkt, Reiter «Bereit?» und drei Tempi nebeneinander (#2437, #2476, #2444, #2447); «Karte und Betten» in der Strategie und Ersatzplan ohne Bett (#2512, #2525); Start und Tage aus einer Quelle (#2411).
- **Touren und Runden:** «Runde für mich» baut Gravel- und Mountainbike-Runden ab Zuhause, auch mit Zug (#2407, #2435, #2445); «Route ändern» (#2427); grosse Karte und «Etappen planen» mit Betten (#2475); Tourenvorschläge mit Anstiegen, mehr Filtern, «Bei dir» und gespeicherten Suchen (#2452, #2459, #2465, #2468); «Tour planen nach Zeitpunkt» (#2524); Einkehr über die ganze Strecke und Dörfer gebündelt (#2554, #2558); Fahrt pausieren und später fortsetzen (#2443); FIT-Kurs an den Edge (#2441).
- **Skitouren:** echte Karte mit Anstieg im Fokus, Steilheit, Lawinenprobleme und Planungs-Helfer (#2451, #2454, #2458, #2461), das Tourenblatt mit allen freien Quellen (#2498), eine Skitour in vier Schritten und der Weg zur Route (#2520, #2481, #2505).
- **Material und Vorlagen:** Material mit Foto erfassen, Seite je Tour «Was war dabei» (#2455, #2464, #2477); der Rückblick fragt «Hast du alles gebraucht?» und «Darf das zu Hause bleiben?» (#2511, #2516); Packvorlagen auffindbar: Suche, «Aus Vorlage», Reiter «Vorlagen», eine Seite zum Bauen (#2469, #2478, #2480, #2494, #2501, #2503, #2514, #2555); Material oben ruhiger (#2479, #2550).
- **Hören, Gipfelbuch, Kursblick:** Podcasts in der App abspielen mit Favoriten-Sendungen, Stöbern, Radio, Videos und Hörbüchern (#2499, #2502, #2527, #2438); Gipfelbuch als Album mit Zeitraffer und Wetter jedes Besuchs (#2513, #2521, #2522); Kursblick mit Reiter «Ideen», Satz der Woche, Hintergrund, Analysen und Leitsatz (#2345, #2509, #2541, #2543, #2553).
- **Daten und Sicherheit:** die App merkt, wenn Daten fehlen, mit «Backup laden» (#2460, #2493); eine Warnung bei vollem Handy (#2496); die Backup-Datei ist von 147 auf 44 MB geschrumpft (#2482) und nennt bei Fehlern den Grund (#2489); Auto-Backup räumt Tagesdateien nach 14 Tagen weg (#2467); PDF-Leser und Foto-Umwandler laden erst beim ersten Gebrauch (#2491); «Nichts doppelt» mit Doppel-Wächter (#2423, #2417).
- **Lücken in Daten erfassen:** «Und die Freude?» nach jedem Training (#2526), Essen und Gewicht (#2532), Arbeit erfassen (#2534); Ruhe-Tage lernen mit «Hat es geholfen?» und geführten Übungen (#2547, #2551).
- **Technik und Regeln:** Handy-Wächter bei jedem sichtbaren PR (#2356, #2528), Wackler-Reparaturen (#2398, #2433, #2490, #2523), Nachtlauf-Reparaturen (#2386, #2389, #2410, #2446, #2449, #2450, #2462, #2486, #2535, #2536), Neuigkeiten führen an ihre Stelle (#2487), neue Regeln (#2399, #2466, #2530), Bibliotheken-Erneuerung (#2434, #2456).

### 2.0c Seit dem 6.12. dazugekommen (online, 220 Änderungen)

- **Heute:** ruhige Rückmeldung zu jedem Haken in der Zeile «Letzte Aktivität» (#2178, #2221, #2263), dort auch der Puls der Uhr mit Zonen und antippbarer Kurve (#2189, #2212), «Heute sagt jede Sache nur einmal» (#2205), «Abschnitte» als Zeile unter dem Gruss (#2227), keine Fotos mehr auf Heute (#2232), der Streifen «Das brauchst du heute» mit Regenjacke, Kette und Laden (#2349), Meditation als Kachel in «Heute abhaken» (#2350), eine Abend-Runde in der Tageskarte (#2299) und eine Karte «Täglich» für Morgen- und Abend-Erinnerungen (#2324).
- **Wochenblick und Woche** (Auswerten › Wochenblick): ein Satz über die Woche, ein «Üblich»-Band unter den Zahlen (#2308), Ziele im Ring und die Woche in Spuren (#2317), Detailgrad «Ruhig · Mehr · Alles» (#2321), ein einheitliches «Üblich» als Mitte der letzten 26 Wochen (#2333), am Computer zwei Karten nebeneinander (#2305); frühere Wochen zählen ganz (#2254). Die Seite «Woche planen» ist eine Seite mit «Wie meistens» aus deinen Haken (#2209); Vorschläge lassen sich in den Wochenplan übernehmen (Teile 1 bis 4: #2152, #2160, #2163, #2173); TrainingPeaks-Einheiten erscheinen nur als Angebot, jede Woche zum Wählen (#2334, #2340).
- **Auswerten und Beobachtungen:** alle Beobachtungen auf einer eigenen Seite nach Thema (#2257, #2274, #2280, #2284), Rückblick pro Sportart (#2258, #2264, #2269), Meilensteine mit Velo-km, Höhenmetern, «Erste Male» und «Vor einem Jahr» (#2260, #2268), «Datenqualität» unter Ich › Daten und Backup (#2267), «Uhr länger als der Haken zählt» mit «Nicht gezählt» und Grund (#2259), «Selber nachrechnen» bei Form und Erholung (#2194), eine Pulsquelle pro Training und eine Zonen-Tabelle (#2231), Erholung nach einer Minute (#2244, #2255), «Frag deine Daten» mit festen Fragen (#2271).
- **Touren, Einkehr, Rennen:** Tourenvorschläge deutlich reicher (Schnee-Check #2285, Merkliste mit bestem Wetterfenster #2296, «Machbar» auch für morgen #2310, Einkehr je Tag #2311, rutschige Kilometer nach Regen #2315, «Nimm Licht mit» #2320, der Rückblick lehrt die Vorschläge #2326); Einkehr beim Planen wählen (#2169), ruhige Zeilen (#2319) und eigene Einkehr-Orte mit Daumen und Notiz (#2298); der Reiter «Fahrten» ordnet Chronik und Hochladen neu (#2313); Rennen: Routenbuch als Buchseite (#2312, #2352), Rennplanung mit Briefing-Blatt und Packliste (#2295, #2297), Rennen-Rückblick «Was hat gefehlt?» und «Was war zu viel?» (#2307, #2314); Sterne an Orten und Wegpunkte für den Edge (#2325); Live-Karte mit Spar-Anzeige, Pulszone und Strecke an den Edge (#2309, #2337).
- **Menü, Symbole, Favoriten, Suche:** Menü klarer mit «Hängt zusammen mit» (#2198, #2242), Touren mit fünf Seiten in der Seitenleiste (#2175), Bereichs-Symbole vor dem Titel, in Velo- und Tourkarten, in «Alle Auswertungen» und in der Woche (#2328, #2331, #2336, #2339), Favoriten besser sichtbar mit Gruppe «Orte» (#2327, #2338), Suche findet den genauen Namen zuerst und die Seiten des Menüs (#2252, #2293, #2300), Sätze füllen «Neue Tour» aus und machen Haken (#2270), zugeklappte Zeilen haben überall einen Pfeil (#2281).
- **Velos und Material:** ruhigere Velo-Karten mit einem Hauptknopf (#2181), Zustand von Kette, Reifen und Bremsen auf der Velo-Karte (#2331), «Welches Velo, wie viele Kilometer?» nach dem Haken (#2288), Werkstattbesuch im Velo-Countdown (#2289), Gewichtsziel pro Tour (#2182).
- **Challenges, Meditation, Kursblick:** Challenges in einem Satz, Frühaufsteher, Zone-2-Woche und eine Karte für die Wege zum Start (#2272, #2276, #2294), Meditation mit mehr Uhren, Puls vor, während und nach der Sitzung (#2323, #2329), Kursblick mit zweiten Quellen (#2149).
- **Anfang und Zahlen:** «Erster Einstieg» mit «Starte hier» und «Wofür kommst du» (#2215), der Leitsatz im Willkommen und am Ende von Ich (#2225), jede Wochenzahl sagt, was sie zählt (#2237), HFV, Schlaf und «üblich» überall gleich (#2199), Zeiten überall als «7 h 05» (#2204), Fragen auf der Morgen- und Abendseite aufgeräumt und bearbeitbar (#2322, #2332), Strava ist beendet und als dritte Wahl unter «Fahrten holen» (#2219).
- **Technik:** Prüfung für kleine PRs schlanker (#2195, #2196, #2213), Nachtlauf-Reparaturen (#2164, #2166, #2168, #2170, #2171, #2192, #2193, #2214, #2240), Ausfall-Test mit Zeitgrenzen (#2202), Zeitsprung-Test (#2222), Handy-Wächter für 320 Pixel (#2203, #2217, #2301, #2346).

### 2.0b Seit dem 29.11. dazugekommen (online, 235 Änderungen)

- **Challenges** (Noah «1-5a» 03.12.): Chip «Draussen x/y» unter dem Gruss, Zeile «Tag x von y», Meilenstein-Zeilen, «Heute nur 30 Min», Erinnerung gleich beim Start, ein Draussen-Wert (#2047); «Draussen» als eigene Reihe in Zusammenhänge (#2058). Das Tagesziel steht bei dir auf 60 Min.
- **Heute ruhiger:** am Handy dünne Frage, Abhaken oben, ein «Nicht jetzt», jeder Haken nur einmal (#2092); Körper-Zeile mit «Nicht jetzt» (#2050); am Computer engere Abstände (#2061, #2068 auch für Favoriten, Woche, Touren).
- **Touren:** am Handy die Liste zuerst, ein Filterknopf, keine feste Leiste «Neue Tour» (#2094); engere Links oben (#2051); in «Neue Tour» Routen direkt unter der Sportart (#2079); Skitouren genauer (#2035).
- **Auswerten und Daten:** Woche neu mit einer Rechnung Mo bis So (#2085), Analyse: sechs Fehler behoben (#2069), am Computer so breit wie die anderen Orte (#2059); neue Seite «Was die App über dich weiss» mit Rückmeldung (#2067, Datenfluss Schritt 3).
- **Training und Wochenplan:** abgehakte Einheiten zählen bei «Erledigt» mit (#2064); Training mit einer Wahl statt vier Reihen (#2056); Wochenseite kürzer (#2093).
- **Rennen:** Reiter «Planung» pro Rennen mit Listen, Lichtern, Erinnerungen, Übernehmen und Ständen (#2086); Rennkarte passt auf 320 px (#2062, #2083); Reparatur der Zeilen (#2095).
- **Inspiration, Hören, Meditation:** «Vorschläge der App» mit 43 ausgesuchten Links (#2077); eigene Audios im Meditations-Timer, offline (#2072); «Hören» (Podcast-Bibliothek) liegt fertig lokal und wartet auf einen Platz.
- **Kleineres:** Wetter-Seite klarer (#2057); ruhigerer Seitenanfang ohne Pfadzeile auf Reiter-Seiten (#2078); Kommentar pro Neuheit in «Was ist neu» (#2066); Kleinkram bei Datensicherung, Vorrat und Suche (#2055); Tennis-Gutschein (#2031); Anreise-Check (#2030).
- **Technik und Arbeitsweise:** Server braucht weniger Upstash-Befehle, Weckruf alle 2 Minuten (#2043); Seitengrösse-Wächter zählt nur die Seite (#2082); neue Arbeitsregeln (#2081); viele Wackler behoben (siehe `docs/wackelliste.md`).

**Fertig gebaut, wartet auf einen Platz:** «Hören» (Podcast-Bibliothek, Ich › Hören), «Neue Tour» für Skitouren (Block «Welcher Berg?»). **Noch ohne Bau:** Velos «Pflege nach der Fahrt» (wartet auf deine 5 Fragen), Frage «Chips und Reiter von Analyse zu einer Ebene?».

### 2.0 Seit dem 22.11. dazugekommen (alles online, 380 Änderungen)

- **Mein Tag** (17 Änderungen): klarere Zeitleiste (#1764), «Tag planen lassen» (#1606, #1630), Tagesvorlagen und wöchentlich wiederholte Einträge (#1778), Abend-Rückblick als zugeklappte Zeile (#1774), freies trockenes Fenster für das Tagesziel «Draussen» (#1770), Einträge ziehen wie überall (#1784).
- **Heute:** «Heute abhaken» als erster Block (#1616) und direkt unter den Chips (#1654), «Weiter, wo du warst» (#1671), ruhiger Satz «Heute erholen» / «Welcher Berg ruft?» (#1715, #1801), Wochenstand auf der Wochenkarte (#1785), Körper-Band als erste Kachel (#1589).
- **Zuletzt gelöscht:** ein Papierkorb für alles, 30 Tage (#1629), auch To-dos, Einträge in Mein Tag, Trainingseinheiten und Ferien (#1675, #1697).
- **Packen:** Taschen-Fotos, Etiketten und Wiegen pro Tasche (#1600), Lieblingsteile zuerst (#1641), Gesamtgewicht in Stufen (#1649), «Künftig in …?» schlägt die übliche Tasche vor (#1788), Fürs-Wetter-Vorschlag (#1819).
- **Tourenvorschläge:** dreimal so viele Touren (#1749), Anreise und «Passt zu dir» (#1650), Wetter und Neuland (#1717), Karte vor den Filtern (#1593). **Rennatlas:** richtige Karte mit drei Zoomstufen (#1723), Anmelde-Wecker aufs Handy (#1735).
- **Wochenplan:** Standardwoche mit Fix- und Wunschplätzen (#1808), Fokus Intervalle und Kraft (#1795). **Velos:** ruhigere Seite, Pflege vor Taschen (#1627, #1645, #1702).
- **Frag Gemini** (Assistent): Stimme, Foto und Vorlesen (#1640), Modellwahl durch den Server (#1821, #1844).
- **Arbeitsweise:** alle Regeln an einem Ort in `docs/regeln.md`, seit 21.12. zehn Regeln, die Abläufe in `docs/ablauf-technik.md` (#1680, #1694); Nachtlauf mit Morgenmeldung (#1747); Fenster passen immer in den Bildschirm (Wächter-Test).

### 2.0a Vom 19. bis 22.11. dazugekommen (alles online)

- **App vereinfachen** (Noah «1a–5a» 21.11.): Menü mit fünf Bereichen (#1368), Auswerten in fünf Reitern (#1305), «Alles hier» als eine Zeile am Seitenende (#1424), Regel «Inhalt zuerst» (#1429), Hilfen ruhiger (#1415, #1336). **KI entfernen** in Schritten (1 bis 6a: #1306, #1382, #1393, #1404, #1408, #1423), Schritt 6b wartet auf Freigabe.
- **Abhaken im Alltag:** Gestern nachtragen und Eigene Dauer (#1384, #1347), mehrere Tage in einem Rutsch (#1385, #1389), Block-Knöpfe (#1358), Dauer nachtragen (#1405), Draussen-Challenge und eigene Challenges (#1371, #1380, #1397, #1410, #1428).
- **Wochenrückblick:** Sonntagskarte auf Heute mit «Neu in der App» (#1304, #1354), Verlauf der Briefe in `docs/wochenbriefe.md` (#1350).
- **Meilensteine** mit Sternen-Weg und Regal (#1352, #1367, #1369, #1370). **Verbesserungs-Logbuch** Schritt 1 bis 4 und L5 (#1355, #1376, #1383, #1395, #1402, #1419, #1425).
- **Klügere Auswertungen** (K1 bis K4: #1411, #1426, #1434, #1420), Sportjahr-Rückblick (#1314), Wochenplan als Zeitplan (#1409).
- **Velopflege:** Inspektions-Begleiter, Kosten und Verlauf (#1317, #1362, #1413, #1422).
- **Tennis:** Teilnehmerliste mit Warteliste (#1233). **Live-Karte:** Schlafplatz finden Schritt 1 (#1102). **Tourenvorschläge:** Filter (#938).
- **Stabilität:** Fehler-Melder (#1360), Live-Check auf der echten Seite (#1353), schnelle Prüfung für kleine PRs (#1400), Seiten-Veröffentlichung mit zweitem Versuch (#1307).

### 2.1 Wetter: Nebelgrenze, Temperaturen nach Höhe, Nacht

- **Nebelgrenze** auf Heute und Wetterseite (#921), **Nebel auf der Tour-Route** (#933), **Morgen-Push um 07:00** mit Fahrt über dem Nebel (#937, Oktober bis Februar) und **Sonnen-Ausfahrt** (Heute schlägt bei Nebel mit Sonne darüber eine Fahrt über dem Nebel vor, #1015, mit leiser Wochenzeile #1040): alle **online**.
- **Temperaturen nach Höhe** (1000, 2000, 3000 m) auf der Wetterseite (#924), ruhige Zeile auf Heute (#929) und in «Skitour planen» (500 bis 4000 m, #931): **online**.
- **Nachttemperatur:** Karte auf der Wetterseite (#999), ruhige Zeile auf Heute (#1013) und Push um 19:00 mit Frost-Hinweis (#1026): **online**.
- **Wetter-Ausweichen:** Starkregen-Warnung und nächstes Dach auf der Live-Karte (#1045): **online**.
- **Selbst prüfen** (die Entwicklungsumgebung erreicht die Wetterquelle nicht, die Rechnung ist nur mit erfundenen Luftschichten getestet): Nullgradgrenze der Karte gegen die Wetterzeile vergleichen; an einem Nebeltag Nebelgrenze gegen eine Webcam vergleichen; Gipfel- und Ortsliste von Hand ansehen; ob Landi-Regenradar und SRF-Webcams im Fenster erscheinen. Schwellen stehen in `nebelgrenze.js`.
- **Idee, nicht gewählt:** Wind-Vorschau.

### 2.2 Routing und Navigation (Kette)

Ziel: Routen zuverlässiger, einfacher und intelligenter. Deine Antworten vom 05.11.: «1b evtl c, 2a und b, 3a, 4a, 5b».

1. **Sicherheitsnetz** (Zeitlimit 15 s, ein zweiter Versuch bei schnellem Fehler, 10 Minuten Zwischenspeicher, klare Meldungen): **online** (#928).
2. **Reserve-Kette** brouter.de → Valhalla → OSRM, je einmal pro Fehler, mit Hinweis «Reserve-Router»: **online** (#943).
3. **«Wie fährst du?»** (vier Arten zu fahren beim Neu-Planen, passend zum Velo vorgeschlagen): **online** (#1005).
4. **Belag und Schwierigkeit** (Anteil befestigt und unbefestigt, Warnung nach Art zu fahren): **online** (#1033). Weitere Ideen daraus (I2, I3) sind **beschlossen, noch nicht gebaut**.
5. **Funkloch:** die Karte «Bereit für unterwegs?» (Karte entlang der Strecke und Sprache vor dem Start) ist **online** (#1027). Notausstiege vorberechnen und evtl. eine BRouter-Android-App, die offline rechnet: **beschlossen als Richtung**, noch nicht gebaut.
- **Wege-Gedächtnis** (Stücke nach der Fahrt bewerten, schlechte beim Planen meiden): **online** (#1054).
- **Tourenvorschläge:** Seite mit fünf Pilot-Mountainbike-Touren aus SchweizMobil **online** (#926). Art-Filter, Start-Filter und «Zeilen wählen» (#938) **offen, mit «ok»**. Entscheide: offene Daten, Standardfilter «mittel und schwer», kein Rennrad, erst Zürich und Graubünden, Veloland nach dem Pilot, später das ganze offizielle Netz offline nach Region.

### 2.3 Live-Navigation unterwegs

- **Online:** Fahrt speichern, Orte in der Nähe, Strecke folgt jeder Kurve, «Was brauchst du?», zurück auf die Strecke, Karte frei, Licht-Karte (#826), Kälte und Regen der nächsten 3 Stunden (#925), Router-Sicherheitsnetz (#928), Kleidungs-Tipp pro Stunde (#932), Sonne oder Mond pro Stunde (#971), «Bereit für unterwegs?» (#1027), Wetter-Ausweichen (#1045), Wege-Gedächtnis (#1054).
- **Offen:** Schlafplatz finden, Schritt 1 (#1102, mit «ok», noch offen). Weitere Schritte dazu: **Extra-Runde** mit dir, noch nicht geklärt.
- **Beschlossen, noch nicht gebaut:**
  - **Pausen-Planer** (drei Vorschläge zur Auswahl, auch Läden mit Essen, nur auf Knopfdruck «Rast suchen»).
  - **Ankunfts-Bericht** (in der Nachbereitung und in der Live-Karte nach der Ankunft: Zeiten, Stopps, Pausenlänge gegen Plan, Akku- und Licht-Verbrauch).
  - Lampenstufen mit Verbrauch und Leuchtdauer; Handy-Akku mit Restlaufzeit.
- **Gewünscht aus dem Ultra-Rennen** (Vorhaben 6): Teile davon liegen jetzt als Schrittarten in «Weg zum Ziel» (Rennplanung, Nachtplan, GPS-Tracker, Velo bereit, Packen testen, Verpflegung testen, Trainingsfortschritt, alle **online**). Noch nicht gebaut: Soll-Setup, Werkzeug passend zum Velo, laufende Auswertung der letzten 3, 6 und 9 Stunden, Wetter für 2 bis 8 Stunden entlang der Route, drei Ziel-Stufen, Nacht-Blatt, letzter offener Laden vor der Nacht.

### 2.4 Heute, Tagescheck und «Jetzt dran»

- **Gruss «Wi gahts?»:** alle vier Teile **online**: A mehr Knöpfe und sofort speichern (#912), B Knöpfe anpassen (#1047), C Wetter im Kopf und «Letzte 7 Tage» (#1049), D «Woran liegt's?» und «Wie war's?» am Abend (#1055). **Beschlossen, noch offen:** Nachtträume, Wechsel-Varianten, Verbindungen (Ziele, To-dos, Freunde, Meilensteine, Aktivitäten), monatlich Visionen und Lebensträume. Frage 6 «Worauf freust du dich?» ist am Start aus («6 an» sagen).
- **Tagescheck als ein Fragebogen:** Teile 1 bis 4 **online**; Tippen liest weniger neu (#895, online).
- **Jetzt dran:** nur Dringendes (#913), «Später» und «Zeilen wählen» (#915), Backup-Zeile kurz (#911), keine leeren Notizen (#908): alle **online**. «Heute laut Plan» zeigt nur, was noch offen ist (#1038): **online**.
- **Bild oben auf Heute** (#783) und **ein starker Knopf pro Karte** (#1090): **online**. «Aktiv heute» ohne doppelte Gewohnheiten (#875): **online**.
- **Neu auf Heute (online):** Kachel «Spruch» (#1060, mehr Quellen und Zitate #1105), Körperwerte mit letztem Wert und «Jetzt holen» (#1061), «Schnell öffnen» schlägt eine Seite zum Anpinnen vor (#980), Letzte 12 Monate zum Antippen (#1100), Fester Termin für Stammkunden (#936).
- **Online:** Spruch PR 3 (#1148), Traum der Woche (#1091).

### 2.5 Aktiv, Auswerten, Analyse, Training, Lernen

- **Aktiv:** eigene Wochenziele mit Balken (#977), Ruhetag-Hinweis nach drei harten Tagen (#965), Rückblick Meditation und Training zum Antippen (#1083), «Meine Sportarten» heisst «Meine Aktivitäten» (#993): **online**.
- **Auswerten:** ein Zeitraum-Schalter für alle Gruppen (#941), «Im Fokus» ohne leere Sportarten (#1104): **online**. Link-Karten weg und Gipfelbuch als Reiter (#1110): **online**. Wochenzahlen und Kalorien führen in die Analyse (#1132): **online**; Aktiv-Ringe und Wochenziele führen dorthin (#1141), leere Reiter erklären sich (#1140): **online**. Deine Antworten «3 ja, 6 ja» zu den Analyse-Punkten sind aufgenommen.
- **Analyse:** schneller geöffnet (#948). **Online:** Wege unter dem Titel eines Werts (#1116), Aktivzonen als Tagesschnitt (#1114), Filter-Karte nur wo sie wirkt (#1129). «Zurück zu Heute» (#1130): **online**. **Cardio-Belastung** A bis F: Wochentag-Balken, Tour-Namen und lesbare Karten (#1127) und D «Wie wird gerechnet?» (#1123) sind **online**, A, B, C und F (#1120, #1121, #1122, #1124) ebenfalls. **Meine Datenquellen** (#1143): **online**.
- **Zahlen mit Weg:** Bausteine für antippbare Zahlen und die Quelle-Zeile (#1109), Velo-Zahlen führen weiter (#1118), Rückblick-Tempo zum Antippen (#1119), Eigene Messwerte zum Antippen (#1044): **online**. Die Regel «Leere Kachel nennt die fehlende Quelle» (#1134), «Weiter von hier» (#1133) und das Regelbuch «Neun Hinweise» (#1137) sind Vorbereitungen ohne sichtbare Änderung (**online**, noch auf keiner Seite benutzt). Velo-Zahlen Teil 2 (#1149) und «Wege deutlicher» in Grün (#1144): **online**.
- **Training** (Wochenpläne, 8 Schritte): Heute passt (#1088), Verpasst? Verschieben (#1096), Wochenlast-Wächter und Entlastungswoche (#1099), Einheiten-Bibliothek (#1113): **online**. Schritt 8 «Nächste Woche» (#1128): **online**. Pläne für Skitour, Wandern, Laufen, Kraft, Mobilität und Pläne mischen (#1147): **online**. **Wochenplan** Teil 1 bis 5 (#1230, #1235, #1241, #1246, #1247): Planer, Seite mit Stunden und Einheiten, Abhaken, Fixtage und Wunschzeit, Wochenstern und leichtere Woche: **online**.
- **Touren und Planen (online):** vier Wege auf der Tourkarte und «n warten auf Rückblick» (#1125), Wochen-Abschluss am Sonntag mit «Auf Montag verschieben» (#973).
- **Persönliches Lernen:** alle sechs Ideen **online**. **Fragen aus deinen Daten:** Stufe 2 und Stufe 3 (To-Dos #956, Eigene Regeln #1011) **online**.
- **Sieben Cockpit-Ideen** (03.11., «werden alle gebaut»): Signale zuerst (Idee 3, dann 5 zusammen mit Aktiv/Auswerten), Fragen (7) und Versuche (6), Ghost (4), Belastung (1, 2). Grenzen: das Wetter gibt es nur als Tageswert am Wohnort, es werden keine Rohdaten-Ströme gespeichert (also kein Live-Ghost), Ruhepuls, HRV und Schlaf sind nicht vorhersagbar. **Stand je Idee in den Threads prüfen.**

### 2.6 Entdecken, Sammeln, Träume, Neuland

- **Träume und Neuland online:** N6 Feierabend-Biwak (#920), N7 Zug hin, Velo heim (#934), N8 Passt jetzt (#900), N9 Sonnenaufgang auf dem Hügel (#994), N10 Eine Fundliste (#1048), N12 Ein Abenteuer im Monat (#1042), N18 Türme, Brücken, Wasserfälle aus OpenStreetMap (#1046), N19 Abenteuer-Würfel (#1034); dazu Reise-Wünsche mit Jahreszeit (#974), Kompass-Träume und Reise-Wünsche an einem Ort (#1080), «Wege hierher» in Neuland (#1087). **Offen, mit «ok»:** Untergrund der Anfahrt (#1093), Sammlungen mit Bild und Farbton (#1094). Den genauen Stand je Schritt zeigt `docs/releases/` und die Seite «Neu seit gestern».
- **Sammlungen:** als Seite teilen, drucken, mit einer Tour verknüpfen (#962) und eine geteilte Sammlung mit einem Tippen übernehmen (#1103): **online**.
- **Entdecken und Sammeln** (sechs Ideen, 04.11.): Die **Sammel-Wand** (Stempel, Pässe, Gipfel, Neuland, Sterne auf einer Seite, #940) ist **online**; das Nebelmeer-Regal dazu ist **offen** (#1043). Übrig sind Wege zum selben Ziel, Challenges nach Gelegenheit, Touren als Geschichten und die Entdeckerkarte; die Reihenfolge war: erst «Warum zählt das?», dann **eine** Pass-Regel. Stand: **in der Fragerunde**, Antworten von dir ausstehend.
- **Idee für später:** Pass-Sprint (kleines Spiel, H5 im Geheimmenü).

### 2.7 Bewegung, Schmunzeln, Geheimmenü (die 30 Ideen vom 03.11.)

- **Paket A** Seitenwechsel (Ideen 2 und 5 am 11.11.2026 wieder entfernt, Noah «c»), **Paket B** Packen fühlt sich echt an, **Paket C** Velo lebt, **Paket D** Laden, leere Seiten, Wetter (**online** am 04.11.), **Paket E** Touren als Sammlung und **Paket G** Heute (Landschaftsbild #783, danach der starke Knopf #1090): laut der Doku-Änderung #1107 **gebaut**; **Paket F** Schmunzel-Ideen (Velo im Logo online; Jahreszeit, Nussgipfel-Rechner, Mundart-Wetter, Murmeltier gewählt bzw. online). Dein Satz: «Je Paket ein Bau-Thread, je Idee ein kleiner PR.» Den Stand je Idee zeigt `docs/vorhaben-liste.md`.
- **Geheimmenü hinter fünfmal «PG»:** H1 Kuhglocken (Ton nur mit Schalter), H2 Murmeltier, H6 Velo-Weisheit, H7 Alpenpanorama, H8 Platten, H9 Logo-Wetter: alle **online**. H3, H4, H10, H11 nicht gewählt. H5 Pass-Sprint nur Idee.
- **Neuer Schwung 2** (05.11., Ideen A bis G, nicht zu verwechseln mit den Paketen A bis G oben): als Liste in der Vorhaben-Liste gespeichert (#935, online). A Tempo-Runde und B Beschlossenes ausliefern laufen (Tempo-Runde 4 und 5 sind online: #961, #955, #950, #948, #1009); F Sammel-Wand ist online (siehe 2.6), G Rückwärts-Plan ist «Weg zum Ziel» (siehe 2.9). **C** Nutzungs-Spiegel und «Zuletzt» (Teil davon: «Zuletzt geöffnet» in der Suche, #975, online), **D** Winter-Seite, **E** Jahresrückblick zum Teilen sind **Ideen für später**.
- **Neuer Schwung 1** (26.10., Stil «Kacheln mit Tiefe», Bewegung überall sanft): Schritte 1 und 2 gebaut; die Schritte 3 bis 11 stehen in `docs/vorhaben-liste.md`.

### 2.8 Tennis und Angebote (Tennislehrer-Journey)

- **Online:** Anfrage, Rechnung zur Buchung, Sammelrechnung, Kundenliste, späte Absage, Barzahlung, Regen-Absage mit Ersatzzeiten, Stundenkarte, Abo (fester Monatspreis), Warteliste mit Heute-Hinweis (#919), Gruppenstunden (#906), **Fester Termin für Stammkunden** (#936), **Gutscheine** (#1004), **ein Ort «Tennis»** mit den Tabs Angebote und Kunden (`#/me/tennis`, #1086).
- **Beschlossen, in dieser Reihenfolge:** Erinnerungen, Probestunde, automatische Erinnerungs-Mail (nur vorbereitet). Die Zahlart Überweisung neben TWINT, Bank-QR und Bar: Stand im Thread prüfen.
- **Flyer** (05.11.): Bereich «Tennis» (A) ist mit `#/me/tennis` **online**. Beschlossen: Flyer auf Deutsch 16:9 (B), A4, Quadrat und Englisch (C), Stufen und Art, Flyer pro Stufe (D), Anmeldeseite mit QR-Code (E), Bestätigungs-Mail (F), Teilnehmerliste mit Anmeldeschluss und Warteliste (G). Das Mockup hast du freigegeben; jeder Teil bekommt sein eigenes «ok». Vorlagen und Fotos bleiben privat.
- **Spielerplus-Kalender:** Team-Termine aus dem Kalender-Link in Woche, Heute und auf der Sportseite (#1002, **online**). Der Link enthält einen geheimen Schlüssel und steht nie im Repo oder Chat.
- **Hinweis:** Wenn `api/` sich ändert, den Server «packgen» von Hand neu bereitstellen und auf READY prüfen.

### 2.9 Wegweiser, Alles hier, Auffindbarkeit, Weg zum Ziel

- **Versteckte Funktionen:** alle neun Schritte **online**. **Wegweiser statt Katalog** (26 PRs): Teil A (Absprünge), Teil B (Inhalte pro Bereich), Teil C. Den Stand zeigt `docs/vorhaben.md` Nr. 17.
- **Verlust-Wächter** (#1111, **online**): ein Test auf jedem PR wird rot, wenn beim Vereinfachen eine Funktion verloren geht oder nicht mehr auffindbar ist. Geplante Folgearbeit aus dem Vereinfachen: «Weiter von hier» (#1133) und «Leere Kachel nennt die fehlende Quelle» (#1134), beides **online**, noch auf keiner Seite benutzt.
- **Weg zum Ziel** (`#/trips/weg`, Rückwärts-Plan zum grossen Ziel): Gerüst (#1050), die Seite unter Touren (#1070), die Seite als eine Linie mit Punkten, Bearbeiten hinter «…» (#1117, Entwurf G1) und Schrittarten, die sich selbst anmelden (#1098), dazu das Wetterfenster ab 7 Tagen vor dem Start (#1138): **online**. «Start in Tagen», wenn der Start nah ist (#1145), und die Erholungskarte «Letzte Woche» (#1223): **online**. Schrittarten online: Rennplanung, Organisation, Probefahrten 50, 100, 200 km, Erholung, Velo bereit, Trainingsfortschritt, Verpflegung testen, Nachtplan, Packen testen, GPS-Tracker.
- **Umsetzungs-Prüfung** (du hast «a» gesagt am 07.11.): eine Plan-Datei `docs/plan-ganze-app.md` mit Wächter-Test (rot, wenn ein «online»-Schritt seinen Weg verliert), nach jedem Merge eine Zeile «Plan: X von Y online» und ein Abnahme-Bericht pro Schritt. Plan-Datei und Wächter sind **online** (#1135, #1210); den Stand zeigt `node scripts/plan-stand.mjs` («Plan: X von Y online»; am 29.11.: 11 von 18, am 06.12.: 16 von 18). Die Reihenfolge der Schritte steht in der Plan-Datei.
- **Schritt 0 und danach** (du hast am 07.11. entschieden): «Tour-Stand» und «Meine Datenquellen» als zwei PRs; danach Pfad-Baustein auf der Linie von «Weg zum Ziel», «Meine Tour» auf Heute, Ort-Vorlage Velos (mit den 5 Gruppen wie in Packen, #1131) und der Datencenter-Reiter «Fragen». Je ein Bau-Thread, sobald der Vorgänger online ist. Alles **beschlossen, noch nicht gebaut**.

### 2.10 Das grosse Durchklicken (Etappen)

Beschlossen am 05.11. («1b 2b 3a»): sechs Etappen nacheinander plus Schlussbericht. Fehler mit gleicher Ursache werden ein PR, höchstens fünf offen. Der Prompt liegt unter `prompts/frontend-durchklick/` im Projektordner, geändert wird nur die Zeile `ETAPPE = N`.

| Etappe | Bereich | Stand |
|---|---|---|
| 1 | Heute und Ich | **fertig**, Fehler behoben, Wächter «jeder Text hat Deutsch» (#907) |
| 2 | Touren und Packen, Material | **fertig**, Fehler behoben (zuletzt Fragen 1a bis 5a: #944, #947, #949, #953, #959, #1001) |
| 3 | Unterwegs und Wetter | **Stand im Thread prüfen** (am 05.11. wartete sie auf dein «ok Bericht 2»; ein Fix «Unterwegs ohne Tour» ist online, #1012) |
| 4 | Velos und Alltag | Fehler-PRs **online** (E4-001, -002, -004, -005, Doppeltipp-Schutz #1017, «Velos zuerst» #1018, Velokarte #1016); #976 (E4-003, Merken) **offen** |
| 5 | Aktiv und Auswerten | Fehler-PRs **online** (E5-001 bis E5-005, Fragen 1a bis 3a: #1021, #1023, #1024) |
| 6 | Querschnitt (320 px, hell und dunkel, Deutsch und Englisch, lange Wörter) | Fehler-PRs **online** (zum Beispiel E6-001 bis E6-010 und E6-012, «Zum Inhalt springen» #1010, Notizen behalten Text #1019) |
| 7 | Schlussbericht: verbessern, Stärken, Design-Vorschläge | **Stand im Thread prüfen** |

Verworfen (du am 05.11.): ein Wächter gegen doppelte Klassennamen und eine Meldung bei «1,5» im Gewichtsfeld. Befunde mit echten Daten bleiben im privaten Ordner.

### 2.11 Tempo, Start-Grösse, Tests

- **Start-JavaScript:** Grenze 5,0 MB (Warnung bei 90 %); am 05.11. etwa 3,4 MB. Die Kern-Grenze von 3 MB für eine einzelne Datei gilt weiter.
- **Tempo-Runden:** Material-Suche (#886), Tagescheck (#895), «Meine Sportarten» (#910), Analyse (#948), Neuland (#950), Meilensteine (#955), Bausteine (#961), Wächter Seitengrösse (#1009): alle **online**. Schwere Reiter (Träume etwa 0,8 s, Pflege etwa 1,2 s) sind vor allem Browser-Aufbau, keine eigenen PRs.
- **Tests und CI:** Handy-Tests laufen erst nach dem Label «ok», nur für die Seiten, die der PR berührt (#979), Schlangen-Ampel (#992). Der Handy-Teil darf 50 statt 35 Minuten laufen (#1058). Bekannte Flakes: Analyse-Test Zeile 58 (Fix #1106 offen, mit «ok»), PF12, mailin, minitools, Tagebuch-Erinnerung, e2e-part 3. Ein Neustart pro PR bei einem Flake ist erlaubt; neuer Push bricht einen laufenden Lauf ab; ein Lauf dauert 40 bis 60 Minuten, der Deploy 4 bis 10. Nacht-Roboter «Langes Wort» (#1031) prüft jede Nacht die Seitenbreite. Ablauf im [Technik-Handbuch](technik-handbuch.md#6-tests-und-ci).

### 2.12 Weitere Vorhaben mit Stand «beschlossen» oder «Idee»

Die vollständige Liste mit Ziel, Grösse und Nutzen steht in [Alle Vorhaben](vorhaben-liste.md) (nach den sechs Zielen geordnet) und in [Geplante Vorhaben](vorhaben.md) (mit Warum und Beispiel). Beide gelten für Einzelheiten; **diese Datei ist der aktuelle Überblick**.

### 2.13 Bewusst nicht

Foto-KI für Material, Live-Sync über Drive, fremde Einbettungen (nur Links), Privat-Zone beim Teilen, Inhalte anderer Nutzer, native App, Cloudflare, Google-Maps-Kacheln, Sturzerkennung, App verkaufen, Vercel-Kommentarleiste. Rennrad-Profil bei den Tourenvorschlägen. Mehr dazu und die Gründe: [Verlauf und Entscheide](verlauf-und-entscheide.md#6-abgelehnte-und-gestrichene-ideen).

---

## 3. Was auf dich wartet (höchstens die wichtigsten)

1. **Nichts zum Freigeben:** die Änderungen in der Prüfung tragen dein «ok» oder gehen bei Grün von selbst online. «Ändern» im Thread stoppt einen PR.
2. **Von dir zu tun:** den Thread «Skipiste als Abhaken-Aktivität erfassen» weiterführen (die App über das Symbol auf dem Startbildschirm öffnen und «Speichern» nochmals probieren; Schritte stehen im Thread); ein frisches Backup vom Sonntag in den privaten Ordner legen, damit «Deine Woche in Worten» die ganze Woche sieht.
3. **Noch offen aus den Vorwochen** (falls nicht erledigt): die alte Drive-Datei löschen und den Kopplungscode erneuern; die Liste «Selten gebraucht»; den Booking-Link der Etappen-Karte am Handy testen.
4. **Kurs-Check** im Wochenbrief: eine a/b-Frage.

Alles Weitere: [Noah-Wissen](noah-wissen.md).

---

## 4. So bleibt sie aktuell

- Jeder PR schreibt **nur seine eigene Release-Datei** (`docs/releases/<name>.md`) und, wenn eine neue Funktion dazukommt, seine Zeile in `docs/app-stand.md`. So ändern zwei PRs nie dieselbe Zeile.
- **Diese Datei** führt der Sonntags-Brief nach (offene PRs von GitHub, Beschlüsse aus den Threads). Er ändert nur, was sich geändert hat, und löscht Erledigtes.
- Wer sie anfasst, prüft zuerst auf GitHub, ob ein Punkt noch offen ist, und schreibt keine Versionsnummer und keine privaten Daten hinein.
