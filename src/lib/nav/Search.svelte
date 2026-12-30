<script>
  import KlappZeile from '../ui/KlappZeile.svelte';
  import { uiZoom } from '../uizoom.js'; // «Grösse»: the header box in the page's own pixels
  import { UNDO_MS } from '../ui/undo.js';
  /**
   * Search everything from the top bar (v0.19.6, start page answer 1a): gear, trips, templates,
   * bikes and notes. On a phone the magnifier opens the field under the bar (v0.46.1: a full-width sheet).
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { TEMPLATES_KEY } from '../templates.js';
  import { commandActions, COMMAND_HREF, exactPage, exactPageNow, exactFeature, fold, nameStep, pageRank, shorter } from '../search.js';
  import { bikeChoices } from '../amvelo/jobs.js'; // «kette» shows the bikes, the one ridden last on top (Noah 29.12.2026 «1d»)
  import { ops } from '../bedienung.svelte.js';
  import { openTrip, addItem, openNew, openNote, quickRide, openData, openWear, newTrip } from '../nav.js';
  import { sagOf, sayPlan } from '../suche/sagseinfach.js';
  import { PLAN_KEY, nextSaturday } from '../assistent/plan.js';
  import { DOMAIN } from '../domains.js';
  import { NIGHT_CHOICES } from '../context.js';
  import { dayLabel } from '../merken/when.js';
  import { sortBikes } from '../bikes.js';
  import { recordCare, undoCare } from '../home/care-tap.js';
  import { switchTips } from '../pageinfo/switchtips.js';
  import { countUse } from '../home/usage.js';
  import { phone } from '../media.svelte.js';
  import { t, tn } from '../i18n.svelte.js';
  import SearchFree from '../kisuche/SearchFree.svelte';
  import AskAnswer from '../assistent/AskAnswer.svelte';
  import { smartSearch } from '../kisuche/smart.js';
  import { parts, markWords } from '../suche/mark.js'; // «Treffer lesbarer»: the words found are marked
  import { arrange, splitOwn, FILTERS, TOPICS, gearContext, saysGear } from '../suche/ordnung.js';
  import { readLearn, writeLearn, noteOpen, prefersGear, forgetWord } from '../suche/lernen.js'; // «Die Suche lernt von dir» (Noah 24.11.2026 «1-4a»): only on this device // «Klügere Suche» (Noah 24.11.2026 «1-5a»): pages first, gear only where it makes sense
  const FEATS_SHOWN = 5; // the functions shown under a search before «Show all»
  import { findFeatures, FEATURE, FEATURES, FEATURE_GROUPS, featureHref } from '../features.js';
  import { familyFeatures } from '../suche/vorlagenfamilie.js';
  import { wegText } from './seiten.js';
  import { goFeature } from '../know/featureRun.js';
  import { isQuestion } from '../clear/frage.js';
  import { termsOf, SIMILAR_BELOW } from '../suche/verstehen.js';
  import { meaning, refreshMeaning } from '../localai/bedeutung.svelte.js'; // «Suche nach Bedeutung» (Noah «3a» 19.12.2026)
  import { meaningHits } from '../localai/bedeutung.js';
  import { loadOpen, saveOpen, noteOpen as noteOpenQuestion } from '../assistent/offen.js'; // «Fragen ohne Antwort» (Noah «5a»)
  import Erklaeren from '../suche/Erklaeren.svelte'; // «In Worten erklären» (Noah «4b»)
  // «Suche mit Sprache und Antworten» (Noah 21.10.2026 «1a 2a 3a+b 4b+a 5b»): microphone, spoken commands
  // run at once with Undo, Gemini and «Ask further at» right here; switched in Ich › Suche (#/me/suche).
  import { tick } from 'svelte';
  import SearchMic from '../suche/SearchMic.svelte';
  import AskElsewhere from '../assistent/AskElsewhere.svelte';
  import { suche } from '../suche/suche.svelte.js';
  import { spokenCommand, looksLikeQuestion } from '../suche/logic.js';
  import { localDay } from '../localday.js';
  // «Zuletzt geöffnet» in der Suche (Noah 05.11.2026 «7a»): the last pages this device opened, from Quick Links' count
  import { deviceKind } from '../quick/quicklinks.js';
  import { watchQuick } from '../quick/store.js';
  // «Stern an Packseite und Tour, Suche mit Favoriten» (Noah 29.11.2026 «b»): the empty search shows the favourites first, then the pages opened lately
  import { favCards, favTotal } from '../quick/favcards.js';
  import { USAGE_KEYS, cleanUsage, recentPlaces, forgetVisits } from '../quick/usage.js';
  import { offerDone } from '../ui/rename.svelte.js';
  // «Suche als Alleskönner» (Noah 21.10.2026 «1-8 alle»): values, reminders, several things at once, plan, jump
  import { actionOf, actionsOf, actionLabel, runActions } from '../suche/act.js';
  import { partsOf, jumpOf, planHref, weatherHref } from '../suche/say.js';
  // «Eingaben überall» (Noah 26.10.2026 «5a aber b möglich»): the diary in the search, switchable in its settings
  import { onDestroy } from 'svelte';
  import { gate } from '../tagebuch/lock.svelte.js';
  import { diarySearchable, lightEntry, JOURNAL_KEY, KIND as DIARY_KIND } from '../tagebuch/journal.js';

  // v0.76.0 «Fünf Orte»: short: the narrow field in the sidebar says only «Suchen» (with «/»).
  let { compact = false, short = false } = $props();
  let q = $state('');
  let open = $state(false); // phone: the field is shown
  let input = $state();
  let btn = $state(); // phone: the magnifier that opened the field
  let spoken = $state(false); // the text in the field was spoken (not typed)
  let heardNow = $state(''); // the words while the microphone listens
  let micMsg = $state('');
  let appHas = $state(false); // «The app answers» has an answer for q
  let appText = $state(''); // its words, for «In Worten erklären»
  const asking = $derived(q.trim().length >= 3 && (looksLikeQuestion(q) || (spoken && isQuestion(q))));
  const all = liveQuery(async () => {
    const [items, trips, bikes, notes, tpl, events, journal, acts] = await Promise.all([db.items.toArray(), db.trips.toArray(), db.bikes.toArray(), db.notes.toArray(), db.settings.get(TEMPLATES_KEY), db.events.toArray(), db.settings.get(JOURNAL_KEY), db.flowActs.toArray()]);
    return { items, trips, bikes, notes, templates: tpl?.value ?? [], events, journal: journal?.value ?? {}, acts };
  });
  // the diary entries load only once something is searched, without photos and sound
  let diaryRows = $state([]);
  let diarySub = null;
  $effect(() => {
    if (diarySub || q.trim().length < 2) return;
    diarySub = liveQuery(() => db.frei.where('kind').equals(DIARY_KIND).toArray()).subscribe({ next: (rows) => (diaryRows = rows.map(lightEntry)), error: () => {} });
  });
  onDestroy(() => diarySub?.unsubscribe());
  // «Suche findet mehr» (Warteliste 1): rides, places, learnings, bike care, training, tasks are read only once something is typed
  let moreData = $state(null);
  let moreSub = null;
  let moreLoading = false;
  $effect(() => {
    if (moreSub || moreLoading || q.trim().length < 2) return;
    moreLoading = true;
    import('../suche/mehrload.js').then(({ loadMore }) => {
      moreSub = liveQuery(() => loadMore(db)).subscribe({ next: (v) => (moreData = v), error: () => {} });
    }).catch(() => {});
  });
  onDestroy(() => moreSub?.unsubscribe());
  // «Klügere Suche»: the buttons under the field (All | Pages | …); a button other than «All» shows every hit of its kinds (V4 «Alle zeigen»)
  let filter = $state('all');
  const full = $derived(FILTERS.find((f) => f.key === filter)?.kinds ?? null);
  const data = $derived($all ? { ...$all, diary: diarySearchable($all.journal, gate.open) ? diaryRows : [], more: moreData, full } : null);
  // «Kluge Suche» (14.10.2026): similar words, small typos and short filters on top of searchAll.
  const smart = $derived(q.trim().length >= 2 && data ? smartSearch(q, data) : { groups: [], also: [], fixed: null });
  const groups = $derived(smart.groups);
  const words = $derived(markWords(q));
  // v0.46.0 (Noah 14a): "What do you want to do?": actions by keyword above the results.
  const cmds = $derived($all ? commandActions(q, { bikes: bikeChoices($all.bikes, $all.trips ?? [], localDay()).map((c) => c.bike), more: ops.search }) : []);
  // v0.96.0 «F1 Alles finden» (mockup B): the functions of the app are found too («garantie»).
  // «Suche versteht Sätze» (Noah «1b 2b» 19.12.2026): the terms of the search (small words out, stems, everyday words); a sentence that finds no function word for word is searched by them
  const und = $derived(q.trim().length >= 2 ? termsOf(q) : null);
  const featsFound = $derived(q.trim().length >= 2 && !isQuestion(q) ? (() => {
    const plain = familyFeatures(findFeatures(q, t), q); // «Packvorlagen auffindbar» Schritt 5: «Vorlage» finds no note templates
    return plain.length || !und?.changed ? { rows: plain, said: null } : { rows: findFeatures(q, t, und.terms), said: und.said };
  })() : { rows: [], said: null });
  // «Seiten und Funktionen zuoberst» (Noah 29.12.2026): the functions whose NAME says the word stand first (exact name, starts with it, a word of the name, the name contains it),
  // those that only mention it in their text last; five stand there, «Show all» opens the rest
  const featsAll = $derived(q.trim().length >= 2 && !isQuestion(q) ? featsFound.rows.filter((f) => !groups.some((g) => (g.kind === 'page' || g.kind === 'setting') && g.rows.some((r) => r.title === f.title))).map((f, i) => ({ f, i, s: nameStep(f.title, q) })).sort((a, b) => a.s - b.s || shorter(a, b) || a.i - b.i).map((x) => x.f) : []);
  let featsOpen = $state(false);
  const feats = $derived(featsAll.slice(0, featsOpen ? 400 : FEATS_SHOWN).map((f) => ({ ...f, sub: wegText(featureHref(FEATURE[f.featureId]), t, f.sub) })));
  // Paket Q Zusatz 2 (Noah «1-3 alle a»): a whole question («Wo stelle ich das Backup-Passwort ein?») that no
  // function fits word for word finds the functions that answer it, with their first step (instead of «Functions»).
  // the answers (help.js with the how-to texts) load when the search is first opened or used, not with the start (thread «App kleiner und schlanker machen», 19.12.2026)
  // without internet and without the stored app (a browser test with the service worker off) the import fails: no help rows then, no error,
  // and the next use of the search tries again
  let helpMod = $state(null);
  let helpAsk = null;
  $effect(() => {
    if ((open || focused || q) && !helpMod && !helpAsk)
      helpAsk = import('../clear/help.js')
        .then((m) => (helpMod = m))
        .catch(() => {})
        .finally(() => (helpAsk = null));
  });
  const help = $derived(isQuestion(q) && helpMod ? helpMod.helpAnswers(q, t) : []);
  // «Ähnliche Treffer» (Noah «2b» 19.12.2026): a search of two words or more that finds little shows the functions that fit a part of its words
  const saidAs = $derived(smart.said || featsFound.said);
  const USED = USAGE_KEYS[deviceKind()];
  let used = $state(cleanUsage(null));
  $effect(() => {
    const sub = liveQuery(() => db.settings.get(USED)).subscribe({ next: (rec) => (used = cleanUsage(rec?.value)), error: () => {} });
    return () => sub.unsubscribe();
  });
  // the page you are on is left out; the list is read when the search opens
  const places = $derived(recentPlaces(used, open || focused ? location.hash : '', 5));
  let favs = $state(null);
  $effect(() => watchQuick((rec) => (favs = rec)));
  // the first five favourites, as on Heute; a tour says when it is
  const favRows = $derived(favs && (open || focused) ? favCards(favs, t, 5, { trips: $all?.trips ?? [], today: localDay() }) : []);
  /** A favourite of a function opens it (like the card on Heute); a view is a link. */
  function openFav(p) {
    const f = FEATURE[p.feature];
    leave();
    if (f) goFeature(f, { bikeId: firstBike?.id ?? null });
  }
  const saveUsed = (next) => db.settings.put({ key: USED, value: JSON.parse(JSON.stringify(next)) });
  /** Forget the list; the note offers Undo. */
  function forgetPlaces() {
    const before = $state.snapshot(used);
    saveUsed(forgetVisits(before));
    offerDone(t('Forgot the pages opened lately.'), () => saveUsed(before));
  }
  /** A page of the list opens; the search closes. */
  function leave() {
    q = '';
    open = false;
    focused = false;
  }
  let focused = $state(false); // the field has the focus: an empty field shows the commands to try
  // «Ein Eingang» (Noah 24.11.2026 «4a»): «Help for this page» as the first row of the empty window; it opens the «?» window (event pg:help). No «?» in the bar (guest, mini apps): no row.
  const hasHelp = $derived(open || focused ? !!document.querySelector('button[data-help-open]') : false);
  function openHelp() {
    leave();
    queueMicrotask(() => window.dispatchEvent(new Event('pg:help')));
  }
  // «Ein Eingang» (Noah 24.11.2026 «2a»): only under a question, a row leads on to the assistant with the question filled in
  function openAssistant() {
    remember(q);
    const text = q.trim();
    leave();
    location.hash = `#/assistent?q=${encodeURIComponent(text)}`;
  }
  // v0.96.0 (mockup B): an empty search shows 3 commands to try, the last searches and all functions.
  const firstBike = $derived($all ? (sortBikes($all.bikes)[0] ?? null) : null);
  const bikeWord = $derived(firstBike ? String(firstBike.name ?? '').trim().split(/\s+/)[0].toLowerCase() : '');
  const tries = $derived([
    firstBike && bikeWord ? { say: `${t('chain lubed|command')} ${bikeWord}`, sub: t('enters «chain lubed» for the {bike}', { bike: firstBike.name }) } : { say: t('weigh|command'), sub: t('starts weighing, one item after the other') },
    { say: t('note saddle creaks'), sub: t('puts a note into the Inbox') },
    { say: t('day ride|command'), sub: t('makes a day ride like the last one') },
  ]);
  // «Suche als Entdecker» (Noah 23.11.2026 «1-5a», V4): an empty search first shows the six things most people look for; a tap searches for it
  const wishes = $derived(['Tick off|goal', 'Packing list', 'Tour suggestions', 'Milestones', 'Bike care', 'Weather'].map((k) => t(k)));
  let topic = $state(null); // the tile of «Topics» that is open
  const RECENT = 'search.recent';
  let recent = $state(readRecent());
  function readRecent() {
    try {
      const v = JSON.parse(localStorage.getItem(RECENT) ?? '[]');
      return Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, 3) : [];
    } catch {
      return [];
    }
  }
  /** Remember what was searched (the last 3, newest first). */
  function remember(text) {
    const v = String(text ?? '').trim();
    if (v.length < 2) return;
    recent = [v, ...recent.filter((x) => x.toLowerCase() !== v.toLowerCase())].slice(0, 3);
    try {
      localStorage.setItem(RECENT, JSON.stringify(recent));
    } catch {
      /* no storage: only for this visit */
    }
  }
  /** Fill the field (a command to try, a recent search) and keep the focus in it. */
  function fill(text) {
    q = text;
    queueMicrotask(() => input?.focus());
  }
  function goFeat(f) {
    remember(q);
    learnOpen('page');
    q = '';
    open = false;
    focused = false;
    const feature = FEATURE[f.featureId];
    if (feature) goFeature(feature, { bikeId: firstBike?.id ?? null });
  }
  function allFunctions() {
    q = '';
    open = false;
    focused = false;
  }
  // v0.96.0: «Search commands» on «What the app can do» opens the search with an example.
  $effect(() => {
    const show = (e) => {
      if ((phone.matches || compact) && !open) toggle();
      q = typeof e.detail === 'string' ? e.detail : '';
      focused = true;
      queueMicrotask(() => input?.focus());
    };
    window.addEventListener('pg:search', show);
    return () => window.removeEventListener('pg:search', show);
  });
  let done = $state(null); // { text, undo } after a bike job saved from here
  let doneTimer;
  const USE = { weigh: 'weigh', dayride: 'dayride', chain: 'care', sealant: 'care', wash: 'care', km: 'km', note: 'note', wear: 'wear', trip: 'trip' };
  const ctx = () => ({ today: localDay(), bikes: sortBikes($all?.bikes ?? []), trips: $all?.trips ?? [], acts: $all?.acts ?? [] });
  // «Sag's einfach» (Noah «1-5a» 19.12.2026, docs/decisions/sagseinfach.md, trial switch ops.sagseinfach): a sentence about a trip
  // («morgen 80 km gravel albis mit dem grauen») shows «So verstanden» with its parts; «Anlegen» opens New trip filled in
  const sag = $derived(ops.sagseinfach && $all && q.trim().length >= 6 ? sagOf(q, { today: localDay(), bikes: $all.bikes ?? [] }) : null);
  const sagParts = $derived.by(() => {
    if (!sag) return [];
    const today = localDay();
    const d = DOMAIN[sag.area];
    const bike = sag.bikeId ? ($all?.bikes ?? []).find((b) => b.id === sag.bikeId) : null;
    const night = NIGHT_CHOICES.find((c) => c.key === sag.night);
    return [
      { key: 'day', text: sag.start ? dayLabel(sag.start, today) : t('{day}, the next Saturday', { day: dayLabel(nextSaturday(today), today) }) },
      { key: 'kind', text: d ? (d.raw ? d.name : t(d.sportName ?? d.name)) : '' },
      ...(sag.place ? [{ key: 'place', text: sag.place }] : []),
      ...(sag.km ? [{ key: 'km', text: t('{n} km', { n: sag.km }) }] : []),
      ...(bike ? [{ key: 'bike', text: bike.name }] : []),
      { key: 'days', text: sag.days > 1 ? `${tn(sag.days, '{n} day', '{n} days')} · ${t(night?.name ?? 'Hotel/hut')}` : t('Day ride') },
      ...(sag.rain === 'rain' ? [{ key: 'rain', text: t('Rain|weather') }] : []),
    ].filter((p) => p.text);
  });
  /** «Anlegen»: New trip opens with everything said (PLAN_KEY, as «Hilf mir planen» does); nothing is saved before you tap «Create». */
  function doSag() {
    if (!sag) return;
    remember(q);
    const today = localDay();
    try {
      localStorage.setItem(PLAN_KEY, JSON.stringify(sayPlan(sag, { today, nextSat: nextSaturday(today) })));
    } catch {
      /* private mode: New trip opens with its own defaults */
    }
    const area = sag.area;
    q = '';
    open = false;
    newTrip('standard', area);
  }
  /** «Alles prüfen»: «Help me plan» with the same answers, one question after the other. */
  function checkSag() {
    if (!sag) return;
    remember(q);
    const href = planHref({ days: sag.days, title: [sag.place, sag.km ? `${sag.km} km` : ''].filter(Boolean).join(', '), start: sag.start, area: sag.area, rain: sag.rain });
    q = '';
    open = false;
    location.hash = href;
  }
  /** What the text says to do (a value, a reminder, a note, a plan, several of them), shown under «Do it now». */
  const says = $derived.by(() => {
    if (!$all || q.trim().length < 4 || sag) return null;
    const c = ctx();
    const whole = actionOf(q, c);
    if (whole?.kind === 'list') return [whole]; // «Erstelle eine Liste: A, B, C» has commas but is one thing
    const many = actionsOf(q, partsOf(q), c);
    if (many) return many;
    const one = actionOf(q, c);
    // a single command of the search list shows there already
    return one && one.kind !== 'cmd' ? [one] : null;
  });
  // a list, a whole trip or a tick sentence is a command: no «answer», no «add as new item» beside it (Noah 10.12.2026: the sentence rules)
  const listSay = $derived(!!sag || says?.[0]?.kind === 'list' || says?.[0]?.kind === 'ticks' || (says?.[0]?.kind === 'plan' && !!says[0].area));
  // «Klügere Suche»: the order, the folded gear line and the buttons under the field. The choice of a button counts for this search only.
  let gearOpen = $state(false);
  $effect(() => {
    if (q.trim().length < 2) filter = 'all';
    gearOpen = false;
    featsOpen = false; // the effect reads q above, so a new search closes «Show all»
  });
  const here = $derived(open || focused || q ? location.hash : '');
  let learn = $state(readLearn()); // what you opened for which word (this device only)
  const learned = $derived(suche.learn && prefersGear(learn, q));
  const gearCtx = $derived(gearContext(here));
  // «Name vor Aktion» (Noah «1a» 09.12.2026): the page named like the search (or that was) stands before the actions and Enter opens it
  // «Der genaue Name gewinnt» (Navigationstest 12.12.2026, N-6/N-7): also without an action, the page named like the search (and the function named like it) stands first and Enter opens it,
  // in front of your own things that only mention the word («Material», «Stand», «Zuletzt gelöscht»). Not when the gear leads, and only in the view «All».
  const exact = $derived(q.trim().length >= 2 ? (cmds.length || says ? exactPage(groups, q) : filter === 'all' && view.groups[0]?.kind !== 'gear' ? exactPageNow(groups, q) : null) : null);
  const featsRest = $derived(exactFeat && inAll ? feats.filter((f) => f !== exactFeat) : feats);
  const exactFeat = $derived(!exact && !cmds.length && !says && filter === 'all' && view.groups[0]?.kind !== 'gear' ? exactFeature(feats, q) : null);
  const view = $derived(arrange(groups, { filter, context: gearCtx, learned, q, other: feats.length + cmds.length + help.length + (says ? 1 : 0) + (appHas ? 1 : 0) }));
  const split = $derived(splitOwn(view.groups));
  // «Seiten und Funktionen zuoberst» (Noah 29.12.2026, replaces «5a» 30.11.2026): pages, functions and the functions under «Ich» stand above your own things;
  // among the three blocks the one whose names fit the search best leads (pages on a tie), so a page that only mentions the word never stands in front of a function with the word in its name
  const blockOrder = $derived(
    [
      // a page that names the word counts one step better: a page is the safer place to arrive at than a single function
      { k: 'pages', s: ((b) => (b < 4 ? b - 1 : b))(split.pages.flatMap((g) => g.rows).reduce((m, r) => Math.min(m, pageRank(r, q)), 5)) },
      { k: 'funcs', s: featsRest.reduce((m, f) => Math.min(m, nameStep(f.title, q)), 5) },
      { k: 'rest', s: split.rest.flatMap((g) => g.rows).reduce((m, r) => Math.min(m, nameStep(r.title, q)), 5) },
    ]
      .map((b, i) => ({ ...b, i }))
      .sort((a, b) => a.s - b.s || a.i - b.i)
      .map((b) => b.k),
  );
  // the line says why the gear stands first, only when the memory is the reason
  const learnedShown = $derived(learned && !gearCtx && !saysGear(q) && view.groups[0]?.kind === 'gear');
  /** Remember what was opened for this word: gear or anything else. */
  function learnOpen(kind) {
    if (!suche.learn || q.trim().length < 2) return;
    learn = noteOpen(learn, q, kind);
    writeLearn(learn);
  }
  function forgetLearned() {
    learn = forgetWord(learn, q);
    writeLearn(learn);
  }
  // the buttons under the field show how many hits each has; one without hits is left out (the chosen one stays so it can be left)
  const chips = $derived(FILTERS.filter((f) => f.key === 'all' || filter === f.key || (view.counts[f.key] ?? 0) + (f.key === 'pages' ? feats.length : 0) > 0).map((f) => ({ ...f, n: f.key === 'all' ? 0 : (view.counts[f.key] ?? 0) + (f.key === 'pages' ? feats.length : 0) })));
  const inAll = $derived(filter === 'all');
  const gearStrong = $derived.by(() => {
    const g = groups.find((x) => x.kind === 'gear');
    return g ? { ...g, rows: g.rows.filter((r) => !r.weak) } : null;
  });
  const rowCount = $derived(view.groups.reduce((n, g) => n + g.rows.length, 0));
  const similar = $derived.by(() => {
    if (!und || und.terms.length < 2 || isQuestion(q) || listSay || !helpMod) return [];
    if (rowCount + feats.length + cmds.length + (appHas ? 1 : 0) >= SIMILAR_BELOW) return [];
    const shown = new Set(feats.map((f) => f.featureId));
    return helpMod.helpAnswers(q, t, 6).filter((h) => !shown.has(h.featureId) && h.n < h.of).slice(0, 3);
  });
  // «Passt von der Bedeutung her» (Noah «3a» 19.12.2026): the meaning model on this device, only when switched on and loaded, and only when the words find little
  const fewShown = $derived(rowCount + feats.length + cmds.length + help.length + similar.length + (appHas ? 1 : 0) < SIMILAR_BELOW);
  const meanWant = $derived(suche.meaning && meaning.ready && !listSay && q.trim().length >= 4 && (asking || fewShown));
  if (suche.meaning && !meaning.checked) refreshMeaning();
  let meanRows = $state([]);
  let meanQ = $state('');
  let meanBusy = $state(false);
  let meanTimer;
  $effect(() => {
    const text = q.trim();
    const skip = new Set([...feats, ...help, ...similar].map((f) => f.featureId));
    clearTimeout(meanTimer);
    if (!meanWant) return void (meanRows = []);
    meanTimer = setTimeout(async () => {
      meanBusy = true;
      try {
        const hits = await meaningHits(text, FEATURES, t, { skip });
        if (q.trim() !== text) return;
        meanQ = text;
        meanRows = hits.map((h) => FEATURE[h.id]).filter(Boolean).map((f) => ({ id: `mean-${f.id}`, featureId: f.id, title: t(f.title), sub: wegText(featureHref(f), t, t(FEATURE_GROUPS.find((g) => g.key === f.group)?.label ?? '')) }));
      } catch {
        meanRows = [];
      } finally {
        meanBusy = false;
      }
    }, 400);
    return () => clearTimeout(meanTimer);
  });
  const meanShown = $derived(meanWant && meanQ === q.trim() ? meanRows : []);
  // «In Worten erklären» (Noah «4b»): what the search found, as lines for the AI on this device (only for two words or more)
  const explainRows = $derived(q.trim().split(/\s+/).length < 2 ? [] : [appText, ...split.own.flatMap((g) => g.rows.slice(0, 2).map((r) => `${r.title}${r.sub ? ` (${r.sub})` : ''}`)), ...[...help, ...feats, ...similar, ...meanShown].map((f) => `${t('Function')}: ${f.title} (${f.sub})`), ...split.pages.flatMap((g) => g.rows.slice(0, 2).map((r) => `${t('Page')}: ${r.title}`))].filter(Boolean));
  // «Fragen ohne Antwort» (Noah «5a» 19.12.2026): a question in the search that finds nothing at all is noted, only on this device (assistent/offen.js), when the person stops typing
  let openTimer;
  $effect(() => {
    const text = q.trim();
    const nothing = asking && fewShown && !rowCount && !feats.length && !help.length && !similar.length && !cmds.length && !says && !appHas && !meanShown.length && !meanBusy;
    clearTimeout(openTimer);
    if (!nothing) return;
    openTimer = setTimeout(() => {
      if (q.trim() !== text) return;
      saveOpen(noteOpenQuestion(loadOpen(), text, localDay()));
    }, 4000);
    return () => clearTimeout(openTimer);
  });
  const saysTitle = $derived(says ? (says.length > 1 ? t('Enter all {n}: {list}', { n: says.length, list: says.map((a) => actionLabel(a, localDay())).join(' · ') }) : actionLabel(says[0], localDay())) : '');
  /** Does it: a plan opens «Help me plan» with what was said; everything else is written with one Undo. */
  async function doSays(acts = says) {
    if (!acts?.length) return;
    remember(q);
    if (acts[0].kind === 'plan' || acts[0].kind === 'weather') {
      q = '';
      open = false;
      location.hash = acts[0].kind === 'plan' ? planHref(acts[0]) : weatherHref(acts[0]);
      return;
    }
    const r = await runActions(acts, ctx());
    if (!r.lines.length) return;
    countUse(acts.some((a) => a.cmd?.kind === 'note') ? 'note' : 'care');
    q = '';
    spoken = false;
    clearTimeout(doneTimer);
    done = { text: r.lines.length > 1 ? t('Entered: {list}', { list: r.lines.join(' · ') }) : r.lines[0], undoFn: r.undo, href: r.listId ? `#/calendar/list/${r.listId}` : null };
    doneTimer = setTimeout(() => (done = null), UNDO_MS);
  }
  /**
   * The microphone heard a sentence: it goes into the field. With «Run spoken commands at once» (2a):
   * several things that write → all of them; one value, reminder, note, care job or plan → that; one
   * command → it runs; a page or trip by its name («öffne Tagebuch») → it opens.
   */
  async function said(text) {
    heardNow = '';
    if ((phone.matches || compact) && !open) toggle();
    q = text;
    spoken = true;
    focused = true;
    await tick();
    if (!suche.run) return;
    // said right after the page opened: wait for the data first, so the sentence is not lost
    if (!$all) await new Promise((ok) => { const s = all.subscribe((v) => { if (v) { ok(); queueMicrotask(() => s.unsubscribe()); } }); });
    if (sag) return doSag();
    if (says) return doSays(says);
    const c = spokenCommand(cmds, { run: true });
    if (c) return run(c, { direct: true });
    const row = jumpOf(text, groups);
    if (row && !asking) return go(row);
  }
  async function run(c, { direct = false } = {}) {
    const cmd = c.cmd;
    remember(q);
    if (direct && cmd.kind === 'note' && String(cmd.text ?? '').trim()) return doSays([{ kind: 'cmd', cmd, writes: true }]);
    spoken = false;
    if (USE[cmd.kind]) countUse(USE[cmd.kind]);
    if (cmd.kind === 'tipsoff' || cmd.kind === 'tipson') {
      const r = await switchTips(cmd.kind === 'tipson');
      q = '';
      clearTimeout(doneTimer);
      done = { text: r.text, undoFn: r.undo };
      doneTimer = setTimeout(() => (done = null), UNDO_MS);
      return;
    }
    if (['chain', 'sealant', 'wash'].includes(cmd.kind)) {
      const r = await recordCare(cmd.bikeId, cmd.kind);
      q = '';
      clearTimeout(doneTimer);
      done = r;
      doneTimer = setTimeout(() => (done = null), UNDO_MS);
      return;
    }
    q = '';
    open = false;
    if (cmd.kind === 'weigh') location.hash = '#/gear?tab=weigh';
    else if (cmd.kind === 'dayride') quickRide(cmd.bikeId ?? null);
    else if (cmd.kind === 'km') openNew('km');
    else if (cmd.kind === 'note') openNote(cmd.text ?? '');
    else if (cmd.kind === 'wear') openWear();
    else if (cmd.kind === 'trip') openNew('list');
    // FE17 «Suche kann handeln» (Noah 13.10.2026): go there
    else if (cmd.kind === 'quicknote') openNote('');
    else if (cmd.kind === 'bike') location.hash = `#/bikes?bike=${encodeURIComponent(cmd.bikeId)}`;
    else if (COMMAND_HREF[cmd.kind]) location.hash = COMMAND_HREF[cmd.kind];
  }
  async function undoDone() {
    const fn = done?.undoFn;
    const u = $state.snapshot(done?.undo); // a plain copy: IndexedDB cannot store Svelte proxies
    clearTimeout(doneTimer);
    done = null;
    if (fn) return fn();
    await undoCare(u);
  }
  $effect(() => () => clearTimeout(doneTimer));
  // v0.46.1: while the sheet is open the top bar (with the sheet in it) lies above the page's own bars.
  $effect(() => {
    const on = open && (phone.matches || compact);
    document.body.classList.toggle('search-open', on);
    return () => document.body.classList.remove('search-open');
  });

  // v0.38.0 (Noah 13a): pages of "More" and the things of "New" are found too; an action does it.
  const RUN = { trip: () => openNew('list'), dayride: () => quickRide(), note: () => openNote(''), item: () => addItem(), km: () => openNew('km'), data: openData };
  function go(row) {
    remember(q);
    learnOpen(row.kind);
    if (row.tripId) openTrip(row.tripId);
    q = '';
    open = false;
    if (row.action && RUN[row.action]) return RUN[row.action]();
    if (location.hash === row.href) window.dispatchEvent(new HashChangeEvent('hashchange'));
    else location.hash = row.href;
  }
  // v0.38.0: another page closes the search (the field and its results).
  $effect(() => {
    const close = () => ((q = ''), (open = false), (focused = false));
    window.addEventListener('hashchange', close);
    return () => window.removeEventListener('hashchange', close);
  });
  // v0.40.0 (design check): a tap anywhere else (a place in the bottom bar, +) closes it too.
  let root = $state();
  $effect(() => {
    const away = (e) => {
      if (root && !root.contains(e.target) && (open || q || done || focused)) (q = ''), (open = false), (done = null), (focused = false);
    };
    document.addEventListener('pointerdown', away, true);
    return () => document.removeEventListener('pointerdown', away, true);
  });
  // v0.24.0 (Noah): what is not there yet can be added right from the search.
  function addNew() {
    const name = q.trim();
    q = '';
    open = false;
    addItem(name);
  }
  // v0.46.1: the sheet starts right under the top bar (its height differs with the safe area).
  let top = $state(64);
  function toggle() {
    open = !open;
    if (open) {
      top = Math.round((root?.closest('header')?.getBoundingClientRect().bottom ?? 64 * uiZoom()) / uiZoom());
      queueMicrotask(() => input?.focus());
    }
  }
  function close() {
    q = '';
    open = false;
    done = null;
    queueMicrotask(() => btn?.focus());
  }
  /**
   * Enter opens the row that stands FIRST on the screen (Noah «1a» 09.12.2026, Navigations-Test: «Tourenbuch» + Enter opened another page than the first row):
   * the pages, the functions and the functions under «Ich» (the block that fits best first), then your own things; the gear stays in front only where it leads (view.groups[0]).
   */
  function enterRow() {
    if (view.groups[0]?.kind === 'gear') return go(view.groups[0].rows[0]);
    for (const k of blockOrder) {
      if (k === 'pages' && split.pages[0]?.rows[0]) return go(split.pages[0].rows[0]);
      if (k === 'funcs' && featsRest.length && (inAll || filter === 'pages')) return goFeat(featsRest[0]);
      if (k === 'rest' && split.rest[0]?.rows[0]) return go(split.rest[0].rows[0]);
    }
    if (split.own[0]?.rows[0]) return go(split.own[0].rows[0]);
    go(view.groups[0].rows[0]);
  }
  const key = (e) => {
    if (e.key === 'Escape') {
      q = '';
      focused = false;
      // v0.44.1 (AP21): on a phone the field closes, so the focus goes back to the magnifier (not to the page top).
      if (open) (open = false), queueMicrotask(() => btn?.focus());
    }
    if (e.key === 'Enter' && exact) go({ ...exact, kind: 'page' });
    else if (e.key === 'Enter' && exactFeat) goFeat(exactFeat);
    else if (e.key === 'Enter' && sag) doSag();
    else if (e.key === 'Enter' && says) doSays();
    else if (e.key === 'Enter' && cmds.length) run(cmds[0]);
    // «Enter öffnet auch eine einzelne Funktion» (Noah «jetzt» 11.12.2026, Navigationstest N-2): when the only hit is a function, the rows are empty but Enter still opens it
    else if (e.key === 'Enter' && (rowCount || (feats.length && (inAll || filter === 'pages')))) enterRow();
  };
</script>

<!-- v0.46.1 (Noah: "bei Suche auf Handy blockiert Suchfeld obersten Teil"): on a phone the open search
     is one clean sheet under the top bar (field, then the results), the magnifier turns into ×. -->
<div class="search" bind:this={root} class:ph={phone.matches || compact} class:short class:open>
  {#if phone.matches || compact}
    <button type="button" class="icon" bind:this={btn} aria-label={open ? t('Close search') : t('Search everything')} aria-expanded={open} onclick={toggle}>
      {#if open}
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      {:else}
        <!-- «Ein Eingang» (Noah 24.11.2026 «1a»): the magnifier with a small spark replaces the bubble and the magnifier; one tap opens the one window -->
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10.5" cy="12.5" r="6.5" /><path d="M20 22l-4.8-4.8" /><path d="M20.5 1.8l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z" fill="currentColor" stroke="none" /></svg>
      {/if}
    </button>
    {#if open}
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <div class="sheet" style="--top: {top}px" onclick={(e) => e.target === e.currentTarget && close()}>
        {@render field()}
        {@render results()}
        {#if !q.trim() && !done}{@render empty()}{:else if q.trim().length < 2 && !done}<p class="tip">{t('Type two letters or more, or say what you want to do: "weigh", "day ride".')}</p>{/if}
      </div>
    {/if}
  {:else}
    {@render field()}
    {@render results()}
    {#if focused && !q.trim() && !done}<div class="res">{@render empty()}</div>{/if}
  {/if}
</div>

{#snippet group(g, head = null)}
  <p class="gh">{t(head ?? g.name)}{#if g.more}{' · '}<button type="button" class="showall" data-show-all={g.kind} onclick={() => (filter = FILTERS.find((f) => f.kinds?.includes(g.kind))?.key ?? 'all')}>{t('Show all {n}', { n: g.rows.length + g.more })}</button>{/if}</p>
  <ul>
    {#each g.rows as r (r.id)}
      <li><button type="button" onclick={() => go({ ...r, kind: g.kind })}><span class="m"><b>{#each parts(r.title, words) as p}{#if p.m}<mark>{p.s}</mark>{:else}{p.s}{/if}{/each}</b>{#if r.sub}<small>{r.sub}</small>{/if}</span>{#if r.v}<span class="v num">{r.v}</span>{/if}</button></li>
    {/each}
  </ul>
{/snippet}

{#snippet empty()}
  <div class="try" role="region" aria-label={t('Try a command')}>
    <!-- «Ein Eingang» (Noah 24.11.2026 «4a»): the help of the page you are on is the first row; the «?» stays in the bar -->
    {#if hasHelp}
      <ul class="cmds" data-search-help-row>
        <li><button type="button" data-search-help onclick={openHelp}><span class="m"><b>{t('Help for this page')}</b><small>{t('What you can do here')}</small></span><span class="go" aria-hidden="true">›</span></button></li>
      </ul>
    {/if}
    <!-- «Stern an Packseite und Tour, Suche mit Favoriten» (Noah 29.11.2026 «b»): before anything is typed, your favourites and the pages opened lately come first -->
    {#if favRows.length}
      <p class="gh">{t('Favourites|quick')}</p>
      <ul class="places" data-search-favs>
        {#each favRows as c (c.pin.id)}
          <li>
            {#if c.pin.feature}
              <button type="button" data-search-fav={c.pin.feature} onclick={() => openFav(c.pin)}><span class="m"><b>{c.label}</b>{#if c.sub}<small>{c.sub}</small>{/if}</span><span class="go" aria-hidden="true">›</span></button>
            {:else}
              <a href={c.pin.href} data-search-fav={c.pin.href} onclick={leave}><span class="m"><b>{c.label}</b>{#if c.sub}<small>{c.sub}</small>{/if}</span><span class="go" aria-hidden="true">›</span></a>
            {/if}
          </li>
        {/each}
      </ul>
      <a class="allf" href="#/quick" data-search-favs-all onclick={leave}>{t('All {n}', { n: favTotal(favs) })} ›</a>
    {/if}
    {#if places.length}
      <p class="gh">{t('Opened lately')}</p>
      <ul class="cmds places" data-search-places>
        {#each places as r (r.href)}
          <li><a href={r.href} onclick={leave}><span class="m"><b>{r.title}</b></span><span class="go" aria-hidden="true">›</span></a></li>
        {/each}
      </ul>
      <button type="button" class="btn btn-link forget" data-search-forget onclick={forgetPlaces}>{t('Forget this list')}</button>
    {/if}
    <!-- «Klügere Suche» (Noah 24.11.2026 «1-5a»): six topics; a tap searches the word, the results are pages and functions first -->
    <p class="gh">{t('Topics')}</p>
    <div class="tiles" data-search-topics>
      {#each TOPICS as x (x.key)}<button type="button" class="tile" class:on={topic === x.key} aria-pressed={topic === x.key} data-topic={x.key} onclick={() => (topic = topic === x.key ? null : x.key)}><b>{t(x.label)}</b><small>{t(x.sub)}</small></button>{/each}
    </div>
    {#if topic}
      <ul class="cmds places" data-search-topic-rows>
        {#each TOPICS.find((x) => x.key === topic).rows() as r (r.href)}
          <li><a href={r.href} onclick={leave}><span class="m"><b>{t(r.title)}</b></span><span class="go" aria-hidden="true">›</span></a></li>
        {/each}
      </ul>
    {/if}
    <p class="gh">{t('Many look for')}</p>
    <div class="recent" data-search-wishes>
      {#each wishes as w (w)}<button type="button" class="rchip" onclick={() => fill(w)} data-wish={w}>{w}</button>{/each}
    </div>
    <details class="cmdfold" data-search-cmds>
      <KlappZeile>{t('Show commands')}</KlappZeile>
      <p class="gh">{t('Try a command')}</p>
      <ul class="cmds">
        {#each tries as x (x.say)}
          <li><button type="button" data-try={x.say} onclick={() => fill(x.say)}><span class="m"><b class="say">{x.say}</b><small>{x.sub}</small></span></button></li>
        {/each}
      </ul>
    </details>
    {#if recent.length}
      <p class="gh">{t('Searched lately')}</p>
      <div class="recent">
        {#each recent as r (r)}<button type="button" class="rchip" onclick={() => fill(r)}>{r}</button>{/each}
      </div>
    {/if}
    <a class="allf" href="#/features" onclick={allFunctions}>{t('See all {n} functions', { n: FEATURES.length })} ›</a>
  </div>
{/snippet}

{#snippet field()}
  <label class="field">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
    <input bind:this={input} type="search" bind:value={q} oninput={() => (spoken = false)} onkeydown={key} onfocus={() => (focused = true)} placeholder={short ? `${t('Search')}  /` : t('What do you want to do? "weigh", "day ride factor"')} aria-label={t('What do you want to do? Search or say an action')} autocomplete="off" />
    <SearchMic onsaid={said} oninterim={(s) => ((heardNow = s), (micMsg = ''))} onerror={(m) => (micMsg = m)} />
  </label>
  {#if heardNow || micMsg}
    <p class="heard" role="status" data-search-heard>{heardNow ? `«${heardNow}»` : micMsg}</p>
  {/if}
{/snippet}

{#snippet results()}
  {#if done && !q.trim()}
    <div class="res" role="region" aria-label={t('Search results')}>
      <p class="done" role="status"><span>{done.text}</span>{#if done.href}<a class="btn sm" href={done.href} onclick={() => ((done = null), (open = false))}>{t('Open')}</a>{/if}<button type="button" class="btn sm" onclick={undoDone}>{t('Undo')}</button></p>
    </div>
  {/if}
  {#if q.trim().length >= 2}
    <div class="res" role="region" aria-label={t('Search results')} aria-live="polite">
      <!-- «Frag die App» (Noah 15.10.2026 «3 a und b»): the free answer from your own data, on top -->
      <div class="filters" role="group" aria-label={t('Show')} data-search-filters>
        {#each chips as f (f.key)}<button type="button" class="rchip" class:on={filter === f.key} aria-pressed={filter === f.key} data-search-filter={f.key} onclick={() => (filter = f.key)}>{t(f.label)}{#if f.n}<b class="cnt">{f.n}</b>{/if}</button>{/each}
      </div>
      {#if learnedShown}<p class="learnnote" data-search-learned>{t('Gear first, because you opened gear for this word before.')} <button type="button" class="btn btn-link" onclick={forgetLearned}>{t('Forget')}</button></p>{/if}
      {#if inAll && suche.app && !listSay}<AskAnswer {q} autoread={spoken && suche.read === 'auto'} onresult={(has, said) => ((appHas = has), (appText = has ? (said ?? '') : ''))} onlink={() => { q = ''; open = false; }} />{/if}
      {#if inAll && sag}
        <section class="sag" data-say-card aria-labelledby="sag-h">
          <p class="gh" id="sag-h">{t('Understood like this')}</p>
          <ul class="sagparts">
            {#each sagParts as p (p.key)}<li data-say-part={p.key}>{p.text}</li>{/each}
          </ul>
          <p class="sagnote">{t('New trip opens with it filled in, the packing list follows the kind and the weather.')}</p>
          <div class="sagacts">
            <button type="button" class="btn sm" data-say-check onclick={checkSag}>{t('Check everything')}</button>
            <button type="button" class="btn hi" data-say-create onclick={doSag}>{t('Create trip')}{#if !exact}<span class="go" aria-hidden="true"> ↵</span>{/if}</button>
          </div>
        </section>
      {/if}
      {#if inAll && exact}
        <p class="gh">{t('Pages')}</p>
        <ul class="cmds" data-search-exact>
          <li><button type="button" data-search-exact-page onclick={() => go({ ...exact, kind: 'page' })}><span class="m"><b>{#each parts(exact.title, words) as p}{#if p.m}<mark>{p.s}</mark>{:else}{p.s}{/if}{/each}</b>{#if exact.sub}<small>{exact.sub}</small>{/if}</span><span class="go" aria-hidden="true">↵</span></button></li>
        </ul>
      {/if}
      {#if inAll && exactFeat}
        <p class="gh">{t('Functions')}</p>
        <ul class="cmds" data-search-exact-feat>
          <li><button type="button" data-feat={exactFeat.featureId} onclick={() => goFeat(exactFeat)}><span class="m"><b>{#each parts(exactFeat.title, words) as p}{#if p.m}<mark>{p.s}</mark>{:else}{p.s}{/if}{/each}</b>{#if exactFeat.sub}<small>{exactFeat.sub}</small>{/if}</span><span class="go" aria-hidden="true">↵</span></button></li>
        </ul>
      {/if}
      {#if inAll && (cmds.length || says)}
        <p class="gh">{t('Do it now')}</p>
        <ul class="cmds">
          {#if says}
            <li><button type="button" data-cmd="says" onclick={() => doSays()}><span class="m"><b>{saysTitle}</b><small>{says[0].kind === 'plan' ? t('opens «Help me plan» with it filled in') : says[0].kind === 'weather' ? t('opens the weather page') : t('saves it at once; Undo takes it back')}</small></span>{#if !exact}<span class="go" aria-hidden="true">↵</span>{/if}</button></li>
          {/if}
          {#each cmds as c (c.id)}
            <li><button type="button" data-cmd={c.kind} onclick={() => run(c)}><span class="m"><b>{c.title}</b>{#if c.sub}<small>{c.sub}</small>{/if}</span>{#if !exact}<span class="go" aria-hidden="true">↵</span>{/if}</button></li>
          {/each}
        </ul>
      {/if}
      <!-- «Kluge Suche»: the hint to similar words / a typo and «Ask Claude» sit under the actions (FE17: actions on top, Enter runs the first) -->
      <!-- «Suche mit Sprache» (3a + b): «Ask further at» opens Claude, ChatGPT … -->
      <!-- one block «Weiter fragen» (Noah 22.10.2026 «3a»): the Chrome AI and the AI on this device inside it -->
      {#if asking && suche.links}
        <!-- «Ein Eingang» (Noah 24.11.2026): «Ask further at» is a closed line under a question, the app's own answer stays first -->
        <details class="askfold" data-search-ask-fold>
          <summary><span>{t('Ask further at')} …</span><span class="chev" aria-hidden="true">›</span></summary>
          <AskElsewhere {q} links={suche.links}>
            {#snippet children()}<SearchFree {q} data={$all} onpick={(w) => ((q = w), input?.focus())} also={smart.also} fixed={smart.fixed} chrome={suche.chrome} links={suche.links} local={suche.local} inside={suche.links} />{/snippet}
          </AskElsewhere>
        </details>
      {:else}<SearchFree {q} data={$all} onpick={(w) => ((q = w), input?.focus())} also={smart.also} fixed={smart.fixed} chrome={suche.chrome} links={suche.links} local={suche.local} />{/if}
      {#if asking}
        <ul class="cmds" data-search-assistant-row>
          <li><button type="button" data-search-assistant onclick={openAssistant}><span class="m"><b>{t('Open the assistant')}</b><small>{t('Ask on, or let the app plan a trip')}</small></span><span class="go" aria-hidden="true">›</span></button></li>
        </ul>
      {/if}
      {#if inAll && help.length && !appHas}
        <p class="gh">{t('Fits your question')}</p>
        <ul>
          {#each help as f (f.id)}
            <li><button type="button" data-help={f.featureId} onclick={() => goFeat(f)}><span class="m"><b>{f.title}</b><small>{f.sub}</small></span></button></li>
          {/each}
        </ul>
      {/if}
      {#if inAll && saidAs && !listSay}<p class="said" data-search-said>{t('Searched for: «{words}»', { words: saidAs })}</p>{/if}
      <!-- Wohnort und Suche (Noah 30.11.2026 «5a»): your own trips, notes, bikes … first, then pages and functions (suche/ordnung.js splitOwn) -->
      {#each blockOrder as k (k)}
        {#if k === 'pages'}
          {#each split.pages as g (g.kind)}
            {@const rest = exact && inAll ? { ...g, rows: g.rows.filter((r) => r.id !== exact.id) } : g}
            {#if rest.rows.length || rest.more}{@render group(rest, g.kind === 'page' && exact && inAll ? 'More pages' : null)}{/if}
          {/each}
        {:else if k === 'funcs'}
          {#if featsRest.length && (inAll || filter === 'pages')}
            <p class="gh" data-search-funcs>{t(exactFeat && inAll ? 'More functions' : 'Functions')}{#if featsAll.length > feats.length}{' · '}<button type="button" class="showall" data-show-all="feature" onclick={() => (featsOpen = true)}>{t('Show all {n}', { n: featsAll.length })}</button>{/if}</p>
            <ul>
              {#each featsRest as f (f.id)}
                <li><button type="button" data-feat={f.featureId} onclick={() => goFeat(f)}><span class="m"><b>{#each parts(f.title, words) as p}{#if p.m}<mark>{p.s}</mark>{:else}{p.s}{/if}{/each}</b><small>{f.sub}</small></span></button></li>
              {/each}
            </ul>
          {/if}
        {:else}
          {#each split.rest as g (g.kind)}
            {@const left = exact && inAll ? { ...g, rows: g.rows.filter((r) => r.id !== exact.id) } : g}
            {#if left.rows.length || left.more}{@render group(left)}{/if}
          {/each}
        {/if}
      {/each}
      {#each split.own as g (g.kind)}
        {@render group(g)}
      {/each}
      {#if view.gear}
        <button type="button" class="gearfold" data-search-gear-fold onclick={() => (gearOpen = true)}><b>{t('Gear')}: {tn(view.gear.n, '{n} item', '{n} items')} ›</b><small>{view.gear.names.join(', ')}{view.gear.n > view.gear.names.length ? ' …' : ''}</small></button>
        {#if gearOpen}{@render group(gearStrong)}{/if}
      {/if}
      {#if view.weak && inAll}
        <p class="gh" data-search-weak>{t('Mentioned further down')}</p>
        <ul class="weak">
          {#each view.weak as r (r.id)}
            <li><button type="button" onclick={() => go({ ...r, kind: r.fromKind })}><span class="m"><b>{r.title}</b><small>{t(r.from)}{r.sub ? ` · ${r.sub}` : ''}</small></span></button></li>
          {/each}
        </ul>
      {/if}
      {#if inAll && similar.length}
        <p class="gh" data-search-similar>{t('Similar results')}</p>
        <ul>
          {#each similar as f (f.id)}
            <li><button type="button" data-similar={f.featureId} onclick={() => goFeat(f)}><span class="m"><b>{f.title}</b><small>{t('fits {n} of your {m} words', { n: f.n, m: f.of })}</small></span></button></li>
          {/each}
        </ul>
      {/if}
      {#if inAll && meanShown.length}
        <p class="gh" data-search-meaning>{t('Fits by meaning')}</p>
        <ul>
          {#each meanShown as f (f.id)}
            <li><button type="button" data-meaning={f.featureId} onclick={() => goFeat(f)}><span class="m"><b>{f.title}</b><small>{f.sub}</small></span></button></li>
          {/each}
        </ul>
      {:else if inAll && meanWant && meanBusy && !meanQ}
        <p class="said" role="status" data-search-meaning-wait>{t('The meaning search is getting ready …')}</p>
      {/if}
      {#if inAll && suche.explain && !listSay && explainRows.length}<Erklaeren {q} lines={explainRows} />{/if}
      {#if !rowCount && !view.gear && !view.weak && !cmds.length && !feats.length && !help.length && !similar.length && !meanShown.length && !listSay}<p class="none">{t('Nothing found for "{q}".', { q: q.trim() })}</p>{/if}
      {#if inAll && !listSay && !asking && !isQuestion(q) && !appHas && (und?.dropped.length ?? 0) < 2 && !groups.some((g) => g.kind === 'gear' && g.rows.some((r) => r.title.replace(/^★ /, '').toLowerCase() === q.trim().toLowerCase()))}
        <button type="button" class="add" onclick={addNew}>+ {t('Add "{q}" as a new item', { q: q.trim() })}</button>
      {/if}
      <!-- V4: a result that is no gear says where to go on when it is not the right one -->
      {#if !listSay && (groups.some((g) => g.kind === 'page') || feats.length)}
        <p class="notright" data-search-notright>{t('Not the right one?')} <a href="#/me/karte" onclick={() => ((q = ''), (open = false))}>{t('Map of the app')} ›</a> · <a href="#/features" onclick={allFunctions}>{t('All functions')} ›</a></p>
      {/if}
    </div>
  {/if}
{/snippet}

<style>
  /* «Klügere Suche»: the buttons under the field and the folded gear line */
  .filters {
    display: flex;
    gap: 6px;
    margin: 0 0 8px;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .filters .rchip {
    flex: none;
  }
  .filters .rchip.on {
    border-color: var(--hi);
    background: color-mix(in srgb, var(--hi) 12%, var(--paper));
    font-weight: 600;
  }
  .tiles {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin: 4px 6px 8px;
  }
  .tile {
    display: grid;
    gap: 2px;
    min-height: var(--row);
    padding: 8px 10px;
    border: 1px solid var(--line);
    border-radius: var(--r-ctl);
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .tile small {
    color: var(--ink-3);
  }
  .tile.on {
    border-color: var(--hi);
    background: color-mix(in srgb, var(--hi) 10%, var(--paper));
  }
  .gearfold {
    display: block;
    width: 100%;
    min-height: var(--tap);
    margin: 8px 0 0;
    padding: 0 10px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: var(--ink-2);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .gearfold b {
    display: block;
    font-weight: 600;
    color: var(--ink);
  }
  .gearfold small {
    display: block;
    margin-top: 2px;
    color: var(--ink-3);
  }
  .cnt {
    color: var(--hi);
    font-weight: 600;
    margin-inline-start: 4px;
  }
  .learnnote {
    margin: 0 10px 8px;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .weak {
    opacity: 0.85;
  }
  .gearfold:hover {
    background: var(--ground);
  }
  /* «Ein Eingang»: «Ask further at» as a closed line */
  .askfold {
    margin: 8px 0 0;
  }
  .askfold > summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: var(--tap);
    padding: 0 10px;
    border-radius: var(--r-2);
    color: var(--ink-2);
    font-weight: 600;
    cursor: pointer;
  }
  .askfold > summary:hover {
    background: var(--ground);
  }
  .askfold > summary::-webkit-details-marker {
    display: none;
  }
  .askfold .chev {
    transition: transform 0.15s;
  }
  .askfold[open] .chev {
    transform: rotate(90deg);
  }
  @media (prefers-reduced-motion: reduce) {
    .askfold .chev {
      transition: none;
    }
  }

  .search {
    position: relative;
    display: flex;
    align-items: center;
  }
  .field {
    display: flex;
    align-items: center;
    gap: 8px;
    width: min(460px, calc(32vw / var(--ui-zoom, 1)));
    height: 40px;
    padding: 0 12px;
    border-radius: var(--r-ctl);
    background: var(--ground);
    color: var(--ink-3);
    box-sizing: border-box;
  }
  .field input {
    flex: 1;
    min-width: 0;
    border: 0;
    outline: 0;
    background: transparent;
    color: var(--ink);
    font: 400 15px var(--font-body);
  }
  /* v0.22.0 (AP03): the ring sits on the whole field. v0.98.0 R2: the bars are light, one ring colour. */
  .field:has(input:focus-visible) {
    outline: 3px solid var(--focus);
    outline-offset: 2px;
  }
  .icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    border: 0;
    background: none;
    color: var(--ink);
    cursor: pointer;
  }
  /* v0.46.1: phone: one sheet under the top bar, full width, the page dimmed below it. */
  .sheet {
    position: fixed;
    top: var(--top, 64px);
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 30;
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 12px var(--gut, 16px) 16px;
    box-sizing: border-box;
    overflow-y: auto;
    overscroll-behavior: contain;
    background: var(--paper-2);
    color: var(--ink);
  }
  .sheet .field {
    flex: none;
    width: 100%;
    height: 48px;
    border: 1.5px solid var(--line-strong);
    background: var(--paper);
  }
  /* «Suche mit Sprache»: the words while the microphone listens, or why it cannot */
  .heard {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    right: 0;
    z-index: 31;
    margin: 0;
    padding: 6px 10px;
    border-radius: 8px;
    background: var(--paper);
    border: 1px solid var(--line);
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .ph .heard {
    position: static;
    margin: 6px 0 0;
  }
  .tip {
    margin: 4px 2px;
    color: var(--ink-3);
    font-size: 15px;
  }
  .res {
    position: absolute;
    top: calc(100% + 6px);
    right: 0;
    width: min(420px, calc(90vw / var(--ui-zoom, 1)));
    max-height: calc(70vh / var(--ui-zoom, 1));
    overflow: auto;
    padding: 10px;
    border: 1px solid var(--line);
    border-radius: var(--radius-card);
    background: var(--paper);
    color: var(--ink);
    box-shadow: 0 16px 40px var(--shadow);
    z-index: 30;
    box-sizing: border-box;
  }
  /* v0.77.0: in the sidebar (short) the results open to the right, over the page (Mockup KI-Helfer 5),
     not to the left out of the window. */
  .short .res {
    left: 0;
    right: auto;
    width: min(640px, calc(calc(100vw / var(--ui-zoom, 1)) - 290px));
  }
  .sheet .res {
    position: static;
    flex: none;
    width: auto;
    max-height: none;
    overflow: visible;
    box-shadow: none;
  }
  /* v0.101.0 Design-Refresh P2 (H8): small group heads, rows with a soft corner, «Do it now» tinted */
  .mean {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin: 8px 8px 2px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .kinds {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 8px 8px 2px;
  }
  .kinds .btn.on {
    background: var(--brand);
    color: var(--brand-ink);
    border-color: var(--brand);
  }
  .showall {
    border: 0;
    background: none;
    padding: 0;
    font: inherit;
    letter-spacing: inherit;
    text-transform: none;
    color: var(--ink);
    text-decoration: underline;
    cursor: pointer;
  }
  mark {
    background: var(--warn-soft);
    color: inherit;
    border-radius: 2px;
    padding: 0 1px;
  }
  .gh {
    margin: 10px 8px 4px;
    font: 600 var(--fs-tiny) var(--font-body);
    color: var(--ink-2);
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  /* v0.40.0 (design check R3): the weight in a right column. */
  li button {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    min-height: var(--tap-m);
    padding: 6px 10px;
    border: 0;
    border-radius: var(--r-ctl);
    background: none;
    color: var(--ink);
    font: 500 15px var(--font-body);
    text-align: left;
    cursor: pointer;
  }
  li button:hover,
  li button:focus-visible {
    background: var(--paper-2);
  }
  .m {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }
  .v {
    flex: none;
    color: var(--ink-2);
    font-size: 14px;
    font-weight: 400;
  }
  li small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  /* v0.46.0: the actions first, each with a quiet ↵ (Enter does the first one). */
  /* «Sag's einfach»: the parts of the sentence as quiet chips, the main button on the right */
  .sag {
    margin: 4px 0 10px;
    padding: 10px 12px 12px;
    border: 1px solid var(--line);
    border-radius: var(--r-3);
    background: var(--paper);
  }
  .sag .gh {
    margin-top: 0;
  }
  .sagparts {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 6px 0 8px;
    padding: 0;
    list-style: none;
  }
  .sagparts li {
    padding: 4px 10px;
    border-radius: var(--r-pill);
    background: var(--paper-2);
    font-weight: 600;
  }
  .sagnote {
    margin: 0 0 10px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .sagacts {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    flex-wrap: wrap;
  }
  .cmds li + li {
    margin-top: 4px;
  }
  .cmds li button {
    background: var(--hi-soft);
  }
  /* the pages opened lately: quiet rows, links */
  .places li a {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: var(--tap-m);
    padding: 6px 10px;
    border-radius: var(--r-ctl);
    color: var(--ink);
    font: 500 var(--fs-body) var(--font-body);
    text-decoration: none;
  }
  .places li a:hover,
  .places li a:focus-visible {
    background: var(--paper-2);
  }
  .forget {
    margin: 2px 6px 0;
  }
  .cmds li button:hover,
  .cmds li button:focus-visible {
    background: var(--hi-soft);
    box-shadow: inset 0 0 0 1px var(--hi);
  }
  .go {
    flex: none;
    color: var(--ink-3);
  }
  .done {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 6px 12px;
    margin: 4px 6px;
    font-weight: 600;
  }
  .done span {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .said { margin: 6px 12px 2px; font-size: var(--fs-small); color: var(--ink-3); }
  .none {
    margin: 6px;
    color: var(--ink-3);
  }
  .say {
    font-family: var(--font-mono, ui-monospace, monospace);
  }
  .notright {
    margin: 8px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .recent {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
    margin: 4px 6px;
  }
  .rchip {
    min-height: var(--tap);
    padding: 0 var(--sp-3);
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font: 600 var(--fs-label) var(--font-body);
    cursor: pointer;
  }
  .allf {
    display: flex;
    align-items: center;
    min-height: var(--tap);
    margin: 4px 6px 0;
    color: var(--ink);
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 2px;
  }
  .add {
    display: block;
    width: 100%;
    min-height: var(--tap);
    margin-top: 4px;
    padding: 8px 10px;
    border: 0;
    border-top: 1px solid var(--line);
    background: none;
    color: var(--ink);
    font: 600 15px var(--font-body);
    text-align: left;
    overflow-wrap: break-word;
    cursor: pointer;
  }
  .add:hover,
  .add:focus-visible {
    background: var(--paper-2);
  }
</style>
