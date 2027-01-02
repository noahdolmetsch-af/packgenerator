/**
 * Was bleibt auf dem Gerät und was geht in den Geräteabgleich (Noah 23.11.2026: «ich dachte, dass alles immer automatisch,
 * immer 1:1 gespiegelt wird»). The sync (engine.js) carries everything that sits in the database (Dexie, `DATA_TABLES`), except the
 * rows named in `syncLocal` (db.js). What the app keeps in the browser's own small storage (localStorage / sessionStorage) is NOT
 * in the database and never reaches the other device. This file lists, per source file, what such a file keeps there and why it is
 * fine that it stays; tests/abgleich-karte.test.js stops the build when a file starts using that storage without a row here, and
 * when a database table is neither synced nor named below. A choice that the person made and wants on both devices belongs in the
 * database (a setting), not in here.
 *   ansicht  – how the page looks on this device: view, sort, filter, language, colour, last opened (each device its own, by design)
 *   gemerkt  – what this device has already shown or dismissed (tips, news, hints)
 *   laufend  – something running or waiting on this device (timer, tour, live ride, draft, reload guard, a wish between two pages)
 *   bewusst  – decided by Noah to stay on this device (the questions the app could not answer, 21.11.2026 «5a»; own arrangement of the pages, «5a»)
 *   privat   – secrets and accounts that stay on this device on purpose (payment, keys, tokens, offline copies)
 */
export const GERAET_KINDS = {
  ansicht: 'Wie die Seite auf diesem Gerät aussieht (Ansicht, Sortierung, Filter, Sprache, Farbe, zuletzt geöffnet). Jedes Gerät hat seine eigene.',
  gemerkt: 'Was dieses Gerät schon gezeigt hat oder was du hier weggetippt hast (Tipps, Neuigkeiten, Hinweise, «Heute nicht mehr»).',
  laufend: 'Etwas, das gerade auf diesem Gerät läuft oder zwischen zwei Seiten wartet (Timer, Rundgang, Live-Fahrt, Entwurf).',
  bewusst: 'Von dir so entschieden: bleibt auf diesem Gerät (zum Beispiel die Fragen, die die App nicht beantworten konnte, und deine eigene Anordnung der Seiten).',
  privat: 'Zugänge und Schlüssel, die mit Absicht nur auf diesem Gerät bleiben (Bezahlen, Strava-Schlüssel, Push, KI im Gerät).',
};

/** Tables of the database that never go to the other device, and why. */
export const TABELLEN_NUR_GERAET = {
  meta: 'Die Notizen des Abgleichs selbst und was dieses Gerät sich merkt (nie in einer Sicherung).',
  gEvents: 'Kopie der Google-Termine: Google hat das Original, beide Geräte holen sie selbst.',
  gTasks: 'Kopie der Google-Aufgaben: Google hat das Original, beide Geräte holen sie selbst.',
  activitiesLite: 'Zusammenfassung der Aktivitäten ohne die Rohkurven: wird auf jedem Gerät aus den Aktivitäten selbst gebaut und nachgeführt (nie in einer Sicherung, nie im Abgleich).',
  logbuch: 'Verbesserungs-Logbuch: bleibt auf dem Gerät (Noah 21.11.2026), kommt in die Sicherung.',
};

/** Source file (under src/) → kind. */
export const GERAET_DATEIEN = {
  'App.svelte': 'laufend',
  'booking/Book.svelte': 'privat',
  'lib/DataPanel.svelte': 'laufend',
  'lib/fenster/FensterKarte.svelte': 'gemerkt', // «Not this week»: the Monday of the week that is put away; a tap away on this device, like «Not now»
  'lib/skivorschlaege/SkiVorschlaege.svelte': 'ansicht',
  'lib/vorschlaege/Bereich.svelte': 'ansicht', // the choice Mountain bike | Ski of the suggestions, kept on this device like the page's own view
  'lib/skivorschlaege/SkiRouten.svelte': 'ansicht', // reads the filter of the suggestions page («Neue Tour» bei Skitouren), writes nothing
  'lib/skivorschlaege/blatt/Tourenblatt.svelte': 'ansicht', // the warning region of the avalanche bulletin, chosen once; a place on this device, not a setting of the person
  'lib/vision/PackPhoto.svelte': 'gemerkt', // «the recognition is loaded on this device»: the 30 MB hint stays away once it has been (the model itself lives in this browser)
  'lib/TestBar.svelte': 'laufend', // Testkopie (?test): «Reset» clears the test keys of this tab's copy
  'lib/testboot.js': 'laufend', // Testkopie: its own keys (test:) instead of the real ones
  'lib/testmodus.js': 'laufend', // Testkopie: the tab remembers that it is a test copy
  'lib/anpassen.js': 'bewusst',
  'lib/assistent/PlanHelp.svelte': 'laufend',
  'lib/assistent/offen.js': 'bewusst',
  'lib/autofresh.js': 'laufend',
  'lib/route/serverpause.js': 'laufend', // a map server that asked to be left alone for a while (Noah 28.12.2026)
  'lib/bedienung.svelte.js': 'ansicht',
  'lib/behind.js': 'laufend',
  'lib/bikes/IdeasFold.svelte': 'laufend',
  'lib/bikes/SetupTab.svelte': 'laufend',
  'lib/bikes/seen.js': 'gemerkt',
  'lib/care/CareTab.svelte': 'ansicht',
  'lib/care/PartsTable.svelte': 'ansicht',
  'lib/clear/AlertLine.svelte': 'gemerkt',
  'lib/clear/news.svelte.js': 'laufend',
  'lib/debrief/Pace.svelte': 'ansicht',
  'lib/demo.js': 'laufend',
  'lib/dictation.svelte.js': 'ansicht',
  'lib/domains.js': 'ansicht',
  'lib/draw/DrawSheet.svelte': 'ansicht',
  'lib/fehler/felog.js': 'laufend',
  'lib/firststart.js': 'gemerkt',
  'lib/hadData.js': 'gemerkt', // «this device had data» (Noah «1-4a» 18.12.2026): the mark has to survive an emptied database, so it lives next to it
  'lib/flow/NachtragHint.svelte': 'gemerkt',
  'lib/flow/hobby/MsHow.svelte': 'gemerkt',
  'lib/flow/ui.svelte.js': 'laufend',
  'lib/flow/haken-zeitraum.svelte.js': 'ansicht',
  'lib/flow/zeitraum.svelte.js': 'ansicht',
  'lib/flow/wochendetail.svelte.js': 'ansicht', // Detailgrad des Wochenblicks (Ruhig · Mehr · Alles), eine Ansichtswahl wie der Zeitraum
  'lib/frei/Nacht.svelte': 'ansicht',
  'lib/frei/Naechstes.svelte': 'ansicht',
  'lib/gear/AssignDialog.svelte': 'ansicht',
  'lib/gear/ItemDialog.svelte': 'ansicht',
  'lib/gear/detail.js': 'ansicht',
  'lib/hoeren/player.svelte.js': 'laufend', // «Weiterhören» (Noah 20.12.2026): what was on and its place, written at once before an update reloads the page
  'lib/home/BikeCards.svelte': 'laufend',
  'lib/home/Continue.svelte': 'gemerkt',
  'lib/nichtjetzt/nichtjetzt.svelte.js': 'gemerkt', // «Nicht jetzt» (Noah 01.12.2026): what was put away on Heute stays on this device, like the old «Heute nicht»
  'lib/home/FlowCard.svelte': 'gemerkt',
  'lib/home/HomeWindow.svelte': 'gemerkt',
  'lib/home/HoerenWeiter.svelte': 'gemerkt',
  'lib/home/NeuSeitCard.svelte': 'gemerkt',
  'lib/home/homeFold.js': 'ansicht',
  'lib/i18n.svelte.js': 'ansicht',
  'lib/know/featureData.js': 'ansicht',
  'lib/know/featureRun.js': 'laufend',
  'lib/know/newsRun.js': 'laufend',
  'lib/know/neufenster.js': 'gemerkt', // Update-Fenster (Noah 30.11.2026): the version seen last and «Later» (an hour) stay on this device
  'lib/know/wasneuStore.js': 'gemerkt',
  'lib/lastchoice.js': 'ansicht',
  'lib/listtable.js': 'ansicht',
  'lib/localai/localai.svelte.js': 'privat',
  'lib/localai/models.js': 'privat',
  'lib/logbuch/fehler.js': 'laufend',
  'lib/logo/logo.svelte.js': 'ansicht',
  'lib/mail/intake.svelte.js': 'privat',
  'lib/map/groundpref.svelte.js': 'ansicht',
  'lib/map/maplib.js': 'ansicht',
  'lib/mountain/SwissMap.svelte': 'ansicht',
  'lib/nav.js': 'ansicht',
  'lib/nav/Search.svelte': 'ansicht',
  'lib/nav/eingang.js': 'laufend',
  'lib/nav/herkunft.svelte.js': 'laufend',
  'lib/nav/keyhint.js': 'gemerkt',
  'lib/nav/lazy.js': 'laufend',
  'lib/nav/scrollmem.js': 'laufend',
  'lib/nav/uimem.js': 'ansicht',
  'lib/notes/richtext.js': 'ansicht',
  'lib/pack/CalmPack.svelte': 'laufend',
  'lib/pack/PackDay.svelte': 'ansicht',
  'lib/touren/PlanNext.svelte': 'laufend',
  'lib/pack/PackMore.svelte': 'ansicht',
  'lib/pay/invoices.js': 'privat',
  'lib/pay/licence.js': 'privat',
  'lib/pay/report.js': 'privat',
  'lib/pay/shop.js': 'privat',
  'lib/push/client.js': 'privat',
  'lib/race/Check.svelte': 'ansicht',
  'lib/race/ride/Box.svelte': 'ansicht',
  'lib/readaloud.js': 'ansicht',
  'lib/reroute.js': 'laufend',
  'lib/review/Hub.svelte': 'ansicht',
  'lib/review/TripSaved.svelte': 'ansicht',
  'lib/review/state.js': 'ansicht',
  'lib/ridejourney.js': 'laufend',
  'lib/ski/SkiTurn.svelte': 'gemerkt',
  'lib/strava/client.svelte.js': 'privat',
  'lib/suche/lernen.js': 'bewusst', // «Die Suche lernt, was du öffnest» (Noah 24.11.2026 «1-4a»): nur auf diesem Gerät, nicht im Backup
  'lib/suche/suche.svelte.js': 'ansicht',
  'lib/sync/SyncPanel.svelte': 'laufend',
  'lib/sync/auto.svelte.js': 'laufend',
  'lib/tag/lage-lokal.js': 'bewusst', // «Für heute» (Noah 29.11.2026 «1a 2a 3a 4a»): der Regler und was «Passt nicht» lernt bleiben nur auf diesem Gerät
  'lib/tagebuch/Reminder.svelte': 'gemerkt',
  'lib/tempo/messer.js': 'laufend',
  'lib/theme.svelte.js': 'ansicht',
  'lib/timer/run.svelte.js': 'laufend',
  'lib/tour.js': 'laufend',
  'lib/trip/ending.js': 'laufend',
  'lib/ui/ErscheintWenn.svelte': 'laufend',
  'lib/ui/keeptyped.js': 'laufend',
  'lib/unterwegs/handschuh.svelte.js': 'ansicht',
  'main.js': 'laufend',
  'pages/Abfahrt.svelte': 'ansicht',
  'pages/Agenda.svelte': 'ansicht',
  'pages/Analyse.svelte': 'ansicht',
  'pages/AuswertenVerlauf.svelte': 'ansicht',
  'pages/Chronik.svelte': 'ansicht',
  'pages/Debrief.svelte': 'ansicht',
  'pages/Gear.svelte': 'ansicht',
  'pages/Gruppe.svelte': 'laufend',
  'pages/Heatmap.svelte': 'ansicht',
  'pages/Home.svelte': 'ansicht',
  'pages/Live.svelte': 'laufend',
  'pages/Me.svelte': 'laufend',
  'pages/Neuland.svelte': 'ansicht',
  'pages/Pack.svelte': 'ansicht',
  'pages/PackVorschlag.svelte': 'laufend',
  'pages/Ride.svelte': 'ansicht',
  'pages/Tagebuch.svelte': 'ansicht',
  'pages/Tag.svelte': 'ansicht',
  'pages/Templates.svelte': 'ansicht',
  'pages/Trash.svelte': 'gemerkt',
  'pages/Trips.svelte': 'ansicht',
  'pages/Vorschlaege.svelte': 'ansicht',
  'pages/Wardrobe.svelte': 'ansicht',
  'pages/analyse/AnalyseWert.svelte': 'ansicht',
  'pages/analyse/Diagramm.svelte': 'ansicht',
  'pages/analyse/Muster.svelte': 'ansicht',
  'pages/analyse/Vergleiche.svelte': 'ansicht',
  'pages/analyse/Zusammenhang.svelte': 'ansicht',
  'pages/flow/AlleAktivitaeten.svelte': 'ansicht', // the filter, the search and the order of the list of activities: only this tab, until you close it (the tab's own small storage), so a row you open and come back keeps them (Noah «3a» 29.12.2026)
  'pages/flow/Gipfelbuch.svelte': 'ansicht', // the view of the summit book you chose last (Album, List, Collections)
  'start.js': 'gemerkt',
};
