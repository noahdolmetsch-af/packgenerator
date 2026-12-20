<script>
  import { powerRole } from '../power.js'; // Strombudget (Noah 19.10.2026 «2a»)
  import SpeakButton from '../ui/SpeakButton.svelte'; // «Diktat» (Noah 19.10.2026 «5a»)
  import InputBar from '../eingabe/InputBar.svelte'; // «Eingaben überall» (Noah 26.10.2026): voice note, file, tags, templates
  import InputsView from '../eingabe/InputsView.svelte';
  import { cleanInputs, tagsUsed } from '../eingabe/inputs.js';
  import { appendSpoken } from '../speak.js';
  import CameraButton from '../ui/CameraButton.svelte'; // P3b Teil 3: the camera wherever a photo is added
  import { closeKeep } from '../ui/keeptyped.js';
  import { tick, untrack } from 'svelte';
  import { backClose } from '../ui/backclose.js';
  import { db } from '../db.js';
  import { RIDES, RAIN_ITEM } from '../layers.js';
  import { choosable, CATEGORY, UNKNOWN_CATEGORY, BAGS, BAG, OWNERSHIP, formatWeight, itemWeight, itemDraft, itemRecord, parseGrams, isInventory } from '../gear.js';
  import { liveQuery } from 'dexie';
  import { SETS_KEY, allSets } from '../sets.js';
  import { TEMPLATES_KEY } from '../templates.js';
  import { assignmentOf, currentTrip } from './assign.js';
  import { localDay } from '../localday.js';
  import { autoKeep, leaveWindow } from '../drafts.js';
  import AssignDialog from './AssignDialog.svelte';
  import Seg from '../ui/Seg.svelte';
  import MergeSheet from './MergeSheet.svelte';
  import { undoBulk, deleteItems, deletePlan, archiveItems } from './bulk.js';
  import { askDelete, deleteWithUndo, saveFailed, once } from '../ui/ask.js'; // «Rückmeldungen» 19.10.2026
  import { t, tn, nameOf } from '../i18n.svelte.js';
  import { FIELD_HELP, weiter } from '../daumen.js'; // FE14, FE16
  import { DOMAINS, itemDomains, domainName, EVERYWHERE } from '../domains.js';
  import { isSupply, expiryState, daysUntil } from '../supplies.js'; // Paket H: supplies with an expiry date (answer 2b)
  import { CHARGE_CATEGORIES } from '../gear.js';
  import { suggestCategory, findOwned } from './fototeil.js'; // Klicktest Material 18.12.2026 (A3, Noah «1b»): the category of a new item is only suggested
  import { readItemPhoto, itemPhoto } from './fotolesen.js'; // Noah «1-5a» 20.12.2026 (V3): the photo is the first choice of «+ Teil»
  import { suggestValues, applySuggestion, adds } from './suggestvalues.js'; // Paket H #348: values while typing a new name
  import { SKI_GROUPS, SKI_GROUP, skiGroupOf } from '../ski.js';
  import { comesOf, setStandard, setPlace, clearOptional, blockKind } from './comes.js';
  import { inStandard, isWorn } from '../blocks2026.js';
  import { alsoBagOf, setAlsoBag } from '../backpacks.js';
  import { Warehouse, Zap, Wrench, Star } from '@lucide/svelte';
  import PowerFields from './PowerFields.svelte'; // Paket P1 «Packen und Strom»: L1, L4
  import { powerLine } from '../strom.js';
  import { Check, Plus, Camera, ScanLine, TriangleAlert, Info, Layers, Route, FileText, ChevronRight, MapPin, Package, CalendarClock, Scale, Sparkles, ArrowLeftRight, X, Undo2, Pencil, Ellipsis, Link2 } from '@lucide/svelte';
  import RenameSheet from '../ui/RenameSheet.svelte';
  import { offerRename, offerDone } from '../ui/rename.svelte.js';
  import { isClothing } from '../wardrobe.js';
  import { shrinkImage } from '../photo.js';
  import ItemLife from './ItemLife.svelte';
  import FavWhy from '../einzeln/FavWhy.svelte'; // Einzelidee 19: a short reason for a favourite
  import WishSolves from '../einzeln/WishSolves.svelte'; // Einzelidee 20: the trouble a wish solves
  import ItemViews from '../einzeln/ItemViews.svelte'; // Einzelidee 22: own views of Material
  import TypoZeile from '../typo/TypoZeile.svelte';
  import { fullOf } from '../einzeln/material.js'; // Einzelidee 24: empty weight and content apart
  import { materialStats, tripLog, usageOf, lighterAlts, ALT_DISMISSED_KEY, dismissValue, linkPatch, suggestWhy } from './material.js';
  import { inSmallAid, AID_KEY } from '../firstaid.js';
  import { linkedOf, withAdded, withRemoved } from '../pack/dazufeld.js'; // «Dazu nötig» (Noah 23.11.2026 «G1»)
  import { reachChoice, withReach } from '../pack/griffeld.js'; // «Griffbereit» (Noah 23.11.2026 «G3»)
  import { summaryLine, blockNames, ruleNames, placeName, lifeLine, lastFold, keepFold, nextFold, blockLabel } from './detail.js';

  /**
   * item: the item to show, or null for "Add item".
   * readOnly: on the phone the inventory is for looking things up and weighing only,
   * so there the dialog shows the details plus a weight field (and, v0.45.1, "Merge with …").
   */
  // onkept (v0.35.0): called with the new item when the window closes without "Save" after it was
  // saved while typing (Pack puts it on the trip, a template takes it, like after "Save").
  import Woanders from '../sk/Woanders.svelte'; // SK X1, X7, X13
  import { slotOf, ifixitUrl } from '../sk/links.js';
  import { own } from '../ownlive.svelte.js';
  import '../ui/daumen.css'; // FE1: Save stays at the bottom edge of the window on a phone
  import Field from '../ui/Field.svelte'; // Einheitliche Formulare (Noah 19.10.2026 «teil bearbeiten jetzt»)
  import DrawOn from '../draw/DrawOn.svelte'; // Paket NE 1146: draw on the photo
  import RepairList from './RepairList.svelte'; // Paket A, UC-020-I1: repair instead of sorting out
  import WishTrial from './WishTrial.svelte'; // Paket A, UC-007-I3: borrow before buying
  import { openRepairs, trialState } from '../stand/stand.js';
  import { checkAll } from '../ui/formchecks.js';
  let { item, items: allItems, readOnly = false, preset = {}, onsaved = null, onkept = null, onnext = null, onclose } = $props();

  // svelte-ignore state_referenced_locally
  const isNew = !item;
  /*
   * v0.35.0 (AP29, Noah 4b + 5a): nothing typed is lost. A new item is saved as soon as it has a
   * name (autoId) and every further field updates it; closing keeps it. "Discard" takes it back
   * (it was made in this window, nothing points to it yet). Until the window closes its ID follows
   * the category (the next free number of that category), as "Save" would give it.
   */
  let autoId = $state(null);
  let ended = false;
  const items = $derived(allItems.filter((i) => i.id !== autoId));
  // An existing item: a copy to edit; nothing is saved until "Save".
  // svelte-ignore state_referenced_locally
  let draft = $state(itemDraft(item, preset));
  // Paket H #348: a new item gets suggested values from your own similar gear or a typical device
  let sugOff = $state('');
  const sug = $derived(isNew && !readOnly ? suggestValues(draft.name, items, draft.id) : null);
  const sugShown = $derived(sug && sugOff !== draft.name.trim() && adds($state.snapshot(draft), sug.values) ? sug : null);
  function useSug() {
    Object.assign(draft, applySuggestion($state.snapshot(draft), sug.values));
    sugOff = draft.name.trim();
  }
  // Noah «1b» 18.12.2026 (Klicktest Material A3): a new item needs only a name. The category is suggested from the name and
  // preselected until the person picks one; with no suggestion it stays empty and the item shows under «Ohne Kategorie».
  let catTouched = $state(false);
  let catAuto = $state('');
  $effect(() => {
    if (!isNew || readOnly || catTouched) return;
    const name = draft.name;
    const cur = untrack(() => draft.category);
    if (cur && cur !== catAuto) return; // a category from a preset (Copy) stays
    const brand = draft.brand; // a brand read from the photo points to your other items of that brand
    const found = suggestCategory({ name, brand }, untrack(() => items))?.category ?? '';
    if (found !== cur) draft.category = found;
    catAuto = found;
  });
  let error = $state('');
  let dialog;
  // v0.23.0 (AP09): the category can change; the ID never does, so every link to the item stays.
  const moved = $derived(!isNew && draft.category !== item.category);
  // A new item is never "Gone"; an existing one keeps every status.
  const statuses = $derived(Object.entries(OWNERSHIP).filter(([k]) => !isNew || k !== 'gone'));
  // v0.40.0: the three usual ones as a segment, the rest under "Other status".
  const MAIN_STATUS = ['owned', 'wishlist', 'gone'];
  const statusSeg = $derived(statuses.filter(([k]) => MAIN_STATUS.includes(k)).map(([k, v]) => ({ key: k, name: t(v) })));
  const statusMore = $derived(statuses.map(([k]) => k).filter((k) => !MAIN_STATUS.includes(k)));

  $effect(() => {
    dialog.showModal();
  });

  // v0.26.0 (Noah 2a, 9a): every building block (built-in and own); templates and the current trip
  // fold away under "In templates" (v0.32.0), where "Assign …" changes them.
  const setsQ = liveQuery(() => db.settings.get(SETS_KEY));
  const tplQ = liveQuery(() => db.settings.get(TEMPLATES_KEY));
  const tripsQ = liveQuery(() => db.trips.toArray());
  const liveQ = liveQuery(() => (item ? db.items.get(item.id) : null));
  // v0.47.2 «Material-Ansichten»: what the trips and their debriefs say about this item (ItemLife).
  const debriefsQ = liveQuery(() => db.debriefs.toArray());
  const today = localDay();
  const life = $derived(item && $tripsQ && $debriefsQ ? { stats: materialStats([item], $tripsQ, $debriefsQ, today), log: tripLog($tripsQ, $debriefsQ) } : null);
  // v0.32.0 (finding 5): the blocks you add by hand first (Light, your own), then the ones of the night.
  const blocks = $derived(allSets($setsQ?.value).sort((a, b) => (blockKind(a.key) === 'night') - (blockKind(b.key) === 'night')));
  const chosenTrip = (() => {
    try {
      return localStorage.getItem('pack.currentTrip');
    } catch {
      return null;
    }
  })();
  // v0.32.0 (finding 5, stage 1): where the item is besides its building blocks: templates and the trip.
  const where = $derived.by(() => {
    if (!item) return { templates: [], trip: null };
    const trip = currentTrip($tripsQ ?? [], chosenTrip, localDay());
    const a = assignmentOf($liveQ ?? item, $tplQ?.value ?? [], trip);
    return { templates: a.templates, trip: a.trip ? trip : null };
  });
  // v0.32.0 (finding 5, stage 1): "Where it goes" and "Comes along · Building blocks". v0.33.0: the
  // buttons write the new fields (sets 'standard', leaveHome) and the old ones in step (comes.js).
  const comes = $derived(comesOf(draft));
  const inBlock = (key) => !!draft.sets?.includes(key);
  const toggleBlock = (key) => (draft.sets = inBlock(key) ? draft.sets.filter((x) => x !== key) : [...(draft.sets ?? []), key]);
  const bagChoices = $derived(BAGS.filter((b) => b.key !== 'body' || draft.defaultBag === 'body'));
  /*
   * Noah «1-5a» 20.12.2026 (V3, docs/decisions/teil-fenster-wichtiges-zuerst.md): the window shows the important fields at
   * once, the same for a new and an existing item: photo and name, category and weight, «Wo es hinkommt» and «Kommt mit
   * auf». The rest waits in two rows: «Auf Tour» (only to read) and «Mehr Angaben» (the rows from before, one tap further).
   */
  const BODY = '@body';
  function pickWhere(v) {
    if (v === BODY) return Object.assign(draft, setPlace(draft, 'body'));
    Object.assign(draft, setPlace(draft, 'bag'));
    draft.defaultBag = v;
  }
  // «Kommt mit auf»: every trip (Standard), one building block, or only when added by hand. Several blocks stay as
  // they are until one is chosen here; the row «Bausteine» under «Mehr Angaben» sets several.
  const blockKeys = $derived(blocks.map((b) => b.key));
  const myBlocks = $derived(blocks.filter((b) => inBlock(b.key)));
  const comesVal = $derived(comes.standard ? 'standard' : myBlocks.length === 1 ? myBlocks[0].key : myBlocks.length ? '@multi' : '@hand');
  function pickComes(v) {
    if (v === 'standard') return Object.assign(draft, setStandard(draft, true));
    Object.assign(draft, setStandard(draft, false));
    const others = (draft.sets ?? []).filter((k) => !blockKeys.includes(k));
    draft.sets = v === '@hand' ? others : [...others, v];
  }
  const layerCount = $derived(['ride', 'coldBelow', 'rain', 'perHours', 'maxQty', 'replaces', 'altFor', 'waterL'].filter((k) => String(draft[k] ?? '').trim() !== '').length);
  // «Dazu nötig»: the things that belong with this one (they show as missing on a list that has this item and not them)
  const withList = $derived(linkedOf(draft).map((id) => items.find((i) => i.id === id)).filter(Boolean));
  const withChoices = $derived(items.filter((i) => isInventory(i) && i.id !== draft.id && !linkedOf(draft).includes(i.id)).sort((a, b) => nameOf(a).localeCompare(nameOf(b))));
  // Paket H: «Zu Hause und Vorrat»: where it is (#372), expiry and stock (answer 2b), battery (#346)
  const charges = $derived(CHARGE_CATEGORIES.includes(draft.category));
  const storeLine = $derived.by(() => {
    const parts = [];
    if (String(draft.homeSpot ?? '').trim()) parts.push(String(draft.homeSpot).trim());
    const ex = /^\d{4}-\d{2}-\d{2}$/.test(draft.expires ?? '') ? draft.expires : null;
    if (ex) {
      const st = expiryState({ expires: ex });
      const d = daysUntil(ex);
      parts.push(st === 'expired' ? t('expired') : st === 'soon' ? tn(d, 'expires in {n} day', 'expires in {n} days') : t('until {date}', { date: ex }));
    }
    if (String(draft.stock ?? '').trim() !== '') parts.push(t('{n} at home', { n: draft.stock }));
    return parts.join(' · ') || (isSupply(draft) ? t('supply, nothing set') : t('not set'));
  });
  const detailLine = $derived([draft.brand, draft.model].filter((x) => String(x ?? '').trim()).join(' · '));

  /*
   * v0.63.0 «Material-Detail ruhig» (Noah 1a): at the top only the name, the weight with its status
   * and one line on how it comes along; every other part folds away as a row with a short summary,
   * one row open at a time. The row opened last stays open for the session (detail.js). Building
   * blocks start folded like the rest. Every field is still here, only one tap further.
   */
  let openFold = $state(lastFold('item'));
  // «Mehr Angaben» starts closed every time, so the window opens calm; a row inside it keeps its last state
  let extraOpen = $state(false);
  function onFold(key, open) {
    const next = nextFold(openFold, key, open);
    if (next === openFold) return;
    openFold = next;
    keepFold('item', next);
  }
  // Tippfehler-Frage (Noah 22.11.2026 «1-5 a»): the weight is compared with the weights of the same category; the quiet line shows after the field is left
  let gLeft = $state(false);
  const ownG = $derived(items.filter((x) => x.id !== item?.id && x.category === draft.category && typeof x.weightG === 'number').map((x) => x.weightG));
  const gramsNow = $derived(String(draft.grams ?? '').trim());
  // The weight as typed (an unreadable entry keeps the saved one), for the line and the suggestions.
  const gramsG = $derived(gramsNow === '' ? null : (parseGrams(gramsNow) ?? item?.weightG ?? null));
  const ruleLine = $derived(ruleNames(draft).join(' · ') || (layerCount ? tn(layerCount, '{n} rule', '{n} rules') : t('not set')));
  const dismissedQ = liveQuery(() => db.settings.get(ALT_DISMISSED_KEY));
  /*
   * v0.72.0 «Feinschliff» (Noah 1a): ONE line under the name: weight, how it comes along, the place
   * and (after a reviewed trip) how often it was along and used. The weight field moved into the
   * first row «Weight».
   */
  const usage = $derived(life && item ? usageOf(life.stats, item.id) : null);
  const summary = $derived(isNew ? '' : summaryLine({ ...draft, weightG: gramsG }, blocks, usage));
  const lifeSum = $derived(usage ? lifeLine(usage) : '');

  /*
   * v0.72.0 (Noah 2a): the lighter alternative right in the row «Weight»: bars (the suggestion
   * against this item), a card per suggestion with one sentence why, «Remember as alternative»
   * (links them, material.js linkPatch) and «Doesn't fit» (hidden for this item, with Undo). The app
   * chooses nothing. ItemLife leaves its weight part out in this window, so nothing shows twice.
   */
  const wItem = $derived(item ? { ...($liveQ ?? item), weightG: gramsG } : null);
  const lighter = $derived(wItem ? lighterAlts(wItem, allItems, $dismissedQ?.value?.[item.id] ?? []) : []);
  const suggested = $derived(lighter.filter((a) => a.auto));
  const linkedLight = $derived(lighter.find((a) => a.manual) ?? null);
  const wBars = $derived.by(() => {
    if (!wItem || wItem.weightG == null || !lighter.length) return [];
    const mine = wItem.weightG * (Number(wItem.qty) || 1);
    const rows = [...lighter.map((a) => ({ item: a.item, g: a.g, me: false, auto: !!a.auto })), { item: wItem, g: mine, me: true }].sort((a, b) => a.g - b.g);
    const max = Math.max(...rows.map((r) => r.g), 1);
    return rows.map((r) => ({ ...r, pct: Math.max(4, Math.round((r.g / max) * 100)) }));
  });
  let altNote = $state(null); // { text, undo } after «Doesn't fit» or «Remember as alternative»
  async function dismissAlt(a) {
    const rec = await db.settings.get(ALT_DISMISSED_KEY);
    await db.settings.put({ key: ALT_DISMISSED_KEY, value: dismissValue(rec?.value, item.id, a.item.id, true) });
    altNote = {
      text: t('"{name}" hidden', { name: nameOf(a.item) }),
      undo: async () => {
        const now = await db.settings.get(ALT_DISMISSED_KEY);
        await db.settings.put({ key: ALT_DISMISSED_KEY, value: dismissValue(now?.value, item.id, a.item.id, false) });
      },
    };
  }
  async function linkAlt(a) {
    const patch = linkPatch($liveQ ?? item, a.item);
    if (!patch) return;
    const before = patch.id === item.id ? (draft.altFor ?? '') : (a.item.altFor ?? '');
    const write = async (altFor) => {
      if (patch.id === item.id) draft.altFor = altFor;
      await db.items.update(patch.id, { altFor: altFor || null, updatedAt: new Date().toISOString() });
    };
    await write(patch.altFor);
    altNote = { text: t('"{name}" remembered as an alternative', { name: nameOf(a.item) }), undo: () => write(before) };
  }
  async function undoAlt() {
    const n = altNote;
    altNote = null;
    await n?.undo?.();
  }
  const whyText = () => (suggestWhy(wItem) === 'zone' ? t('Same category and same layer ({zone}), already weighed. The app chooses nothing.', { zone: [wItem.zone, wItem.layer].filter(Boolean).join(', ') }) : t('Same category, already weighed. The app chooses nothing.'));
  // the short values of the rows «Lighter alternatives» and «Within reach» under «Mehr Angaben»
  const altLine = $derived(suggested.length ? '' : linkedLight ? nameOf(linkedLight.item) : gramsG == null ? t('not weighed') : t('none|alternatives'));
  const REACH_NAME = { auto: 'Automatic: food and rain gear', yes: 'Within reach|reach', no: 'Never suggest a place' };
  const reachLine = $derived(t(REACH_NAME[reachChoice(draft)] ?? REACH_NAME.auto));

  /* v0.72.0 (Noah 5a): a first aid item is part of the small set (day trips) or only of the full one. */
  const isAid = $derived(!!draft.sets?.includes(AID_KEY));
  const aidSmall = $derived(inSmallAid(draft));
  // v0.37.0 (Noah 4a): clothing that is also a worn bag (a vest with pockets). The switch makes a bag
  // record on Back (backpacks.js); the item stays here as clothing. Saved with "Save".
  const bagsQ = liveQuery(() => db.containers.toArray());
  const alsoBag = $derived(item && $bagsQ ? alsoBagOf(item.id, $bagsQ) : null);
  let alsoTouched = $state(false);
  let alsoOn = $state(false);
  let alsoL = $state('');
  $effect(() => {
    if (alsoTouched || !$bagsQ) return;
    alsoOn = !!alsoBag;
    alsoL = alsoBag?.volumeL ?? '';
  });
  const canBeBag = $derived(!isNew && !readOnly && draft.category !== 'bags');
  let assigning = $state(false);
  // What "Assign …" wrote (building blocks, default bag) comes into the open form, so "Save" keeps it.
  async function assigned() {
    assigning = false;
    const live = await db.items.get(item.id);
    if (live) Object.assign(draft, { sets: [...(live.sets ?? [])], defaultBag: live.defaultBag });
  }

  /*
   * Einheitliche Formulare (Noah 19.10.2026 «2a 3a 4b»): every field is checked at once when «Save» is
   * pressed; each message stands at its field, a line above the buttons counts them, a folded row with a
   * wrong field opens and the cursor goes to the first one. From then on a message leaves once it is right.
   */
  let errors = $state({});
  let tried = $state(false);
  const checkItem = () =>
    checkAll(
      {
        name: [draft.name, { field: t('a name|field'), example: t('Rain jacket'), required: true }],
        ...(!isNew && !CATEGORY[draft.category] && draft.category !== item?.category ? { category: [null, { field: t('a category|field'), example: t('On-bike clothing'), kind: 'choice', required: true }] } : {}),
        grams: [draft.grams, { field: t('Weight'), example: '320', kind: 'int', min: 1, max: 30000 }],
        qty: [draft.qty, { field: t('Quantity'), example: '2', kind: 'int', min: 1, max: 999, required: true }],
        coldBelow: [draft.coldBelow, { field: t('Colder than'), example: '10', kind: 'number', min: -40, max: 40 }],
        perHours: [draft.perHours, { field: t('Riding hours'), example: '3', kind: 'number', min: 0.5, max: 48 }],
        maxQty: [draft.maxQty, { field: t('At most'), example: '2', kind: 'int', min: 1, max: 99 }],
        waterL: [draft.waterL, { field: t('Water'), example: '0.75', kind: 'number', min: 0.1, max: 20 }],
        stock: [draft.stock, { field: t('At home now'), example: '4', kind: 'int', min: 0, max: 9999 }],
        minStock: [draft.minStock, { field: t('Buy again below'), example: '2', kind: 'int', min: 0, max: 9999 }],
        runH: [draft.runH, { field: t('Battery lasts (h)'), example: '12', kind: 'number', min: 0.1, max: 2000 }],
        chargeH: [draft.chargeH, { field: t('Charging takes (h)'), example: '3', kind: 'number', min: 0.1, max: 200 }],
        mah: [draft.mah, { field: t('Battery (mAh)'), example: '10000', kind: 'int', min: 10, max: 100000 }],
        ports: [draft.ports, { field: t('Sockets'), example: '3', kind: 'int', min: 1, max: 12 }],
        fillG: [draft.fillG, { field: t('Content when full'), example: '750', kind: 'int', min: 1, max: 30000 }],
        ...(alsoTouched && alsoOn ? { litres: [alsoL, { field: t('Litres'), example: '12', kind: 'number', min: 0.1, max: 100 }] } : {}),
      },
      t,
    );
  $effect(() => {
    if (tried) errors = checkItem();
  });
  const errorCount = $derived(Object.keys(errors).length);
  async function showErrors() {
    await tick();
    const el = dialog?.querySelector('[aria-invalid="true"]');
    if (!el) return;
    // open the folded rows around it (the row «More details» of a new item, the row of the field)
    for (let d = el.closest('details'); d; d = d.parentElement?.closest('details')) d.open = true;
    await tick();
    el.focus();
    el.scrollIntoView?.({ block: 'center' });
  }

  /*
   * «Rückmeldungen» (Noah 19.10.2026 «2a»): every way out says what happened. «Save», ✕, back and Escape
   * after a change: «Changes to "…" saved.»; a new item: «"…" saved, under {cat}.». A second tap while
   * it saves does nothing (once); a failed save keeps the window and what was typed, with one line why.
   */
  // E2-002: a new item closed with a name only has no category yet; it shows under «Ohne Kategorie» (before: «unter .»)
  const catName = (c) => (c ? t(CATEGORY[c]?.name ?? '') || c : t(UNKNOWN_CATEGORY.name));
  // «Speichern, nächstes Teil» (from «Teil per Foto»): saves and opens a fresh window for the next item
  let nextAfter = false;
  const save = once(async (event) => {
    event.preventDefault();
    const next = nextAfter;
    nextAfter = false;
    error = '';
    tried = true;
    errors = checkItem();
    if (Object.keys(errors).length) return showErrors();
    let weightG = null;
    if (String(draft.grams).trim() !== '') weightG = parseGrams(draft.grams);
    // v0.23.0 (AP09): the record is built in gear.js (itemRecord), tested there; the ID never changes.
    const record = itemRecord($state.snapshot(draft), { item, items, weightG });
    let litres = null;
    if (alsoTouched && alsoOn && String(alsoL).trim() !== '') litres = Number(String(alsoL).replace(',', '.'));
    const changed = isNew || JSON.stringify($state.snapshot(draft)) !== (shownAs ?? startText) || alsoTouched;
    clearTimeout(autoTimer);
    await autoBusy;
    try {
      if (autoId && autoId !== record.id) await db.items.delete(autoId);
      await db.items.put(record);
      if (alsoTouched && canBeBag && (alsoOn || alsoBag)) await setAlsoBag(db, record, alsoOn, litres);
    } catch (err) {
      return (error = saveFailed(err));
    }
    ended = true;
    await onsaved?.(record);
    if (isNew && !onsaved) offerDone(t('"{name}" saved, under {cat}.', { name: nameOf(record), cat: catName(record.category) }));
    else if (!isNew && changed) offerDone(t('Changes to "{name}" saved.', { name: nameOf(record) }));
    if (next) onnext?.(record);
    dialog.close();
  });

  /* ---------- v0.35.0 (AP29): a new item is saved while it is typed ---------- */
  let autoTimer;
  let autoBusy = Promise.resolve();
  let kept = null; // the last record saved this way
  function autoSave() {
    autoBusy = autoBusy.then(async () => {
      if (readOnly || !autoKeep({ isNew, ended, name: draft.name })) return;
      const grams = String(draft.grams ?? '').trim();
      const record = itemRecord($state.snapshot(draft), { item: null, items, weightG: grams ? parseGrams(grams) : null });
      if (autoId && autoId !== record.id) await db.items.delete(autoId);
      await db.items.put(record);
      autoId = record.id;
      kept = record;
    });
    return autoBusy;
  }
  // svelte-ignore state_referenced_locally
  const startText = JSON.stringify(draft); // as the window opened (a name from the search counts only once changed)
  $effect(() => {
    if (!isNew || readOnly) return;
    const now = JSON.stringify(draft); // every field of the new item
    if (!autoKeep({ isNew, name: draft.name, changed: now !== startText || !!autoId })) return;
    clearTimeout(autoTimer);
    autoTimer = setTimeout(autoSave, 300);
    return () => clearTimeout(autoTimer);
  });
  async function closed() {
    const typed = autoKeep({ isNew, ended, name: draft.name, changed: JSON.stringify($state.snapshot(draft)) !== startText });
    if (!readOnly && !ended && leaveWindow('close', { made: !!autoId, typed }) === 'keep') {
      clearTimeout(autoTimer);
      await autoSave();
      ended = true;
      if (kept) await onkept?.(kept);
      if (kept && !onkept) offerDone(t('"{name}" is saved. You find it under {cat}.', { name: nameOf(kept), cat: catName(kept.category) }));
    }
    onclose?.();
  }
  /* ---------- v0.72.0 «Feinschliff» (Umbenennen 1a + 3a): the pencil opens the one rename sheet ---------- */
  // Also on the phone (the read-only card): a name is tidying up, like merging. Saved at once with Undo;
  // a built-in German name (nameDe) gives way to the new one.
  let renaming = $state(false);
  // svelte-ignore state_referenced_locally
  let shownName = $state(nameOf(item));
  async function rename(name) {
    const live = await db.items.get(item.id);
    if (!live) return;
    const old = { name: live.name, nameDe: live.nameDe };
    await db.items.update(item.id, { name, nameDe: undefined, updatedAt: new Date().toISOString() });
    draft.name = name;
    delete draft.nameDe;
    shownName = name;
    offerRename(name, async () => {
      await db.items.update(item.id, { name: old.name, nameDe: old.nameDe });
      if (dialog?.open) {
        draft.name = old.name;
        if (old.nameDe) draft.nameDe = old.nameDe;
        shownName = nameOf({ ...old });
      }
    });
  }
  // v0.72.0 (Umbenennen 2a): Android back and Escape keep what was changed in an existing item, like «Save»
  // (a new item keeps itself already while it is typed, see closed()).
  // Compared with the form as it stands after the first render: bound fields fill in their defaults
  // then (a checkbox writes favorite: false), which is not a change by the person.
  let shownAs = null;
  $effect(() => {
    tick().then(() => (shownAs ??= JSON.stringify($state.snapshot(draft))));
  });
  const keepOnBack = () => (isNew || mergedInto || !draft.name.trim() || JSON.stringify($state.snapshot(draft)) === (shownAs ?? startText) ? dialog.close() : save({ preventDefault() {} }));

  // «Discard» (Noah 19.10.2026 «3a»): goes at once, with 8 s «Undo»: a new item made here comes back,
  // the changes of an existing item are put back on it.
  async function discard() {
    ended = true;
    clearTimeout(autoTimer);
    await autoBusy;
    if (autoId) {
      const made = kept ?? (await db.items.get(autoId));
      await db.items.delete(autoId);
      if (made) offerDone(t('"{name}" discarded.', { name: nameOf(made) }), async () => {
        await db.items.put(made);
        await onkept?.(made);
      });
    } else if (!isNew && JSON.stringify($state.snapshot(draft)) !== (shownAs ?? startText) && draft.name.trim()) {
      const grams = String(draft.grams ?? '').trim();
      const weightG = grams ? parseGrams(grams) : null;
      const changedRec = grams && weightG == null ? null : itemRecord($state.snapshot(draft), { item, items, weightG });
      offerDone(t('Changes to "{name}" discarded.', { name: nameOf(item) }), changedRec ? () => db.items.put(changedRec) : null);
    }
    dialog.close();
  }

  /* ---------- v0.37.1 "Zusammenlegen mit …": a double goes into its counterpart ---------- */
  let mergeOpen = $state(false);
  let mergedInto = $state.raw(null); // { snap, names } after a merge: the form gives way to "Merged · Undo"
  // v0.45.1 (G014a): on the phone too (read-only card): merging a double is tidying up, not editing.
  const canMerge = $derived(!isNew && item?.ownership !== 'gone');
  const mergedDone = (snap, targets) => (mergedInto = { snap, names: targets.map((x) => nameOf(x)).join(', ') });
  async function unmerge() {
    if (!mergedInto) return;
    await undoBulk(db, mergedInto.snap);
    mergedInto = null;
    dialog.close();
  }

  /* ---------- v0.45.0 (Noah, decision 6): an optional photo of a piece of clothing ---------- */
  // Shrunk on the device (photo.js: JPEG, longest side 1400 px) and kept on the item (item.photo,
  // like bike.photo); saved with "Save", removable. Shown small in the wardrobe.
  const clothing = $derived(isClothing(draft));
  const trialSum = $derived.by(() => {
    const st = trialState($liveQ ?? item, today);
    if (!st) return t('not tried');
    if (st.verdict) return st.verdict === 'buy' ? t('worth buying') : t('not needed|trial');
    return st.over ? t('test over: decide') : t('borrowed');
  });
  const repairSum = $derived.by(() => {
    const n = openRepairs($liveQ ?? item).length;
    return n ? tn(n, '{n} open job', '{n} open jobs') : t('nothing to do');
  });
  let reading = $state(false);
  let photoErr = $state('');
  // Noah «1-5a» 20.12.2026 (V3): every item can have its photo (clothing keeps the bigger one it had); a new item is
  // read on the device like «Teil per Foto» before (fotolesen.js), and the reading fills only fields that are empty.
  let photoRead = $state(null); // { step: 'code' | 'text' | '', found: [labels], textRead, printedG }
  let photoRun = 0;
  async function pickPhoto(event) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;
    reading = true;
    photoErr = '';
    try {
      draft.photo = clothing ? await shrinkImage(file) : await itemPhoto(file);
    } catch (err) {
      photoErr = err.message;
      return;
    } finally {
      reading = false;
    }
    if (isNew && !readOnly) await readPhoto(file);
  }
  async function readPhoto(file) {
    const my = ++photoRun;
    photoRead = { step: 'start', found: [], textRead: true, printedG: null }; // «reading …» until the reader says what it does
    const r = await readItemPhoto(file, untrack(() => items), { onstep: (step) => my === photoRun && (photoRead.step = step) });
    if (my !== photoRun) return;
    const found = [];
    const fill = (key, value, label) => {
      if (value == null || value === '' || String(draft[key] ?? '').trim()) return;
      draft[key] = value;
      if (label) found.push(label);
    };
    fill('barcode', r.code, t('bar code'));
    fill('brand', r.brand, t('brand'));
    fill('model', r.model, t('model'));
    fill('artNo', r.artNo, t('item number'));
    fill('mah', r.mah, t('battery'));
    fill('name', r.name, '');
    draft.sources = 'photo';
    photoRead = { step: '', found, textRead: r.textRead, printedG: r.weightG };
  }
  // «Teil per Foto»: a thing you may own already (same bar code, brand and model, or brand and name)
  const owned = $derived(isNew && draft.photo ? findOwned({ code: draft.barcode, brand: draft.brand, model: draft.model, name: draft.name }, items) : []);

  /*
   * «Rückmeldungen» (Noah 19.10.2026 «1a»): the app's own question, then 8 s «Undo». An item still on
   * trips or in templates offers «Archive» first; «Delete» takes it off them too (deleteItems, like
   * the list), so no trip keeps an empty line.
   */
  const remove = once(async () => {
    const name = nameOf(item);
    const plan = await deletePlan(db, [item.id]);
    const trips = ($tripsQ ?? []).filter((x) => (x.entries ?? []).some((e) => e.itemId === item.id)).length;
    const tpls = where.templates.length;
    const used = plan.used.length > 0 || trips > 0;
    const answer = await askDelete({
      title: t('Delete "{name}"?', { name }),
      text: used
        ? t('It is {where} and goes from there too. To keep it but not use it any more: Archive. Then it stays in the look back.', { where: [trips ? tn(trips, 'on {n} trip', 'on {n} trips') : '', tpls ? tn(tpls, 'in {n} template', 'in {n} templates') : ''].filter(Boolean).join(t(' and ')) || t('in use') })
        : t('It is on no trip and in no template. You can bring it back for 8 seconds afterwards.'),
      archive: used && item.ownership !== 'gone' ? t('Archive') : '',
    });
    if (answer === 'archive') {
      try {
        const { snap } = await archiveItems(db, [item.id]);
        offerDone(t('"{name}" archived. It stays in the look back.', { name }), () => undoBulk(db, snap));
      } catch (err) {
        return (error = saveFailed(err));
      }
      ended = true;
      return dialog.close();
    }
    if (answer !== 'delete') return;
    const ok = await deleteWithUndo({ run: () => deleteItems(db, [item.id]), undo: (snap) => undoBulk(db, snap), text: t('"{name}" deleted.', { name }), name });
    if (!ok) return;
    ended = true;
    dialog.close();
  });
</script>

<!-- Noah «1-5a» 20.12.2026 (V3): the photo is the first field of every item, beside the name. A tap takes or chooses one
     (a phone offers camera and gallery); the bigger view, drawing on it and removing it are in «Mehr Angaben». -->
{#snippet photoTile()}
  <label class="ptile" class:has={!!draft.photo} title={draft.photo ? t('Other photo') : t('Take or choose a photo')} data-item-photo>
    {#if draft.photo}<img src={draft.photo} alt={t('Photo of {name}', { name: draft.name || t('the item') })} />
    {:else}<Camera size={20} aria-hidden="true" /><span>{reading ? t('Reading…') : t('Photo|tile')}</span>{/if}
    <input type="file" accept="image/*" onchange={pickPhoto} disabled={reading} aria-label={draft.photo ? t('Other photo') : t('Take or choose a photo')} data-item-photo-file />
  </label>
{/snippet}

{#snippet photoRow()}
  {#if draft.photo}
    <div class="wide iphoto">
      <img src={draft.photo} alt={t('Photo of {name}', { name: draft.name })} />
      <span class="pacts">
        <CameraButton onchange={pickPhoto} disabled={reading} />
        <label class="btn sm">{reading ? t('Reading…') : t('Other photo')}<input type="file" accept="image/*" onchange={pickPhoto} hidden /></label>
        <DrawOn src={draft.photo} list={[draft.photo]} inks={draft.inks} onsave={({ list, inks }) => ((draft.photo = list[0]), (draft.inks = inks))} data-item-draw />
        <button type="button" class="btn sm" onclick={() => ((draft.photo = null), (draft.inks = undefined))}>{t('Remove photo')}</button>
      </span>
    </div>
  {/if}
{/snippet}

<!-- what the photo said (a new item): reading, what was read, or why nothing; a thing you may own already -->
{#snippet photoLines()}
  {#if photoErr}<p class="pline err" role="alert">{photoErr}</p>{/if}
  {#if photoRead}
    <p class="pline" aria-live="polite" data-foto-read={photoRead.step ? null : ''}>
      {#if photoRead.step === 'code'}<ScanLine size={16} aria-hidden="true" />{t('Looking for a bar code …')}
      {:else if photoRead.step}{t('Reading the printing … the first time this takes a moment.')}
      {:else if photoRead.found.length}{t('Read from the photo: {list}. Check it and change what is wrong.', { list: photoRead.found.join(', ') })}
      {:else}{photoRead.textRead ? t('Nothing could be read from the photo. Type what you know.') : t('The printing could not be read now (no connection the first time). Type what you know.')}{/if}
    </p>
    {#if photoRead.printedG}<p class="pline">{t('The printing says about {g} g. Weighing is more exact: do that later in «Weigh items».', { g: photoRead.printedG })}</p>{/if}
  {/if}
  {#if owned.length}
    <p class="pline dup" role="status" data-foto-dup>
      <TriangleAlert size={16} aria-hidden="true" />
      <span>{t('You may own this already:')} {#each owned as o, n (o.item.id)}{n ? ', ' : ''}<a href={`#/gear?item=${encodeURIComponent(o.item.id)}`} onclick={() => dialog.close()}>{nameOf(o.item)}</a>{/each}</span>
    </p>
  {/if}
{/snippet}

{#snippet movedNote()}
  <p class="wide moved" role="status">{t('New category: {cat}. The ID {id} stays the same, so trips, templates, bags and favourites keep this item.', { cat: t(CATEGORY[draft.category]?.name ?? draft.category), id: draft.id })}</p>
{/snippet}

<!-- v0.63.0 (Noah 1a): one row that folds away; only one is open at a time (onFold). -->
{#snippet fold(key, Icon, title, value, body, badge = '')}
  <details class="fold" data-fold={key} open={openFold === key} ontoggle={(e) => onFold(key, e.currentTarget.open)}>
    <!-- v0.102.0 Design-Refresh P3 (M2): flat rows, a title and its short value, the icon gives way -->
    <summary><span class="ft">{title}</span>{#if badge}<span class="fbadge">{badge}</span>{/if}<span class="fv">{value}</span><ChevronRight class="chev" size={18} aria-hidden="true" /></summary>
    <div class="fbody">{@render body()}</div>
  </details>
{/snippet}

<!-- v0.72.0 (Noah 1a, 2a): the row with the lighter alternatives. Noah «1-5a» 20.12.2026 (V3): the weight field itself
     moved to the top of the window; here stay the content when full and the lighter alternatives. -->
{#snippet weightBody()}
  <!-- Einzelidee 24 «Leergewicht und Füllung»: the weight above is empty; what goes in (water, gas, food) apart -->
  <Field id="it-fill" label={t('Content when full (g)')} optional help={t('For a bottle, gas cartridge or food box: weigh it empty above, the content here. A trip shows the content on its own line.')} example={t('e.g. {x}', { x: '750' })} error={errors.fillG}>
    {#snippet children(f)}<span class="wfield"><input class="inp num" type="text" inputmode="numeric" {...f.attrs} bind:value={draft.fillG} placeholder={t('nothing goes in')} />{#if Number(draft.fillG) > 0 && Number(draft.grams) > 0}<span class="wst" data-full-weight>{t('full {g} g', { g: fullOf({ weightG: Number(draft.grams), fillG: Number(draft.fillG) }) })}</span>{/if}</span>{/snippet}
  </Field>
  {#if wBars.length}
    <ul class="bars" aria-label={t('Weight compared')}>
      {#each wBars as b (b.item.id)}
        <li class:me={b.me}><span class="bn">{nameOf(b.item)}<small>{b.me ? t('this one') : b.auto ? t('Suggestion') : t('linked by you')}</small></span><span class="track"><i style:width="{b.pct}%"></i></span><span class="num bg">{formatWeight(b.g)}</span></li>
      {/each}
    </ul>
  {/if}
  {#if linkedLight}<p class="altl"><ArrowLeftRight size={16} aria-hidden="true" /><span>{t('Lightest alternative: {name}, {g} g less', { name: nameOf(linkedLight.item), g: -linkedLight.diffG })} <small>· {t('linked by you')}</small></span></p>{/if}
  {#each suggested as a (a.item.id)}
    <div class="scard" role="group" aria-label={t('Suggestion: {name}', { name: nameOf(a.item) })}>
      <p class="shead"><Sparkles size={16} aria-hidden="true" /><span class="stag">{t('Suggestion')}</span><b class="sname">{nameOf(a.item)}</b><span class="sless num">{t('{g} g lighter', { g: -a.diffG })}</span></p>
      <p class="swhy">{whyText()}</p>
      <div class="sacts">
        <button type="button" class="btn sm" onclick={() => linkAlt(a)} data-explain={t('Remember as alternative')}><ArrowLeftRight size={16} aria-hidden="true" />{t('As alternative')}</button>
        <button type="button" class="btn sm plain" aria-label={t("Doesn't fit: {name}", { name: nameOf(a.item) })} onclick={() => dismissAlt(a)}><X size={16} aria-hidden="true" />{t("Doesn't fit")}</button>
      </div>
    </div>
  {/each}
  {#if !suggested.length && !linkedLight && gramsG != null}<p class="quiet">{t('No lighter alternative in your gear.')}</p>{/if}
  {#if altNote}
    <p class="altnote" role="status"><Undo2 size={16} aria-hidden="true" /><span>{altNote.text}</span><button type="button" class="btn sm" onclick={undoAlt}>{t('Undo')}</button></p>
  {/if}
{/snippet}

<!-- v0.32.0 (finding 5, stage 1): one question, "Does it come along?", in two words: the place
     "On me" and building blocks. v0.63.0: each its own row that folds away. -->
{#snippet whereBody()}
  <!-- Noah «1-5a» 20.12.2026 (V3): «On me» or the usual bag is one field at the top («Wo es hinkommt»); here what goes with it -->
  {#if !readOnly && !comes.body}
    <label class="bagsel" data-reach-field><span class="lbl">{t('Within reach|reach')}</span>
      <select class="sel" value={reachChoice(draft)} onchange={(e) => Object.assign(draft, withReach(e.currentTarget.value))}>
        <option value="auto">{t('Automatic: food and rain gear')}</option>
        <option value="yes">{t('Within reach|reach')}</option>
        <option value="no">{t('Never suggest a place')}</option>
      </select>
    </label>
    <p class="quiet">{t('A thing within reach lies in the top tube bag, the mini bag or a pouch while riding. The card «Ready to go?» suggests it when it lies deeper.')}</p>
  {:else if comes.body}
    <p class="quiet">{t('On me: always within reach.')}</p>
  {/if}
  {#if canBeBag}
    <div class="alsobag">
      <label class="cb"><input type="checkbox" checked={alsoOn} onchange={(e) => { alsoTouched = true; alsoOn = e.currentTarget.checked; }} /> {t('Also a bag on my back (e.g. a vest with pockets)')}</label>
      {#if alsoOn}<Field id="it-litres" class="alsol" label={t('Litres')} optional example={t('e.g. {x}', { x: '12' })} error={errors.litres}>{#snippet children(f)}<input class="inp num" type="text" inputmode="decimal" {...f.attrs} value={alsoL} oninput={(e) => { alsoTouched = true; alsoL = e.currentTarget.value; }} placeholder={t('unknown')} />{/snippet}</Field>
        <p class="quiet">{t('It stays in your clothing and can be chosen as the bag on Back.')}</p>{/if}
    </div>
  {/if}
{/snippet}

<!-- The chips read every block from allSets() as before, so new blocks show up here by themselves. -->
{#snippet blocksBody()}
  <div class="chips" role="group" aria-label={`${t('Comes along')} · ${t('Building blocks')}`}>
    <button type="button" class="chip" aria-pressed={comes.standard} onclick={() => Object.assign(draft, setStandard(draft, !comes.standard))}>
      {#if comes.standard}<Check size={16} aria-hidden="true" />{:else}<Plus size={16} aria-hidden="true" />{/if}
      {t('Standard|block')} <small>{t('every trip')}</small>
    </button>
    {#each blocks.filter((b) => blockKind(b.key) !== 'night') as b (b.key)}{@render blockChip(b)}{/each}
  </div>
  <!-- v0.40.0 (design check R2): "with a night" once as a light subheading, not on every chip. -->
  {#if blocks.some((b) => blockKind(b.key) === 'night')}
    <h4 class="subh" id="night-h">{t('Come with the overnight stay')}</h4>
    <div class="chips" role="group" aria-labelledby="night-h">
      {#each blocks.filter((b) => blockKind(b.key) === 'night') as b (b.key)}{@render blockChip(b)}{/each}
    </div>
  {/if}
  {#if isAid}
    <label class="cb aid"><input type="checkbox" checked={aidSmall} onchange={(e) => (draft.aidSmall = e.currentTarget.checked)} /> {t('Part of the small first aid set (day trips)')}</label>
    <p class="quiet">{t('Day trips bring only the small set, trips with a night the full one. Changeable per trip.')}</p>
  {/if}
  {#if comes.optional}
    <p class="mark"><span class="badge">{t('Stays at home')}</span> <span class="quiet">{t('Marked in a debrief.')}</span> <button type="button" class="btn sm" onclick={() => Object.assign(draft, clearOptional(draft))}>{t('Take it along again')}</button></p>
  {/if}
  <!-- v0.40.0 (design check R1): the explanation folded as "What is a building block? ›". -->
  <details class="whatis">
    <summary><Info size={16} aria-hidden="true" /><span>{t('What is a building block?')}</span><ChevronRight class="chev" size={16} aria-hidden="true" /></summary>
    <p class="info">{t('A building block is a group of items that comes along together. Standard is on every new trip. The blocks "with a night" come by themselves when the trip has a night; the others you add with one tap when you make a trip.')}</p>
  </details>
{/snippet}

{#snippet blockChip(b)}
  <button type="button" class="chip" aria-pressed={inBlock(b.key)} onclick={() => toggleBlock(b.key)}>
    {#if inBlock(b.key)}<Check size={16} aria-hidden="true" />{:else}<Plus size={16} aria-hidden="true" />{/if}
    {blockLabel(b)}
  </button>
{/snippet}

{#snippet templatesBody()}
  {#if where.templates.length || where.trip}
    <ul class="wl">
      {#each where.templates as n (n)}<li>{t('Template "{name}"', { name: n })}</li>{/each}
      {#if where.trip}<li>{t('Trip "{name}"', { name: where.trip.title })}</li>{/if}
    </ul>
  {:else}<p class="quiet">{t('In no template and not on the current trip.')}</p>{/if}
  <button type="button" class="btn sm" onclick={() => (assigning = true)}>{t('Assign …')}</button>
{/snippet}

{#snippet withBody()}
  {#if readOnly}
    {#if withList.length}<p>{withList.map((w) => nameOf(w)).join(', ')}</p>{:else}<p class="quiet">{t('not set')}</p>{/if}
  {:else}
  <div class="dz" data-dazu-field>
    <Field id="it-with" label={t('Add a thing|field')} optional>
      {#snippet children(f)}<select class="sel" {...f.attrs} value="" onchange={(e) => { const v = e.currentTarget.value; if (v) draft.withIds = withAdded(draft, v); e.currentTarget.value = ''; }}>
        <option value="">{t('Add a thing …')}</option>
        {#each withChoices as i (i.id)}<option value={i.id}>{nameOf(i)}</option>{/each}
      </select>{/snippet}
    </Field>
    {#if withList.length}
      <ul class="chips dz-list" aria-label={t('Needed with this')}>
        {#each withList as w (w.id)}<li><span>{nameOf(w)}</span><button type="button" class="dzx" aria-label={t('Take «{name}» out', { name: nameOf(w) })} onclick={() => (draft.withIds = withRemoved(draft, w.id))}><X size={14} aria-hidden="true" /></button></li>{/each}
      </ul>
    {/if}
    <p class="note">{t('If this item is on a trip list and these are not, the card «Ready to go?» says so. The app also suggests things that were always with it on your last trips.')}</p>
  </div>
  {/if}
{/snippet}

{#snippet rulesBody()}
  {#if readOnly}
    <dl class="facts">
      {#if item.ride}<div><dt>{t('Layer')}</dt><dd>{t(RIDES.find((r) => r.key === item.ride)?.name ?? '')}</dd></div>{/if}
      {#if item.coldBelow != null}<div><dt>{t('Add when colder than')}</dt><dd>{item.coldBelow} °C</dd></div>{/if}
      {#if item.rain}<div><dt>{t('Rain')}</dt><dd>{t(RAIN_ITEM[item.rain] ?? '')}</dd></div>{/if}
      {#if item.perHours}<div><dt>{t('Amount')}</dt><dd>{t('1 per {n} h', { n: item.perHours })}{item.maxQty ? `, ${t('at most {n}', { n: item.maxQty })}` : ''}</dd></div>{/if}
      {#if item.replaces}<div><dt>{t('On me, instead of')}</dt><dd>{nameOf(items.find((i) => i.id === item.replaces)) || item.replaces}</dd></div>{/if}
    </dl>
    {#if !item.ride && item.coldBelow == null && !item.rain && !item.perHours && !item.replaces}<p class="quiet">{t('not set')}</p>{/if}
  {:else}
    <div class="layers">
      <Field id="it-ride" label={t('From this ride on')} optional>
        {#snippet children(f)}<select class="sel" {...f.attrs} bind:value={draft.ride}>
          <option value="">–</option>
          {#each RIDES.filter((r) => r.key !== 'every') as r (r.key)}<option value={r.key}>{t(r.name)}</option>{/each}
        </select>{/snippet}
      </Field>
      <Field id="it-cold" label={t('Add when colder than (°C)')} optional example={t('e.g. {x}', { x: String(own.v.coldC) })} error={errors.coldBelow}>
        {#snippet children(f)}<input class="inp num" type="text" inputmode="numeric" {...f.attrs} bind:value={draft.coldBelow} />{/snippet}
      </Field>
      <Field id="it-rain" label={t('When it rains')} optional>
        {#snippet children(f)}<select class="sel" {...f.attrs} bind:value={draft.rain}>
          <option value="">–</option>
          {#each Object.entries(RAIN_ITEM) as [k, v] (k)}<option value={k}>{v === 'Rain' ? t('Always take it') : t('Offer it')}</option>{/each}
        </select>{/snippet}
      </Field>
      <Field id="it-perh" label={t('1 piece per … riding hours')} optional example={t('e.g. {x}', { x: '3' })} error={errors.perHours}>
        {#snippet children(f)}<input class="inp num" type="text" inputmode="decimal" {...f.attrs} bind:value={draft.perHours} />{/snippet}
      </Field>
      <Field id="it-maxq" label={t('At most … pieces')} optional example={t('e.g. {x}', { x: '2' })} error={errors.maxQty}>
        {#snippet children(f)}<input class="inp num" type="text" inputmode="numeric" {...f.attrs} bind:value={draft.maxQty} />{/snippet}
      </Field>
      <Field id="it-repl" label={t('On me, instead of')} optional>
        {#snippet children(f)}<select class="sel" {...f.attrs} bind:value={draft.replaces}>
          <option value="">–</option>
          {#each items.filter((i) => (isWorn(i) || inStandard(i)) && i.id !== draft.id) as i (i.id)}<option value={i.id}>{nameOf(i)}</option>{/each}
        </select>{/snippet}
      </Field>
      <Field id="it-altfor" label={t('Can be taken instead of')} optional>
        {#snippet children(f)}<select class="sel" {...f.attrs} bind:value={draft.altFor}>
          <option value="">–</option>
          {#each items.filter((i) => i.ride && i.id !== draft.id) as i (i.id)}<option value={i.id}>{nameOf(i)}</option>{/each}
        </select>{/snippet}
      </Field>
      <Field id="it-water" label={t('Water in it (L)')} optional example={t('e.g. {x}', { x: '0.75' })} error={errors.waterL}>
        {#snippet children(f)}<input class="inp num" type="text" inputmode="decimal" {...f.attrs} bind:value={draft.waterL} />{/snippet}
      </Field>
    </div>
  {/if}
{/snippet}

<!-- Paket H «Packen leichter»: where it is at home (#372), the supply (answer 2b) and the battery (#346). -->
{#snippet storeBody()}
  <p class="note">{t('All optional. With an expiry date the app reminds you 2 weeks before. With a stock it puts the item on the shopping list when it runs low.')}</p>
  <div class="grid pair">
    <Field id="it-spot" class="wide" label={t('Where it is at home')} optional example={t('e.g. {x}', { x: t('Cellar, blue box') })}>
      {#snippet children(f)}<input class="inp" {...f.attrs} bind:value={draft.homeSpot} />{/snippet}
    </Field>
    <Field id="it-exp" label={t('Best before')} optional>
      {#snippet children(f)}<input class="inp" type="date" {...f.attrs} bind:value={draft.expires} />{/snippet}
    </Field>
    <Field id="it-stock" label={t('At home now')} optional example={t('e.g. {x}', { x: '4' })} error={errors.stock}>
      {#snippet children(f)}<input class="inp num" type="text" inputmode="numeric" {...f.attrs} bind:value={draft.stock} />{/snippet}
    </Field>
    <Field id="it-min" label={t('Buy again below')} optional example={t('e.g. {x}', { x: '2' })} error={errors.minStock}>
      {#snippet children(f)}<input class="inp num" type="text" inputmode="numeric" {...f.attrs} bind:value={draft.minStock} />{/snippet}
    </Field>
  </div>
  <p class="note"><a href="#/gear/supplies">{t('All supplies and the shopping list ›')}</a></p>
{/snippet}

<!-- Paket P1 «Packen und Strom» (L1, L4): battery, run and charge time with their source, light levels, stopwatch -->
{#snippet powerBody()}
  <PowerFields bind:draft {errors} itemId={isNew ? autoId : item.id} />
  <p class="note"><a href="#/gear/power">{t('Does the power last? Power budget ›')}</a></p>
{/snippet}

<!-- v0.63.0: name, category and status of an existing item sit here with brand, model, note and areas. -->
{#snippet detailsBody()}
  {#if readOnly}
    <!-- v0.23.1 (Noah 5b): on the phone too the category can change; the ID stays. -->
    <div class="grid pair">
      <label class="wide">
        <span class="lbl">{t('Category')}</span>
        <select class="sel" bind:value={draft.category}>
          {#if !CATEGORY[draft.category]}<option value={draft.category} disabled>{draft.category ? draft.category : t('Choose a category')}</option>{/if}
          {#each choosable(item?.category) as c (c.key)}<option value={c.key}>{t(c.name)}</option>{/each}
        </select>
      </label>
      {@render photoRow()}
      {#if moved}{@render movedNote()}{/if}
    </div>
    <dl class="facts">
      {#if item.brand}<div><dt>{t('Brand')}</dt><dd>{item.brand}</dd></div>{/if}
      {#if item.model}<div><dt>{t('Model')}</dt><dd>{item.model}</dd></div>{/if}
      {#if item.artNo}<div><dt>{t('Item number')}</dt><dd>{item.artNo}</dd></div>{/if}
      <div><dt>{t('Status')}</dt><dd>{t(OWNERSHIP[item.ownership] ?? '')}</dd></div>
      {#if item.favorite}<div><dt>{t('Favourite')}</dt><dd><Star size={14} class="ic-in" aria-hidden="true" /> {item.favNote || t('Tested, one of my best items')}</dd></div>{/if}
      <div><dt>{t('Areas')}</dt><dd>{itemDomains(item).map((d) => t(domainName(d))).join(', ')}</dd></div>
      <!-- v0.36.0: the fields of the reviewed gear list (gear import), read only. -->
      {#if item.zone || item.layer}<div><dt>{t('Body zone')}</dt><dd>{[item.zone, item.layer].filter(Boolean).join(' · ')}</dd></div>{/if}
      {#if item.tempMin != null || item.tempMax != null || item.tempClass}<div><dt>{t('Temperature')}</dt><dd>{[item.tempMin != null || item.tempMax != null ? `${item.tempMin ?? '…'} – ${item.tempMax ?? '…'} °C` : '', item.tempClass].filter(Boolean).join(' · ')}</dd></div>{/if}
      {#if item.rule}<div><dt>{t('Rule')}</dt><dd>{item.rule}</dd></div>{/if}
      {#if item.sourceId}<div><dt>{t('Source ID')}</dt><dd>{item.sourceId}</dd></div>{/if}
      {#if Number(item.fillG) > 0}<div><dt>{t('Content when full')}</dt><dd>{item.fillG} g · {t('full {g} g', { g: fullOf(item) ?? '–' })}</dd></div>{/if}
      {#if item.qty > 1}<div><dt>{t('Quantity')}</dt><dd>{item.qty} × {formatWeight(item.weightG)} = {formatWeight(itemWeight(item))}</dd></div>{/if}
    </dl>
    {#if item.learning}<p class="note"><b>{t('Learning:')}</b> {item.learning}</p>{/if}
    {#if item.note}<p class="note">{item.note}</p>{/if}
    {#if item.inputs}<InputsView inputs={item.inputs} small />{/if}
  {:else}
    <div class="grid">
      <!-- Noah «1-5a» 20.12.2026 (V3): name, category and photo moved to the top; the status stays here, for a new item too -->
      {@render statusField()}
      {@render photoRow()}
      <Field id="it-brand" label={t('Brand')} optional example={t('e.g. {x}', { x: 'Garmin' })}>
        {#snippet children(f)}<input class="inp" {...f.attrs} bind:value={draft.brand} />{/snippet}
      </Field>
      <Field id="it-model" label={t('Model / colour')} optional example={t('e.g. {x}', { x: 'Edge 1040 Solar' })}>
        {#snippet children(f)}<input class="inp" {...f.attrs} bind:value={draft.model} />{/snippet}
      </Field>
      <Field id="it-artno" label={t('Item number')} optional example={t('e.g. {x}', { x: 'F5301' })}>
        {#snippet children(f)}<input class="inp" {...f.attrs} bind:value={draft.artNo} />{/snippet}
      </Field>
      <Field id="it-qty" label={t('Quantity')} example={t('pieces you own, e.g. 2')} error={errors.qty}>
        {#snippet children(f)}<input class="inp num" type="number" inputmode="numeric" min="1" {...f.attrs} bind:value={draft.qty} />{/snippet}
      </Field>
      <label class="cb wide"><input type="checkbox" bind:checked={draft.favorite} /> <Star size={14} class="ic-in" aria-hidden="true" /> {t('Favourite (tested, one of my best items)')}</label>
      {#if draft.favorite}
        <Field id="it-favnote" class="wide" label={t('Why it is a favourite')} optional example={t('e.g. Warm, packs small, never let me down')}>
          {#snippet children(f)}<input class="inp" {...f.attrs} bind:value={draft.favNote} />{/snippet}
        </Field>
        <FavWhy bind:value={draft.favNote} />
      {/if}
      <!-- v0.21.0 (package 5): one inventory, an item can belong to several areas. -->
      <fieldset class="wide sets">
        <legend class="lbl">{t('Areas (new trips of an area suggest its items)')}</legend>
        <!-- Paket H (#55): «Everywhere»: head torch, power bank and the like belong to every area -->
        <label class="cb"><input type="checkbox" checked={draft.domains?.includes(EVERYWHERE)} onchange={(e) => (draft.domains = e.currentTarget.checked ? [EVERYWHERE] : ['bikepacking'])} /> <b>{t('Everywhere|areas')}</b></label>
        {#if !draft.domains?.includes(EVERYWHERE)}
        {#each DOMAINS as d (d.key)}
          {@const on = draft.domains?.includes(d.key)}
          <label class="cb"><input type="checkbox" checked={on} disabled={on && draft.domains.length === 1} onchange={(e) => (draft.domains = e.currentTarget.checked ? [...(draft.domains ?? []), d.key] : (draft.domains ?? []).filter((x) => x !== d.key))} /> {t(d.name)}</label>
        {/each}
        {/if}
      </fieldset>
      <ItemViews bind:value={draft.ownViews} />
      {#if draft.ownership === 'wishlist' || draft.ownership === 'to-buy'}<WishSolves bind:value={draft.solves} />{/if}
      <!-- v0.97.0 «Skitouren»: the group in the ski backpack check (only for items of the area ski) -->
      {#if draft.domains?.includes('ski')}
        <label class="wide"><span class="lbl">{t('Ski tour group')}</span>
          <select class="sel" bind:value={draft.skiGroup}>
            <option value="">{t('automatic: {group}', { group: t(SKI_GROUP[skiGroupOf({ ...draft, skiGroup: '' })].name) })}</option>
            {#each SKI_GROUPS as g (g.key)}<option value={g.key}>{t(g.name)}</option>{/each}
          </select>
        </label>
      {/if}
      <Field id="it-note" class="wide" label={t('Note')} optional>
        {#snippet children(f)}<textarea class="inp" rows="2" {...f.attrs} bind:value={draft.note}></textarea><SpeakButton wrap onsaid={(w) => (draft.note = appendSpoken(draft.note ?? '', w))} />{/snippet}
      </Field>
      <div class="wide"><InputBar place="gear" text={draft.note ?? ''} ontext={(s) => (draft.note = s)} inputs={draft.inputs} oninputs={(x) => (draft.inputs = cleanInputs(x))} tags={tagsUsed(allItems ?? [])} /></div>
      <!-- v0.36.0: from the reviewed gear list (gear import); kept as they are when saving. -->
      {#if draft.sourceId || draft.rule || draft.zone || draft.layer || draft.tempClass}
        <p class="note wide">{[draft.sourceId && `${t('Source ID')}: ${draft.sourceId}`, (draft.zone || draft.layer) && `${t('Body zone')}: ${[draft.zone, draft.layer].filter(Boolean).join(' · ')}`, draft.tempClass && `${t('Temperature')}: ${draft.tempClass}`, draft.rule && `${t('Rule')}: ${draft.rule}`].filter(Boolean).join(' · ')}</p>
      {/if}
      {#if item?.learning}<p class="note wide"><b>{t('Learning:')}</b> {item.learning}</p>{/if}
    </div>
  {/if}
{/snippet}

{#snippet nameField()}
  <!-- the field shows the name as the app shows it (a built-in German name too); typing a new one replaces both, like «Rename» -->
  <Field id="it-name" class="nfield" label={t('Name')} example={isNew ? t('e.g. {x}', { x: t('Rain jacket') }) : ''} error={errors.name}>
    {#snippet children(f)}<input class="inp" {...f.attrs} value={nameOf(draft)} oninput={(e) => ((draft.name = e.currentTarget.value), draft.nameDe && delete draft.nameDe)} enterkeyhint="done" />{/snippet}
  </Field>
{/snippet}

{#snippet sugLine()}
  {#if sugShown}
    {@const v = sugShown.values}
    <div class="wide sugv" role="status">
      <p>{sugShown.from === 'own' ? t('Like «{name}»:', { name: nameOf(sugShown.like) }) : t('Usual values:')} {[v.category && t(CATEGORY[v.category]?.name ?? v.category), v.grams != null && formatWeight(v.grams), v.defaultBag && t(BAG[v.defaultBag] ?? v.defaultBag), v.brand, v.runH != null && t('runs {h} h', { h: v.runH }), v.chargeH != null && t('charges {h} h', { h: v.chargeH }), v.mah != null && `${v.mah} mAh`].filter(Boolean).join(' · ')}</p>
      <span><button type="button" class="btn sm" onclick={useSug}>{t('Use|values')}</button><button type="button" class="text-button" onclick={() => (sugOff = draft.name.trim())}>{t('No, thanks')}</button></span>
    </div>
  {/if}
{/snippet}

{#snippet categoryField()}
  <Field id="it-cat" label={t('Category')} error={errors.category} from={isNew && catAuto && draft.category === catAuto ? t('Suggestion from the name. Change it if it is wrong.') : ''}>
    {#snippet children(f)}<select class="sel" {...f.attrs} bind:value={draft.category} onchange={() => (catTouched = true)}>
      {#if !CATEGORY[draft.category]}<option value={draft.category} disabled>{draft.category ? draft.category : t('Choose a category')}</option>{/if}
      {#each choosable(item?.category) as c (c.key)}<option value={c.key}>{t(c.name)}</option>{/each}
    </select>{/snippet}
  </Field>
{/snippet}

<!-- v0.40.0 (design check R4): the status as a segment "Owned · Wishlist · Gone"; the two rarer
     ones (Unclear, To buy) one tap further, never lost. -->
{#snippet statusField()}
  <div class="wide status">
    <span class="lbl" id="status-h">{t('Status')}</span>
    <Seg labelledby="status-h" options={statusSeg} value={draft.ownership} onchange={(k) => (draft.ownership = k)} />
    {#if statusMore.length}
      <details class="moreStat" open={statusMore.some((k) => k === draft.ownership)}>
        <summary>{t('Other status')}</summary>
        <Seg label={t('Other status')} full={false} options={statusMore.map((k) => ({ key: k, name: t(OWNERSHIP[k]) }))} value={draft.ownership} onchange={(k) => (draft.ownership = k)} />
      </details>
    {/if}
  </div>
{/snippet}

{#snippet trialBody()}
  <WishTrial item={$liveQ ?? item} onchange={(tr) => (draft.trial = tr ?? undefined)} />
{/snippet}

{#snippet repairBody()}
  <RepairList item={$liveQ ?? item} onchange={(r) => (draft.repairs = r)} />
{/snippet}

{#snippet lifeBody()}
  <ItemLife item={$liveQ ?? item} items={allItems} stats={life.stats} log={life.log} {today} weight={false} trips={$tripsQ ?? []} debriefs={$debriefsQ ?? []} />
{/snippet}

<!-- v0.72.0 (Noah 1a): the rows in Noah's order: weight, where, blocks, weather, its history, name …, templates. -->
<!-- v0.102.0 Design-Refresh P3 (M2): the rarer actions in one last row «More» (rename, merge, delete) -->
{#snippet moreBody()}
  <div class="moreacts">
    <button type="button" class="btn" onclick={() => (renaming = true)}><Pencil size={16} aria-hidden="true" />{t('Rename')}</button>
    {#if canMerge}<button type="button" class="btn" onclick={() => (mergeOpen = true)}>{t('Merge with …')}</button>{/if}
    {#if !readOnly}<button type="button" class="btn del" onclick={remove}>{t('Delete')}</button>{/if}
  </div>
{/snippet}

{#snippet rows()}
  {@render fold('details', FileText, t('Status, brand, note'), [t(OWNERSHIP[draft.ownership] ?? ''), detailLine].filter(Boolean).join(' · '), detailsBody)}
  {@render fold('blocks', Package, t('Building blocks'), blockNames(draft, blocks).join(' · ') || t('no block'), blocksBody)}
  {#if !comes.body || canBeBag}{@render fold('where', MapPin, t('Within reach|reach'), comes.body ? t('On me') : reachLine, whereBody)}{/if}
  {@render fold('with', Link2, t('Needed with this'), withList.length ? withList.map((w) => nameOf(w)).join(' · ') : t('not set'), withBody)}
  {@render fold('rules', Route, t('For weather and riding time'), ruleLine, rulesBody)}
  {#if !isNew}{@render fold('weight', Scale, t('Lighter alternatives'), altLine, weightBody, suggested.length ? tn(suggested.length, '{n} suggestion', '{n} suggestions') : '')}{/if}
  {#if !isNew && (draft.ownership === 'wishlist' || draft.ownership === 'to-buy')}{@render fold('trial', ArrowLeftRight, t('Borrow before buying'), trialSum, trialBody)}{/if}
  {#if !isNew && clothing && draft.ownership !== 'wishlist' && draft.ownership !== 'to-buy'}{@render fold('repair', Wrench, t('Repair instead of sorting out'), repairSum, repairBody)}{/if}
  {@render fold('store', Warehouse, t('At home and supply'), storeLine, storeBody)}
  {#if charges}{@render fold('power', Zap, t('Power|item'), powerLine(draft, t) || t('not set'), powerBody)}{/if}
  {#if !isNew}
    <!-- SK X1 + X13 (SKX1): the maker's instructions (your link) and iFixit; X7 for a wish: the shop (your link) -->
    {#if draft.ownership === 'wishlist' || draft.ownership === 'to-buy'}
      <Woanders context={nameOf(item)} links={[{ kind: 'x7', slot: slotOf('x7', item.id), icon: 'shop', sub: '' }]} />
    {:else}
      <Woanders context={nameOf(item)} links={[{ kind: 'x1', slot: slotOf('x1', item.id), icon: 'book', sub: t('Care and washing') }, { kind: 'x13', href: ifixitUrl(item), icon: 'hammer', sub: t('Guide at iFixit') }]} />
    {/if}
  {/if}
  {#if !isNew && draft.ownership !== 'wishlist' && draft.ownership !== 'to-buy'}
    <!-- AU1 «Ausrüstung» (Noah 15.10.2026 «3a»): an item of Material becomes main equipment of a sport -->
    <a class="btn mainq" href="#/equipment?add={encodeURIComponent(item.id)}" onclick={() => dialog.close()} data-main-gear>{($liveQ ?? item)?.main ? t('Main equipment: counter and care') : t('Make it main equipment')}</a>
  {/if}
  {#if !isNew}{@render fold('templates', Layers, t('In templates'), `${where.templates.length}${where.trip ? ` · ${t('on the current trip')}` : ''}`, templatesBody)}{/if}
  {#if !isNew}{@render fold('more', Ellipsis, t('More|item'), [t('Rename'), canMerge ? t('Merge with …') : '', readOnly ? '' : t('Delete')].filter(Boolean).join(', '), moreBody)}{/if}
{/snippet}

<!-- Noah «1-5a» 20.12.2026 (V3): the important fields at once, the same for a new and an existing item -->
{#snippet core()}
  <div class="core">
    <div class="nrow">
      {@render photoTile()}
      {@render nameField()}
    </div>
    {@render photoLines()}
    {@render sugLine()}
    <div class="grid pair">
      {@render categoryField()}
      <!-- FE14: the «?» sits next to the label, outside it, so the field keeps its name -->
      <Field id="it-grams" label={t('Weight of one piece (g)')} optional help={t(FIELD_HELP.grams)} example={isNew ? t('whole grams, e.g. 320') : ''} error={errors.grams}>
        {#snippet children(f)}<input class="inp num" type="text" inputmode="numeric" {...f.attrs} bind:value={draft.grams} onblur={() => (gLeft = true)} placeholder={t('not weighed')} />{/snippet}
      </Field>
    </div>
    <TypoZeile kind="gearG" text={draft.grams} own={ownG} shown={gLeft} onuse={(v) => (draft.grams = String(v))} />
    {#if moved}{@render movedNote()}{/if}
    <div class="grid pair">
      <Field id="it-where" label={t('Where it goes')}>
        {#snippet children(f)}<select class="sel" {...f.attrs} value={comes.body ? BODY : draft.defaultBag} onchange={(e) => pickWhere(e.currentTarget.value)} data-where-field>
          <option value={BODY}>{t('On me')}</option>
          {#each bagChoices as b (b.key)}<option value={b.key}>{t(b.name)}</option>{/each}
        </select>{/snippet}
      </Field>
      <Field id="it-comes" label={t('Comes along on')}>
        {#snippet children(f)}<select class="sel" {...f.attrs} value={comesVal} onchange={(e) => pickComes(e.currentTarget.value)} data-comes-field>
          <option value="standard">{t('Every trip (Standard)')}</option>
          {#if comesVal === '@multi'}<option value="@multi" disabled>{t('Several: {list}', { list: myBlocks.map((b) => blockLabel(b)).join(', ') })}</option>{/if}
          <optgroup label={t('With a building block')}>
            {#each blocks.filter((b) => blockKind(b.key) !== 'night') as b (b.key)}<option value={b.key}>{blockLabel(b)}</option>{/each}
          </optgroup>
          {#if blocks.some((b) => blockKind(b.key) === 'night')}
            <optgroup label={t('Come with the overnight stay')}>
              {#each blocks.filter((b) => blockKind(b.key) === 'night') as b (b.key)}<option value={b.key}>{blockLabel(b)}</option>{/each}
            </optgroup>
          {/if}
          <option value="@hand">{t('Only by hand')}</option>
        </select>{/snippet}
      </Field>
    </div>
  </div>
{/snippet}

<dialog class="sheet" bind:this={dialog} use:backClose={keepOnBack} onclose={closed} aria-labelledby="item-h">
  {#if mergedInto}
    <p class="meta">{t('Merge|items')}</p>
    <h2 id="item-h" class="title">{nameOf(item)}</h2>
    <p class="merged" role="status">{t('Merged into {names}. The item is now under Gone; past trips keep it.', { names: mergedInto.names })}</p>
    <div class="foot">
      <button type="button" class="btn" onclick={unmerge}>{t('Undo')}</button>
      <button type="button" class="btn" onclick={() => dialog.close()}>{t('Close')}</button>
    </div>
  {:else}
  <form onsubmit={save} novalidate use:weiter>
    <p class="meta">
      <span class="sw" style:background={CATEGORY[draft.category]?.color}></span>
      {t(CATEGORY[draft.category]?.name ?? '')}{draft.id ? ` · ${draft.id}` : ''}
    </p>
    <h2 id="item-h" class="title">{#if isNew}{t('Add item')}{:else}<span>{shownName}</span><button type="button" class="pen" aria-label={t('Rename {name}', { name: shownName })} title={t('Rename')} onclick={() => (renaming = true)}><Pencil size={18} aria-hidden="true" /></button>{/if}</h2>
    <!-- v0.102.0 Design-Refresh P3 (M2): close at the top right (after the title, so the focus starts at the name) -->
    <button type="button" class="x" aria-label={t('Close')} onclick={() => closeKeep(dialog)}><X size={20} aria-hidden="true" /></button>

    {#if !isNew}
      <!-- v0.72.0 (Noah 1a): one summary line under the name -->
      <p class="sumline" data-testid="comes-line">{summary}</p>
    {/if}
    {@render core()}
    <div class="rows">
      <!-- Noah «1-5a» 20.12.2026 (V3): two rows under the fields: «Auf Tour» (only to read) and «Mehr Angaben» -->
      {#if !isNew && life}{@render fold('life', CalendarClock, t('On tour|item'), lifeSum || t('never along yet'), lifeBody)}{/if}
      <details class="fold extra" data-fold="extra" bind:open={extraOpen}>
        <summary><span class="ft">{t('More details')}</span><span class="fv">{t('Status, brand, building blocks, weather, power …')}</span><ChevronRight class="chev" size={18} aria-hidden="true" /></summary>
        <div class="fbody inner">{@render rows()}</div>
      </details>
    </div>

    {#if tried && errorCount}<p class="fsum" role="alert">{tn(errorCount, '{n} entry is missing or wrong. It is marked in red.', '{n} entries are missing or wrong. They are marked in red.')}</p>{/if}
    <p class="err" role="alert">{error}</p>
    <!-- v0.102.0 Design-Refresh P3 (M2): «Cancel» and «Save» at the bottom right; merge and delete are in «More» -->
    <div class="foot daumen-foot">
      {#if isNew && autoId}<span class="kept" role="status"><Check size={14} aria-hidden="true" />{t('Saved')}</span><button type="button" class="btn" onclick={discard}>{t('Discard')}</button>
      {:else}<button type="button" class="btn" onclick={discard}>{t('Discard')}</button>{/if}
      {#if isNew && onnext && draft.photo}<button type="submit" class="btn" onclick={() => (nextAfter = true)} data-foto-next>{t('Save, next item')}</button>{/if}
      <button type="submit" class="btn hi">{t('Save')}</button>
    </div>
  </form>
  {/if}
</dialog>

{#if mergeOpen}<MergeSheet {item} items={allItems} onmerged={mergedDone} onclose={() => (mergeOpen = false)} />{/if}

{#if renaming}
  <RenameSheet kicker={t('Gear item')} title={t('Rename item')} value={shownName} hint={t('Counts everywhere: gear, packing lists, templates.')} onsave={rename} onclose={() => (renaming = false)} />
{/if}

{#if assigning}<AssignDialog ids={[item.id]} {item} onclose={assigned} />{/if}

<style>
  /* v0.45.0 (decision 6): the photo of a piece of clothing, small, with its two buttons. */
  .iphoto {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 12px;
  }
  .iphoto img {
    width: 88px;
    height: 88px;
    object-fit: cover;
    border-radius: 8px;
    border: 1px solid var(--line);
  }
  .iphoto .pacts {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .iphoto .btn {
    min-height: var(--tap);
  }
  .alsobag {
    margin-top: 8px;
  }
  .alsobag .cb {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: var(--tap);
  }
  :global(.fld-u.alsol) {
    max-width: 200px;
  }
  .meta {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0;
    font-size: var(--fs-small);
    font-weight: 700;
    color: var(--ink-3);
  }
  h2 {
    font-size: var(--fs-section); font-weight: 700;
    margin: 4px 0 14px;
  }
  h2 .pen {
    display: inline-grid;
    place-items: center;
    width: 44px;
    height: 44px;
    margin: -8px 0 -8px 4px;
    border: 0;
    border-radius: 10px;
    background: none;
    color: var(--ink-2);
    vertical-align: middle;
    cursor: pointer;
  }
  h2 .pen:hover {
    background: var(--paper-2);
  }
  .grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
  .wide,
  .grid > :global(.fld-u.wide) {
    grid-column: 1 / -1;
  }
  /* Einheitliche Formulare: the grids keep their own gaps */
  .grid > :global(.fld-u),
  .layers > :global(.fld-u),
  .wrow :global(.fld-u) {
    margin: 0;
  }
  .fsum {
    margin: 8px 0 0;
    color: var(--bad);
    font-size: var(--fs-small);
    font-weight: 500;
  }
  @media (max-width: 480px) {
    .grid {
      grid-template-columns: 1fr;
    }
  }
  /* v0.23.1 (Noah 5b): category and weight side by side, also on a phone; stacked when very narrow */
  .grid.pair {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }
  .pair label {
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    min-width: 0;
  }
  .pair .sel {
    width: 100%;
    min-width: 0;
  }
  @media (max-width: 359px) {
    .grid.pair {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  .sets {
    border: 0;
    min-width: 0;
    padding: 0;
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 6px 16px;
  }
  .layers {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 8px 12px;
  }
  .dz {
    display: grid;
    gap: 6px;
  }
  .dz-list {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .dz-list li {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    min-height: var(--tap);
    padding: 0 2px 0 12px;
    border: 1.5px solid var(--line);
    border-radius: 999px;
    background: var(--paper);
    overflow-wrap: break-word;
  }
  .dz-list .dzx {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border: 0;
    background: none;
    color: var(--ink-2);
    cursor: pointer;
  }
  .sets legend {
    margin-bottom: 4px;
  }
  /* Noah «1-5a» 20.12.2026 (V3): the important fields at once: photo and name, category and weight, where and when */
  .core {
    display: grid;
    gap: 12px;
    margin-bottom: 14px;
  }
  .core > :global(.fld-u) {
    margin: 0;
  }
  .core .grid.pair {
    align-items: end;
  }
  .nrow {
    display: flex;
    align-items: flex-end;
    gap: 12px;
  }
  .nrow > :global(.fld-u.nfield) {
    flex: 1 1 auto;
    min-width: 0;
    margin: 0;
  }
  .ptile {
    position: relative;
    flex: none;
    display: grid;
    place-items: center;
    align-content: center;
    gap: 2px;
    width: 72px;
    height: 72px;
    box-sizing: border-box;
    border: 1.5px dashed var(--line-strong);
    border-radius: var(--r-ctl);
    background: var(--paper);
    color: var(--ink-2);
    font-size: var(--fs-small);
    cursor: pointer;
    overflow: hidden;
  }
  .ptile:hover {
    background: var(--paper-2);
  }
  .ptile:focus-within {
    outline: 2px solid var(--hi);
    outline-offset: 2px;
  }
  .ptile.has {
    border-style: solid;
    border-color: var(--line);
  }
  .ptile img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  /* the file field covers the tile invisibly, so a tap anywhere on it picks a photo and the keyboard reaches it */
  .ptile input {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: pointer;
  }
  .pline {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    margin: -4px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
  .pline.dup {
    color: var(--ink);
  }
  .pline :global(svg) {
    flex: none;
    margin-top: 2px;
  }
  .extra > .inner {
    padding: 0 0 0 12px;
    border-left: 2px solid var(--line);
    margin-bottom: 12px;
  }
  .extra > .inner > :global(.fold:last-child),
  .extra > .inner > .fold:last-child {
    border-bottom: 0;
  }

  .wrow {
    display: grid;
    gap: 4px;
  }
  .wfield {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 12px;
  }
  .wfield .inp {
    width: 9ch;
    min-width: 0;
  }
  .wst {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }

  .sumline {
    margin: -6px 0 14px;
    color: var(--ink-2);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
  .fbadge {
    flex: none;
    font-size: var(--fs-small);
    font-weight: 600;
    border-radius: 99px;
    padding: 1px 8px;
    background: var(--warn-soft);
    color: var(--warn);
    white-space: nowrap;
  }
  /* v0.72.0 (Noah 2a): bars and the suggestion card in the row «Weight». */
  .bars {
    list-style: none;
    margin: 12px 0 0;
    padding: 0;
    display: grid;
    gap: 8px;
  }
  .bars li {
    display: grid;
    grid-template-columns: minmax(0, 1.2fr) minmax(48px, 1fr) auto;
    align-items: center;
    gap: 10px;
    font-size: var(--fs-small);
  }
  .bn {
    min-width: 0;
    overflow-wrap: break-word;
  }
  .bn small {
    display: block;
    color: var(--ink-3);
  }
  .track {
    height: 8px;
    border-radius: 4px;
    background: var(--paper-2);
    overflow: hidden;
  }
  .track i {
    display: block;
    height: 100%;
    border-radius: 4px;
    background: var(--ok);
  }
  .bars .me .track i {
    background: var(--ink-3);
  }
  .bg {
    font-weight: 600;
    white-space: nowrap;
  }
  .altl {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    margin: 12px 0 0;
    padding: 10px 12px;
    border-radius: 10px;
    background: var(--paper-2);
    font-size: var(--fs-small);
  }
  .altl :global(svg) {
    flex: none;
    margin-top: 2px;
  }
  .altl small {
    color: var(--ink-3);
  }
  .scard {
    margin: 12px 0 0;
    padding: 12px;
    border: 1.5px solid var(--ok);
    border-radius: var(--radius);
    background: var(--ok-soft);
  }
  .shead {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
    margin: 0;
  }
  .shead :global(svg) {
    flex: none;
  }
  .stag {
    font-size: var(--fs-small);
    font-weight: 600;
    border-radius: 99px;
    padding: 1px 8px;
    background: var(--warn-soft);
    color: var(--warn);
  }
  .sname {
    min-width: 0;
    overflow-wrap: break-word;
  }
  .sless {
    margin-left: auto;
    font-weight: 700;
    color: var(--ok);
    white-space: nowrap;
  }
  .swhy {
    margin: 6px 0 8px;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .sacts {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .sacts .btn,
  .altnote .btn {
    min-height: var(--tap);
  }
  .sacts .plain {
    border-color: transparent;
    background: none;
    color: var(--ink-2);
  }
  .altnote {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
    margin: 10px 0 0;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .altnote span {
    flex: 1 1 10em;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .aid {
    min-height: var(--tap);
    margin-top: 10px;
  }
  .rows {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
    border-top: 1px solid var(--line);
  }
  .rows .fold {
    margin-top: 0;
    min-width: 0;
  }
  .fbody .grid.pair {
    margin-bottom: 10px;
  }
  /* v0.32.0 (finding 5, stage 1): chips for the blocks. */



  .bagsel {
    display: grid;
    margin-top: 8px;
    max-width: 320px;
  }
  .quiet {
    font-size: var(--fs-small);
    color: var(--ink-3);
    margin: 6px 0 0;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    padding: 4px 14px 4px 10px;
    border: 1.5px solid var(--line);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font: 600 var(--fs-body) var(--font-body);
    cursor: pointer;
    max-width: 100%;
    text-align: left;
  }
  .chip:hover {
    border-color: var(--line-strong);
  }
  .chip small {
    font-weight: 500;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .chip[aria-pressed='true'] {
    background: var(--ok-soft);
    border-color: var(--ok);
  }
  .chip[aria-pressed='true'] small {
    color: var(--ok);
  }
  .mark {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 8px;
    margin: 10px 0 0;
  }
  .mark .quiet {
    margin: 0;
  }
  .badge {
    font-size: var(--fs-small);
    font-weight: 600;
    border-radius: 99px;
    padding: 2px 10px;
    background: var(--warn-soft);
    color: var(--warn);
  }
  .info {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    margin: 12px 0 0;
    padding: 10px 12px;
    border-radius: var(--radius);
    background: var(--paper-2);
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .info :global(svg) {
    flex: none;
    margin-top: 2px;
  }
  .whatis {
    margin-top: 8px;
  }
  .whatis > summary {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    list-style: none;
    color: var(--ink-2);
    font-size: var(--fs-small);
    cursor: pointer;
  }
  .whatis > summary::-webkit-details-marker {
    display: none;
  }
  .whatis[open] > summary :global(.chev) {
    transform: rotate(90deg);
  }
  .whatis .info {
    margin-top: 0;
  }
  .subh {
    margin: 12px 0 6px;
    font-size: var(--fs-small);
    font-weight: 600;
    color: var(--ink-3);
  }
  .status .lbl {
    display: block;
  }
  .moreStat > summary {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    color: var(--ink-3);
    font-size: var(--fs-small);
    cursor: pointer;
  }
  /* Gesamttest 20.10.2026 Design 4: no native triangle, the app's one arrow › */
  .moreStat > summary {
    gap: 6px;
    list-style: none;
  }
  .moreStat > summary::-webkit-details-marker {
    display: none;
  }
  .moreStat > summary::after {
    content: '›' / '';
    display: inline-block;
    transition: transform 0.15s;
  }
  .moreStat[open] > summary::after {
    transform: rotate(90deg);
  }
  /* v0.102.0 Design-Refresh P3 (M2): flat rows with a line between, the title bold and its value beside it */
  .fold {
    margin-top: 0;
    border-bottom: 1px solid var(--line);
    background: var(--paper);
  }
  .fold summary {
    list-style: none;
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 2px 10px;
    min-height: var(--tap-m);
    padding: 12px 28px 12px 0;
    position: relative;
    cursor: pointer;
  }
  .fold summary::-webkit-details-marker {
    display: none;
  }
  .ft {
    font-weight: 600;
    flex: none;
    white-space: nowrap;
  }
  .fv {
    flex: 1 1 12em;
    color: var(--ink-3);
    font-size: var(--fs-small);
    font-variant-numeric: tabular-nums;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .fold summary :global(.chev) {
    position: absolute;
    right: 2px;
    top: 15px;
  }
  .fold :global(.chev) {
    flex: none;
    color: var(--ink-3);
    transition: transform 0.15s;
  }
  .fold[open] :global(.chev) {
    transform: rotate(90deg);
  }
  .fbody {
    padding: 0 0 14px;
  }
  .moreacts {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .moreacts .del {
    margin-left: 0;
  }
  /* the close button top right */
  form {
    position: relative;
  }
  .x {
    position: absolute;
    top: 0;
    right: 0;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border: 0;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
    color: var(--ink);
    cursor: pointer;
  }
  .x:hover {
    background: var(--line);
  }
  .meta,
  form > h2 {
    padding-right: 52px;
  }
  .wl {
    margin: 0 0 8px;
    padding-left: 18px;
    font-size: var(--fs-body);
  }
  .wl li {
    overflow-wrap: break-word;
  }
  .moved {
    margin: 0;
    font-size: var(--fs-small);
    color: var(--ink-2);
    border-left: 3px solid var(--hi);
    padding-left: 8px;
  }







  .cb {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .facts {
    display: grid;
    gap: 6px;
    margin: 0 0 12px;
  }
  .facts div {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    border-bottom: 1px solid var(--line);
    padding-bottom: 4px;
  }
  dt {
    color: var(--ink-3);
  }
  dd {
    margin: 0;
    font-weight: 600;
    text-align: right;
  }
  .note {
    font-size: var(--fs-small);
    color: var(--ink-2);
    margin: 10px 0;
  }
  .err {
    color: var(--bad);
    min-height: 1.2em;
    font-size: var(--fs-small);
  }
  .foot {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
  }
  .kept {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .quiet {
    border-color: transparent;
    background: none;
    color: var(--ink-2);
  }
  .quiet:hover,
  .quiet:focus-visible {
    border-color: var(--line-strong);
    color: var(--ink);
  }
  .merged {
    margin: 8px 0 14px;
  }
  .del {
    margin-left: auto;
    border-color: var(--bad);
    color: var(--bad);
  }
  .mainq {
    justify-self: start;
  }
  /* Paket H #348: the suggested values under the name of a new item */
  .sugv { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; margin: -4px 0 4px; padding: 8px 12px; border-radius: 8px; background: var(--paper-2); }
  .sugv p { flex: 1 1 220px; margin: 0; color: var(--ink-2); font-size: var(--fs-small); overflow-wrap: break-word; }
  .sugv span { display: flex; align-items: center; gap: 8px; }
</style>
