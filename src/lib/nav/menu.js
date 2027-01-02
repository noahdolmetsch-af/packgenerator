/**
 * v0.76.0 «Fünf Orte» 1 (Noah 10.10.2026): the menu «More» is gone. Every page has one home:
 * - the five places (Today, Trips, Gear, Bikes, Active) in the bar, with their pages in the sidebar,
 * - «Ich» (top right, #/me) for the Inbox, the notes, your data and what the app can do,
 * - «New» (+) for everything you create.
 * These rows are what the search finds besides gear, trips, bikes and notes; group: the place a
 * page lives under (its name shows under the result). The trip tabs stay in the trip band.
 * (v0.38.0 had the same rows in the four groups of «More».)
 *
 * Titles are English keys for t(); words: what the search also matches (English and German).
 * A row has an href (a page) or an action (nav.js does it, see Search.svelte and pages/Me.svelte).
 */
export const PAGE_GROUPS = [
  {
    key: 'trips',
    name: 'Trips|place',
    rows: [
      // Gesamttest 20.10.2026 B3 (Noah «3a»): Touren › Fahrten, every Strava activity
      { id: 'rides', title: 'Rides from Strava', href: '#/trips/rides', icon: 'route', words: 'rides fahrten strava activities aktivitäten aktivität activity abgeschlossene touren completed rides runs läufe wanderungen hikes commute arbeitsweg' },
      { id: 'templates', title: 'Templates', href: '#/pack/templates', icon: 'file', words: 'templates template vorlagen vorlage meine vorlagen kits kit packing lists packlisten packliste set sets packset packsets setup setups packliste speichern merken gespeichert wiederverwenden wiederverwendbar tourvorlage packvorlage save reuse saved' },
      // v0.49.0 R1 (Noah 4a): one page «Rückblick» (the last ride, the 12 months, trips compared);
      // «Letzte 12 Monate» and «Touren vergleichen» are parts of it, their words find it.
      { id: 'debriefs', title: 'Rides|trips', href: '#/debrief', icon: 'chart', words: 'rides fahrten fahrt look back rückblick rückblicke debriefs debrief last 12 months letzte 12 monate review jahr year jahresrückblick statistik statistics numbers zahlen compare vergleichen vergleich trend' },
      { id: 'past', title: 'Past trips', href: '#/pack/past', icon: 'calendar', words: 'past trips vergangene touren finished vorbei archiv table tabelle' },
      { id: 'learnings', title: 'Learnings', href: '#/debrief/learnings', icon: 'book', words: 'learnings learning lernen gelernt erkenntnisse what the app learned was die app gelernt hat' },
      { id: 'pace', title: 'Your pace', href: '#/debrief/pace', icon: 'gauge', words: 'pace tempo speed geschwindigkeit gpx riding time fahrzeit' },
      // v0.97.0 «Skitouren»: Touren › Skitouren (next tour, backpack check, start check, care, after the tour)
      { id: 'ski', title: 'Ski tours', href: '#/ski', icon: 'route', words: 'ski tours skitouren skitour ski touring skitouren rucksack-check backpack check start-check lvs lawine avalanche bulletin umkehrzeit turnaround saison-pflege season care felle skins wachsen wax gipfel peak höhenmeter' },
      // Verpflegung (Noah 19.10.2026 «1a»): food and water per section between shops
      { id: 'fuel', title: 'Food and water|fuel', href: '#/trips/fuel', icon: 'route', words: 'food and water verpflegung verpflegungsplan verpflegungsstrategie essen trinken wasser kohlenhydrate carbs carbohydrates gel riegel bar flaschen bottles supermarkt laden shop nachschub resupply fueling fuelling ultra rennen' },
      { id: 'fuerheute', title: 'For today|vs', href: '#/trips/abenteuer/naechstes', icon: 'route', words: 'für heute for today als nächstes up next nächstes abenteuer next adventure woche week los go nebelmeer vorschläge suggestions träume auslöser' }, // «Vorschläge unter einem Dach» (Noah «1-5a» 02.01.2027): the old «Als Nächstes» is the switch «Für heute»
      { id: 'gemeinden', title: 'New municipalities', href: '#/trips/gemeinden', icon: 'route', words: 'new municipalities neue gemeinden gemeinde municipality ort orte besucht visited karte map' },
      { id: 'compare', title: 'Trips side by side', href: '#/trips/compare', icon: 'route', words: 'touren nebeneinander vergleichen compare two trips zwei touren überschneiden overlap gleichzeitig material geteilt doppelt offene aufgaben' },
      // «Reise-Links» (Noah 19.10.2026 «1b 2b 3a 4a 5b»): stay, flights, getting there, abroad
      { id: 'travel', title: 'Travel links', href: '#/travel', icon: 'link', words: 'travel links reise-links reiselinks booking booking.com airbnb hostelworld hotel unterkunft übernachten flight flug flightradar flightradar24 google flights flugnummer auto car google maps rome2rio anreise ausland abroad eda reisehinweise wikivoyage warmshowers hütte hut sac tracking' },
    ],
  },
  {
    key: 'gear',
    name: 'Gear|place',
    rows: [
      // V5: Material is no place of its own any more (a tab of «Velos und Material»), so its start page is a row here
      { id: 'gearpage', title: 'Gear|place', href: '#/gear', icon: 'file', words: 'gear material ausrüstung sachen inventar inventory alle teile all items everything you own weight gewicht' },
      { id: 'favorites', title: 'Proven things', href: '#/favorites', icon: 'star', words: 'proven things bewährtes bewährt favourites favorites favourite favorite best things lieblingsstücke favoriten beste' },
      // v0.32.0 (finding 5, stage 1): the old words (role, worn, every trip, kits) find the new places.
      { id: 'blocks', title: 'Building blocks', href: '#/blocks', icon: 'layers', words: 'building blocks block bausteine baustein sets set standard always with you immer dabei with the night mit nacht to add dazunehmen role rolle every trip jeder tour' },
      // v0.66.0 (Noah 4a): one block after the other, keep / out / elsewhere.
      { id: 'packcleanup', title: 'Tidy up the packing list', href: '#/blocks/aufraeumen', icon: 'layers', words: 'tidy up packing list packliste aufräumen aufraeumen bereinigen zu viel zu lang weniger immer dabei standard reparatur tagestour licht stirnlampe kalt sehr kalt eisig kälte' },
      { id: 'blockcheck', title: 'Check building blocks', href: '#/blocks/check', icon: 'layers', words: 'check building blocks bausteine prüfen pruefen review blocks aufräumen tidy' },
      // v0.42.0 (Noah 1): the clothing by layer and body zone.
      // Paket H «Packen leichter» (Noah 19.10.2026 «2b», «5 a und b»): supplies with expiry and what is lent out
      { id: 'supplies', title: 'Supplies', href: '#/gear/supplies', icon: 'calendar', words: 'supplies vorrat vorräte ablauf ablaufdatum haltbar mindesthaltbar best before expiry bestand stock nachkaufen buy again einkauf einkaufsliste shopping list' },
      { id: 'lend', title: 'Lent out', href: '#/gear/lend', icon: 'user', words: 'lent out ausgeliehen ausleihen leihen leihliste lend borrow gast gäste guests rückgabe return wer hat was' },
      // Strombudget (Noah 19.10.2026 «2a»): power budget per trip and power bank calculator
      { id: 'power', title: 'Power|electric', href: '#/gear/power', icon: 'zap', words: 'power strom strombudget akku batterie battery power bank powerbank laden charge charging stecker charger ladegerät reicht der akku energie wh mah' },
      { id: 'wardrobe', title: 'Wardrobe', href: '#/wardrobe', icon: 'shirt', words: 'wardrobe clothing clothes layers onion kleiderschrank kleider kleidung schicht schichten zwiebel' },
    ],
  },
  {
    key: 'active',
    name: 'Week|place',
    rows: [
      // v0.51.0 «Im Flow»; v0.76.0: the place «Aktiv».
      { id: 'flow', title: 'In the flow', href: '#/flow', icon: 'flow', words: 'in the flow im flow flow aktiv active goals ziele sport training meditation yoga rings ringe daily check tagescheck stopwatch stoppuhr countdown habit gewohnheit' },
      // hobby pages 1: Aktiv › Aktivität and Meilensteine
      { id: 'activity', title: 'My sports|tab', href: '#/flow/sports', icon: 'flow', words: 'meine sportarten my sports sportart sportarten sport ziel ziele goals activity aktivität hobby hobbys tiles kacheln kissenzeit pedal-glück filzball boden-küsse rings ringe sauna spaziergang walk ideas ideen erholen recovery fun spass' },
      // «Aktiv neu» (Noah 22.10.2026): what you look at is its own place «Auswerten»
      { id: 'auswerten', title: 'Analysis|place', href: '#/auswerten', icon: 'flow', words: 'auswerten analysis analyse form bereitschaft readiness körperwerte body values fahrten rides strava wi gahts verlauf history erkenntnisse insights gewicht weight impulse haken ausgewertet' },
      { id: 'milestones', title: 'Milestones', href: '#/flow/milestones', icon: 'star', words: 'milestones meilenstein meilensteine stars sterne stufen stages reward belohnung records rekorde rekord-wand bestwert' },
      // hobby pages 2: Kissenzeit, the meditation page (B1)
      { id: 'meditation', title: 'Meditation', href: '#/flow/act/meditation', icon: 'flow', words: 'meditation meditieren kissenzeit cushion sitzen sitting timer intervalle intervals gong klangschale singing bowl vorlage template om ah hung achtsam mindful zitate quotes' },
      // hobby pages 3 «Nach dem Gong»: the meditation log (B4, B6)
      { id: 'medlog', title: 'Meditation log', href: '#/flow/act/meditation/log', icon: 'flow', words: 'meditation log protokoll sitzungen sessions serie serien streak wärmebild heatmap kalender calendar grafik chart tageszeit time of day monatsvergleich notiz note tiefe depth' },
      // v0.86.0 «Meditation einfach»: «Mehr» of the meditation page (mockup C)
      { id: 'medmore', title: 'Meditation · more', href: '#/flow/act/meditation/mehr', icon: 'flow', words: 'meditation mehr more klang klänge sound sounds anhören listen arten kinds orte dinge places things zitate quotes links alle sterne vorlagen templates verwalten manage' },
    ],
  },
  {
    key: 'me',
    name: 'Me|place',
    rows: [
      { id: 'inbox', title: 'Inbox', href: '#/inbox', icon: 'inbox', words: 'inbox eingang einordnen ablegen abgelegt to sort file zettel beleg' },
      // v0.48.0 (Noah 12a-17a): the Notes page (notes kept, topics, pinned, checklists).
      { id: 'notes', title: 'Notes', href: '#/notes', icon: 'notes', words: 'notes notizen notiz merken checkliste checklist thema topics pinned angeheftet' },
      // «Inspiration» UC2-1: your own links to rigs, packing lists, videos, routes and more.
      { id: 'inspiration', title: 'Inspiration', href: '#/inspiration', icon: 'compass', words: 'inspiration inspiriert links link rigs rig packing lists packlisten videos video routes routen podcast hör-tipps hörtipps products produkte races rennen bikepacking.com ideen ideas' },
      // «Hören» (Noah 05.12.2026): podcast library for the topics of the app
      { id: 'hoeren', title: 'Listen|place', href: '#/hoeren', icon: 'compass', words: 'hören hoeren listen podcast podcasts folgen episoden episodes sendungen shows regale themen audio anhören bikepacking training meditation schlaf erholung skitouren tennis kochen' },
      { id: 'data', title: 'Your data', action: 'data', icon: 'data', words: 'your data deine daten backup sicherung import export restore wiederherstellen' },
      // «Meine KI-Projekte» (Noah 19.10.2026 «2a»): own links to AI projects, threads and chats.
      { id: 'aiprojects', title: 'My AI projects', href: '#/me/ki-projekte', icon: 'sparkles', words: 'ai projects ki projekte claude chatgpt gemini perplexity chats threads links projekt' },
      // v0.97.0 Design-Refresh R1: Ich › Darstellung.
      { id: 'look', title: 'Appearance', href: '#/me/look', icon: 'palette', words: 'appearance darstellung font schrift schriftart colours farben farbwelt salbei sage size grösse gross klein dark dunkel light hell theme stil style' },
      // «Mehr selbst einstellen» (IS 254–258): Ich › Eigene Werte.
      { id: 'werte', title: 'Own values', href: '#/me/werte', icon: 'sliders', words: 'own values eigene werte einstellungen settings packen packtage pack days backup erinnerung reminder km check velo-check kette wachsen chain wax dichtmilch sealant gabel fork werkstatt workshop kalt cold standard vorschläge suggestions tipps tips' },
      // «Suche findet Menü-Seiten» (Noah «jetzt» 11.12.2026, Navigationstest N-1): the pages that only the menu sheet or Ich lead to are page hits under their names
      { id: 'features', title: 'Help and functions', href: '#/features', icon: 'sparkles', words: 'help and functions hilfe und funktionen what the app can do was die app kann features funktionen tips tipps updates neuerungen' },
      { id: 'today', title: 'Today|place', href: '#/', icon: 'file', words: 'today heute startseite start home' },
      { id: 'mybikes', title: 'My bikes|tab', href: '#/bikes', icon: 'route', words: 'my bikes meine velos velos velo bikes and gear velos und material rad räder' },
      { id: 'handbook', title: 'Handbook', href: '#/me/handbook', icon: 'book', words: 'handbook handbuch anleitung schritte steps rundgang tour' },
      { id: 'kurse', title: 'Kursblick', href: '#/kurse', icon: 'chart', words: 'kursblick kurse kurs aktien börse stocks prices preise' },
      { id: 'quick', title: 'Favourites', href: '#/quick', icon: 'star', words: 'favourites favorites favoriten schnellzugriff quick' },
      { id: 'privacy', title: 'Privacy and terms', href: '#/me/privacy', icon: 'file', words: 'privacy and terms datenschutz und nutzung nutzungsbedingungen agb kosten' },
      // v0.76.0: «Ich» itself, with the language (v0.97.0: the look has its own page).
      // Wohnort (Noah 30.11.2026 «5a»): the search finds the home place under its one word and opens its window on Ich.
      { id: 'homeplace', title: 'Home place', href: '#/me?wohnort', icon: 'user', words: 'home place wohnort heimort heimat zuhause wohnadresse' },
      { id: 'me', title: 'Me|place', href: '#/me', icon: 'user', words: 'me ich settings einstellungen language sprache deutsch english home place heimat wohnort heimort keyboard shortcuts tastenkürzel help hilfe version' },
    ],
  },
];

/** Every page row, flat, each with the name of its place. */
export const PAGE_ROWS = PAGE_GROUPS.flatMap((g) => g.rows.map((r) => ({ ...r, group: g.name })));

/**
 * Things to do that the search finds as well ("vorl" → "New template"), each once: they are the
 * entries of "New" and the quick buttons on Today. action: what nav.js does (Search.svelte).
 */
export const ACTIONS = [
  { id: 'trip', title: 'Plan a trip', action: 'trip', words: 'plan a trip new trip tour planen neue tour packing list packliste' },
  { id: 'dayride', title: 'Quick start', action: 'dayride', words: 'quick start schnellstart day ride now tagestour jetzt ausfahrt' },
  { id: 'note', title: 'Note + photo', action: 'note', words: 'note photo notiz foto quick note zettel kaputt fehlte' },
  { id: 'item', title: 'Gear item', action: 'item', words: 'new gear item add item neues teil ausrüstungsteil hinzufügen' },
  { id: 'km', title: 'Log km', action: 'km', words: 'km kilometer counter zähler nachtragen' },
  // v0.41.0 (Noah 1): a recorded ride (GPX) → pauses, planned vs real, learnings.
  { id: 'ride', title: 'Upload ride', href: '#/debrief/ride', words: 'upload ride fahrt hochladen gpx tcx strava garmin komoot wahoo pause pausen geplant planned real track' },
  { id: 'template', title: 'New template from the open trip', href: '#/pack/templates', words: 'new template neue vorlage' },
];
