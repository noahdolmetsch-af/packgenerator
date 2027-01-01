<script>
  import Home from './pages/Home.svelte';
  import LazyPage from './lib/nav/LazyPage.svelte';
    import SeitenInhalt from './lib/ui/SeitenInhalt.svelte'; // «Wegweiser statt Katalog» PR 11
  import SearchHere from './lib/suche/SearchHere.svelte'; // «Suche am Ort» (Warteliste 1, V2)
  import { hereKind } from './lib/suche/ort.js';
    import { warmUp, WARM_UP_MS, reloadForMissingPart } from './lib/nav/lazy.js';
  import { noteHashMove } from './lib/nav/herkunft.svelte.js';
  import { startCounting } from './lib/selten/zaehler.js'; // «Vereinfachen» 9: the last day a page was opened, only on this device
  import SkiTurn from './lib/ski/SkiTurn.svelte';
  import { parseBetween } from './lib/phase.js';
  import FlowLayer from './lib/flow/FlowLayer.svelte';
  import { lastDeleted } from './lib/trash/trash.js'; // «Zuletzt gelöscht» (Noah 23.11.2026 «1a»): ⌘ Z
  import Punkte from './lib/nav/Punkte.svelte'; // «Ruhige Punkte an allen Orten» (Noah 23.11.2026 «4a»)
  import DemoBar from './lib/DemoBar.svelte';
  import TestBar from './lib/TestBar.svelte';
  import LogoRide from './lib/logo/LogoRide.svelte'; // «Geheimnis im Logo» (Idee 29)
  import LogoMark from './lib/logo/LogoMark.svelte'; // «Jahreszeit» (Idee 30)
  import TourHost from './lib/tour/TourHost.svelte';
  import TourStart from './lib/tour/TourStart.svelte';
  import QuickNote from './lib/QuickNote.svelte';
  import NewSheet from './lib/nav/NewSheet.svelte';
  import Search from './lib/nav/Search.svelte';
  import { parseBikesHash } from './lib/bikes.js';
  import { liveQuery } from 'dexie';
  import { rainLimitOf, setRainLimit } from './lib/rainlimit.svelte.js';
  import { PACK_RULES_KEY, setPackRules } from './lib/packrules.svelte.js';
  import { db } from './lib/db.js';
  import { watchTourBike } from './lib/tourbike.svelte.js';
  import { watchVeloImGriff } from './lib/veloimgriff.svelte.js';
  import { watchInspect } from './lib/inspect/live.svelte.js';
  import { wide, phone } from './lib/media.svelte.js';
  import { Plus, Menu } from '@lucide/svelte';
  import { startPushSync } from './lib/push/client.js';
  import { linkFrom } from './lib/notebook.js';
  import { INSPO_WISH } from './lib/inspiration.js';
  import { listsReady } from './lib/listsready.svelte.js';
  import TimerFloat from './lib/timer/TimerFloat.svelte';
  import { weiterHeute } from './lib/hoeren/weiterheute.svelte.js'; // the line «Keep listening» on Heute stands in for the pill there
  import PodFloat from './lib/hoeren/PodFloat.svelte'; // «Hören» player pill (Noah 19.12.2026): what plays, on every page but Hören
  import RemindCard from './lib/remind/RemindCard.svelte';
  import CalmHome from './lib/ruhig/CalmHome.svelte'; // Paket C: on Today the calm view shows only its one thing
  import RuhigLine from './lib/ruhig/RuhigLine.svelte'; // Paket C: workspace, calm view or a due letter
  import SideBar from './lib/nav/SideBar.svelte';
  import PlaceBar from './lib/nav/PlaceBar.svelte';
  import MeButton from './lib/nav/MeButton.svelte';
  import SkipLink from './lib/nav/SkipLink.svelte';
  import HelpButton from './lib/nav/HelpButton.svelte';
  import FavButton from './lib/quick/FavButton.svelte'; // «Favoriten besser sichtbar» (Noah «1a» 13.12.2026): the star next to the search on a phone
  import { menuHere } from './lib/nav/menumore.js';
  import MenuSheet from './lib/nav/MenuSheet.svelte'; // «Menü klarer machen» (Noah «1-5a» 07.12.2026): the list of the sidebar on a phone
  import { helpHere } from './lib/pageinfo/here.svelte.js';
  import MehrInAuswerten from './lib/nav/MehrInAuswerten.svelte'; // «Mehr in Auswerten» at the end of an evaluation outside Auswerten (Noah «a» 01.12.2026)
  import WeiterZu from './lib/nav/WeiterZu.svelte'; // «Weiter zu …» at the end of a page with no way on (Noah 23.11.2026 «ja»)
  import ErscheintWenn from './lib/ui/ErscheintWenn.svelte'; // «Wegweiser» PR 23: «Appears when …»
  import PageFoot from './lib/anpassen/PageFoot.svelte'; // «Anpassen» (Noah 20.10.2026 «1a»)
  import { pageKeyOf } from './lib/anpassen.js';
  import { placeLabel, tabLabel } from './lib/anpassen.svelte.js';
  import Keys from './lib/nav/Keys.svelte';
  import { shortcutOf, typing, isSearchChord, isUndoChord, noFieldActive, G_WAIT } from './lib/nav/keys.js';
  import { sortBikes } from './lib/bikes.js';
  import { activeBikes } from './lib/bikeretire.js';
  import { withVisits } from './lib/workshop.js';
  import { bikeCare } from './lib/readiness.js';
  import { localDay } from './lib/localday.js';
  import { OWN_KEY } from './lib/ownvalues.js';
  import { useOwn } from './lib/ownlive.svelte.js';
  import { checkPart } from './lib/flowcheck.js';
  import { recordError } from './lib/fehler/felog.js';
  import { pageOf, isUnknown, placeOf, redirectOf, tabOf, subOf, keepTab, ALL_PLACES, PLACE_TABS, openTrip, currentTripId } from './lib/nav.js';
import { tripParam } from './lib/tripaddress.js';
  import PlaceTabs from './lib/nav/PlaceTabs.svelte';
  import Explorer from './lib/nav/Explorer.svelte';
  import TabTitle from './lib/nav/TabTitle.svelte'; // «Seitentitel im Browser-Tab» (Noah 23.11.2026 «2a»)
  import PathLine from './lib/nav/PathLine.svelte'; // «Pfad auf jeder Seite» (Noah 28.10.2026 «1a»)
  import { ops } from './lib/bedienung.svelte.js';
  import ErrorPage from './lib/ui/ErrorPage.svelte';
  import NotFound from './lib/ui/NotFound.svelte';
  import OfflineLine from './lib/clear/OfflineLine.svelte';
  import DbWaitLine from './lib/clear/DbWaitLine.svelte';
  import ComebackWindow from './lib/clear/ComebackWindow.svelte';
  import NeuFenster from './lib/know/NeuFenster.svelte'; // «Update-Fenster» (Noah 30.11.2026 «1b 2b 3a 4a 5a»): after an update one window, on any page
  import YearCheckWindow from './lib/clear/YearCheckWindow.svelte';
  import DiaryReminder from './lib/tagebuch/Reminder.svelte';
  import MiniBar from './lib/nav/MiniBar.svelte';
  import { miniAppOf, miniStart } from './lib/miniapps.js';
  import { toolKeyOf } from './lib/tools/tools.js';
  import { t, lang } from './lib/i18n.svelte.js';
  import { slideDir, SLIDE_MS } from './lib/nav/slide.js';
  import { goAt } from './lib/nav/at.js'; // «Link auf den Abschnitt»: ?at=… scrolls to and lights a section
  import { entrance } from './lib/nav/eingang.js';
  import { trackScroll, leavePage, arrivePage, startPage } from './lib/nav/scrollmem.js'; // «Position merken»: Zurück lands where you were
  import { readAll } from './lib/sharedread.js';

  // A tiny "router": the part of the address after # decides which page is shown,
  // e.g. …/packgenerator/#/gear. It works offline and needs no server setup.
  // v0.49.0 R1: an old address of a page that became part of another (#/review, #/debrief/compare)
  // is replaced by the new one, so a bookmark or an old link still lands on the right page.
  let spot = $state('');
  // v0.78.0 «Fünf Orte» 2 (Noah O2.6a): the old address that led here, shown once in a small note.
  let moved = $state(null);
  const follow = (h) => {
    // «Jede Tour, eine eigene Adresse»: #/pack?trip=<id> makes that tour the open one, the address stays clean
    const own = tripParam(h);
    if (own) {
      openTrip(own.id);
      history.replaceState(null, '', `${location.pathname}${location.search}${own.hash}`);
      h = own.hash;
    }
    const r = redirectOf(h);
    if (!r) return h;
    history.replaceState(null, '', `${location.pathname}${location.search}${r.hash}`);
    spot = r.spot;
    moved = r.old ?? null;
    return r.hash;
  };
  // Kleine Apps (Noah 14.10.2026): …/apps/<key>/ is a small app (miniapps.js); it starts on its own area.
  const mini = miniAppOf(location.pathname);
  if (mini && miniStart(mini, location.hash) !== location.hash) history.replaceState(null, '', `${location.pathname}${location.search}${miniStart(mini, location.hash)}`);
  let hash = $state(follow(location.hash));
  entrance(); // «Zurück am Eingang»: opened deep, Back goes to Heute first (not out of the app)
  // the «?» window lists the help of the page the app shows (not the raw address: some addresses lead on to another page)
  $effect(() => {
    helpHere.route = hash;
  });
  // v0.127.0 A-U2 (mockup «Fehlerseite»): a page that throws shows the error page, never a white page.
  // failReset: the boundary's reset while the error page shows; failName: the page's name in the text.
  let failReset = null;
  const onfail = (e, reset) => {
    failReset = reset;
    console.error(e);
    reloadForMissingPart(e); // a part gone after a new version: the page loads fresh by itself (31.12.2026)
    recordError(e); // «Fehler-Melder»: noted on this device only (the page is the address now)
  };
  const failName = $derived.by(() => {
    if (place === 'me') return t('Me|place');
    const tabEntry = (PLACE_TABS[place] ?? []).find((x) => x.key === tab);
    const p = ALL_PLACES.find((x) => x.key === place);
    return tabEntry && p ? `${t(p.label)} › ${t(tabEntry.label)}` : p ? t(p.label) : '';
  });
  // «Richtung zeigen» (Noah 03.11.2026 «b»): deeper glides in from the right, back from the left (slide.js).
  // The mark parity (fwd0/fwd1) lets the same direction play again at once; the mark goes after the glide,
  // so a part of the page that appears later (a list, a card) does not glide on its own.
  let slide = $state('');
  let slideN = 0;
  let slideTimer;
  $effect(() => () => clearTimeout(slideTimer));
  $effect(() => {
    const update = () => {
      leavePage(); // keep the scroll position of the page that goes
      const back = !!history.state?.pgv; // an entry shown before: a step in the history, no new link
      spot = '';
      moved = null;
      const from = hash;
      const wanted = tripParam(location.hash)?.id;
      const before = wanted ? currentTripId() : null;
      hash = follow(location.hash);
      if (wanted && wanted !== before) switchN++; // another tour: the page that stays open is built afresh
      noteHashMove(from, hash); // «Zurück zu Heute»: the value pages of Analyse remember where you came from
      clearTimeout(slideTimer);
      const dir = slideDir(from, hash);
      slide = dir ? `${dir}${slideN++ % 2}` : '';
      if (dir) slideTimer = setTimeout(() => (slide = ''), SLIDE_MS + 60);
      // v0.127.0 A-U2: another address leaves the error page; the new page is built afresh
      if (failReset) {
        const r = failReset;
        failReset = null;
        r();
      }
      arrivePage(hash, back); // forward: to the top; back: to the kept position
      if (!back) goAt(hash);
    };
    const stopTrack = trackScroll();
    const stopCount = startCounting();
    startPage(location.hash); // the first page: mark its entry
    goAt(location.hash);
    window.addEventListener('hashchange', update);
    return () => {
      window.removeEventListener('hashchange', update);
      stopTrack();
      stopCount();
    };
  });
  // v0.23.0 (AP07): the address → page and its main place live in nav.js (tested there).
  const page = $derived(pageOf(hash, parseBikesHash(hash).tab === 'care'));
  // Gesamttest 19.11.2026 (Noah «a»): an address no page knows shows «Page not found» instead of Today
  const lost = $derived(isUnknown(hash, parseBikesHash(hash).tab === 'care'));
  const place = $derived(placeOf(page, hash));
  // «Anpassen»: the page's name when it has no big title (the place › the tab)
  const anpTitle = $derived.by(() => {
    const p = ALL_PLACES.find((x) => x.key === place);
    if (!p) return '';
    const tab = (PLACE_TABS[place] ?? []).find((x) => x.key === tabOf(place, hash));
    return tab ? `${placeLabel(p)} › ${tabLabel(place, tab)}` : placeLabel(p);
  });
  // a page for someone without the app's data (a shared list, Paket S «Reise-Spur»: a tour's read link)
  const guest = $derived(page === 'share' || page === 'spurlink' || page === 'gruppe' || page === 'card' || page === 'mitmachen');
  // v0.78.0 «Fünf Orte» 2 (Noah O2.2a): each place remembers the tab opened last (nav.js placeHref).
  const tab = $derived(place ? tabOf(place, hash) : null);
  $effect(() => {
    if (place && tab) keepTab(place, tab, hash);
  });
  // v0.76.0 «Fünf Orte» 1: the place tints the page and colours the bars (app.css --pc, --tint).
  $effect(() => {
    if (place) document.documentElement.dataset.place = place;
    else delete document.documentElement.dataset.place;
  });
  // The trip pages have their own main button at the bottom (rule U1): the round + sits above it there.
  // v0.94.0 «Kachel-Wand»: Today has no row of 8 buttons any more, so the round + no longer steps aside there.
  const calm = $derived(page === 'pack' || page === 'ride' || page === 'between' || (page === 'debrief' && !!param && !['learnings', 'pace', 'compare', 'logbook', 'mehr'].includes(param)));
  // v0.76.0: the keyboard shortcuts (nav/keys.js), «?» shows them (also from Ich).
  let keysOpen = $state(false);
  $effect(() => {
    const open = () => (keysOpen = true);
    let gAt = 0;
    const openSearch = () => {
      const field = document.querySelector('.side .search input');
      if (field) field.focus();
      else document.querySelector('header.top .search button.icon')?.click();
    };
    const key = (e) => {
      // FE6 (Noah 13.10.2026): the shortcuts can be switched off in Ich › Darstellung › Bedienung
      // «Frage deine Daten» (Noah 03.11.2026): ⌘ K / Ctrl K opens the search from anywhere, except under an open dialog
      if (ops.keys && isSearchChord(e) && !document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]')) {
        e.preventDefault();
        openSearch();
        return;
      }
      // «Zuletzt gelöscht» (Noah 23.11.2026 «1a»): ⌘ Z / Ctrl Z takes the last delete back, only outside fields and windows
      if (ops.keys && isUndoChord(e) && noFieldActive(e) && lastDeleted.get()) {
        e.preventDefault();
        import('./lib/trash/undokey.js').then((m) => m.undoLastDelete());
        return;
      }
      if (!ops.keys || typing(e)) return;
      const afterG = Date.now() - gAt < G_WAIT;
      const s = shortcutOf(e.key, afterG, place);
      gAt = s?.wait ? Date.now() : 0;
      if (!s || s.wait) return;
      e.preventDefault();
      if (s.go) location.hash = s.go;
      else if (s.act === 'me') location.hash = '#/me';
      else if (s.act === 'help') keysOpen = true;
      else if (s.act === 'new' && !guest) newMode = 'all';
      else if (s.act === 'search') openSearch();
    };
    window.addEventListener('pg:keys', open);
    document.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('pg:keys', open);
      document.removeEventListener('keydown', key);
    };
  });
  // #/debrief/<trip id> opens one trip's debrief.
  const param = $derived(hash.split('/')[2] ?? '');
  // v0.41.0: #/debrief/ride/<ride id>
  const sub = $derived(decodeURIComponent(hash.split('/').slice(3).join('/')));

  // Quick note (v0.19.3): the + button, the app shortcut "New note" (#/inbox/new) and text shared
  // from another app (Android share sheet opens the app with ?title=…&text=…&url=…).
  let noteOpen = $state(false);
  let notePrefill = $state('');
  $effect(() => {
    const q = new URLSearchParams(location.search);
    if (['title', 'text', 'url'].some((k) => q.get(k))) {
      notePrefill = ['title', 'text', 'url'].map((k) => q.get(k)?.trim()).filter(Boolean).join('\n');
      // «Mail in die App» round 4 «1a»: the Mac bookmark «In den Eingang» (…?title=…&url=…&to=inbox) keeps the page
      // straight away as an Eingang entry, without a window (sorted there like everything else)
      if (q.get('to') === 'inbox') {
        db.notes.put({ id: `web-${Date.now().toString(36)}`, at: new Date().toISOString(), text: notePrefill.slice(0, 4000), photo: null, page: 'web', tripId: null, bikeId: null, status: 'open', to: null, sortedAt: null }).catch(() => {});
        history.replaceState(null, '', `${location.pathname}#/inbox`);
        hash = '#/inbox';
        return;
      }
      // «Inspiration» UC2-4: a shared link (browser «Teilen» › Pack Generator) opens «Link hinzufügen» on
      // the Inspiration page; its window offers «Into the Inbox instead». Text without a link: Inbox as before.
      const shared = linkFrom(notePrefill);
      if (shared) {
        const title = (q.get('title')?.trim() || notePrefill.replace(shared.url, '').trim().split('\n')[0] || '').slice(0, 120);
        let kept = false;
        try {
          localStorage.setItem(INSPO_WISH, JSON.stringify({ url: shared.url, title: title === shared.url ? '' : title }));
          kept = true;
        } catch {
          /* private mode: the link goes to the Inbox below */
        }
        if (kept) {
          history.replaceState(null, '', `${location.pathname}#/inspiration`);
          hash = '#/inspiration';
          window.dispatchEvent(new Event('pg:inspo'));
          return;
        }
      }
      history.replaceState(null, '', `${location.pathname}#/inbox`);
      hash = '#/inbox';
      noteOpen = true;
    }
  });
  // v0.19.6 (answers 3a, 4a): "New" opens every way to create something; the start page opens it too.
  let newMode = $state(null);
  let menuOpen = $state(false); // the «Menu» window of the phone (MenuSheet)
  $effect(() => {
    const open = (e) => (newMode = e.detail ?? 'all');
    // v0.25.1 (Noah 3a): "Note on a bike" on Today sends { text, bikeId }.
    const quick = (e) => (e.detail && typeof e.detail === 'object' ? note(e.detail.text ?? '', e.detail.bikeId ?? null) : note(e.detail ?? ''));
    // v0.25.1 (Noah 1a): "Day ride" from any page: Pack makes the trip (it listens itself while open).
    const day = () => {
      if (pageOf(location.hash) === 'pack') return;
      keepDayRide();
      location.hash = '#/pack';
    };
    window.addEventListener('pg:new', open);
    window.addEventListener('pg:note', quick);
    window.addEventListener('pg:dayride', day);
    return () => {
      window.removeEventListener('pg:new', open);
      window.removeEventListener('pg:note', quick);
      window.removeEventListener('pg:dayride', day);
    };
  });
  let noteBike = $state(null);
  // v0.35.0 (AP29): another trip from the band's "In progress" list: the page opens afresh (nav.js switchTrip).
  let switchN = $state(0);
  $effect(() => {
    const bump = () => (switchN++, window.scrollTo(0, 0));
    window.addEventListener('pg:switchtrip', bump);
    return () => window.removeEventListener('pg:switchtrip', bump);
  });
  const keepDayRide = () => {
    try {
      // v0.46.0: a bike chosen for the ride (nav.js dayRide) stays chosen
      if (!localStorage.getItem('pack.dayRide')) localStorage.setItem('pack.dayRide', '1');
    } catch {
      /* private mode: Pack opens without the new day ride */
    }
  };
  const note = (prefill, bikeId = null) => {
    notePrefill = prefill;
    noteBike = bikeId;
    noteOpen = true;
  };
  // Erinnerungen aufs Handy (Web-Push): the next reminders go to the server when the app opens and when it goes to the background.
  $effect(() => startPushSync());
  // v0.20.0: the page language for screen readers and the browser.
  $effect(() => {
    document.documentElement.lang = lang.v;
  });
  // v0.27.0 (AP21): Tab stays inside an open dialog (the native ones and the packing day): after the
  // last control it goes back to the first, never to the page behind or the browser's address bar.
  $effect(() => {
    const SEL = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';
    const trap = (e) => {
      if (e.key !== 'Tab' || e.defaultPrevented) return;
      const box = [...document.querySelectorAll('dialog[open]')].filter((d) => d.matches(':modal')).at(-1) ?? document.querySelector('[role="dialog"][aria-modal="true"]');
      if (!box) return;
      const els = [...box.querySelectorAll(SEL)].filter((el) => el.getClientRects().length && !el.closest('[inert]'));
      if (!els.length) return;
      const first = els[0];
      const last = els.at(-1);
      const at = document.activeElement;
      if (!box.contains(at) || (e.shiftKey && at === first) || (!e.shiftKey && at === last)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    };
    document.addEventListener('keydown', trap);
    return () => document.removeEventListener('keydown', trap);
  });
  // VS2 (Noah 14.10.2026): which bike a new trip brings, read once and kept up to date
  watchTourBike(db);
  // «Velo im Griff»: the part templates per bike kind and the riding hours, live for the care rules
  watchVeloImGriff(db);
  watchInspect(db);
  const inboxQ = liveQuery(() => db.notes.where('status').equals('open').count());
  // v0.144.0 RE «Regen überall gleich»: the one rain limit (Bausteine › Regen) for every page, kept current.
  const rainQ = liveQuery(() => db.settings.get('sets'));
  $effect(() => setRainLimit(rainLimitOf($rainQ?.value)));
  // «Packliste aufräumen»: the rules of what comes along by itself (Repair on a day ride, Light, head torch, order)
  const packRulesQ = liveQuery(() => db.settings.get(PACK_RULES_KEY));
  $effect(() => setPackRules($packRulesQ?.value));
  // «Mehr selbst einstellen» (IS 254–255): Ich › Eigene Werte, live for every page (ownlive.svelte.js).
  const ownQ = liveQuery(() => db.settings.get(OWN_KEY));
  $effect(() => useOwn($ownQ?.value));
  // v0.38.0 (Noah E): a number only where something waits (Bikes place).
  const dueQ = liveQuery(async () => {
    const [bikes, tasks, visits, ownRec] = await Promise.all([db.bikes.toArray(), readAll(db, 'maintenance'), readAll(db, 'visits'), db.settings.get(OWN_KEY)]);
    useOwn(ownRec?.value); // the km check of «Eigene Werte» counts here too, also right after a change
    const today = localDay();
    // v0.137.0 (DK1): the points due over all bikes, the same number as Bikes › Care.
    return sortBikes(activeBikes(bikes)).reduce((n, b) => n + (bikeCare(withVisits(b, visits), { tasks, visits, today })?.rows.length ?? 0), 0);
  });
  // SN1c «Tour aus komoot übernehmen»: a GPX without times shared to the app (public/share-target.js)
  // opens #/komoot/shared; the sheet opens over Touren, where the new trip will be.
  let komootOpen = $state(false);
  $effect(() => {
    if (hash === '#/komoot/shared') {
      history.replaceState(null, '', `${location.pathname}#/trips`);
      hash = '#/trips';
      komootOpen = true;
    }
  });
  $effect(() => {
    if (hash === '#/inbox/new') {
      history.replaceState(null, '', '#/inbox');
      hash = '#/inbox';
      noteOpen = true;
    }
  });
  // Tempo «Seiten später laden» (Noah 19.10.2026, #1045): every page but Heute loads on its first visit
  // (nav/lazy.js); the service worker stores all parts, so they open offline too. A new page goes here.
  // «Computer-Breite» (Noah 26.10.2026 «4a»): the places whose content stays at most 1120 px wide (main.hub)
  const HUB_PAGES = ['trips', 'flow', 'auswerten', 'bikes', 'gear'];
  const PAGES = {
    Quick: () => import('./pages/Quick.svelte'), // «Quick Links» (Noah 28.10.2026 «3a»)
    Gear: () => import('./pages/Gear.svelte'),
    WertListe: () => import('./pages/WertListe.svelte'), // «Wertliste» (Noah 22.11.2026 «1-5 a»): Velos und Material › Wertliste
    Bikes: () => import('./pages/Bikes.svelte'),
    Pack: () => import('./pages/Pack.svelte'),
    PackVorschlag: () => import('./pages/PackVorschlag.svelte'), // «Dein Vorschlag» (Noah 22.11.2026 «1b»): Packen › Vorschlag
    Templates: () => import('./pages/Templates.svelte'),
    Rennsetups: () => import('./pages/Rennsetups.svelte'),
    BestesMaterial: () => import('./pages/BestesMaterial.svelte'),
    Debrief: () => import('./pages/Debrief.svelte'),
    Share: () => import('./pages/Share.svelte'),
    Ride: () => import('./pages/Ride.svelte'),
    Abfahrt: () => import('./pages/Abfahrt.svelte'),
    Hueter: () => import('./pages/Hueter.svelte'),
    FreiGeteilt: () => import('./lib/frei/Geteilt.svelte'), // «Meine Sammlungen» as a page: #/share/sammlung/<code>
    Inbox: () => import('./pages/Inbox.svelte'),
    Notes: () => import('./pages/Notes.svelte'),
    Vorgaenge: () => import('./pages/Vorgaenge.svelte'),
    NoteContext: () => import('./pages/NoteContext.svelte'),
    PlantPass: () => import('./pages/PlantPass.svelte'),
    Favorites: () => import('./pages/Favorites.svelte'),
    PastTrips: () => import('./pages/PastTrips.svelte'),
    Trips: () => import('./pages/Trips.svelte'),
    Race: () => import('./pages/Race.svelte'),
    RacePlan: () => import('./pages/RacePlan.svelte'),
    Live: () => import('./pages/Live.svelte'),
    Blocks: () => import('./pages/Blocks.svelte'),
    BlockCheck: () => import('./pages/BlockCheck.svelte'),
    PackCleanup: () => import('./pages/PackCleanup.svelte'), // «Packliste aufräumen» (Noah 21.10.2026 «5a»)
    Check: () => import('./pages/Check.svelte'),
    CheckHistory: () => import('./pages/CheckHistory.svelte'), // «Heute-Check» step 3: #/check/history
    CheckInsights: () => import('./pages/CheckInsights.svelte'), // «Heute-Check» step 2: #/check/insights
    Routine: () => import('./pages/Routine.svelte'),
    Woche: () => import('./pages/Woche.svelte'),
    WochePlanen: () => import('./pages/WochePlanen.svelte'),
    WocheFerien: () => import('./pages/WocheFerien.svelte'),
    Erkenntnisse: () => import('./pages/Erkenntnisse.svelte'),
    IdealWoche: () => import('./pages/IdealWoche.svelte'), // «Meine ideale Woche» (Noah «1-5a» 19.12.2026, Frage 5a): #/me/idealwoche
    Weiss: () => import('./pages/Weiss.svelte'), // «Was die App über dich weiss» (Datenfluss Schritt 3): #/me/weiss
    Features: () => import('./pages/Features.svelte'),
    Assistent: () => import('./pages/Assistent.svelte'),
    GearImport: () => import('./pages/GearImport.svelte'),
    Rides: () => import('./pages/Rides.svelte'),
    Wardrobe: () => import('./pages/Wardrobe.svelte'),
    WardrobeTryOn: () => import('./pages/WardrobeTryOn.svelte'), // «Anprobe» (Noah 21.11.2026 «1-5a 4b», Weg A): Kleider › Anprobe
    WardrobeSetup: () => import('./pages/WardrobeSetup.svelte'), // «Kleiderschrank einrichten» (Noah 21.11.2026 «1-5a 4b»): Kleider › Einrichten
    Flow: () => import('./pages/Flow.svelte'),
    Auswerten: () => import('./pages/AuswertenStart.svelte'),
    AuswertenHeute: () => import('./pages/AuswertenHeute.svelte'),
    AuswertenWoche: () => import('./pages/AuswertenWoche.svelte'),
    AuswertenVerlauf: () => import('./pages/AuswertenVerlauf.svelte'),
    // Analyse PR 1 (Noah 27.10.2026 «1a»): Auswerten › Analyse, every value as a tile
    Analyse: () => import('./pages/Analyse.svelte'),
    Between: () => import('./pages/Between.svelte'),
    Me: () => import('./pages/Me.svelte'),
    Look: () => import('./pages/Look.svelte'),
    AiProjects: () => import('./pages/AiProjects.svelte'),
    SucheSettings: () => import('./pages/SucheSettings.svelte'),
    Data: () => import('./pages/Data.svelte'),
    Docs: () => import('./pages/Docs.svelte'),
    Fitbit: () => import('./pages/Fitbit.svelte'),
    DocScan: () => import('./pages/DocScan.svelte'),
    Agenda: () => import('./pages/Agenda.svelte'),
    MailPage: () => import('./pages/Mail.svelte'),
    WasNeu: () => import('./pages/WasNeu.svelte'),
    WasKommt: () => import('./pages/WasKommt.svelte'), // Paket N #68, P7: Ich › Projekt-Ablage
    Album: () => import('./pages/Album.svelte'), // Paket P8: Ich › Fotoalbum
    Freunde: () => import('./pages/Freunde.svelte'), // Paket D «Mit Freunden»: Ich › Mit Freunden
    Dreams: () => import('./pages/Dreams.svelte'), // Paket N: Touren › Träume
    Abenteuer: () => import('./pages/Abenteuer.svelte'), // «Abenteuer» (Noah 29.11.2026): Touren › Abenteuer › Erlebt | Als Nächstes
    NeueGemeinden: () => import('./pages/NeueGemeinden.svelte'), // «Neue Gemeinden» (Noah 27.11.2026 «5a»): Touren › Träume › Neue Gemeinden
    Vorschlaege: () => import('./pages/Vorschlaege.svelte'), // «Tourenvorschläge» (Noah 05.11.2026): Touren › Träume › Tourenvorschläge
    Fortschritt: () => import('./pages/Fortschritt.svelte'), // «Mein Fortschritt» (Noah «1a» 21.12.2026): Auswerten › Verlauf › Fortschritt
    Fragen: () => import('./pages/Fragen.svelte'), // «Fragen» (Plan 4a, Noah 08.11.2026): Auswerten › Fragen
    SportRueckblick: () => import('./pages/SportRueckblick.svelte'), // «Rückblick pro Sportart» (Noah 21.11.2026, S4): Auswerten › Sportjahr › one sport
    Trash: () => import('./pages/Trash.svelte'), // «Zuletzt gelöscht» (Noah 23.11.2026 «1a»): Ich › Daten › Zuletzt gelöscht
    Logbuch: () => import('./pages/Logbuch.svelte'), // «Verbesserungs-Logbuch» (Noah 21.11.2026 «freigabe»): Ich › Logbuch
    Sportjahr: () => import('./pages/Sportjahr.svelte'), // «Sportjahr» (Noah 21.11.2026 «1a dann b»): Auswerten › Sportjahr
    Quellen: () => import('./pages/Quellen.svelte'), // «Meine Datenquellen» (Noah 07.11.2026 «1a»): Auswerten › Datenquellen
    Weg: () => import('./pages/Weg.svelte'), // «Weg zum Ziel» (Noah 05.11.2026): Touren › Weg zum Ziel
    Compass: () => import('./pages/Compass.svelte'), // Paket N: Ich › Mein Kompass
    Wuensche: () => import('./pages/Wuensche.svelte'), // «Vereinfachen» 5: Träume, Wunschliste, Ideen
    Selten: () => import('./pages/Selten.svelte'), // «Vereinfachen» 9: Ich › Selten gebraucht
    Phone: () => import('./pages/Phone.svelte'),
    Checks: () => import('./pages/Checks.svelte'),
    Regeln: () => import('./pages/Regeln.svelte'), // P3 «Warum? und Regeln» (RG3): Ich › So entscheidet die App
    Erinnerungen: () => import('./pages/Erinnerungen.svelte'), // «Erinnerungen eine Seite» (Noah «2a» 19.12.2026): In der App · Aufs Handy · Hinweise
    Wetter: () => import('./pages/Wetter.svelte'),
    Stops: () => import('./pages/Stops.svelte'), // «Stopps in der Nähe» (Noah 24.10.2026 «1a»)
    Abfragen: () => import('./pages/Abfragen.svelte'),
    Verlauf: () => import('./pages/Verlauf.svelte'),
    Auswertung: () => import('./pages/Auswertung.svelte'),
    Weight: () => import('./pages/Weight.svelte'),
    Wohl: () => import('./pages/Wohl.svelte'), // Paket P «Was mir gut tut»
    Tools: () => import('./pages/Tools.svelte'), // Paket L «Werkzeugkasten»
    WebLinks: () => import('./pages/WebLinks.svelte'), // Paket L «Werkzeuge und Links»
    Quiz: () => import('./pages/Quiz.svelte'), // Paket M «Quiz am Vorabend»
    Chronik: () => import('./pages/Chronik.svelte'), // Paket M «Chronik»
    Gelernt: () => import('./pages/Gelernt.svelte'), // Paket M «Was die App gelernt hat»
    JahrStory: () => import('./pages/JahrStory.svelte'), // Paket M «Dein Jahr als Bildgeschichte»
    Neuland: () => import('./pages/Neuland.svelte'), // «Neuland»
    Heatmap: () => import('./pages/Heatmap.svelte'), // «Heatmap» (20.10.2026)
    Spur: () => import('./pages/Spur.svelte'), // Paket S «Reise-Spur»
    Dabei: () => import('./pages/Dabei.svelte'), // «Was war dabei» (Noah 18.12.2026 «1b»): one tour's items as photos
    Tour: () => import('./pages/Tour.svelte'), // «Tour» (Noah 19.10.2026 «1a»): one finished tour
    SpurLink: () => import('./pages/SpurLink.svelte'), // Paket S: the family's read link
    Gruppe: () => import('./pages/Gruppe.svelte'), // Gruppen-Live-Karte: a friend's view of the group ride
    GroupRide: () => import('./pages/GroupRide.svelte'), // Gruppenfahrt für Events: the page of your group ride
    Tag: () => import('./pages/Tag.svelte'), // «Mein Tag» (Noah 23.11.2026): one day as a timeline
    Kurse: () => import('./pages/Kurse.svelte'), // «Kursblick» (Noah 22.11.2026): prices of gold and the SMI
    MiniTools: () => import('./pages/MiniTools.svelte'), // Mini-Tools (Noah 28.10.2026 «2a»): Ich › Mini-Tools
    Mitmachen: () => import('./pages/Mitmachen.svelte'), // Mini-Tools: the page of the people asked, no app data
    Karte: () => import('./pages/Karte.svelte'), // Gruppenfahrt für Events: a contact card from a QR code
    Abfahrt: () => import('./pages/Abfahrt.svelte'), // Paket K #87 «Vor der Abfahrt»
    Mountain: () => import('./pages/Mountain.svelte'), // Paket J: Berg, Schnee und Notfall
    Supplies: () => import('./pages/Supplies.svelte'), // Paket H: Material › Vorrat
    Lend: () => import('./pages/Lend.svelte'), // Paket H: Material › Ausgeliehen
    TripsCompare: () => import('./pages/TripsCompare.svelte'), // Touren-Idee 44 (Noah 26.10.2026 «1a»): Touren › Nebeneinander
    Fuel: () => import('./pages/Fuel.svelte'), // Verpflegung (Noah 19.10.2026 «1a»): Touren › Verpflegung
    Power: () => import('./pages/Power.svelte'), // Strombudget (Noah 19.10.2026 «2a»): Material › Strom
    Pay: () => import('./pages/Pay.svelte'),
    MiniApps: () => import('./pages/MiniApps.svelte'),
    Inspiration: () => import('./pages/Inspiration.svelte'),
    Hoeren: () => import('./pages/Hoeren.svelte'),
    TravelLinks: () => import('./pages/TravelLinksPage.svelte'),
    Lists: () => import('./pages/Lists.svelte'),
    Equipment: () => import('./pages/Equipment.svelte'),
    Ski: () => import('./pages/Ski.svelte'),
    OwnValues: () => import('./pages/OwnValues.svelte'),
    Merken: () => import('./pages/Merken.svelte'),
    ListPage: () => import('./pages/ListPage.svelte'),
    Timer: () => import('./pages/Timer.svelte'),
    TimerFaces: () => import('./pages/TimerFaces.svelte'),
    TimerLog: () => import('./pages/TimerLog.svelte'),
    Invoices: () => import('./pages/Invoices.svelte'),
    Bills: () => import('./pages/Bills.svelte'),
    PayLink: () => import('./pages/PayLink.svelte'),
    Shop: () => import('./pages/Shop.svelte'),
    ShopOrders: () => import('./pages/ShopOrders.svelte'),
    ShopBuy: () => import('./pages/ShopBuy.svelte'),
    InvoiceNew: () => import('./pages/InvoiceNew.svelte'),
    Offers: () => import('./pages/Offers.svelte'),
    OfferCustomers: () => import('./pages/OfferCustomers.svelte'),
    TennisFlyer: () => import('./pages/TennisFlyer.svelte'),
    TennisGifts: () => import('./pages/TennisGifts.svelte'),
    Privacy: () => import('./pages/Privacy.svelte'),
    Pros: () => import('./pages/Pros.svelte'),
    Frei: () => import('./pages/Frei.svelte'),
    Tagebuch: () => import('./pages/Tagebuch.svelte'),
    Alltag: () => import('./pages/Alltag.svelte'),
    Ruhig: () => import('./pages/Ruhig.svelte'), // Paket C «Ruhig und persönlich» (996 Ideen)
  };
  // once Heute is drawn, the most used pages load quietly in the background
  // Tempo (29.11.2026): not at once. At the start the phone reads Heute's data and draws; seven big pages parsed in the same
  // seconds slowed that (and on a first visit they queued in front of Heute's own files). So they wait WARM_UP_MS, then load quietly.
  $effect(() => {
    const t = setTimeout(() => warmUp([PAGES.Gear, PAGES.Pack, PAGES.Trips, PAGES.Bikes, PAGES.Me, PAGES.Flow, PAGES.Debrief]), WARM_UP_MS);
    return () => clearTimeout(t);
  });
</script>

<!-- v0.19.6 (start page answers 1a-4a): the same places on every page, search, Inbox and one "New".
     v0.76.0 «Fünf Orte» 1 (Noah 10.10.2026, all a): five places. On a computer a sidebar on the left
     (logo, search, Ich, + Neu, the places with their pages); on a phone the top bar with search and
     «Ich», the places at the bottom and a round + above them. «More» is gone: its pages are under
     their place or in «Ich».
     v0.98.0 Design-Refresh R2 (G4/G5 A★): the top bar and the sidebar are light; on a phone the + sits
     in the top bar next to the search (never over the page), the round + above the bottom bar is gone. -->
<div class="shell" class:wide={wide.matches && !mini} class:mini={!!mini}>
  <SkipLink />
{#if wide.matches && !mini}
  <SideBar {place} {hash} due={$dueQ ?? 0} inbox={$inboxQ ?? 0} shownew={!guest} onnew={() => (newMode = 'all')} />
{:else}
  <header class="top">
    {#if mini}<a class="brand" href={mini.tabs[0].href}><span class="mark" aria-hidden="true">PG</span><span class="long show">{t(mini.name)}</span></a>{:else}<a class="brand" href="#/" aria-label={t('Pack Generator, start page')}><span class="mark" aria-hidden="true"><LogoMark /></span><span class="long">Pack Generator</span></a>{/if}
    {#if !mini && !guest}<button type="button" class="menubtn" class:here={menuHere(place, hash)} data-menu-here={menuHere(place, hash) ? '' : undefined} aria-label={t('Menu')} aria-haspopup="dialog" onclick={() => (menuOpen = true)} data-menu-button><Menu size={24} strokeWidth={2} aria-hidden="true" /></button>{/if}
    <div class="tools">
      <!-- «Ein Eingang» (Noah 24.11.2026 «1-3a»): the assistant has no button of its own any more; the one search opens it («Open the assistant» under a question) -->
      {#if !mini}<HelpButton />{/if}<!-- «Alles finden 2» (Noah 22.10.2026 «3a»): the help of this page -->
      {#if !mini && !guest}<FavButton here={hash.startsWith('#/quick')} />{/if}
      <Search compact />
      {#if !guest}<button type="button" class="plus" aria-label={t('New')} aria-haspopup="dialog" aria-keyshortcuts="n" onclick={() => (newMode = 'all')}><Plus size={24} strokeWidth={2.5} aria-hidden="true" /></button>{/if}
      <MeButton inbox={$inboxQ ?? 0} current={place === 'me'} />
    </div>
  </header>
  {#if menuOpen}<MenuSheet {place} {hash} due={$dueQ ?? 0} inbox={$inboxQ ?? 0} onclose={() => (menuOpen = false)} />{/if}
{/if}
<div class="col">
{#if wide.matches && !mini}
<!-- 4a (Noah 21.11.2026 «4a»): one place for help; on a computer the «?» sits at the top right of the page, like in the phone's top bar. «Ein Eingang» (Noah 24.11.2026 «1-3a»): the assistant's bubble is gone here; the search opens it -->
<div class="dtools"><HelpButton /></div>
{/if}
<TestBar />
<DemoBar />
<LogoRide />
<OfflineLine />
{#if ops.explore && ops.path && !guest && !mini}<Explorer />{/if}
<DbWaitLine />
{#if !mini && !guest}<ComebackWindow care={$dueQ ?? 0} inbox={$inboxQ ?? 0} /><YearCheckWindow {hash} /><DiaryReminder {hash} /><NeuFenster />{/if}

<main data-s2-page={page} data-s2-place={place} data-slide={slide || undefined} class:calm class:wide={page === 'pack' || page === 'ride' || page === 'debrief' || page === 'rides' || page === 'stravarides' || page === 'past' || page === 'templates' || page === 'rennsetups' || page === 'bestes' || page === 'gear' || page === 'supplies' || page === 'power' || page === 'fuel' || page === 'compare' || page === 'tour' || page === 'lend' || page === 'blocks' || page === 'blockcheck' || page === 'packcleanup' || page === 'home' || page === 'features' || page === 'wardrobe' || page === 'flow' || page === 'auswerten' || page === 'timer' || page === 'check' || page === 'routine' || page === 'week' || page === 'neuland' || page === 'heatmap' || page === 'dreams' || page === 'abenteuer' || page === 'vorschlaege' || page === 'gemeinden'} class:hub={HUB_PAGES.includes(page)} class:bar={!wide.matches || !!mini}>
  {#if !calm && !guest && !mini}<PlaceTabs {place} {hash} {moved} onclosemoved={() => (moved = null)} />{/if}
  <!-- AU1 «1b»: on a phone Velos and Ausrüstung share a slot. Gesamttest 20.10.2026 B7: the switch stands only
       on Ausrüstung (the way back); Velos already has its tabs and path, Ausrüstung is one row on Velos › Übersicht -->
  {#if ops.path && place && page !== 'home' && !calm && !guest && !mini}<PathLine {place} {hash} />{/if}
  <!-- ER1/ER2: «Soll ich dich erinnern?» on top of the next page, in the page (never over its buttons) -->
  {#if !guest && page !== 'home'}<RemindCard /><RuhigLine {hash} />{/if}
  <!-- «Heute als Begleiter» PR 7: «Belongs to …» is a part of the «?» window since 26.11.2026 (know/GehoertDazu.svelte, nav/HelpButton) -->
  <!-- «Suche am Ort» (Noah «2a»): a field of its own behind the title of Ich, Touren and Auswerten -->
  {#if !guest && !mini && hereKind(hash)}<SearchHere {hash} />{/if}
  <!-- «Wegweiser statt Katalog» PR 11: what you can do on this page, with what for and how it works (switched on page by page) -->
  {#if !guest && !mini && page !== 'home'}<SeitenInhalt {hash}>{#snippet side()}{/snippet}</SeitenInhalt>{/if}
  <svelte:boundary onerror={onfail}>
  {#key `${switchN}-${listsReady.v}`}
  {#if lost}
    <NotFound />
  {:else if page === 'gear'}
    {#if hash.startsWith('#/gear/wertliste')}<LazyPage load={PAGES.WertListe} />{:else}<LazyPage load={PAGES.Gear} />{/if}
  {:else if page === 'gearimport'}
    <!-- v0.36.0 (Noah 1a): the reviewed gear list waits here before it goes into Gear -->
    <LazyPage load={PAGES.GearImport} />
  {:else if page === 'pack'}
    {#if hash.startsWith('#/pack/vorschlag')}<LazyPage load={PAGES.PackVorschlag} />{:else}<LazyPage load={PAGES.Pack} />{/if}
  {:else if page === 'bikes' || page === 'care'}
    <!-- v0.21.0 (Noah 6a): Setup and Care are tabs of one page; #/care lands on Care. -->
    <LazyPage load={PAGES.Bikes} />
  {:else if page === 'equipment'}
    <!-- AU1 «Ausrüstung» (Noah 15.10.2026 «5b», «1-5a»): the main equipment of each sport -->
    <LazyPage load={PAGES.Equipment} />
  {:else if page === 'templates'}
    <LazyPage load={PAGES.Templates} />
  {:else if page === 'rennsetups'}
    <!-- «Rennsetups» (Noah «1a» 01.01.2027): the setups of others from videos and articles, part by part; the links are those of Mein Setup -->
    <LazyPage load={PAGES.Rennsetups} {hash} />
  {:else if page === 'bestes'}
    <!-- «Bestes Material» (Noah «2a» 01.01.2027): the best pieces in eight areas, each with a link; «Hab ich» / «Will ich» write to Material -->
    <LazyPage load={PAGES.BestesMaterial} />
  {:else if page === 'between'}
    <!-- v0.67.0 «Übergänge 1» (Ü3a): #/trip/<id>/packed | ended | debriefed, the interstitials -->
    {@const b = parseBetween(hash)}
    {#key hash}<LazyPage load={PAGES.Between} id={b?.id ?? ''} kind={b?.kind ?? 'packed'} />{/key}
  {:else if page === 'trips' || page === 'stravarides'}
    <!-- v0.46.1 (Noah): «Touren», the overview of all trips; Gesamttest 20.10.2026 B3: #/trips/rides, the tab «Fahrten» (Strava activities);
         N1 «Neue Leiste» (Noah 20.10.2026): Fahrten stands under Auswerten, same page and address -->
    <LazyPage load={PAGES.Trips} sub={page === 'stravarides' ? 'rides' : ''} />
  {:else if page === 'quiz'}
    <!-- Paket M «Quiz am Vorabend» (#207): #/quiz, #/quiz/<tripId> -->
    {#key hash}<LazyPage load={PAGES.Quiz} tripId={decodeURIComponent(hash.split('?')[0].split('/')[2] ?? '')} />{/key}
  {:else if page === 'raceplan'}
    <!-- «Rennen detailliert planen» (Noah 27.10.2026 «1b 2b»): #/racecheck, #/racecheck/<trip> -->
    {#key hash.split('?')[0]}<LazyPage load={PAGES.RacePlan} id={decodeURIComponent(hash.split('?')[0].split('/')[2] ?? '')} />{/key}
  {:else if page === 'race'}
    <!-- Paket U «Rennen»: #/race, #/race/<trip>/<part>, #/race/brief/<trip> -->
    <LazyPage load={PAGES.Race} {hash} />
  {:else if page === 'ski'}
    <!-- v0.97.0 «Skitouren»: Touren › Skitouren; #/ski/check, /start, /care, /after/<trip> -->
    <LazyPage load={PAGES.Ski} sub={hash.split('/').slice(2).join('/')} />
  {:else if page === 'mountain'}
    <!-- Paket J «Berg, Schnee und Notfall»: #/mountain, /sos, /qr, /map, /scales; loads only when opened -->
    <LazyPage load={PAGES.Mountain} sub={hash.split('/').slice(2).join('/')} />
  {:else if page === 'past'}
    <!-- v0.25.1 (Noah 3a): the finished trips, from Today's Trips tile -->
    <LazyPage load={PAGES.PastTrips} />
  {:else if page === 'ride'}
    <!-- Paket K #87 «Blatt Vor der Abfahrt»: #/ride/abfahrt, loaded only when opened -->
    {#if param === 'abfahrt'}<LazyPage load={PAGES.Abfahrt} />{:else}<LazyPage load={PAGES.Ride} />{/if}
  {:else if page === 'share'}
    <!-- Paket 4 «Wohnungs-Hüter-Liste»: #/share/hueter/<code>, the list travels in the link -->
    {#if param === 'hueter'}{#key hash}<LazyPage load={PAGES.Hueter} code={hash.split('/')[3] ?? ''} />{/key}
    {:else if param === 'sammlung'}{#key hash}<LazyPage load={PAGES.FreiGeteilt} code={hash.split('/')[3] ?? ''} />{/key}
    {:else}{#key param}<LazyPage load={PAGES.Share} code={param} />{/key}{/if}
  {:else if page === 'live'}
    <!-- Paket U3 «Live-Karte»: the map with your position on a ride (#/live, #/live/<tripId>) -->
    {#key param}<LazyPage load={PAGES.Live} id={decodeURIComponent((param ?? '').split('?')[0])} />{/key}
  {:else if page === 'spur'}
    <!-- Paket S «Reise-Spur»: a tour's map, days, read link and travel book; loaded only when opened (with its map) -->
    {#key param}<LazyPage load={PAGES.Spur} id={decodeURIComponent(param.split('?')[0])} />{/key}
  {:else if page === 'dabei'}
    <!-- «Was war dabei» (Noah 18.12.2026 «1b»): everything that was with you on one tour, #/dabei/<tripId> -->
    {#key param}<LazyPage load={PAGES.Dabei} id={decodeURIComponent(param.split('?')[0])} />{/key}
  {:else if page === 'tour'}
    <!-- «Tour» (Noah 19.10.2026 «1a»): the page of one finished tour, #/tour/<a:…|g:…|t:…> -->
    {#key param}<LazyPage load={PAGES.Tour} key={decodeURIComponent(param.split('?')[0])} />{/key}
  {:else if page === 'spurlink'}
    <!-- Paket S «Reise-Spur»: what the family sees behind the read link -->
    {#key hash}<LazyPage load={PAGES.SpurLink} {hash} />{/key}
  {:else if page === 'gruppe'}
    <!-- Gruppen-Live-Karte (Noah 25.10.2026 «b»): a friend's view of the group ride, no app data -->
    {#key hash}<LazyPage load={PAGES.Gruppe} {hash} />{/key}
  {:else if page === 'groupride'}
    <!-- Gruppenfahrt für Events (Noah 26.10.2026 «1a»): Touren › Live-Karte › Gruppenfahrt -->
    <LazyPage load={PAGES.GroupRide} />
  {:else if page === 'card'}
    <!-- Gruppenfahrt für Events «5a»: a contact card from a QR code, kept only on this device -->
    {#key hash}<LazyPage load={PAGES.Karte} {hash} />{/key}
  {:else if page === 'packcleanup'}
    <!-- «Packliste aufräumen» (Noah 21.10.2026 «5a»): Bausteine › Packliste aufräumen -->
    <LazyPage load={PAGES.PackCleanup} />
  {:else if page === 'blockcheck'}
    <!-- v0.66.0 (Noah 4a): «Bausteine prüfen», one block after the other -->
    <LazyPage load={PAGES.BlockCheck} />
  {:else if page === 'blocks'}
    <!-- v0.26.0 (Noah 2a/2b): building blocks (item sets) you can see and make; «Automatik» (#/blocks/automatik) shows their rules -->
    <LazyPage load={PAGES.Blocks} {hash} />
  {:else if page === 'reminders' || page === 'push' || page === 'hinweise'}
    <!-- «Erinnerungen eine Seite» (Noah «2a» 19.12.2026): In der App, Aufs Handy and Hinweise are rows of this one page; their addresses stay -->
    <LazyPage load={PAGES.Erinnerungen} view={page === 'push' ? 'phone' : page === 'hinweise' ? 'alerts' : 'app'} {hash} />
  {:else if page === 'features' || page === 'handbook' || page === 'karte'}
    <!-- v0.30.0 (Noah 3a): everything the app can do, with ✓ and how much is used. «Funktionsverzeichnis eine Seite» (Noah «1a» 19.12.2026):
         the handbook (#/me/handbook) and the map of the app (#/me/karte) are views of this one page; their addresses stay -->
    <LazyPage load={PAGES.Features} view={page === 'handbook' ? 'steps' : page === 'karte' ? 'map' : 'list'} />
  {:else if page === 'supplies'}
    <!-- Paket H (answer 2b): Material › Vorrat, loaded only when opened -->
    <LazyPage load={PAGES.Supplies} />
  {:else if page === 'lend'}
    <!-- Paket H (answer 5a+b): Material › Ausgeliehen, loaded only when opened -->
    <LazyPage load={PAGES.Lend} />
  {:else if page === 'compare'}
    <!-- Touren-Idee 44 (Noah 26.10.2026 «1a»): two trips side by side, loaded only when opened -->
    {#key hash}<LazyPage load={PAGES.TripsCompare} />{/key}
  {:else if page === 'fuel'}
    <!-- Verpflegung (Noah 19.10.2026 «1a»): Touren › Verpflegung, loaded only when opened -->
    {#key hash}<LazyPage load={PAGES.Fuel} />{/key}
  {:else if page === 'power'}
    <!-- Strombudget (Noah 19.10.2026 «2a»): Material › Strom, loaded only when opened -->
    <LazyPage load={PAGES.Power} />
  {:else if page === 'favorites'}
    <!-- v0.21.0 (package 5): all my favourite things, by area -->
    <LazyPage load={PAGES.Favorites} />
  {:else if page === 'wardrobe'}
    <!-- v0.42.0 (Noah 1): the wardrobe, by layer and body zone -->
    {#if hash.startsWith('#/wardrobe/setup')}<LazyPage load={PAGES.WardrobeSetup} />{:else if hash.startsWith('#/wardrobe/tryon')}<LazyPage load={PAGES.WardrobeTryOn} />{:else}<LazyPage load={PAGES.Wardrobe} />{/if}
  {:else if page === 'flow'}
    <!-- v0.51.0 «Im Flow»: rings, ticks, goals × days; #/flow/goals, #/flow/edit/<id>, #/flow/new -->
    <LazyPage load={PAGES.Flow} sub={hash.split('/').slice(2).join('/')} />
  {:else if page === 'auswerten'}
    <!-- «Aktiv neu» (Noah 22.10.2026 «2a»): the start of Auswerten, what you look at -->
    {#if hash.startsWith('#/auswerten/analyse')}<LazyPage load={PAGES.Analyse} />{:else if /^#\/auswerten(\?|$)/.test(hash)}<LazyPage load={PAGES.AuswertenHeute} />{:else if /^#\/auswerten\/woche(\/|\?|$)/.test(hash)}<LazyPage load={PAGES.AuswertenWoche} />{:else if /^#\/auswerten\/verlauf(\/|\?|$)/.test(hash)}<LazyPage load={PAGES.AuswertenVerlauf} />{:else}<LazyPage load={PAGES.Auswerten} />{/if}
  {:else if page === 'quick'}
    <!-- «Quick Links» (Noah 28.10.2026 «1a 2a 3a 4a 5a»): your pins -->
    <LazyPage load={PAGES.Quick} />
  {:else if page === 'week'}
    <!-- «Woche planen» (WP1–WP3): the week, the Sunday planning, the holidays -->
    {#if hash.startsWith('#/week/plan')}<LazyPage load={PAGES.WochePlanen} />{:else if hash.startsWith('#/week/away')}<LazyPage load={PAGES.WocheFerien} />{:else}<LazyPage load={PAGES.Woche} />{/if}
  {:else if page === 'timer'}
    <!-- «Timer» (mockups Z2–Z5): #/timer, #/timer/faces (Z3), #/timer/log (Z5), pages of Heute -->
    {#key hash}{#if hash.startsWith('#/timer/faces')}<LazyPage load={PAGES.TimerFaces} />{:else if hash.startsWith('#/timer/log')}<LazyPage load={PAGES.TimerLog} />{:else}<LazyPage load={PAGES.Timer} />{/if}{/key}
  {:else if page === 'check'}
    <!-- v0.127.0 «Tages-Check» 1 (back 18.10.2026, Noah «1 a und b»): #/check/morning (T1) and #/check/evening (T2), pages of Heute -->
    {#key hash}{#if checkPart(hash) === 'history'}<LazyPage load={PAGES.CheckHistory} />{:else if checkPart(hash) === 'insights'}<LazyPage load={PAGES.CheckInsights} />{:else}<LazyPage load={PAGES.Check} part={checkPart(hash)} />{/if}{/key}
  {:else if page === 'frei' || page === 'impulse'}
    <!-- Paket T «Freie Zeit»: Planen › Freie Zeit (#/me/frei/…) and its Impulse (#/flow/impulse, old address); the page picks its part -->
    <LazyPage load={PAGES.Frei} {hash} />
  {:else if page === 'tagebuch'}
    <!-- «Tagebuch» (Noah 20.10.2026, like Day One): #/tagebuch, one entry at #/tagebuch/<id> -->
    <LazyPage load={PAGES.Tagebuch} {hash} />
  {:else if page === 'alltag'}
    <!-- Paket V «Alltag»: Ich › Alltag (#/me/alltag/…): shopping list, contracts, «Not seen for a while» -->
    <LazyPage load={PAGES.Alltag} {hash} />
  {:else if page === 'ruhig'}
    <!-- Paket C «Ruhig und persönlich» (996 Ideen): Ich › Ruhig und persönlich (#/me/ruhig/…) -->
    <!-- no key: a tap on a row only changes the address; the page stays and opens the row in place -->
    <LazyPage load={PAGES.Ruhig} {hash} />
  {:else if page === 'routine'}
    <!-- Routine «Das tut mir gut» (mockup D2): compose the list, a page of Heute -->
    <LazyPage load={PAGES.Routine} />
  {:else if page === 'me'}
    <!-- v0.76.0 «Fünf Orte» 1: «Ich», top right -->
    <LazyPage load={PAGES.Me} />
  {:else if page === 'aiprojects'}
    <!-- «Meine KI-Projekte» (Noah 19.10.2026 «2a»): Ich › own links to AI projects and chats -->
    <LazyPage load={PAGES.AiProjects} />
  {:else if page === 'suchesettings'}
    <!-- «Suche mit Sprache und Antworten» (Noah 21.10.2026 «5b»): Ich › Suche -->
    <LazyPage load={PAGES.SucheSettings} />
  {:else if page === 'look'}
    <!-- v0.97.0 Design-Refresh R1: Ich › Darstellung -->
    <LazyPage load={PAGES.Look} />
  {:else if page === 'data'}
    <!-- Design-Refresh P9 (I2): Ich › Daten und Backup, its own page -->
    <LazyPage load={PAGES.Data} />
  {:else if page === 'logbuch'}
    <LazyPage load={PAGES.Logbuch} />
  {:else if page === 'trash'}
    <LazyPage load={PAGES.Trash} />
  {:else if page === 'docs'}
    <!-- P3b «Daten sicher» (mockups D3/D4): Ich › Dokumente, one document at #/me/docs/<id> -->
    {#key hash.split('?')[0]}<LazyPage load={PAGES.Docs} />{/key}
  {:else if page === 'fitbit'}
    <!-- Fitbit über Google (mockup G1): Ich › Daten und Backup › Fitbit -->
    <LazyPage load={PAGES.Fitbit} />
  {:else if page === 'docscan'}
    <!-- Dokumente-PDF: «Dokument fotografieren», check and keep as PDF -->
    <LazyPage load={PAGES.DocScan} />
  {:else if page === 'connections'}
    <!-- package G #155: Ich › Verbindungen, loaded only when opened (main.js stays small) -->
    {#await import('./pages/Connections.svelte') then m}<m.default />{/await}
  {:else if page === 'agenda'}
    <!-- Google Kalender und Aufgaben (GA): Ich › Termine und Aufgaben -->
    <LazyPage load={PAGES.Agenda} />
  {:else if page === 'mail'}
    <!-- Google Mail (GM): Ich › Mail; keyed so «Mails dazu» from an appointment starts fresh -->
    {#key hash}<LazyPage load={PAGES.MailPage} />{/key}
  {:else if page === 'compass'}
    <LazyPage load={PAGES.Compass} />
  {:else if page === 'wuensche'}
    <LazyPage load={PAGES.Wuensche} />
  {:else if page === 'selten'}
    <LazyPage load={PAGES.Selten} />
  {:else if page === 'dreams'}
    <LazyPage load={PAGES.Dreams} />
  {:else if page === 'abenteuer'}
    <LazyPage load={PAGES.Abenteuer} />
  {:else if page === 'vorschlaege'}
    <LazyPage load={PAGES.Vorschlaege} />
  {:else if page === 'gemeinden'}
    <LazyPage load={PAGES.NeueGemeinden} />
  {:else if page === 'fragen'}
    <LazyPage load={PAGES.Fragen} />
  {:else if page === 'fortschritt'}
    <LazyPage load={PAGES.Fortschritt} />
  {:else if page === 'sportrueckblick'}
    <!-- K-1 (Navigationstest 13.12.2026): a step from one sport straight to the next (back/forward, search) opens the new sport, not the old one -->
    {#key hash.split('?')[0]}<LazyPage load={PAGES.SportRueckblick} />{/key}
  {:else if page === 'sportjahr'}
    <LazyPage load={PAGES.Sportjahr} />
  {:else if page === 'quellen'}
    <LazyPage load={PAGES.Quellen} />
  {:else if page === 'weg'}
    <LazyPage load={PAGES.Weg} />
  {:else if page === 'next'}
    <LazyPage load={PAGES.WasKommt} />
  {:else if page === 'album'}
    <LazyPage load={PAGES.Album} />
  {:else if page === 'minitools'}
    <!-- Mini-Tools (Noah 28.10.2026 «2a»): #/me/mini, #/me/mini/neu, #/me/mini/<id> -->
    {#key hash}<LazyPage load={PAGES.MiniTools} {hash} />{/key}
  {:else if page === 'mitmachen'}
    <!-- Mini-Tools: a question shared by link, answered without the app -->
    {#key hash}<LazyPage load={PAGES.Mitmachen} {hash} />{/key}
  {:else if page === 'freunde'}
    <!-- Paket D «Mit Freunden»: #/me/freunde, a message from a friend at #/me/freunde/in/<code> -->
    {#key hash.startsWith('#/me/freunde/in/') ? hash : ''}<LazyPage load={PAGES.Freunde} {hash} />{/key}
  {:else if page === 'news'}
    <!-- v0.110.0 Design-Refresh P10 (I11): Ich › Was ist neu -->
    {#key hash}<LazyPage load={PAGES.WasNeu} />{/key}
  {:else if page === 'phone'}
    <!-- Design-Refresh P9 (B35): Ich › Daten › Aufs Handy, the QR code -->
    <LazyPage load={PAGES.Phone} />
  {:else if page === 'stopps'}
    <!-- «Stopps in der Nähe» (Noah 24.10.2026 «1a»): water, petrol, food and more around you or along a route -->
    {#key hash}<LazyPage load={PAGES.Stops} />{/key}
  {:else if page === 'wetter'}
    <!-- Paket Y «Wetter-Kern» (Noah 20.10.2026): the weather for riding, best window, radar, webcams -->
    <!-- Widersprüche-Jagd Runde 7: the part comes from the address (?tab=), so another address of the same page builds it afresh; the page never writes the address itself -->
    {#key hash}<LazyPage load={PAGES.Wetter} />{/key}
  {:else if page === 'checks'}
    <!-- v0.111.0 (mockup V4): Ich › Checks pro Reiseart -->
    <LazyPage load={PAGES.Checks} />
  {:else if page === 'day'}
    <!-- «Mein Tag» (Noah 23.11.2026): #/day (today) and #/day/YYYY-MM-DD -->
    {#key hash}<LazyPage load={PAGES.Tag} sub={hash.split('?')[0].split('/')[2] ?? ''} />{/key}
  {:else if page === 'kurse'}
    <!-- «Kursblick» (Noah 22.11.2026): #/kurse (Heute), #/kurse/gold, #/kurse/titel/<id>, #/kurse/maerkte, #/kurse/quellen -->
    {#key hash}<LazyPage load={PAGES.Kurse} sub={hash.split('?')[0].split('/')[2] ?? ''} arg={hash.split('?')[0].split('/')[3] ?? ''} />{/key}
  {:else if page === 'miniapps'}
    <!-- Ich › Kleine Apps (mockup HB2) -->
    <LazyPage load={PAGES.MiniApps} />
  {:else if page === 'tools'}
    <!-- Paket L «Werkzeugkasten»: Touren › Werkzeugkasten and its tools (#/me/tools/<key>) -->
    {#key toolKeyOf(hash)}<LazyPage load={PAGES.Tools} tool={toolKeyOf(hash)} />{/key}
  {:else if page === 'weblinks'}
    <!-- Paket L «Werkzeuge und Links» (Noah 19.10.2026 «1b»): links to other apps and pages -->
    <LazyPage load={PAGES.WebLinks} />
  {:else if page === 'offers'}
    <!-- Termine buchen (mockups BU1, BU4, BU5, Noah 14.10.2026 «BU1–BU5 freigegeben»): Ich › Angebote -->
    {#if hash.split('?')[0].split('/')[3] === 'customers'}<LazyPage load={PAGES.OfferCustomers} />{:else if hash.split('?')[0].split('/')[3] === 'gifts'}<LazyPage load={PAGES.TennisGifts} />{:else if hash.split('?')[0].split('/')[3] === 'flyer'}{#key hash}<LazyPage load={PAGES.TennisFlyer} offer={decodeURIComponent(new URLSearchParams(hash.split('?')[1] ?? '').get('o') ?? '')} />{/key}{:else}{#key hash}<LazyPage load={PAGES.Offers} id={decodeURIComponent(hash.split('?')[0].split('/')[3] ?? '')} />{/key}{/if}
  {:else if page === 'privacy'}
    <!-- Paket R: Ich › Datenschutz und Nutzung -->
    <LazyPage load={PAGES.Privacy} />
  {:else if page === 'pros'}
    <!-- Paket R (Noah 19.10.2026 «4a»): Ich › Velomech und Guide -->
    <LazyPage load={PAGES.Pros} />
  {:else if page === 'abfragen'}
    <!-- AB1/AB5 «Deine Abfragen»: Ich › Deine Abfragen -->
    <LazyPage load={PAGES.Abfragen} />
  {:else if page === 'history'}
    <!-- AB4: Ich › Daten › Verlauf, all values in one place -->
    <LazyPage load={PAGES.Verlauf} />
  {:else if page === 'analysis'}
    <!-- AB6: Ich › Daten › Auswertung (Noah 4ab: also on «Deine Abfragen») -->
    <LazyPage load={PAGES.Auswertung} />
  {:else if page === 'insights'}
    <!-- Erkenntnisse (Noah 19.10.2026 «4b» + own page): Ich › Erkenntnisse -->
    <LazyPage load={PAGES.Erkenntnisse} />
  {:else if page === 'weight'}
    <!-- TR6/TR6b: Ich › Meine Daten › Gewicht, only on this device -->
    <LazyPage load={PAGES.Weight} />
  {:else if page === 'idealwoche'}
    <!-- «Meine ideale Woche» (Noah «1-5a» 19.12.2026, Frage 5a): Auswerten › Gut tut -->
    <LazyPage load={PAGES.IdealWoche} />
  {:else if page === 'weiss'}
    <!-- «Was die App über dich weiss» (Datenfluss, Noah 03.12.2026 «1-5a»): Ich › Was die App weiss -->
    <LazyPage load={PAGES.Weiss} />
  {:else if page === 'wohl'}
    <!-- Paket P «Was mir gut tut»: Ich › Was mir gut tut -->
    <LazyPage load={PAGES.Wohl} />
  {:else if page === 'pay'}
    <!-- Ich › Bezahlen (mockups BZ1 + BZ2b, Noah 14.10.2026 «bz freigeben») -->
    <LazyPage load={PAGES.Pay} />
  {:else if page === 'travel'}
    <!-- «Reise-Links» (Noah 19.10.2026 «1b 2b 3a 4a 5b»): Touren › Reise-Links -->
    <LazyPage load={PAGES.TravelLinks} />
  {:else if page === 'inspiration'}
    <!-- «Inspiration» UC2-1, UC2-2, UC2-4: your own links; sidebar on a computer, Ich › Inspiration on a phone -->
    <LazyPage load={PAGES.Inspiration} />
  {:else if page === 'hoeren'}
    <!-- «Hören» (Noah 05.12.2026): podcast library, Ich › Hören -->
    <LazyPage load={PAGES.Hoeren} />
  {:else if page === 'regeln'}
    <!-- P3 «Warum? und Regeln» (RG3): Ich › So entscheidet die App -->
    <LazyPage load={PAGES.Regeln} />
  {:else if page === 'werte'}
    <!-- «Mehr selbst einstellen» (IS 254–258): Ich › Einstellungen › Eigene Werte -->
    <LazyPage load={PAGES.OwnValues} />
  {:else if page === 'lists'}
    <!-- v0.134.0 «Listen und Typen» (LI1–LI4): Ich › Die App › Listen und Typen -->
    {#key hash}<LazyPage load={PAGES.Lists} />{/key}
  {:else if page === 'invoices'}
    <!-- Ich › Bezahlen › Rechnungen (mockups QR2 + QR7, Noah 14.10.2026 04:00 «a») -->
    <LazyPage load={PAGES.Invoices} />
  {:else if page === 'paylink'}
    <!-- the payer page of an invoice link: «Ich habe bezahlt» (mockup QR5, Noah 14.10.2026 04:00 «a») -->
    <LazyPage load={PAGES.PayLink} part={param} />
  {:else if page === 'shop'}
    <!-- Ich › Bezahlen › Shop (mockup SHOP1, Noah 14.10.2026 04:00 «a») -->
    <LazyPage load={PAGES.Shop} />
  {:else if page === 'shoporders'}
    <!-- Ich › Bezahlen › Shop › Bestellungen (mockup SHOP3a) -->
    <LazyPage load={PAGES.ShopOrders} />
  {:else if page === 'shopbuy'}
    <!-- the shop link: buy without app or account (mockups SHOP2a + SHOP2b) -->
    {#key param}<LazyPage load={PAGES.ShopBuy} part={param} />{/key}
  {:else if page === 'bills'}
    <!-- Ich › Bezahlen › Zu zahlen (mockup QR9, Noah 14.10.2026 05:10 «a») -->
    <LazyPage load={PAGES.Bills} />
  {:else if page === 'invoice'}
    <!-- Ich › Bezahlen › Rechnungen › Neue Rechnung or one invoice (mockups QR1 + QR4) -->
    <LazyPage load={PAGES.InvoiceNew} />
  {:else if page === 'calendar'}
    <!-- PL3 (Noah 14.10.2026 «PL1-PL3 freigeben», «1a»): Kalender › Merken, the own to-dos -->
    <LazyPage load={PAGES.Merken} />
  {:else if page === 'list'}
    <!-- Eigene Listen (Noah 14.10.2026 «1a und b 2 b 3a»): one list in Kalender › Merken -->
    {#key hash}<LazyPage load={PAGES.ListPage} id={hash.split('/')[3] ?? ''} />{/key}
  {:else if page === 'assistent'}
    <!-- «Assistent» (Noah 15.10.2026 «1 beides 2a und b 3 a und b»): Frag die App + Hilf mir planen -->
    <LazyPage load={PAGES.Assistent} {hash} />
  {:else if page === 'inbox'}
    <LazyPage load={PAGES.Inbox} onnew={() => (noteOpen = true)} />
  {:else if page === 'vorgaenge'}
    <LazyPage load={PAGES.Vorgaenge} />
  {:else if page === 'notecontext'}
    <LazyPage load={PAGES.NoteContext} />
  {:else if page === 'plantpass'}
    <LazyPage load={PAGES.PlantPass} />
  {:else if page === 'notes'}
    <!-- v0.48.0: Notes (kept notes) and the inbox side by side -->
    <LazyPage load={PAGES.Notes} />
  {:else if page === 'rides'}
    <!-- v0.41.0 (Noah 1-4): upload a ride; #/debrief/ride/<id> one ride, #/debrief/ride/shared a shared file -->
    {#key sub}<LazyPage load={PAGES.Rides} {sub} />{/key}
  {:else if page === 'chronik'}
    <!-- Paket M #1027 «Chronik»: #/chronik, #/chronik/<YYYY-MM> -->
    {#key hash}<LazyPage load={PAGES.Chronik} month={hash.split('?')[0].split('/')[2] ?? null} />{/key}
  {:else if page === 'gelernt'}
    <!-- Paket M #38 «Was die App gelernt hat»: #/gelernt, #/gelernt/<YYYY-MM>, #/gelernt/<YYYY> -->
    {#key hash}<LazyPage load={PAGES.Gelernt} sub={hash.split('?')[0].split('/')[2] ?? ''} />{/key}
  {:else if page === 'jahr'}
    <!-- Paket M #208 «Dein Jahr als Bildgeschichte»: #/jahr, #/jahr/<YYYY> (full screen) -->
    {#key hash}<LazyPage load={PAGES.JahrStory} {hash} />{/key}
  {:else if page === 'debrief'}
    {#key param}<LazyPage load={PAGES.Debrief} {param} {spot} />{/key}
  {:else if page === 'neuland'}
    <!-- «Neuland» (wish #1007 + #1006): Touren › Rückblick › Neuland; the page and its maps load on their own -->
    <!-- Widersprüche-Jagd Runde 7: the collection comes from the address (?c=), so another address of the same page builds it afresh; the page never writes the address itself -->
    {#key hash}<LazyPage load={PAGES.Neuland} />{/key}
  {:else if page === 'heatmap'}
    <!-- «Heatmap» (Noah 20.10.2026): all rides on one map, stronger where they overlap -->
    <LazyPage load={PAGES.Heatmap} />
  {:else}
    <CalmHome><Home /></CalmHome>
  {/if}
  {/key}
  {#snippet failed(error, reset)}<ErrorPage {error} name={failName} onreset={() => ((failReset = null), reset())} />{/snippet}
  </svelte:boundary>
  <!-- «Anpassen» (Noah 20.10.2026 «1a»): «Diese Seite anpassen» at the end of every page; not on Heute, where
       «Startseite anpassen» does it (Neuer Schwung, Noah 26.10.2026 «warum haben wir startseite anpassen und diese seite anpassen?») -->
  {#if !guest && !mini && page !== 'home'}<WeiterZu {hash} />{/if}
  {#if !guest && !mini && page !== 'home' && place !== 'analysis'}<MehrInAuswerten {hash} />{/if}
  {#if !guest && !mini && page !== 'home'}<ErscheintWenn {hash} />{/if}
  {#if !guest && !mini && page !== 'home'}<PageFoot page={pageKeyOf(page, place ? (subOf(place, hash)?.key ?? tabOf(place, hash)) : null)} {place} fallback={anpTitle} />{/if}
</main>

{#if !guest}
  <QuickNote {page} bind:open={noteOpen} prefill={notePrefill} prefillBike={noteBike} />
  <NewSheet bind:mode={newMode} onnote={note} />
{/if}
{#if !guest}<SkiTurn />{/if}
<!-- ER1/ER2: «Soll ich dich in Zukunft erinnern?» under what was just saved -->
{#if !guest && !mini}<Punkte />{/if}
{#if !guest && !mini}{#await import('./lib/drop/DropLayer.svelte') then M}<M.default />{/await}{/if}
{#if !guest}<FlowLayer page={page === 'flow' && !/^#\/flow\/?$/.test(hash) ? 'flow-sub' : page} />{/if}
<!-- «Timer» (Z1): a running timer stays in sight on every other page -->
{#if !guest && page !== 'timer'}<TimerFloat />{/if}
{#if !guest && page !== 'hoeren' && !(page === 'home' && weiterHeute.on)}<PodFloat />{/if}
<!-- empty AI credit: the sentence once (Noah 18.10.2026 «1a») -->
<TabTitle {hash} {page} {place} />
<Keys bind:open={keysOpen} />
<!-- «Rundgang» (Noah 15.10.2026 «1a … 5a»): the choice «example trip or own data» and the running tour -->
{#if !guest}<TourStart /><TourHost />{/if}
<!-- «Quick Links» step 2 (Noah 28.10.2026 «1a 2a»): the small pin on every card of a function; loads later -->
{#if !guest && !mini}{#await import('./lib/quick/PinMarks.svelte') then M}<M.default {hash} />{/await}{/if}
<!-- «Verbesserungs-Logbuch» step 2 (Noah 21.11.2026): the button «Verbessern» on every page; loads later, can be switched off in Ich › Darstellung -->
{#if !guest && !mini && ops.improve}{#await import('./lib/logbuch/Improve.svelte') then M}<M.default {hash} />{/await}{/if}
{#if komootOpen}{#await import('./lib/komoot/KomootSheet.svelte') then { default: KomootSheet }}<KomootSheet onclose={() => (komootOpen = false)} />{/await}{/if}
{#if mini}
  <!-- Kleine Apps: only the tabs of the small app and «Whole app» -->
  <MiniBar app={mini} {hash} />
{:else if !wide.matches}
  <!-- v0.76.0: the five places at the bottom (also under a shared list). -->
  <PlaceBar {place} {hash} due={$dueQ ?? 0} />
{/if}
</div>
</div>

<style>
  /* v0.76.0 «Fünf Orte» 1: on a computer the sidebar on the left and the page next to it. */
  .shell.wide {
    display: grid;
    grid-template-columns: 252px minmax(0, 1fr);
    min-height: 100vh;
  }
  .col {
    min-width: 0;
  }
  /* v0.29.0: the trip steps use the same gutter as every page (16 px on a phone). */
  main.calm { padding: var(--gut) var(--gut) 80px; max-width: none; }
  @media (max-width: 719px) { main.calm { padding: 12px var(--gut) calc(106px + env(safe-area-inset-bottom)); } }

  .top {
    position: sticky;
    top: 0;
    z-index: 5;
    display: flex;
    align-items: center;
    min-height: var(--row);
    gap: 6px 10px;
    padding: calc(6px + env(safe-area-inset-top)) var(--gut) 6px;
    background: var(--tint, var(--ground));
    color: var(--ink);
  }
  /* v0.46.1: the open search sheet (in the top bar) covers the page's bottom bars too. */
  :global(body.search-open) .top {
    z-index: 40;
  }
  /* v0.27.0 (AP21): the logo link is 44 px high (was 31 px). */
  .top .brand {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-height: var(--tap);
    min-width: 44px; /* v0.44.1 (AP21): "PG" on a phone is a 44 px target too */
    color: var(--ink);
    font: 600 var(--fs-body) / 1 var(--font-brand);
    text-decoration: none;
  }
  .top .mark {
    position: relative; /* the season drawing of «PG» (Idee 30) sits in its corner */
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 9px;
    background: var(--brand);
    color: var(--brand-ink);
    font: 700 var(--fs-small) / 1 var(--font-brand);
    letter-spacing: 0.02em;
  }
  /* «Menü klarer machen» (Noah «1-5a» 07.12.2026): the button «Menu» next to «PG» opens the same list as the sidebar of a computer */
  .menubtn {
    display: grid;
    flex: none;
    place-items: center;
    width: 44px;
    height: 44px;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: var(--ink);
    cursor: pointer;
  }
  .menubtn:hover,
  .menubtn.here {
    background: var(--paper-2, var(--ground));
  }
  /* «2a» (Noah 09.12.2026): a page that is reached only through the menu lights the button, like the bar lights a place */
  .menubtn.here {
    box-shadow: inset 0 0 0 2px var(--hi);
  }
  /* the app at 130 % on a phone is only 300 px wide: «PG», «Menu», «?», search, «New» and «Me» need 276 px; the button gives 8 px back (tests/e2e/live.spec.js, zoom 130 %) */
  @container (max-width: 275px) {
    .menubtn {
      width: 36px;
    }
  }
  /* v0.98.0 R2: «Neu» in the top bar, round, between the search and «Ich» */
  .plus {
    display: grid;
    flex: none;
    place-items: center;
    width: 44px;
    height: 44px;
    border: 0;
    border-radius: 50%;
    background: var(--hi);
    color: var(--hi-ink);
    cursor: pointer;
  }
  .plus:hover {
    background: var(--hi-hover);
  }
  .dtools {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: var(--sp-1);
    padding: 0 var(--gut);
    min-height: var(--tap);
  }
  /* «Navigation schlank» (Noah 24.11.2026 «was ja»): on a computer the page starts right under the two round icons, not 32 px lower (less empty room above the content) */
  .shell.wide main:not(.calm) {
    padding-top: var(--sp-1);
  }
  .tools {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    min-width: 0;
    margin-left: auto;
  }
  @media (max-width: 719px) {
    .top .long:not(.show) {
      display: none;
    }
  }
  /* «Alles finden 2»: with «?» in the bar, five round buttons fit 320 px only without the gaps */
  @media (max-width: 379px) {
    .top {
      gap: 6px;
    }
    .tools {
      gap: 0;
    }
  }
  /* the same when the app is bigger («Grösse», zoom 130 %): the bar itself is narrow, the screen is not */
  .top {
    container-type: inline-size;
  }
  @container (max-width: 379px) {
    .tools {
      gap: 0;
    }
  }
  /* A phone turned sideways: a low top bar. */
  @media (max-height: 500px) {
    .top {
      min-height: var(--tap-m);
      padding: calc(2px + env(safe-area-inset-top)) max(var(--gut), env(safe-area-inset-right)) 2px max(var(--gut), env(safe-area-inset-left));
    }
  }
  main {
    padding: var(--gut);
    max-width: 1200px;
    margin: 0 auto;
  }
  /* Pack, Gear and Home use the full width on a big screen (design audit G4, H4). */
  main.wide {
    max-width: 1600px;
  }
  /* «Computer-Breite» (UI-Ziel #14, Noah 26.10.2026 «4a»): the five places Touren, Aktiv, Auswerten, Velos and
     Material keep their content at most 1120 px wide, in the middle; Heute (rule 11), Packen and a tour page
     keep their width (all bags side by side). */
  main.hub {
    max-width: calc(1120px + 2 * var(--gut));
  }
  /* Room for the bottom bar (v0.98.0 R2: the round + above it is gone). */
  main.bar:not(.calm) {
    padding-bottom: calc(96px + env(safe-area-inset-bottom));
  }
  /* a trip page on a phone: its main button above the bottom bar (v0.100.0: up to 899 px) */
  @media (max-width: 719px), (max-width: 899px) and (min-height: 501px) {
    main.bar.calm {
      padding-bottom: calc(150px + env(safe-area-inset-bottom));
    }
  }
  /* v0.100.0 P1 (G7): on a computer room for the bar with the next step at the bottom of the window */
  @media (min-width: 900px) and (min-height: 501px) {
    main.calm {
      padding-bottom: 120px;
    }
  }
  /* v0.30.1 (D6): sideways, less room above the page, and clear of a notch at the side. */
  @media (max-height: 500px) {
    main,
    main.calm {
      padding-top: 10px;
      padding-left: max(var(--gut), env(safe-area-inset-left));
      padding-right: max(var(--gut), env(safe-area-inset-right));
    }
  }
  /* v0.23.0 (AP07): the bars never print (a shared list, Print list). */
  @media print {
    .top,
    .shell :global(.side) {
      display: none !important;
    }
    .shell.wide {
      display: block;
    }
  }
</style>
