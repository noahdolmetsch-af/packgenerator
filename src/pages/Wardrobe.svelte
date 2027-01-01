<script>
  import { shortPlace } from '../lib/wetter/ort.js';
  import Crumbs from '../lib/ui/Crumbs.svelte'; // P3b I2a: the full path back
  import { UNDO_MS } from '../lib/ui/undo.js';
  /**
   * v0.42.0 (Noah, picture draft A, answer 1): the wardrobe (#/wardrobe), reached by More → Gear →
   * Wardrobe and by "Wardrobe →" on the Gear page. Every piece of clothing by LAYER (base, mid, outer,
   * accessories), then by body zone; °C small on the right (no range: the class). A segmented filter
   * Cycling | Everyday | All. Clothes without a layer or zone wait in "To sort" at the top: one tap
   * sets the layer, one the zone; the guess from the name is outlined, not filled. Rules: wardrobe.js.
   * v0.45.0 "Kleiderschrank 2" (Noah, decisions 1-10): warm to cold within a zone, quiet gap rows
   * with "Add to wishlist", the learned offset in the header with "Reset", a photo per piece,
   * "Save as kit …" (selected pieces or today's suggestion) and Alltag-only clothes only under Alltag.
   */
  import HintCard from '../lib/pageinfo/HintCard.svelte';
  import PageMore from '../lib/pageinfo/PageMore.svelte';
  import TipLine from '../lib/pageinfo/TipLine.svelte';
  import PasstHier from '../lib/ui/PasstHier.svelte';
  import { liveQuery } from 'dexie';
  import { db } from '../lib/db.js';
  import { wardrobe, USES, SKI_USE, onionCheck, isClothing, LAYERS, ZONES, layerKey, zoneGroup, tempRange, tempKey, tempKits, CLOTHING_OFFSET, WEAR_RULE, wearRule, wardrobeGaps, gapWish, offsetLine, resetOffset, kitFromOutfit, rangeAround, barStyle } from '../lib/wardrobe.js';
  import { SETS_KEY, allSets } from '../lib/sets.js';
  import { tick, untrack } from 'svelte';
  import { slide } from 'svelte/transition';
  import { flip as flipMove } from '../lib/ui/flip.js';
  import { HOME_PLACE, HOME_FORECAST } from '../lib/know.js';
  import { domainOf } from '../lib/domains.js';
  import { todayOutfit } from '../lib/home/outfit.js';
  import { formatWeight, itemWeight, isInventory } from '../lib/gear.js';
  import { t, tn, nameOf, locale, dateOf, num } from '../lib/i18n.svelte.js';
  import Seg from '../lib/ui/Seg.svelte';
  // SL «Scrollen und Listen» (Noah 14.10.2026): the wardrobe keeps its layers and zones; «Back to top» after two screens
  import TopButton from '../lib/list/TopButton.svelte';
  import TempBar from '../lib/ui/TempBar.svelte';
  import { tripRange, tripRain, unfitDuplicates } from '../lib/swap.js';
  import ItemDialog from '../lib/gear/ItemDialog.svelte';
  import { materialStats, usageOf, alongOf } from '../lib/gear/material.js';
  import { dates } from '../lib/review/fmt.js';
  import { localDay } from '../lib/localday.js';
  import { wearItems, areaItems, undoBulk } from '../lib/gear/bulk.js';
  import { mergeItems } from '../lib/gear/mergeitems.js';
  import { noRange, everydayGuess, duplicateGroups, oddWeight } from '../lib/wardrobe-tidy.js';
  import { setupPatch, rangeOfLevels } from '../lib/wardrobe-setup.js';
  import { SvelteSet } from 'svelte/reactivity';
  import { ChevronDown, ChevronLeft, ChevronRight, MoreHorizontal, Undo2, Check, Thermometer, Sparkles, Heart, Layers, Plus, X } from '@lucide/svelte';
  import { phone } from '../lib/media.svelte.js';
  import Empty from '../lib/ui/Empty.svelte';
  import ShareBar from '../lib/ui/ShareBar.svelte';
  import { offerDone } from '../lib/ui/rename.svelte.js';
  import ActionRow from '../lib/ui/ActionRow.svelte';

  const itemsQ = liveQuery(() => db.items.toArray());
  const offsetQ = liveQuery(() => db.settings.get(CLOTHING_OFFSET));
  // v0.45.0: the kits (settings "sets"), and the home forecast for "today's suggestion" (decision 5).
  const setsQ = liveQuery(() => db.settings.get(SETS_KEY));
  const placeQ = liveQuery(async () => (await db.settings.get(HOME_PLACE))?.value ?? null);
  const fcQ = liveQuery(async () => (await db.meta.get(HOME_FORECAST)) ?? null);
  const tripsQ = liveQuery(() => db.trips.toArray());
  // «Was hattest du an?» (Noah «1-5a» 01.01.2027): a piece says on how many trips it was along («5× dabei», the same count as in Material) and when last
  const debriefsQ = liveQuery(() => db.debriefs.toArray());
  const mstats = $derived(materialStats(items, $tripsQ ?? [], $debriefsQ ?? [], localDay()));

  const KEY = 'wardrobe.use';
  const read = () => {
    try {
      const v = localStorage.getItem(KEY);
      return USES.some((u) => u.key === v) ? v : 'velo';
    } catch {
      return 'velo';
    }
  };
  // Impeccable Kleider 29.12.2026 (F1): the wardrobe of a ski tour starts on «Ski» (its clothes), not on cycling. «Ski» is never remembered.
  let storedUse = $state(read());
  let pickedUse = $state(null);
  const use = $derived(pickedUse ?? (skiTrip ? 'ski' : storedUse));
  function setUse(v) {
    pickedUse = v;
    if (v === 'ski') return;
    storedUse = v;
    try {
      localStorage.setItem(KEY, v);
    } catch {
      /* private mode: only this visit */
    }
  }

  const items = $derived($itemsQ ?? []);

  // Impeccable runde 2 (Kleider 2): what «Velo · Alltag · Alle» mean, once, under the switch; × hides it for good
  const USE_HELP = 'wardrobe.useHelp';
  let useHelp = $state(
    (() => {
      try {
        return localStorage.getItem(USE_HELP) !== 'off';
      } catch {
        return true;
      }
    })(),
  );
  function hideUseHelp() {
    useHelp = false;
    try {
      localStorage.setItem(USE_HELP, 'off');
    } catch {
      /* private mode: only this visit */
    }
  }
  // Impeccable runde 2 (Kleider 1): on a phone every layer is one closed line; a tap opens it (the others stay as
  // they are), another tap closes it. A layer or zone picked on the onion opens what it shows.
  let openLayers = $state({});
  const layerShut = (key) => phone.matches && !fLayer && !fZone && !openLayers[key];
  const toggleLayer = (key) => (openLayers[key] = !openLayers[key]);

  /* ---------- v0.59.0 «Tauschen» (OP2a, Noah a): the wardrobe for a trip (#/wardrobe/trip/<id>) ---------- */
  // From the packing list («Open in the wardrobe»): a band with the trip's range and dry / rain / any;
  // «Fits the trip» hides a piece that does not fit when its place has one that does (a hint says how
  // many, «All» shows them). Only a view: the trip's weather stays as it is.
  const tripOfHash = () => {
    const m = /^#\/wardrobe\/trip\/([^?]+)/.exec(location.hash);
    return m ? decodeURIComponent(m[1]) : null;
  };
  let tripId = $state(tripOfHash());
  $effect(() => {
    const on = () => (tripId = tripOfHash());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  });
  const trip = $derived(tripId ? ($tripsQ ?? []).find((x) => x.id === tripId) ?? null : null);
  const skiTrip = $derived(!!trip && domainOf(trip) === 'ski');
  const useList = $derived(skiTrip || use === 'ski' ? [SKI_USE, ...USES] : USES);
  const tripR = $derived(trip ? tripRange(trip) : null);
  let fitMode = $state('fits');
  let rainPick = $state(null); // null: as the trip says
  const rainSel = $derived(rainPick ?? (trip ? tripRain(trip) : 'dry'));
  const onTripIds = $derived(new Set((trip?.entries ?? []).map((e) => e.itemId)));
  // «Auf dieser Tour» (Impeccable Kleider 29.12.2026 F2): what the tour already has from the wardrobe and whether the onion covers it
  const tripClothes = $derived(trip ? items.filter((i) => onTripIds.has(i.id) && isClothing(i)) : []);
  const tripOnion = $derived(trip && !trip.skipped ? onionCheck(trip, items, Number($offsetQ?.value) || 0) : null);
  const onionGaps = $derived((tripOnion?.rows ?? []).filter((r) => !r.ok));
  function showGap(key) {
    if (['base', 'mid', 'outer'].includes(key)) (fLayer = key), (fZone = null);
    else (fZone = key), (fLayer = null);
    tick().then(() => document.querySelector('.cols')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }
  // a ski tour has no °C, but its snow data has the freezing level of the day
  const freezeM = $derived(trip?.snow?.days?.find((d) => d.date === trip.startDate)?.freezeM ?? null);
  const RAIN_OPTS = [
    { key: 'dry', name: 'Dry|weather' },
    { key: 'wet', name: 'Rain' },
    { key: 'any', name: 'Any|rain' },
  ];
  const offset = $derived(Number($offsetQ?.value) || 0);
  // v0.45.0 (decision 2): the gaps are about riding, so not under Alltag.
  const gaps = $derived(use === 'everyday' || use === 'ski' ? [] : wardrobeGaps(items, { offset }));
  const w = $derived(wardrobe(items, use, { gaps }));
  const LAYER_COLOR = { base: 'var(--l1)', mid: 'var(--l2)', outer: 'var(--l3)', accessory: 'var(--l4)' };
  const layerParts = $derived(w.layers.map((l) => ({ key: l.key, label: t(LAYERS.find((x) => x.key === l.key).name), g: l.g || 0, color: LAYER_COLOR[l.key] })));
  // v0.45.0 (decision 8): the learned offset in words, with "Reset".
  const offLine = $derived(offsetLine(offset));
  // «Kleiderschrank einrichten» (Noah 21.11.2026 «1-5a 4b»): how many pieces still lack a temperature or a place
  const kg = (g) => `${(g / 1000).toLocaleString(locale(), { maximumFractionDigits: 1 })} kg`;
  const tr = (s, v) => t(s, v);
  // The class of the import is stored in German (warm, mittel, kalt).
  const CLASS = { warm: 'warm|temp', mittel: 'medium|temp', kalt: 'cold|temp' };
  const temp = (i) => tempRange(i.tempMin, i.tempMax, tr) || (i.tempClass ? t(CLASS[i.tempClass] ?? i.tempClass) : '');
  const weight = (i) => (i.weightG == null ? '–' : formatWeight(itemWeight(i)));
  const layerOpts = $derived(LAYERS.map((l) => ({ key: l.key, name: t(l.name), hint: t('Suggested from the name') })));
  const zoneOpts = $derived(ZONES.map((z) => ({ key: z.key, name: t(z.name), hint: t('Suggested from the name') })));
  const layerName = (key) => t(LAYERS.find((l) => l.key === key)?.name ?? key);
  const layerSub = (key) => t(LAYERS.find((l) => l.key === key)?.sub ?? '');
  const zoneName = (key) => t(ZONES.find((z) => z.key === key)?.name ?? key);

  /* ---------- To sort ---------- */
  let sortOpen = $state(true);
  let showAll = $state(false);
  const SHOWN = 5; // v0.47.0 (Noah 3b): a compact list, five rows before "more"
  // v0.47.0 (Noah 3b): one row's own layer and zone buttons ("Other …"), else only the suggestion chip.
  let otherOpen = $state(null);
  // Impeccable Kleider 29.12.2026 (F9): the second piece of a pair that «Tidy up» merges is not sorted twice
  const twiceLater = $derived(new Set(duplicateGroups(items).flatMap((g) => g.items.slice(1).map((i) => i.id))));
  const sortList = $derived(w.unsorted.filter((u) => !twiceLater.has(u.item.id)));
  const shown = $derived(showAll ? sortList : sortList.slice(0, SHOWN));

  // The last change, for "Undo" (a classification is never lost). v0.43.0: one snapshot (bulk.js),
  // the same for one piece and for many.
  // v0.45.0: or an own way back (fn) for a wish, the offset reset and a kit.
  let last = $state.raw(null); // { text, snap, fn }
  let timer;
  function offer(text, snap, fn = null) {
    clearTimeout(timer);
    last = { text, snap, fn };
    timer = setTimeout(() => (last = null), UNDO_MS);
  }
  // v0.47.0 (Noah: "a to-do list empties itself"): a piece that has its layer and zone leaves "To sort"
  // at once (a short calm exit), the next one moves up and gets the focus; the toast says where it
  // went, with Undo (the piece comes back at its place: the list is by name).
  let sortedHere = $state(0);
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MOVE = reduced ? 0 : 150;
  async function setField(item, patch, where) {
    const list = shown.map((u) => u.item.id);
    const at = list.indexOf(item.id);
    const next = at < 0 ? null : (list[at + 1] ?? list[at - 1] ?? null);
    const res = await wearItems(db, [item.id], patch);
    if (!res.n) return;
    offer(t('{name} → {where}', { name: nameOf(item), where }), res.snap);
    if (at < 0) return;
    setTimeout(() => {
      if (w.unsorted.some((u) => u.item.id === item.id)) return; // still to sort (only one of the two set)
      sortedHere++;
      if (otherOpen === item.id) otherOpen = null;
      const el = next ? document.querySelector(`[data-sort-id="${next}"] :is(.chip, .other)`) : document.getElementById('sort-done');
      el?.focus();
    }, MOVE + 120);
  }
  const setLayer = (item, key) => setField(item, { layer: key }, layerName(key));
  const setZone = (item, key) => setField(item, { zone: ZONES.find((z) => z.key === key).set }, zoneName(key));
  async function undo() {
    if (!last) return;
    const { snap, fn } = last;
    clearTimeout(timer);
    last = null;
    if (snap) await undoBulk(db, snap);
    if (fn) await fn();
  }
  $effect(() => () => clearTimeout(timer));

  /* ---------- Kleider «heute» (Noah 23.11.2026): tidy up by suggestion ---------- */
  // No range, everyday pieces on the bike list, the same piece twice: each a tap with an Undo; nothing happens by itself.
  let tidyOpen = $state(false);
  let tidyMore = $state({ range: false, everyday: false, twice: false });
  const KEEP = 'wardrobe.everydayKeep';
  // Noah 23.11.2026 («Abgleich sichern»): the choice «stays for cycling» is data, it lives in the settings so it reaches the other device
  // (the list of ids; two devices that add different pieces keep both, sync/merge.js). The old copy in this browser is taken over once.
  const keepQ = liveQuery(() => db.settings.get(KEEP));
  const kept = $derived(Array.isArray($keepQ?.value) ? $keepQ.value : []);
  const saveKept = (list) => db.settings.put({ key: KEEP, value: [...new Set(list)] });
  $effect(() => {
    if ($keepQ !== undefined) return; // the setting exists: nothing to take over
    untrack(async () => {
      try {
        const old = JSON.parse(localStorage.getItem(KEEP) ?? 'null');
        if (Array.isArray(old) && old.length && !(await db.settings.get(KEEP))) await saveKept(old);
        localStorage.removeItem(KEEP);
      } catch {
        /* private mode: nothing to take over */
      }
    });
  });
  const inView = $derived(new Set(w.all.map((i) => i.id)));
  const rangeList = $derived(use === 'everyday' ? [] : noRange(items).filter((r) => inView.has(r.item.id)));
  const everydayList = $derived(use === 'everyday' ? [] : everydayGuess(items, kept).filter((i) => inView.has(i.id)));
  const twiceList = $derived(duplicateGroups(items).filter((g) => g.items.some((i) => inView.has(i.id))));
  const tidyCount = $derived(rangeList.length + everydayList.length + twiceList.length);
  const TIDY_SHOWN = 3;
  const rangeText = (levels) => {
    const r = rangeOfLevels(levels);
    return tempRange(r.tempMin, r.tempMax, tr);
  };
  async function takeRange(r) {
    const patch = setupPatch(r.item, { levels: r.levels });
    const res = await wearItems(db, [r.item.id], patch);
    if (res.n) offer(t('{name} → {where}', { name: nameOf(r.item), where: rangeText(r.levels) }), res.snap);
  }
  async function toEveryday(item) {
    const res = await areaItems(db, [item.id], 'everyday', true);
    if (res.n) offer(t('{name} → {where}', { name: nameOf(item), where: t('Everyday|use') }), res.snap);
  }
  function keepForBike(item) {
    const before = [...kept];
    saveKept([...before, item.id]);
    offer(t('{name} stays for cycling.', { name: nameOf(item) }), null, () => saveKept(before));
  }
  async function mergeTwice(g) {
    const [target, old] = g.items;
    const snap = await mergeItems(db, old.id, [target.id]);
    if (snap) offer(t('{old} merged into {name}.', { old: nameOf(old), name: nameOf(target) }), snap);
  }

  /* ---------- v0.45.0 "Kleiderschrank 2" ---------- */
  // Decision 8: back to 0 °C; only debriefs saved after this count (wardrobe.js offsetRecord).
  async function resetOff() {
    const prev = await db.settings.get(CLOTHING_OFFSET);
    await db.settings.put(resetOffset());
    offer(t('Back to 0 °C. Your next debriefs teach it again.'), null, () => (prev ? db.settings.put(prev) : db.settings.delete(CLOTHING_OFFSET)));
  }
  // Decision 2: a gap goes on the wishlist with its place and the reason.
  const gapText = (g) => t(g.text, { n: g.below });
  async function addWish(gap) {
    const rec = gapWish(gap, items, { name: t(gap.wish), reason: gapText(gap) });
    if (!rec) return;
    await db.items.put(rec);
    offer(t('{name} is on the wishlist', { name: rec.name }), null, () => db.items.delete(rec.id));
  }
  // Decision 5: the selected pieces (or today's suggestion) as a temperature kit.
  // «Was ziehe ich an?» step 3: the same own rule as the window on Today
  const ruleQ = liveQuery(() => db.settings.get(WEAR_RULE));
  const suggestion = $derived(todayOutfit({ place: $placeQ ?? null, forecast: $fcQ ?? null, items, trips: $tripsQ ?? [], offset, rule: wearRule($ruleQ?.value) }));
  const suggestIds = $derived(suggestion.outfit ? suggestion.outfit.rows.map((r) => r.item?.id).filter(Boolean) : []);
  let kit = $state(null); // { name, minC, maxC, err } while the form is open
  function openKit() {
    if (!selecting) setSelecting(true);
    kit = { name: '', minC: '', maxC: '', err: '' };
  }
  function useSuggestion() {
    picked.clear();
    for (const id of suggestIds) picked.add(id);
    Object.assign(kit, rangeAround(suggestion.outfit.c), { err: '' });
  }
  const KIT_ERR = { empty: 'Give the kit a name.', taken: 'A building block has this name already.', range: 'Give at least one border in °C; the lower one below the upper one.', none: 'Select at least one piece.' };
  async function saveKit(event) {
    event.preventDefault();
    const prev = (await db.settings.get(SETS_KEY)) ?? null;
    const r = kitFromOutfit(prev?.value ?? [], items, { name: kit.name, minC: kit.minC, maxC: kit.maxC, ids: chosen.map((i) => i.id) });
    if (r.error) return (kit.err = t(KIT_ERR[r.error]));
    const before = await db.transaction('rw', db.items, db.settings, async () => {
      const old = (await db.items.bulkGet(r.items.map((i) => i.id))).filter(Boolean);
      await db.settings.put({ ...(prev ?? { key: SETS_KEY }), value: r.value });
      if (r.items.length) await db.items.bulkPut(r.items);
      return old;
    });
    const made = r.value.find((s) => s.key === r.key);
    kit = null;
    setSelecting(false);
    offer(t('Kit {name} ({range}) saved. Pack suggests it.', { name: made.name, range: tempRange(made.minC, made.maxC, tr) }), { items: before, sets: prev });
  }

  /* ---------- v0.43.0 (Mehrfachauswahl): layer and zone for many pieces at once ---------- */
  let selecting = $state(false);
  const picked = new SvelteSet();
  const chosen = $derived(w.all.filter((i) => picked.has(i.id)));
  let menu = $state(null); // 'layer' | 'zone' while its list is open
  function setSelecting(on) {
    selecting = on;
    picked.clear();
    menu = null;
    openRow = null;
    if (!on) kit = null;
  }
  const flipPick = (id) => (picked.has(id) ? picked.delete(id) : picked.add(id));
  async function bulkSet(kind, key) {
    menu = null;
    const ids = chosen.map((i) => i.id);
    const patch = kind === 'layer' ? { layer: key } : { zone: ZONES.find((z) => z.key === key).set };
    const res = await wearItems(db, ids, patch);
    const name = kind === 'layer' ? layerName(key) : zoneName(key);
    offer(res.n ? tn(res.n, '{n} piece → {name}', '{n} pieces → {name}', { name }) : t('Nothing to change: already like that ({target}).', { target: name }), res.snap);
    picked.clear();
  }

  /* ---------- a row's own menu ---------- */
  let openRow = $state(null);
  let editing = $state(null);
  // «Neue Kleider direkt anlegen» (Noah 18.12.2026): the window for a new piece opens right here, not on Material.
  // It starts with what this page already knows: the switch (cycling or everyday), a layer or zone chosen at the figure.
  let adding = $state(null);
  function startAdd() {
    const everyday = use === 'everyday';
    const ski = use === 'ski';
    const zone = fZone ? ZONES.find((z) => z.key === fZone)?.set : null;
    adding = { category: everyday ? 'offbike' : ski ? 'rain' : 'onbike', domains: everyday ? ['everyday'] : ski ? ['ski'] : ['bikepacking'], ...(fLayer ? { layer: fLayer } : {}), ...(zone ? { zone } : {}) };
  }
  // A piece without layer and zone waits under «To sort» (the page guesses from the name); the note says where it is.
  function addedNote(made) {
    const placed = layerKey(made.layer) && zoneGroup(made.zone);
    if (!placed) sortOpen = true;
    offerDone(placed ? t('"{name}" saved in the wardrobe.', { name: nameOf(made) }) : t('"{name}" saved. It waits under «To sort» for its layer and zone.', { name: nameOf(made) }));
  }
  const flip = (id) => (openRow = openRow === id ? null : id);
  const zoneOf = (item) => ZONES.find((z) => z.of.includes(String(item.zone ?? '').toLowerCase()))?.key ?? null;

  /* ---------- v0.47.0 «Aufpimpen» (design release D1, Noah 1a, 2b, 3b, 5b, 6a) ---------- */
  // 1a: the onion figure filters: a tap on a layer or a zone pin shows only that; a second tap shows all.
  let fLayer = $state(null);
  let fZone = $state(null);
  const flipLayer = (k) => (fLayer = fLayer === k ? null : k);
  const flipZone = (k) => (fZone = fZone === k ? null : k);
  const useN = $derived(Object.fromEntries(useList.map((u) => [u.key, u.key === use ? w.n : wardrobe(items, u.key).n])));
  const zoneN = $derived(Object.fromEntries(ZONES.map((z) => [z.key, w.layers.reduce((s, l) => s + (l.zones.find((x) => x.key === z.key)?.items.length ?? 0), 0)])));
  const gapZones = $derived(new Set(gaps.filter((g) => !g.wished).map((g) => g.zone)));
  const layerOf = (key) => w.layers.find((l) => l.key === key) ?? { key, n: 0, g: 0, zones: [] };
  const hidden = $derived(trip && fitMode === 'fits' ? unfitDuplicates(w.all, tripR, rainSel === 'any' ? null : rainSel) : new Set());
  const shownLayers = $derived(
    w.layers
      .filter((l) => !fLayer || l.key === fLayer)
      .map((l) => ({ ...l, zones: l.zones.filter((z) => !fZone || z.key === fZone).map((z) => (hidden.size ? { ...z, items: z.items.filter((i) => !hidden.has(i.id)) } : z)).filter((z) => z.items.length || z.gap) }))
      .filter((l) => !fZone || l.zones.length),
  );
  const LN = { base: 1, mid: 2, outer: 3, accessory: 4 };
  // 2b: the temperature bar on the scale −10 … 35 °C, plus the short text «4–35°».
  const tbar = (i) => barStyle(tempKey(i)) || null;
  const tshort = (i) => (typeof i.tempMin === 'number' && typeof i.tempMax === 'number' ? `${i.tempMin}–${i.tempMax}°` : temp(i));
  // 3b: the suggestion of a row in words ("Basis · Oberkörper"); a tap sets what it knows.
  const chipText = (u) => [u.guessLayer ? layerName(u.guessLayer) : null, u.guessZone ? zoneName(u.guessZone) : null].filter(Boolean).join(' · ');
  async function takeGuess(u) {
    const patch = {};
    if (u.guessLayer && !u.layer) patch.layer = u.guessLayer;
    if (u.guessZone && !u.zone) patch.zone = ZONES.find((z) => z.key === u.guessZone).set;
    if (Object.keys(patch).length) await setField(u.item, patch, chipText(u));
  }
  // Today's suggestion: always in the side column on a computer; on a phone it opens under the header.
  let todayOpen = $state(false);
  async function showToday() {
    todayOpen = true;
    await tick();
    const el = document.getElementById('w-today');
    el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    el?.focus({ preventScroll: true });
  }
  const kits = $derived(
    tempKits(allSets($setsQ?.value)).map((k) => {
      const mine = items.filter((i) => isInventory(i) && (i.sets ?? []).includes(k.key));
      return { ...k, n: mine.length, g: mine.reduce((s, i) => s + (itemWeight(i) ?? 0), 0), style: tbar({ tempMin: k.minC, tempMax: k.maxC }) };
    }),
  );
  function saveSuggestion() {
    openKit();
    useSuggestion();
  }
</script>

<div class="ward">
  <header class="whead">
    <div class="ht">
      <Crumbs crumbs={[{ label: t('Gear|place'), href: '#/gear' }]} here={t('Wardrobe')} />
      <h1 class="title">{t('Wardrobe')}</h1>
      <!-- Impeccable runde 2 (Kleider 2): the head line follows the switch (118 for cycling, as in «Velo 118») -->
      <p class="page-sub">{use === 'ski' ? tn(w.n, '{n} piece of clothing for ski touring', '{n} pieces of clothing for ski touring') : use === 'velo' ? tn(w.n, '{n} piece of clothing for cycling', '{n} pieces of clothing for cycling') : use === 'everyday' ? tn(w.n, '{n} piece of clothing for everyday', '{n} pieces of clothing for everyday') : tn(w.n, '{n} piece of clothing', '{n} pieces of clothing')} · <span class="num">{kg(w.g)}</span>{#if sortList.length}{" · "}<span class="num" data-sorted-line>{t('{n} sorted ({kg}), {m} still to sort', { n: w.n - w.unsorted.length, kg: kg(w.layers.reduce((s, l) => s + (l.g || 0), 0)), m: sortList.length })}</span>{/if} · {t('the onion from the inside out')}</p>
      <!-- 0.159.0 «UI-Regeln» Teil 1 (UI1 + UI8): the weight per layer as one thin bar -->
      <div class="wshare"><ShareBar label={t('Weight by layer')} parts={layerParts} fmt={kg} /></div>
      <!-- v0.45.0 (Noah, decision 8): what the debriefs taught, in words; hidden at 0. v0.47.0: a quiet chip. -->
      {#if offLine}
        <p class="offset"><Thermometer size={16} aria-hidden="true" /><span class="num">{t(offLine.text, { n: offLine.n })}</span><button type="button" class="linkbtn" onclick={resetOff}>{t('Reset|offset')}</button></p>
      {/if}
    </div>
    <!-- v0.47.0: the one main action of the page; «Neue Kleider direkt anlegen» (Noah 18.12.2026): «Add item» beside it, on a phone in the same row -->
    <ActionRow class="hacts" data-wardrobe-actions>
      {#if suggestion.state !== 'none' && !trip}
      <button type="button" class="btn hi wear-btn" aria-controls="w-today" onclick={showToday}><Sparkles size={20} aria-hidden="true" />{suggestion.win?.tomorrow ? t('What do I wear tomorrow?') : t('What do I wear today?')}{#if suggestion.state === 'ok'}<span class="num"> · {suggestion.outfit.c}°</span>{/if}</button>
      {/if}
      <button type="button" class="btn add-btn" onclick={startAdd} data-wardrobe-add><Plus size={20} aria-hidden="true" />{t('Add item')}</button>
    </ActionRow>
  </header>
  <!-- «Mehr Inhalt» (Noah 15.10.2026, 1a–5a): the card, the tip of the day, at the end the example «Was trage ich bei wie viel Grad?».
    Without an open trip the Einstieg carries the tip of the day (as on Aktiv), the tip line only when it is taken away. -->
  <!-- Noah 19.10 «2a»: one card per page; the Einstieg lives in the card «Was hier steht» (its own card only while the page is empty) -->
  <HintCard page="wardrobe" intro={trip ? null : 'wardrobe'} />

  {#if trip}
    <!-- v0.59.0 (OP2a, Noah a): the trip this wardrobe is open for, its range and dry / rain / any -->
    <section class="tband" aria-labelledby="tband-h">
      <p class="tk">{t('For your trip')}</p>
      <h2 class="tt" id="tband-h">{trip.title}</h2>
      <p class="tf num">{[trip.startDate ? dateOf(trip.startDate) : null, tripR ? `${tripR.min}–${tripR.max} °C` : freezeM ? t('Freezing level {m}', { m: `${num(freezeM)} m` }) : t('No weather set'), trip.hours ? t('{n} h', { n: num(trip.hours) }) : null].filter(Boolean).join(' · ')}</p>
      {#if trip.skipped}<p class="tskip" data-trip-skipped>{t('This trip is cancelled. Its list stays as it was.')}</p>{/if}
      <p class="tsum" data-trip-sum><span class="num">{tripClothes.length ? tn(tripClothes.length, 'On this trip: {n} piece of clothing', 'On this trip: {n} pieces of clothing') : t('No clothing on this trip yet')}</span>{#if tripOnion}{' · '}{#if onionGaps.length}{#each onionGaps as r, k (r.key)}{#if k}{', '}{/if}<button type="button" class="tgap" data-trip-gap={r.key} onclick={() => showGap(r.key)}>{t('Gap: {where}', { where: t(r.name) })}</button>{/each}{:else}<span>{t('Onion: fits')}</span>{/if}{/if}</p>
      <div class="tsegs">
        <Seg small full={false} label={t('Rain|wardrobe trip')} value={rainSel} options={RAIN_OPTS.map((o) => ({ key: o.key, name: t(o.name) }))} onchange={(k) => (rainPick = k)} />
        <Seg small full={false} label={t('Show|wardrobe trip')} value={fitMode} options={[{ key: 'fits', name: tripR ? t('Fits {range}', { range: `${tripR.min}–${tripR.max}°` }) : t('Fits the trip'), n: w.n - hidden.size }, { key: 'all', name: t('All|wardrobe'), n: w.n }]} onchange={(k) => (fitMode = k)} />
      </div>
      <p class="tb-back"><a class="btn sm" href="#/pack" data-explain={t('Back to the packing list')}><ChevronLeft size={16} aria-hidden="true" />{t('To the list|pack')}</a></p>
    </section>
  {/if}

  <div class="wgrid">
    <aside class="wside">
      {#if w.n}
        <!-- v0.47.0 (Noah 1a, 6a): the onion figure with zone pins; a tap on a pin or a layer filters. -->
        <section class="surf onion" aria-labelledby="onion-h">
          <p class="zlabel cap" id="onion-h"><span>{t('Your onion')}</span>{#if !phone.matches}<span class="tip">{t('Tap to filter')}</span>{/if}</p>
          <div class="fig-wrap">
            <svg class="fig" viewBox="0 0 160 210" aria-hidden="true">
              <circle cx="80" cy="102" r="78" class="halo" />
              <g class="ly" class:dim={fLayer && fLayer !== 'outer'} stroke="var(--l3)" stroke-width="30">{@render body()}</g>
              <g class="ly" class:dim={fLayer && fLayer !== 'mid'} stroke="var(--l2)" stroke-width="21">{@render body()}</g>
              <g class="ly" class:dim={fLayer && fLayer !== 'base'} stroke="var(--l1)" stroke-width="12">{@render body()}</g>
              <g stroke="var(--paper)" stroke-width="3">{@render body()}</g>
              <g class="ly acc" class:dim={fLayer && fLayer !== 'accessory'} fill="var(--l4)">
                <circle cx="80" cy="26" r="17" fill="var(--l4-soft)" stroke="var(--l4)" stroke-width="3" />
                <path d="M63 24a17 17 0 0 1 34 0z" />
                <circle cx="44" cy="112" r="8" /><circle cx="116" cy="112" r="8" />
                <ellipse cx="62" cy="192" rx="13" ry="7" /><ellipse cx="98" cy="192" rx="13" ry="7" />
              </g>
            </svg>
            <div class="pins" role="group" aria-label={t('Body zone|filter')}>
              {#each ZONES as z (z.key)}
                {@const gap = gapZones.has(z.key)}
                <button type="button" class="pin p-{z.key}" class:gap aria-pressed={fZone === z.key} onclick={() => flipZone(z.key)}>{zoneName(z.key)} <span class="num n">{zoneN[z.key]}</span>{#if gap}<span class="gp"> · {t('gap')}</span>{/if}</button>
              {/each}
            </div>
          </div>
          <!-- UI-Test T7 (G4-04): the pins count a body zone over all layers, the tiles below one layer each -->
          <p class="fig-note" data-fig-note>{t('The numbers at the figure count every layer.')}</p>
          <div class="ltiles" role="group" aria-label={t('Layer|filter')}>
            {#each LAYERS as l (l.key)}
              {@const L = layerOf(l.key)}
              <button type="button" class="ltile" style="--lc: var(--l{LN[l.key]}); --ls: var(--l{LN[l.key]}-soft)" aria-pressed={fLayer === l.key} onclick={() => flipLayer(l.key)}>
                <span class="ring" aria-hidden="true"></span>
                <span class="lt"><b>{layerName(l.key)}</b><small>{layerSub(l.key)}</small></span>
                <span class="lv num"><b>{L.n}</b><small>{formatWeight(L.g)}</small></span>
              </button>
            {/each}
          </div>
        </section>
      {/if}

      {#if suggestion.state !== 'none' && !trip}
        <!-- v0.47.0: today's suggestion as the one dark card (phone: opens with the main button) -->
        <section class="today" class:open={todayOpen} id="w-today" tabindex="-1" aria-labelledby="w-today-h">
          {#if suggestion.state === 'ok'}
            <p class="th" id="w-today-h"><Sparkles size={16} aria-hidden="true" />{suggestion.win?.tomorrow ? t('Tomorrow in {place}', { place: shortPlace(suggestion.place.name) }) : t('Today in {place}', { place: shortPlace(suggestion.place.name) })}</p>
            <p class="tc2"><span class="big num">{suggestion.outfit.c}°</span>{#if suggestion.outfit.c !== suggestion.outfit.real}<span class="feel num">{t('real {c} °C', { c: suggestion.outfit.real })}</span>{/if}</p>
            <ul class="tchips">
              {#each suggestion.outfit.rows as r (r.key)}
                <li>{#if r.item}<span class="d" style="background: var(--l{LN[r.item.layer] ?? 4})" aria-hidden="true"></span>{nameOf(r.item)}{:else}<span class="miss">{t(r.name)}: {r.rain ? t('nothing waterproof') : t('nothing warm enough')}</span>{/if}</li>
              {/each}
            </ul>
            {#if suggestIds.length}<button type="button" class="btn sm ghost" onclick={saveSuggestion} data-explain={t('Save as kit …')}>{t('As kit …')}</button>{/if}
          {:else}
            <p class="th" id="w-today-h"><Sparkles size={16} aria-hidden="true" />{t('What do I wear today?')}</p>
            <p class="tmsg">{suggestion.state === 'noplace' ? t('Set your home place: then Today says what to wear for a ride.') : t('No forecast for {place} right now. It loads when you are online.', { place: shortPlace(suggestion.place.name) })}</p>
            <a class="btn sm ghost" href="#/">{t('To Today')}</a>
          {/if}
        </section>
      {/if}

      {#if kits.length}
        <section class="surf kits" aria-labelledby="kits-h">
          <p class="zlabel cap" id="kits-h"><span>{t('Your kits')}</span><a href="#/blocks">{t('Building blocks')}</a></p>
          <ul>
            {#each kits as k (k.key)}
              <li><span class="kt"><b>{k.name}</b><small class="num">{tn(k.n, '{n} piece', '{n} pieces')} · {kg(k.g)}</small></span>{#if k.style}<span class="tbar" title={tempRange(k.minC, k.maxC, tr)}><i style={k.style}></i></span>{/if}</li>
            {/each}
          </ul>
        </section>
      {/if}
    </aside>

    <div class="wmain">
      <!-- Impeccable Kleider 29.12.2026 (F2): on the page of a trip the clothes of the trip come first, «To sort» and «Tidy up» follow the layers -->
      {#if !trip}{@render chores()}{/if}

      <div class="bar">
        <Seg label={t('Use|wardrobe')} full={false} value={use} options={useList.map((u) => ({ key: u.key, name: t(u.name), n: useN[u.key] }))} onchange={setUse} />
        <span class="n num">{use === 'all' ? tn(w.n, '{n} piece', '{n} pieces') : t('{n} for {use}', { n: w.n, use: t(useList.find((u) => u.key === use).name) })}</span>
        {#if w.n}
          {#if selecting}<button type="button" class="btn sm" disabled={chosen.length === w.all.length} onclick={() => w.all.forEach((i) => picked.add(i.id))}>{t('Select all')}</button>{/if}
          <button type="button" class="btn sm" aria-pressed={selecting} onclick={() => setSelecting(!selecting)}>{selecting ? t('Done') : t('Select')}</button>
          <!-- v0.45.0 (decision 5): an outfit as a temperature kit (select pieces or take today's suggestion). -->
          {#if !kit}<button type="button" class="btn sm" onclick={openKit} data-explain={t('Save as kit …')}><Layers size={16} aria-hidden="true" />{t('Save as a kit')}</button>{/if}
        {/if}
      </div>

      {#if useHelp && !trip}
        <p class="usehelp" data-use-help><span>{t('Cycling: what you wear on the bike. Everyday: everything else. All: both together.')}</span><button type="button" class="ux" aria-label={t('Hide this note')} onclick={hideUseHelp}><X size={16} aria-hidden="true" /></button></p>
      {/if}

      {#if fLayer || fZone}
        <p class="filt" role="status">
          <span>{t('Only {what}', { what: [fLayer ? layerName(fLayer) : null, fZone ? zoneName(fZone) : null].filter(Boolean).join(' · ') })}</span>
          <button type="button" class="linkbtn" onclick={() => ((fLayer = null), (fZone = null))}><X size={16} aria-hidden="true" />{t('Show all|filter')}</button>
        </p>
      {/if}

      {#if hidden.size}
        <p class="filt hid" role="status">
          <span>{tn(hidden.size, '{n} piece hidden: it does not fit this trip, another one in its place does.', '{n} pieces hidden: they do not fit this trip, others in their place do.')}</span>
          <button type="button" class="linkbtn" onclick={() => (fitMode = 'all')}>{t('Show all|filter')}</button>
        </p>
      {/if}

      {#if $itemsQ && !w.n}
        <!-- v0.127.0 A-U2: the one empty building block -->
        <div class="nowear"><Empty icon={Layers} title={t('No clothing yet')} text={t('No clothing here yet. Clothing is every item of the categories On-bike clothing, Rain & cold, Off-bike clothing and Shoes, and every item with a layer or a body zone.')} action={{ label: t('Add item'), onclick: startAdd }} /></div>
      {/if}

      <TopButton />
      {#if phone.matches && w.n && shownLayers.length > 1}<p class="ltip">{t('Tap a layer or a body zone to see only these clothes.')}</p>{/if}
      <!-- v0.47.0 (Noah 5b): the four layers side by side like a wardrobe on a computer, one below the other on a phone -->
      <div class="cols">
        {#each shownLayers as l (l.key)}
          {@const shut = layerShut(l.key)}
          <section class="surf layer" class:shut style="--lc: var(--l{LN[l.key]}); --ls: var(--l{LN[l.key]}-soft)" aria-labelledby="l-{l.key}" data-layer={l.key}>
            {#if phone.matches}
              <!-- Impeccable runde 2 (Kleider 1): «Basis · direkt auf der Haut · 33 · 5.32 kg ›», a tap opens it -->
              <h2 class="lh lbar" id="l-{l.key}">
                <button type="button" class="ltog" aria-expanded={!shut} onclick={() => toggleLayer(l.key)}>
                  <span class="lt2"><b>{layerName(l.key)}</b> <small>{layerSub(l.key)}</small></span>
                  <span class="ln2 num">{l.n} · {formatWeight(l.g)}</span>
                  <ChevronRight class={shut ? 'lchev' : 'lchev down'} size={20} aria-hidden="true" />
                </button>
              </h2>
            {:else}
            <div class="lhead">
              <h2 class="lh" id="l-{l.key}"><b>{layerName(l.key)}</b> <small>{layerSub(l.key)}</small></h2>
              <p class="lnum num"><span class="bignum">{l.n}</span><small>{formatWeight(l.g)}</small></p>
            </div>
            {/if}
            {#if !shut}
            {#each l.zones as z (z.key)}
              <h3 class="zh zlabel">{zoneName(z.key)}</h3>
              {#if z.items.length}
                <ul class="rows">
                  {#each z.items as i (i.id)}
                    {@const open = openRow === i.id}
                    {@const bar = tbar(i)}
                    <li class:open>
                      {#if selecting}
                        {@render pickRow(i, temp(i))}
                      {:else}
                        <div class="row">
                          {#if i.photo}<img class="thumb" src={i.photo} alt="" />{:else}<span class="zi" aria-hidden="true">{@render zoneIcon(z.key)}</span>{/if}
                          <span class="mid">
                            <span class="nm">{nameOf(i)}{#if i.ownership === 'wishlist' || i.ownership === 'to-buy'}<i class="badge">{t('Wishlist')}</i>{/if}{#if oddWeight(i)}<i class="badge warn" title={t('The weight looks unusual: check it.')}>{t('check?')}</i>{/if}{#if onTripIds.has(i.id)}<i class="badge on">{t('on the trip')}</i>{/if}</span>
                            <span class="tl">{#if trip}<TempBar item={i} mark={tripR} width={64} />{:else if bar}<span class="tbar"><i style={bar}></i></span>{/if}<span class="tc num">{tshort(i)}</span><span class="w num">{weight(i)}</span></span>{#if alongOf(usageOf(mstats, i.id))}{@const u = usageOf(mstats, i.id)}<span class="tc num along" data-wardrobe-along={i.id} title={t('Along on {a} of {b} trips in the last 12 months', { a: alongOf(u), b: u.dots.length })}>{t('{n}× along', { n: alongOf(u) })}{#if u.last?.date}{' · '}{t('last on {day}', { day: dates(u.last.date) })}{/if}</span>{/if}
                          </span>
                          <button type="button" class="dots" aria-expanded={open} aria-label={t('Layer, zone or edit: {name}', { name: nameOf(i) })} onclick={() => flip(i.id)}><MoreHorizontal size={20} aria-hidden="true" /></button>
                        </div>
                        {#if open}
                          <div class="segs inrow">
                            <Seg small full={false} label={t('Layer of {name}', { name: nameOf(i) })} value={l.key} options={layerOpts} onchange={(k) => setLayer(i, k)} />
                            <Seg small full={false} label={t('Body zone of {name}', { name: nameOf(i) })} value={zoneOf(i)} options={zoneOpts} onchange={(k) => setZone(i, k)} />
                            <button type="button" class="btn sm" onclick={() => ((editing = i), (openRow = null))}>{t('Edit item')}</button>
                          </div>
                        {/if}
                      {/if}
                    </li>
                  {/each}
                </ul>
              {/if}
              <!-- v0.45.0 (Noah, decision 2), v0.47.0 (Noah 6a): a quiet hint in the zone, plus the pin on the figure. -->
              {#if z.gap}
                <p class="gaprow" data-gap={z.gap.key}>
                  <Thermometer size={16} aria-hidden="true" />
                  <span class="gt num">{gapText(z.gap)}</span>
                  {#if z.gap.wished}<span class="gw"><Check size={14} aria-hidden="true" />{t('On the wishlist: {name}', { name: nameOf(z.gap.wished) })}</span>
                  {:else}<button type="button" class="btn sm" onclick={() => addWish(z.gap)} data-explain={t('Add to wishlist')}><Heart size={16} aria-hidden="true" />{t('Wishlist|put')}</button>{/if}
                </p>
              {/if}
            {/each}
            {/if}
          </section>
        {/each}
      </div>

      {#if trip}{@render chores()}{/if}

      {#if w.wishes.length}
        <!-- Kleider «heute» (Noah 23.11.2026): wishes stand apart; they do not count in the onion, the weights or the suggestion -->
        <section class="surf wishes" aria-labelledby="wish-h" data-wishes>
          <p class="zlabel cap" id="wish-h"><span>{t('Wishlist')}</span><span class="num">{w.wishes.length}</span></p>
          <p class="hint">{t('Not yours yet: they do not count in the onion, the weights or today’s suggestion.')}</p>
          <ul class="rows">
            {#each w.wishes as i (i.id)}
              <li>
                <div class="row">
                  <span class="mid"><span class="nm">{nameOf(i)}</span><span class="tl"><span class="tc num">{tshort(i)}</span><span class="w num">{weight(i)}</span></span></span>
                  <button type="button" class="other" aria-label={t('Edit {name}', { name: nameOf(i) })} onclick={() => (editing = i)}>{t('Edit item')}</button>
                </div>
              </li>
            {/each}
          </ul>
        </section>
      {/if}

      {#if w.n}
        <p class="foot"><span class="tbar legend"><i style="left:0;width:100%"></i></span>{t('°C from −10 to 35: what the item is made for. Without a range the class shows (warm, medium, cold).')} {t('Within a zone from warm to cold.')}</p>
      {/if}
    </div>
  </div>
  <!-- Gesamttest 20.10 Design / UI-Grundlagen (idea 1): the tip of the day under the content, not under the help box -->
  <!-- Noah 21.11.2026 «5a» (Inhalt zuerst): the way to «Set up wardrobe» sits at the end, not as a line above the content -->
  <PasstHier place="wardrobe" />
  <TipLine page="wardrobe" name={t('Wardrobe')} />
  <PageMore page="wardrobe" name={t('Wardrobe')} />
</div>

{#snippet chores()}
      {#if sortList.length}
        <section class="surf sort" class:ontrip={!!trip} aria-labelledby="sort-h">
          <button type="button" class="sort-h" aria-expanded={sortOpen} aria-controls="sort-list" onclick={() => (sortOpen = !sortOpen)}>
            <span id="sort-h">{t('To sort')}</span><span class="pill act"><span class="r num">{sortList.length}</span></span><span class="sp"></span><ChevronDown class={sortOpen ? 'chev up' : 'chev'} size={20} aria-hidden="true" />
          </button>
          {#if sortOpen}
            <div id="sort-list">
              <p class="hint">{t('A tap on the suggestion sorts the piece; "Other …" sets layer and zone yourself.')}</p>
              <ul class="srows">
                {#each shown as u (u.item.id)}
                  {@const chip = chipText(u)}
                  <li class:open={otherOpen === u.item.id} data-sort-id={u.item.id} out:slide={{ duration: MOVE }} animate:flipMove={{ duration: MOVE }}>
                    {#if selecting}
                      {@render pickRow(u.item)}
                    {:else}
                      <p class="srow">
                        <span class="zi" style="--lc: var(--l{LN[u.guessLayer] ?? 4}); --ls: var(--l{LN[u.guessLayer] ?? 4}-soft)" aria-hidden="true">{@render zoneIcon(u.guessZone)}</span>
                        <span class="sname"><span class="snm">{nameOf(u.item)}</span><small class="num">{weight(u.item)}{#if chip}{' · '}{t('Suggested from the name')}{/if}</small></span>
                        {#if chip}<button type="button" class="chip" aria-label={t('Sort {name} as {where}', { name: nameOf(u.item), where: chip })} onclick={() => takeGuess(u)}><Check size={16} aria-hidden="true" />{chip}</button>{/if}
                        <button type="button" class="other" aria-expanded={otherOpen === u.item.id} aria-label={t('Other layer or zone: {name}', { name: nameOf(u.item) })} onclick={() => (otherOpen = otherOpen === u.item.id ? null : u.item.id)}>{chip ? t('Other …|sort') : t('Sort …')}</button>
                      </p>
                      {#if otherOpen === u.item.id}
                        <div class="segs">
                          <Seg small full={false} label={t('Layer of {name}', { name: nameOf(u.item) })} value={u.layer} suggest={u.guessLayer} options={layerOpts} onchange={(k) => setLayer(u.item, k)} />
                          <Seg small full={false} label={t('Body zone of {name}', { name: nameOf(u.item) })} value={u.zone} suggest={u.guessZone} options={zoneOpts} onchange={(k) => setZone(u.item, k)} />
                        </div>
                      {/if}
                    {/if}
                  </li>
                {/each}
              </ul>
              {#if sortList.length > SHOWN && !showAll}<p class="more"><button type="button" class="linkbtn" onclick={() => (showAll = true)}>{tn(sortList.length - SHOWN, '{n} more to sort', '{n} more to sort')}</button></p>{/if}
            </div>
          {/if}
        </section>
      {/if}

      {#if tidyCount}
        <section class="surf tidy" class:ontrip={!!trip} aria-labelledby="tidy-h" data-tidy>
          <button type="button" class="sort-h" aria-expanded={tidyOpen} aria-controls="tidy-list" onclick={() => (tidyOpen = !tidyOpen)}>
            <span id="tidy-h">{t('Tidy up')}</span><span class="pill act"><span class="r num">{tidyCount}</span></span><span class="sp"></span><ChevronDown class={tidyOpen ? 'chev up' : 'chev'} size={20} aria-hidden="true" />
          </button>
          {#if tidyOpen}
            <div id="tidy-list">
              <p class="hint">{t('Suggestions only: a tap does it, «Undo» takes it back. Nothing is moved or deleted by itself.')}</p>
              {#if rangeList.length}
                <h3 class="tg">{tn(rangeList.length, '{n} piece without a temperature range', '{n} pieces without a temperature range')}</h3>
                <ul class="srows" data-tidy-range>
                  {#each tidyMore.range ? rangeList : rangeList.slice(0, TIDY_SHOWN) as r (r.item.id)}
                    <li data-range-id={r.item.id}>
                      <p class="srow">
                        <span class="sname"><span class="snm">{nameOf(r.item)}</span><small class="num">{weight(r.item)}{#if r.levels.length}{' · '}{t('Suggested from the name')}{/if}</small></span>
                        {#if r.levels.length}<button type="button" class="chip" aria-label={t('Set {name} to {where}', { name: nameOf(r.item), where: rangeText(r.levels) })} onclick={() => takeRange(r)}><Check size={16} aria-hidden="true" />{rangeText(r.levels)}</button>{/if}
                        <a class="other" href="#/wardrobe/setup">{r.levels.length ? t('Other …|sort') : t('Set …')}</a>
                      </p>
                    </li>
                  {/each}
                </ul>
                {#if rangeList.length > TIDY_SHOWN && !tidyMore.range}<p class="more"><button type="button" class="linkbtn" onclick={() => (tidyMore.range = true)}>{tn(rangeList.length - TIDY_SHOWN, '{n} more', '{n} more')}</button></p>{/if}
              {/if}
              {#if everydayList.length}
                <h3 class="tg">{tn(everydayList.length, '{n} piece looks like everyday clothing', '{n} pieces look like everyday clothing')}</h3>
                <ul class="srows" data-tidy-everyday>
                  {#each tidyMore.everyday ? everydayList : everydayList.slice(0, TIDY_SHOWN) as i (i.id)}
                    <li data-everyday-id={i.id}>
                      <p class="srow">
                        <span class="sname"><span class="snm">{nameOf(i)}</span><small class="num">{weight(i)}</small></span>
                        <button type="button" class="chip" aria-label={t('Move {name} to everyday', { name: nameOf(i) })} onclick={() => toEveryday(i)}><Check size={16} aria-hidden="true" />{t('Everyday|use')}</button>
                        <button type="button" class="other" aria-label={t('{name} stays for cycling', { name: nameOf(i) })} onclick={() => keepForBike(i)}>{t('Stays for cycling')}</button>
                      </p>
                    </li>
                  {/each}
                </ul>
                {#if everydayList.length > TIDY_SHOWN && !tidyMore.everyday}<p class="more"><button type="button" class="linkbtn" onclick={() => (tidyMore.everyday = true)}>{tn(everydayList.length - TIDY_SHOWN, '{n} more', '{n} more')}</button></p>{/if}
              {/if}
              {#if twiceList.length}
                <h3 class="tg">{tn(twiceList.length, '{n} piece twice', '{n} pieces twice')}</h3>
                <ul class="srows" data-tidy-twice>
                  {#each tidyMore.twice ? twiceList : twiceList.slice(0, TIDY_SHOWN) as g (g.items[0].id)}
                    <li data-twice-id={g.items[0].id}>
                      <p class="srow">
                        <span class="sname"><span class="snm">{nameOf(g.items[0])} <span class="num">×{g.items.length}</span></span><small class="num">{g.items.map(weight).join(' · ')}</small></span>
                        <button type="button" class="chip" aria-label={t('Merge the twice {name}', { name: nameOf(g.items[0]) })} onclick={() => mergeTwice(g)}><Check size={16} aria-hidden="true" />{t('Merge')}</button>
                      </p>
                    </li>
                  {/each}
                </ul>
                {#if twiceList.length > TIDY_SHOWN && !tidyMore.twice}<p class="more"><button type="button" class="linkbtn" onclick={() => (tidyMore.twice = true)}>{tn(twiceList.length - TIDY_SHOWN, '{n} more', '{n} more')}</button></p>{/if}
              {/if}
            </div>
          {/if}
        </section>
      {/if}

      {#if !sortList.length && sortedHere}
        <!-- v0.47.0: the emptied to-do list says so once, calmly, with the next step -->
        <p class="surf sortdone" class:ontrip={!!trip} id="sort-done" tabindex="-1" role="status"><Check size={20} aria-hidden="true" /><span>{t('Everything sorted.')}</span><button type="button" class="linkbtn" onclick={() => document.querySelector('.cols')?.scrollIntoView({ behavior: 'smooth' })}>{t('To the layers')}</button></p>
      {/if}
{/snippet}

{#snippet body()}
  <path d="M80 48v62M80 58 46 108M80 58l34 50M80 110 64 182M80 110l16 72" fill="none" stroke-linecap="round" stroke-linejoin="round" />
{/snippet}

{#snippet zoneIcon(z)}
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    {#if z === 'legs'}<path d="M7 3h10l1 18h-4l-2-11-2 11H6z" />
    {:else if z === 'hands'}<path d="M8 21v-6L5 11l1.5-1.5L9 12V4.5a1.5 1.5 0 0 1 3 0V11V3.5a1.5 1.5 0 0 1 3 0V11V5.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6z" />
    {:else if z === 'head'}<path d="M4 15a8 8 0 0 1 16 0zM2 15h20" />
    {:else if z === 'feet'}<path d="M3 17h18v-2c0-1.5-1.2-2.5-3-3l-5-1-2-4H4z" /><path d="M3 17v2h18v-2" />
    {:else}<path d="M8 3 4 6l2 4 2-1v12h8V9l2 1 2-4-4-3a4 4 0 0 1-8 0z" />{/if}
  </svg>
{/snippet}

{#snippet pickRow(item, tc = '')}
  <!-- v0.43.0: in "Select" a tap anywhere on the row ticks its box. -->
  <label class="row pick" class:on={picked.has(item.id)}>
    <input type="checkbox" checked={picked.has(item.id)} onchange={() => flipPick(item.id)} aria-label={nameOf(item)} />
    {#if item.photo}<img class="thumb" src={item.photo} alt="" />{/if}
    <span class="nm">{nameOf(item)}</span>
    {#if tc}<span class="tc num">{tc}</span>{/if}
    <span class="w num">{weight(item)}</span>
  </label>
{/snippet}

<svelte:window onclick={(e) => menu && !e.target.closest?.('.mwrap') && (menu = null)} onkeydown={(e) => e.key === 'Escape' && menu && (menu = null)} />

{#if selecting}
  <div class="selpad" class:tall={!!kit} aria-hidden="true"></div>
  <div class="selbar" role="region" aria-label={t('Selected clothing')}>
    {#if kit}
      <!-- v0.45.0 (Noah, decision 5): the selected pieces as a temperature kit, like the kits of the import. -->
      <form class="kitf" onsubmit={saveKit} aria-label={t('Save as kit')}>
        <p class="kh">
          <b>{t('Save as kit')}</b>
          {#if suggestIds.length}<button type="button" class="btn sm" onclick={useSuggestion}>{t("Today's suggestion ({c} °C)", { c: suggestion.outfit.c })}</button>{/if}
        </p>
        <div class="kfields">
          <label class="kname"><span class="lbl">{t('Name')}</span><input class="inp" bind:value={kit.name} placeholder={t('e.g. {x}', { x: t('Cool morning') })} /></label>
          <label class="kc"><span class="lbl">{t('from °C')}</span><input class="inp num" type="text" inputmode="numeric" bind:value={kit.minC} placeholder="–" /></label>
          <label class="kc"><span class="lbl">{t('to °C')}</span><input class="inp num" type="text" inputmode="numeric" bind:value={kit.maxC} placeholder="–" /></label>
        </div>
        {#if kit.err}<p class="kerr" role="alert">{kit.err}</p>{/if}
        <p class="kacts">
          <button type="submit" class="btn hi">{t('Save kit')}</button>
          <button type="button" class="btn" onclick={() => (kit = null)}>{t('Cancel')}</button>
        </p>
      </form>
    {/if}
    {#if last}
      <p class="undo" role="status"><span>{last.text}</span>{#if last.snap || last.fn}<button type="button" class="btn sm" onclick={undo}><Undo2 size={16} aria-hidden="true" />{t('Undo')}</button>{/if}</p>
    {/if}
    <div class="bacts">
      <b class="num" aria-live="polite">{tn(chosen.length, '{n} selected', '{n} selected')}</b>
      {#each [['layer', t('Layer …'), layerOpts], ['zone', t('Zone …'), zoneOpts]] as [k, name, opts] (k)}
        <span class="mwrap">
          <button type="button" class="btn" aria-expanded={menu === k} disabled={!chosen.length} onclick={() => (menu = menu === k ? null : k)}>{name}</button>
          {#if menu === k && chosen.length}
            <span class="menu" role="group" aria-label={name}>
              {#each opts as o (o.key)}<button type="button" onclick={() => bulkSet(k, o.key)}>{o.name}</button>{/each}
            </span>
          {/if}
        </span>
      {/each}
    </div>
  </div>
{:else if last}
  <div class="toast" role="status">
    <span>{last.text}</span>
    {#if last.snap || last.fn}<button type="button" class="btn sm" onclick={undo}><Undo2 size={16} aria-hidden="true" />{t('Undo')}</button>{/if}
  </div>
{/if}

{#if editing}<ItemDialog item={editing} {items} onclose={() => (editing = null)} />{/if}
{#if adding}<ItemDialog item={null} {items} preset={adding} onsaved={addedNote} onclose={() => (adding = null)} />{/if}

<style>
  /* v0.47.0 «Aufpimpen» (design release D1, style sheet «Gletscher»): a header with one main action,
     the onion figure as a filter on the left, the four layers side by side like a wardrobe. */
  .ward {
    min-width: 0;
  }
  .whead {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px 24px;
    margin: 0 0 20px;
  }
  .ht {
    min-width: 0;
  }
  .back {
    margin: 0 0 2px;
    font-size: var(--fs-small);
  }
  .back a {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    color: var(--ink-2);
    text-decoration: none;
  }
  .back a:hover {
    color: var(--ink);
    text-decoration: underline;
  }
  .wshare {
    margin: 10px 0 0;
    max-width: 560px;
  }
  .page-sub {
    margin: 6px 0 8px;
  }
  .offset {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
    margin: 0;
    padding: 2px 6px 2px 12px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .offset :global(svg) {
    color: var(--l3);
  }
  .add-btn {
    min-height: var(--tap-m);
    padding: 10px 16px;
    border-radius: 12px;
    font-size: var(--fs-body);
  }
  .wear-btn {
    min-height: var(--tap-m);
    padding: 10px 20px;
    border-radius: 12px;
    font-size: var(--fs-body);
  }
  .num {
    font-variant-numeric: tabular-nums;
  }
  .linkbtn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: var(--tap);
    padding: 0 4px;
    border: 0;
    background: none;
    color: var(--ink-2);
    font: 400 var(--fs-small) var(--font-body);
    text-decoration: underline;
    cursor: pointer;
  }
  /* The grid: on a computer the side column (figure, today, kits) left of the main column. */
  .wgrid {
    display: grid;
    gap: 20px;
  }
  @media (min-width: 1100px) {
    .wgrid {
      grid-template-columns: 300px minmax(0, 1fr);
      align-items: start;
    }
    .wside {
      display: grid;
      gap: 16px;
      position: sticky;
      top: 84px;
    }
    .wmain {
      display: grid;
      gap: 16px;
      align-content: start;
      min-width: 0;
    }
  }
  /* On a phone and tablet the parts follow one another: use filter, figure, to sort, layers, kits. */
  @media (max-width: 1099px) {
    .wgrid {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .wside,
    .wmain {
      display: contents;
    }
    .onion {
      order: 2;
    }
    .sort,
    .sortdone,
    .tidy {
      order: 3;
    }
    /* on the page of a trip the chores follow the layers (Impeccable Kleider 29.12.2026, Noah «2a») */
    .sort.ontrip,
    .sortdone.ontrip,
    .tidy.ontrip {
      order: 6;
    }
    .bar {
      order: 1;
    }
    .filt {
      order: 4;
    }
    .usehelp {
      order: 1;
    }
    .nowear,
    .ltip,
    .cols {
      order: 5;
    }
    .foot {
      order: 7;
    }
    /* Impeccable «Kleider» (Noah 24.11.2026 «1-5a», Fund 1): your own clothes come first on a phone; the wishlist (not yours yet) ends the content */
    .wishes {
      order: 8;
    }
    .kits {
      order: 6;
    }
    .today {
      order: 0;
    }
    .today:not(.open) {
      display: none;
    }
  }
  .surf {
    padding: 16px;
  }
  .cap {
    margin-top: 0;
    justify-content: space-between;
  }
  .cap::after {
    display: none;
  }
  .cap .tip,
  .cap a {
    text-transform: none;
    letter-spacing: 0;
    font-weight: 400;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .fig-note {
    margin: 4px 0 8px;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  /* The onion figure and its zone pins (Noah 1a). */
  .fig-wrap {
    position: relative;
    height: 290px;
    margin: 4px 0 8px;
  }
  .fig {
    position: absolute;
    left: 50%;
    top: 0;
    height: 100%;
    transform: translateX(-50%);
    overflow: visible;
  }
  .fig .halo {
    fill: var(--paper-2);
  }
  .fig .ly {
    transition: opacity 0.2s;
  }
  .fig .dim {
    opacity: 0.18;
  }
  .pins {
    position: absolute;
    inset: 0;
  }
  .pin {
    position: absolute;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: 32px;
    padding: 2px 10px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font: 500 var(--fs-small)/1.2 var(--font-body);
    box-shadow: 0 1px 3px var(--shadow);
    cursor: pointer;
    white-space: nowrap;
  }
  .pin .n {
    color: var(--ink-3);
  }
  .pin .gp {
    color: var(--warn);
    font-weight: 600;
  }
  .pin.gap {
    border-color: var(--warn);
  }
  .pin[aria-pressed='true'] {
    background: var(--hi);
    border-color: var(--hi);
    color: var(--hi-ink);
  }
  .pin[aria-pressed='true'] .n,
  .pin[aria-pressed='true'] .gp {
    color: inherit;
  }
  .p-head {
    left: 0;
    top: 6px;
  }
  .p-upper {
    left: 0;
    top: 96px;
  }
  .p-hands {
    right: 0;
    top: 118px;
  }
  .p-legs {
    left: 0;
    top: 190px;
  }
  .p-feet {
    right: 0;
    top: 238px;
  }
  /* The four layers as filter rows (computer) or 2 × 2 tiles (phone). */
  .ltiles {
    display: grid;
    gap: 0;
  }
  .ltile {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: var(--row-m);
    padding: 6px 8px;
    border: 0;
    border-top: 1px solid var(--line);
    border-radius: 0;
    background: none;
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .ltile:hover {
    background: var(--paper-2);
  }
  .ltile[aria-pressed='true'] {
    background: var(--ls);
    border-radius: 10px;
  }
  .ring {
    flex: none;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: 5px solid var(--lc);
    background: var(--ls);
  }
  .lt,
  .lv {
    display: flex;
    flex-direction: column;
    line-height: 1.25;
  }
  .lt {
    flex: 1;
    min-width: 0;
  }
  .lt b,
  .lv b {
    font-weight: 500;
    overflow-wrap: break-word;
    hyphens: auto; /* a long layer name («Accessories», «Überschicht») breaks at a syllable with a hyphen, never mid-letter */
  }
  .lt small,
  .lv small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .lv {
    align-items: flex-end;
  }
  @media (max-width: 1099px) {
    .onion {
      display: grid;
      grid-template-columns: 96px minmax(0, 1fr);
      min-width: 0;
      gap: 4px 10px;
      align-items: center;
    }
    .onion .cap {
      grid-column: 1 / -1;
    }
    .fig-wrap {
      display: contents;
    }
    .fig {
      position: static;
      transform: none;
      width: 96px;
      height: 140px;
    }
    .pins {
      position: static;
      grid-column: 1 / -1;
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      order: 3;
    }
    .pin {
      position: static;
      min-height: var(--tap);
      box-shadow: none;
      background: var(--paper-2);
      border-color: transparent;
    }
    .ltiles {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
    }
    .ltile {
      flex-wrap: wrap;
      gap: 2px 6px;
      padding: 8px;
      border: 1.5px solid var(--line);
      border-radius: 12px;
    }
    .ltile[aria-pressed='true'] {
      border-color: var(--lc);
      border-radius: 12px;
    }
    .ltile .ring {
      width: 12px;
      height: 12px;
      border-width: 3px;
    }
    .ltile .lt small {
      display: none;
    }
    .ltile .lv {
      flex-direction: row;
      gap: 6px;
      width: 100%;
      align-items: baseline;
      color: var(--ink-2);
    }
    .ltile .lv b {
      font-size: var(--fs-small);
    }
  }
  /* A small phone: the zone pins go next to the figure and the four layer tiles take the full width
     below it, so a long layer name ("Accessories") never widens the page. */
  @media (max-width: 399px) {
    .pins {
      grid-column: 2;
      order: 0;
      align-content: center;
    }
    .ltiles {
      grid-column: 1 / -1;
      order: 3;
    }
  }
  /* Today's suggestion: the one dark card. */
  .today {
    padding: 18px 18px 16px;
    border-radius: var(--radius-card);
    background: var(--brand);
    color: var(--brand-ink);
  }
  .today:focus-visible {
    outline: var(--focus-ring);
    outline-color: var(--focus-on-dark);
  }
  .th {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    color: var(--brand-ink-2);
    font-size: var(--fs-small);
  }
  .th :global(svg) {
    color: var(--hi-bright);
  }
  .tc2 {
    display: flex;
    align-items: baseline;
    gap: 10px;
    margin: 4px 0 10px;
  }
  .big {
    font: 800 var(--fs-page)/1 var(--font-brand);
  }
  .feel {
    color: var(--brand-ink-2);
    font-size: var(--fs-small);
  }
  .tchips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 0 0 12px;
    padding: 0;
    list-style: none;
  }
  .tchips li {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--brand-ink) 12%, transparent);
    font-size: var(--fs-small);
  }
  .tchips .d {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }
  .tchips .miss {
    color: var(--brand-ink-2);
  }
  .tmsg {
    margin: 8px 0 12px;
    color: var(--brand-ink-2);
    font-size: var(--fs-small);
  }
  .btn.ghost {
    background: var(--paper);
    border-color: var(--paper);
    color: var(--ink);
  }
  .today a.btn.ghost,
  .today a.btn.ghost:visited {
    color: var(--ink);
  }
  /* The kits. */
  .kits ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .kits li {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 0;
    border-top: 1px solid var(--line);
  }
  .kt {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    line-height: 1.3;
  }
  .kt b {
    font-weight: 500;
    overflow-wrap: break-word;
  }
  .kt small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  /* To sort (Noah 3b): a compact list, one suggestion chip per row. */
  .sort,
  .tidy {
    padding: 4px 16px 10px;
  }
  .sort-h {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: var(--tap-m);
    padding: 0;
    border: 0;
    background: none;
    color: var(--ink);
    font: 500 var(--fs-sub) var(--font-body);
    text-align: left;
    cursor: pointer;
  }
  .sort-h .sp {
    flex: 1;
  }
  .sort-h :global(.chev) {
    color: var(--ink-3);
    transition: transform 0.15s;
  }
  .sort-h :global(.chev.up) {
    transform: rotate(180deg);
  }
  .hint {
    margin: 0 0 6px;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .srows,
  .rows {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .srows li {
    border-top: 1px solid var(--line);
  }
  .srow {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 12px;
    margin: 0;
    padding: 8px 0;
  }
  .sname {
    flex: 1 1 12em;
    min-width: 0;
    display: flex;
    flex-direction: column;
    line-height: 1.3;
  }
  .snm {
    font-weight: 500;
    overflow-wrap: break-word;
  }
  .sname small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    padding: 4px 14px 4px 10px;
    border: 1.5px solid var(--accent);
    border-radius: 12px;
    background: var(--accent-soft);
    color: var(--ink);
    font: 500 var(--fs-body)/1.2 var(--font-body);
    cursor: pointer;
  }
  .chip :global(svg) {
    color: var(--accent);
  }
  .chip:hover {
    filter: brightness(0.97);
  }
  .other {
    min-height: var(--tap);
    padding: 4px 12px;
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--paper);
    color: var(--ink-2);
    font: 500 var(--fs-small) var(--font-body);
    cursor: pointer;
  }
  a.other {
    display: inline-flex;
    align-items: center;
    text-decoration: none;
  }
  .other[aria-expanded='true'] {
    background: var(--paper-2);
    color: var(--ink);
  }
  @media (max-width: 719px) {
    :global(.hacts) {
      width: 100%;
    }
  }
  @media (max-width: 559px) {
    .chip {
      flex: 1 1 auto;
      justify-content: center;
    }
  }
  .segs {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 8px;
    padding: 0 0 10px;
  }
  .more {
    margin: 0;
    border-top: 1px solid var(--line);
  }
  .sortdone {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
    margin: 0;
    color: var(--ink-2);
  }
  .sortdone :global(svg) {
    color: var(--accent);
  }
  .bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 12px;
    margin: 0;
  }
  .bar .n {
    margin-left: auto;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .bar .btn[aria-pressed='true'] {
    background: var(--paper-2);
  }
  .filt {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 12px;
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  /* The layers (Noah 5b): four narrow columns on a wide screen, a coloured edge on top. */
  .cols {
    display: grid;
    gap: 16px;
    align-items: start;
  }
  @media (min-width: 760px) {
    .cols {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (min-width: 1360px) {
    .cols {
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 12px;
    }
    /* four narrow columns: the zone label says the zone, so no icon per row (P2) */
    .cols .row > .zi {
      display: none;
    }
    /* Impeccable runde 2 (Kleider 3): the narrow columns get the room back. The side column is narrower, the
       card padding smaller, the «…» sits in the corner of the row instead of a column of its own, and the
       temperature bar, °C and the weight share one line under the name (weight right, tabular). */
    .wgrid {
      grid-template-columns: 264px minmax(0, 1fr);
    }
    .cols .layer {
      padding: 12px 12px 6px;
    }
    .cols .row {
      align-items: flex-start;
      padding: 6px 0;
    }
    .cols .mid {
      padding-right: 26px;
    }
    .cols .dots {
      position: absolute;
      top: 0;
      right: -6px;
      width: 32px;
      height: 36px;
      margin: 0;
    }
    .cols .tl {
      flex-wrap: nowrap;
      gap: 0 6px;
      margin-right: -26px;
    }
    .cols .tl .tbar {
      width: 40px;
    }
  }
  .layer {
    padding: 14px 14px 8px;
    border-top: 4px solid var(--lc);
    min-width: 0;
  }
  /* Impeccable runde 2 (Kleider 2): what the three words of the switch mean, once */
  .usehelp {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: -6px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.45;
  }
  .usehelp > span {
    flex: 1;
    min-width: 0;
  }
  .ux {
    flex: none;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    margin: -8px -8px -8px 0;
    border: 0;
    border-radius: var(--r-ctl);
    background: none;
    color: var(--ink-3);
    cursor: pointer;
  }
  .ux:hover {
    background: var(--paper-2);
    color: var(--ink);
  }
  /* Impeccable runde 2 (Kleider 1): a phone shows each layer as one line; a tap opens it */
  .ltip {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.45;
  }
  .layer:not(.shut) .lh.lbar {
    margin: -14px -14px 0;
  }
  .layer.shut {
    padding: 0;
  }
  .ltog {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: var(--row);
    padding: 10px 14px;
    border: 0;
    background: none;
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .lt2 {
    flex: 1;
    min-width: 0;
    font-size: var(--fs-body);
  }
  .lt2 b {
    font-weight: 600;
    overflow-wrap: break-word;
    hyphens: auto;
  }
  .lt2 small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .ln2 {
    flex: none;
    color: var(--ink-2);
    font-size: var(--fs-small);
    white-space: nowrap;
  }
  .ltog :global(.lchev) {
    flex: none;
    color: var(--ink-3);
    transition: transform 150ms ease-out;
  }
  .ltog :global(.lchev.down) {
    transform: rotate(90deg);
  }
  @media (prefers-reduced-motion: reduce) {
    .ltog :global(.lchev) {
      transition: none;
    }
  }
  .lhead {
    display: flex;
    align-items: flex-start;
    gap: 8px;
  }
  .lh {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    margin: 0;
    font-size: var(--fs-sub);
    font-weight: 400;
    line-height: 1.25;
  }
  .lh b {
    font-weight: 500;
    overflow-wrap: break-word;
    hyphens: auto;
  }
  .lh small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .lnum {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    margin: 0;
    line-height: 1.1;
  }
  .lnum small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .zh {
    margin: 14px 0 2px;
  }
  .rows li {
    border-bottom: 1px solid var(--line);
  }
  .rows li:last-child {
    border-bottom: 0;
  }
  .row {
    position: relative;
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: var(--row-m);
    padding: 4px 0;
  }
  .zi {
    flex: none;
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    border-radius: 8px;
    background: var(--ls, var(--paper-2));
    color: var(--lc, var(--ink-2));
  }
  .thumb {
    width: 30px;
    height: 30px;
    flex: none;
    object-fit: cover;
    border-radius: 8px;
  }
  .mid {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .nm {
    min-width: 0;
    line-height: 1.3;
    hyphens: auto;
    overflow-wrap: break-word;
  }
  /* v0.97.0 (Inter has wider digits than Fira Sans): in the four narrow columns the weight wraps under
     the temperatures instead of sticking out */
  .tl {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 8px;
  }
  .tl .tbar {
    width: 64px;
  }
  .badge {
    font-style: normal;
    font-size: var(--fs-tiny);
    font-weight: 500;
    margin-left: 6px;
    padding: 1px 8px;
    border-radius: 99px;
    background: var(--hi-soft);
    color: var(--badge-ink);
    white-space: nowrap;
  }
  .tc {
    color: var(--ink-3);
    font-size: var(--fs-tiny);
    white-space: nowrap;
  }
  .tl .w {
    margin-left: auto;
  }
  .along {
    display: block;
    margin-top: 1px;
    white-space: normal;
  }
  .w {
    min-width: 3.6em;
    text-align: right;
    white-space: nowrap;
    color: var(--ink-2);
  }
  .dots {
    display: inline-grid;
    place-items: center;
    width: 36px;
    height: 44px;
    margin-right: -8px;
    flex: none;
    border: 0;
    border-radius: 8px;
    background: none;
    color: var(--ink-3);
    cursor: pointer;
  }
  .dots:hover,
  .open .dots {
    background: var(--paper-2);
    color: var(--ink);
  }
  /* Noah's rule 5: the row button quiet on a computer, full on hover and focus. */
  @media (hover: hover) and (pointer: fine) {
    .dots {
      opacity: 0.35;
    }
    li:hover .dots,
    .dots:focus-visible,
    .open .dots {
      opacity: 1;
    }
  }
  .segs.inrow {
    padding: 0 0 10px;
  }
  /* A gap (Noah 6a): a quiet warm hint in its zone. */
  .gaprow {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
    margin: 6px 0 8px;
    padding: 8px 10px;
    border-radius: 12px;
    background: var(--warn-soft);
    color: var(--ink);
    font-size: var(--fs-small);
  }
  .gaprow > :global(svg) {
    color: var(--warn);
    flex: none;
  }
  .gaprow .gt {
    flex: 1 1 10em;
    min-width: 0;
  }
  .gaprow .gw {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: var(--ok);
    font-size: var(--fs-small);
  }
  .gaprow .btn {
    min-height: var(--tap);
    border-color: transparent;
    background: var(--paper);
  }
  .foot {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
    margin: 0 0 24px;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  /* v0.59.0 (OP2a): the trip band, the one dark card of the page in trip mode (like today's suggestion) */
  .tband {
    margin: 0 0 14px;
    padding: 16px 18px;
    border-radius: var(--radius-card);
    background: var(--ink);
    color: var(--paper);
    min-width: 0;
  }
  .tband .tk {
    margin: 0;
    color: var(--hi);
    font: 600 var(--fs-label)/1.3 var(--font-body);
  }
  /* Etappe 6 (E6-006): in the dark theme the band is the light card of the page; the orange kicker was 1.9 : 1 on it */
  :global(:root[data-theme='dark']) .tband .tk {
    color: var(--paper);
    opacity: 0.8;
  }
  .tband .tt {
    margin: 2px 0;
    font-size: var(--fs-section);
    overflow-wrap: break-word;
  }
  .tband .tf {
    margin: 0 0 10px;
    opacity: 0.85;
    font-size: var(--fs-small);
  }
  .tsegs {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .tband .tsum,
  .tband .tskip {
    margin: 0 0 10px;
    font-size: var(--fs-small);
    line-height: 1.5;
  }
  .tband .tskip {
    font-weight: 600;
  }
  .tgap {
    margin: -8px 0;
    padding: 8px 2px;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }
  .tb-back {
    margin: 10px 0 0;
  }
  .tg {
    margin: 10px 0 2px;
    color: var(--ink-2);
    font: 500 var(--fs-small) var(--font-body);
  }
  .badge.warn {
    background: var(--warn-soft, var(--hi-soft));
    color: var(--warn, var(--badge-ink));
  }
  .wishes {
    padding: 10px 16px 12px;
  }
  .badge.on {
    background: var(--accent-soft);
    color: var(--ok);
  }
  .hid span {
    flex: 1 1 14em;
  }
  .tbar.legend {
    width: 90px;
  }
  .toast {
    position: fixed;
    left: 50%;
    bottom: calc(16px + env(safe-area-inset-bottom));
    transform: translateX(-50%);
    z-index: 50;
    display: flex;
    align-items: center;
    gap: 12px;
    max-width: calc(100vw - 32px);
    padding: 6px 8px 6px 16px;
    border-radius: 10px;
    background: var(--ink);
    color: var(--paper);
    box-shadow: 0 8px 24px var(--shadow);
    font-weight: 600;
    overflow-wrap: break-word;
  }
  .toast .btn {
    flex: none;
    min-height: var(--tap);
    background: none;
    border-color: transparent;
    color: var(--paper);
    text-decoration: underline;
  }
  /* v0.43.0 (Mehrfachauswahl): the rows with a box and the bar at the bottom. */
  .row.pick {
    cursor: pointer;
    margin: 0 -12px;
    padding: 0 12px;
  }
  .srows .row.pick {
    margin: -8px -12px;
  }
  .row.pick.on {
    background: var(--paper-2);
  }
  .row.pick input {
    width: 22px;
    height: 22px;
    margin: 0;
    flex: none;
    accent-color: var(--ink);
  }
  .bar .btn[aria-pressed='true'] {
    background: var(--paper-2);
  }
  .selpad {
    height: 140px;
  }
  .selbar {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 30;
    background: var(--paper);
    border-top: 1.5px solid var(--line-strong);
    box-shadow: 0 -4px 14px var(--shadow);
    padding: 8px max(16px, calc((100vw - 800px) / 2)) calc(8px + env(safe-area-inset-bottom));
  }
  .selbar .undo {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
    margin: 0 0 6px;
    padding-bottom: 6px;
    border-bottom: 1px solid var(--line);
  }
  .selbar .undo span {
    flex: 1 1 160px;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .bacts {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .bacts b {
    margin-right: auto;
  }
  .mwrap {
    position: relative;
  }
  .mwrap .menu {
    position: absolute;
    right: 0;
    bottom: calc(100% + 6px);
    display: grid;
    min-width: 170px;
    padding: 4px;
    background: var(--paper);
    border: 1px solid var(--line);
    border-radius: 8px;
    box-shadow: 0 8px 24px var(--shadow);
  }
  .mwrap .menu button {
    min-height: var(--tap);
    padding: 8px 12px;
    border: 0;
    border-radius: 6px;
    background: none;
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .mwrap .menu button:hover {
    background: var(--paper-2);
  }
  /* v0.45.0 "Kleiderschrank 2": the offset line, the gap rows, the photos and the kit form. */
  .selpad.tall {
    height: 360px;
  }
  .kitf {
    margin: 0 0 8px;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--line);
  }
  .kh,
  .kacts {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
    margin: 0 0 6px;
  }
  .kh b {
    margin-right: auto;
  }
  .kfields {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 5.5em 5.5em;
    gap: 8px;
  }
  .kfields label {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .kfields .inp {
    width: 100%;
    min-width: 0;
    min-height: var(--tap);
  }
  .kerr {
    margin: 6px 0 0;
    color: var(--bad);
    font-size: var(--fs-small);
  }
  .kacts {
    margin: 8px 0 0;
  }
  @media (max-width: 479px) {
    .kfields {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    }
    .kfields .kname {
      grid-column: 1 / -1;
    }
  }
  @media (max-width: 719px) {
    .selbar {
      bottom: calc(76px + env(safe-area-inset-bottom));
      padding-bottom: 8px;
    }
    .toast {
      bottom: calc(76px + env(safe-area-inset-bottom));
    }
    .tc {
      font-size: var(--fs-tiny);
    }
  }
</style>
