<script>
  import { UNDO_MS } from '../lib/ui/undo.js';
  /**
   * v0.26.0 (Noah 2a/2b, AP10): building blocks (code: item sets) on their own page, #/blocks.
   * v0.32.0 (finding 5, stage 1): the blocks in 3 groups, each card with "when it comes" and the
   * names of its items:
   *   - Always with you: the block "Standard" (v0.33.0: item.sets has 'standard', or the old role /
   *     "On every trip", plus the items On me; changed in the item dialog under "Comes along");
   *   - With the night: the blocks the overnight stay brings by itself (context.js CONTEXT_SETS);
   *   - To add: your own blocks (and Food, Hygiene, Comfort), one tap in "New trip" or in Pack's "Add material".
   * v0.66.0 «Bausteine neu»: a fourth group "On the ride" (Repair, Charging, Light in the dark, Race on
   * an event: suggested, deselectable per trip), and the way to «Bausteine prüfen» (#/blocks/check).
   * The rows and the changes (amount, remove, add items, rename, delete) fold away under "Change".
   * Built-in blocks (gear.js SETS) can be renamed but not deleted; own blocks can be renamed and
   * deleted. Every change can be undone for a few seconds. No data changes because of the groups.
   * SN3 «Seiten neu» (Noah 13.10.2026 «ich gebe alle bild mockups frei»): the head with its path,
   * «Prüfen» as a normal button and «Neuer Baustein» as the main one; the groups as sections with a
   * white card, each block one row: its icon, the first names (or «noch leer»), count · weight right.
   * SN3+ «Bausteine je nach Lage» (mockups SN3e-a, SN3f; Noah 13.10.2026 «SN3e–SN3g freigegeben»): a fifth
   * group «Je nach Lage» with the seven blocks of situation.js, open; each row says when it comes
   * («kommt mit: unter 5 °C») and opens the rule sheet (RuleSheet.svelte). The other groups fold to one
   * row (answer «aufklappbar b»). Right: where the app knows the situation from and the look in Packen.
   * SN5+ F4 (Noah 13.10.2026 answer 3a): a block saved from the favourites is a copy; when the stars of its
   * trip kind change later, its row says so quietly («n Favoriten haben sich geändert · übernehmen?»):
   * one tap takes the changes over (Undo), «nein» only forgets them.
   * v0.154.0 «Bausteine mehr» (mockup SN3h; Noah 14.10.2026 «SN3h–SN3j freigegeben», answers 1a 2a 3a 4b 5a): the
   * groups of the Gesamtliste (blocksmore.js BLOCK_GROUPS): Übernachtung, Auf jeder Fahrt (Standard first), Je nach
   * Lage (12, open), Baden (new, open), Zum Dazunehmen. Nine new blocks with their rule; the stages of Kälte,
   * Kochen, Laden, Erste Hilfe and Hygiene as chips inside their block (each its own rule and suggestion, 4b).
   * New parts of the update show as «+N neu» with Rückgängig (2a) for 14 days.
   */
  import { liveQuery } from 'dexie';
  import AreaIntro from '../lib/intro/AreaIntro.svelte'; // «Einstieg» on top (Noah «4a»)
  import { db } from '../lib/db.js';
  import { formatWeight, itemWeight, OWNERSHIP, isInventory, sumKnown, knownWeight } from '../lib/gear.js';
  import { SETS_KEY, allSets, setView, setUse, qtyOf, addSet, blockLabel, deletedBuiltIns } from '../lib/sets.js';
  import { TEMPLATES_KEY, templatesWith } from '../lib/templates.js';
  import { tempRange } from '../lib/wardrobe.js';
  import { OUTDOOR_BLOCKS } from '../lib/context.js';
  import { localDay } from '../lib/localday.js';
  import { standardHint } from '../lib/packcleanup.js';
  import { PACK_RULES_KEY } from '../lib/packrules.svelte.js';
  import { REVIEW_KEY, reviewOpen, reviewBlocks } from '../lib/blocksplit.js';
  import { blockKind, comesOf } from '../lib/gear/comes.js';
  import { assignSet, editSets, renameSetIn, setQtyIn, deleteSet, restoreSetIn } from '../lib/gear/assign.js';
  import { undoBulk } from '../lib/gear/bulk.js';
  import { t, tn, nameOf } from '../lib/i18n.svelte.js';
  import { Plus, X, Minus, Layers, ChevronRight, UserRound, Scale, ListChecks, Info, CloudRain, CloudSun, Route, MapPin, Hand, Zap, ZapOff, Star, CalendarDays, Waves, Sparkles, Eraser } from '@lucide/svelte';
  import Help from '../lib/ui/Help.svelte';
  import Empty from '../lib/ui/Empty.svelte';
  import ShowMore from '../lib/ui/ShowMore.svelte';
  import PathHead from '../lib/ui/PathHead.svelte';
  import ShareBar from '../lib/ui/ShareBar.svelte';
  import Section from '../lib/ui/Section.svelte';
  import Btn from '../lib/ui/Btn.svelte';
  import { blockIcon, blockTone } from '../lib/blockicons.js';
  import { RAIN_WORDS } from '../lib/packblocks.js';
  import { rulesOf, setRule, hasRule, stagesOf, STAGE_BLOCKS, MORE_BLOCKS, setOwnRule, ownRuleOf } from '../lib/situation.js';
  import { ruleLine, hitBadge, byHand } from '../lib/situationtext.js';
  import { BLOCK_GROUPS, OPEN_GROUPS, FIXED_WHEN, MORE_KEY, newParts, undoMore } from '../lib/blocksmore.js';
  import OptionButton from '../lib/ui/OptionButton.svelte';
  import RuleSheet from '../lib/gear/RuleSheet.svelte';
  import { setUntil, untilIn } from '../lib/tourenb/ruleuntil.js';
  import RulesOver from '../lib/tourenb/RulesOver.svelte';
  import RenameSheet from '../lib/ui/RenameSheet.svelte';
  import GroupDeleteSheet from '../lib/ui/GroupDeleteSheet.svelte';
  import { SvelteSet } from 'svelte/reactivity';
  import { favDrift, takeDrift } from '../lib/favplus.js';
  import { AUTOMATIK } from '../lib/nav.js';

  /**
   * «Packvorlagen auffindbar» Schritt 5 (Noah «Ja, so umsetzen» 19.12.2026): Bausteine shows only the blocks (their
   * items and weight); when a block comes by itself (its rule, a rule with an end, where the app knows it from, how it
   * looks in Packen) moved to the chip «Automatik» (#/blocks/automatik), the same page with `auto` on.
   */
  let { hash = '' } = $props();
  const auto = $derived(AUTOMATIK.test(hash));

  const itemsQ = liveQuery(() => db.items.toArray());
  const setsQ = liveQuery(() => db.settings.get(SETS_KEY));
  const tplQ = liveQuery(() => db.settings.get(TEMPLATES_KEY));
  const items = $derived($itemsQ ?? []);
  const sets = $derived(allSets($setsQ?.value));
  // UI-Test T13 (G4-03): a heavy «Standard» comes on every trip; say it once, with the way to tidy up
  const rulesQ = liveQuery(async () => (await db.settings.get(PACK_RULES_KEY)) ?? null); // null: no rules saved yet
  const heavyStd = $derived($itemsQ && $rulesQ !== undefined ? standardHint($itemsQ, $setsQ?.value ?? [], $rulesQ?.value ?? null) : null);
  const cards = $derived(sets.map((s) => ({ ...s, ...setView(s, items), kind: blockKind(s.key) })));
  // v0.154.0: the groups of the Gesamtliste, in their order (Standard is its own row in «Auf jeder Fahrt»)
  const cardsOf = (keys) => keys.map((k) => cards.find((c) => c.key === k)).filter(Boolean);
  const nightCards = $derived(cardsOf(BLOCK_GROUPS.night));
  const everyCards = $derived(cardsOf(BLOCK_GROUPS.every));
  const bathCards = $derived(cardsOf(BLOCK_GROUPS.bathing));
  // v0.154.0 (2a): what the update «Bausteine mehr» put in, for «+N neu» and Rückgängig
  const moreQ = liveQuery(() => db.settings.get(MORE_KEY));
  const today = localDay();
  const newOf = (key) => newParts($moreQ?.value, key, items, today);
  /** The new parts of a group (the stages and extensions of its blocks; a new block is «neu» as a whole), for the line of a folded group. */
  const groupNew = (list) => list.flatMap((c) => [c.key, ...stagesOf(c.key)]).filter((k) => !MORE_BLOCKS.includes(k)).reduce((n, k) => n + newOf(k).length, 0);
  /** A stage's own words inside its block: «Kälte: Hände und Füsse» → «Hände und Füsse». */
  const stageName = (g) => blockLabel(g).replace(/^[^:]+:\s*/, '');
  const isNewBlock = (key) => (MORE_BLOCKS.includes(key) || STAGE_BLOCKS.includes(key)) && newOf(key).length > 0;
  async function takeBack(key) {
    const snap = await undoMore(db, key);
    if (!snap?.n) return;
    const s = cards.find((c) => c.key === key);
    offer(tn(snap.n, '{block}: {n} new item taken back.', '{block}: {n} new items taken back.', { block: s ? blockLabel(s) : key }), snap);
  }
  // v0.66.0: «Bausteine prüfen» says when something from the update is still to check.
  const reviewQ = liveQuery(() => db.settings.get(REVIEW_KEY));
  const toCheck = $derived(reviewOpen($reviewQ?.value));
  // Impeccable runde 2 (Bausteine 2): the chip says how many blocks wait, and leads there
  const checkN = $derived(reviewBlocks($reviewQ?.value));
  const addCards = $derived(cards.filter((c) => c.kind === 'add'));
  // SN3+: the blocks «je nach Lage» (v0.154.0: twelve, with Licht and Rennen), their rules, an own rain block that follows the rule Regen
  const sitCards = $derived(cardsOf(BLOCK_GROUPS.situation));
  // Gesamttest 20.10.2026 Design 5: at most one «neu» per page, on the first new one (in the order of the page)
  const firstNew = $derived([...nightCards, ...sitCards, ...bathCards].find((s) => isNewBlock(s.key))?.key ?? null);
  // Impeccable (18.10.2026): how many «Depending on the situation» blocks are still empty (they suggest nothing)
  const sitEmpty = $derived(sitCards.filter((s) => !s.inventory.length).length);
  // Tempo (Noah 05.11.2026): the empty blocks (twelve cards, ~320 elements) are built when the fold is opened, not with the page
  let emptySeen = $state(false);
  // Impeccable 20.10.2026 P3 (Noah «alles umsetzen»): the empty blocks wait in one folded row, the filled ones stay in view
  const sitFull = $derived(sitCards.filter((s) => s.inventory.length));
  const sitEmptyCards = $derived(sitCards.filter((s) => !s.inventory.length));
  const rules = $derived(rulesOf($setsQ?.value));
  const ownRain = $derived(addCards.filter((c) => !c.builtIn && RAIN_WORDS.test(c.name)));
  const sample = $derived(sitCards.find((c) => c.key === 'cold') ?? null);
  // Automatik: the night blocks with a rule, the blocks whose stages have one, and your own blocks
  const nightRules = $derived(nightCards.filter((c) => hasRule(c.key)));
  const stageParents = $derived(cards.filter((c) => c.kind !== 'stage' && !BLOCK_GROUPS.situation.includes(c.key) && stagesOf(c.key).length));
  const ownCards = $derived(cards.filter((c) => !c.builtIn && c.kind !== 'stage'));
  // impeccable F-21 (Noah «Freigeben» 21.12.2026): Automatik was 5716 px on the phone. Own blocks with a rule first,
  // at most OWN_SHOWN, then «Alle n zeigen»; the empty blocks of Baden and of the night wait in one folded row.
  const OWN_SHOWN = 6;
  let ownAll = $state(false);
  const ownSorted = $derived([...ownCards.filter((c) => ownRuleOf(c.rule)), ...ownCards.filter((c) => !ownRuleOf(c.rule))]);
  const ownShown = $derived(ownAll ? ownSorted : ownSorted.slice(0, OWN_SHOWN));
  const filled = (list) => list.filter((c) => c.inventory.length);
  const empties = (list) => list.filter((c) => !c.inventory.length);
  let foldSeen = $state({}); // which empty fold of Automatik was opened (its rows are built then)
  /** A folded group's line: what it does · its first three names … */
  const groupSub = (what, list) => [what, list.slice(0, 3).map(blockLabel).join(', ') + (list.length > 3 ? ' …' : ''), groupNew(list) ? tn(groupNew(list), '+{n} new item', '+{n} new items') : ''].filter(Boolean).join(' · ');
  let ruling = $state(null); // the key of the block whose rule sheet is open
  const isOwnRule = (s) => !!s && !s.builtIn && !hasRule(s.key);
  const rulingCard = $derived(ruling ? cards.find((c) => c.key === ruling) ?? null : null);
  // Save the rule (on the block's record) and take out the items crossed out in the sheet; one Undo.
  async function saveRule(s, { rule, out, until = null }) {
    // Paket H #260: an own block keeps its own rule on its record (setOwnRule); Idee 50: and how long it holds
    const res = await editSets(db, (v) => ({ value: setUntil(isOwnRule(s) ? setOwnRule(v, s.key, rule) : setRule(v, s.key, rule), s.key, until) }));
    if (res.error) return;
    let snap = res.snap;
    if (out.length) {
      const r2 = await assignSet(db, out, s.key, { out: true });
      snap = { ...snap, items: r2.snap?.items ?? [] };
    }
    offer(t('{block}: saved.', { block: blockLabel(s) }), snap);
  }
  const tplCount = $derived(($tplQ?.value ?? []).length);
  // v0.39.0 (AP28, Noah 3a): templates are linked to their blocks; a quiet line says how many a change reaches.
  const inTemplates = (key) => templatesWith($tplQ?.value ?? [], key).length;
  // The block "Standard" (v0.33.0: the key 'standard' on item.sets, read with the old fields; On me shows in it).
  const standard = $derived.by(() => {
    const its = items.filter((i) => isInventory(i) && comesOf(i).standard);
    const { g, missing } = sumKnown(its.map(itemWeight));
    return { items: its, g, missing };
  });
  // 0.159.0 «UI-Regeln» Teil 1 (UI1 + UI8): where the weight of the blocks sits, one bar under the head.
  // Impeccable 20.10.2026: the bar uses the names of the groups below (one word per thing)
  const gOf = (kind) => cards.filter((c) => c.kind === kind).reduce((s, c) => s + (c.g || 0), 0);
  const weightParts = $derived([
    { key: 'always', label: t('Standard|block'), g: standard.g || 0, color: 'var(--accent)' },
    { key: 'situation', label: t('Depending on the situation'), g: gOf('situation'), color: 'var(--l2)' },
    { key: 'ride', label: t('On every ride'), g: gOf('ride'), color: 'var(--l3)' },
    { key: 'night', label: t('Overnight|group'), g: gOf('night'), color: 'var(--l4)' },
    { key: 'add', label: t('To add'), g: gOf('add'), color: 'var(--ink-3)' },
  ]);
  const NAMES_SHOWN = 5;
  // v0.40.0: the blocks an Outdoor night brings get the quiet word "outdoor" (the head says "with the night").
  const OUTDOOR = OUTDOOR_BLOCKS;

  let error = $state('');
  let undo = $state.raw(null); // { text, snap }
  let timer;
  function offer(text, snap) {
    clearTimeout(timer);
    undo = snap ? { text, snap } : { text };
    timer = setTimeout(() => (undo = null), UNDO_MS);
  }
  async function doUndo() {
    const snap = undo?.snap;
    clearTimeout(timer);
    undo = null;
    if (snap) await undoBulk(db, snap);
    // v0.154.0: the Undo of «Rückgängig» also puts the list of new parts back
    if (snap?.more) await db.settings.put(snap.more);
  }
  $effect(() => () => clearTimeout(timer));
  const errText = (code, name) => (code === 'taken' ? t('There is already a building block "{name}".', { name }) : t('Give the building block a name.'));

  // "+ New building block"
  let adding = $state(false);
  let addOpen = $state(false); // SN3+: the folded group «Zum Dazunehmen»
  let newName = $state('');
  async function create(event) {
    event.preventDefault();
    error = '';
    const name = newName.trim();
    const res = await editSets(db, (v) => addSet(v, name));
    if (res.error) return (error = errText(res.error, name));
    offer(t('Building block "{name}" made.', { name }), res.snap);
    addOpen = true; // SN3+: the new block shows in its group, which opens for it
    newName = '';
    adding = false;
  }
  // v0.72.0 «Feinschliff» (Umbenennen 1a): «Rename» opens the one rename sheet (before: a field
  // higher up in the block, without the keyboard). Undo as before, 10 s in the bar below.
  let renaming = $state(null); // the block
  const builtInName = (key) => allSets([]).find((x) => x.key === key)?.name ?? key;
  async function rename(s, value) {
    error = '';
    const name = value.trim();
    if (name === s.name || (!name && !s.builtIn)) return;
    const res = await renameSetIn(db, s.key, name);
    if (res.error) return errText(res.error, name);
    offer(t('Renamed to "{name}".', { name: name || builtInName(s.key) }), res.snap);
  }
  // «Gruppen überall» (Noah 18.10.2026): every block can be deleted, the built-in ones too; the window
  // asks where its items go (first choice: in no block, they stay in the gear), then Undo.
  let deleting = $state(null); // the block
  const remove = (s) => ((ruling = null), (deleting = s));
  async function doDelete(s, to) {
    const res = await deleteSet(db, s.key, to);
    if (res.error) return;
    offer(t('Building block "{name}" deleted.', { name: s.name }), res.snap);
  }
  const gone = $derived(deletedBuiltIns($setsQ?.value));
  async function restore(g) {
    const res = await restoreSetIn(db, g.key);
    if (!res.error) offer(t('Building block "{name}" is back.', { name: g.name }), res.snap);
  }
  async function takeOut(s, item) {
    const res = await assignSet(db, [item.id], s.key, { out: true });
    offer(t('{name} taken out of {block}.', { name: nameOf(item), block: s.name }), res.snap);
  }
  async function amount(s, item, n) {
    const res = await setQtyIn(db, s.key, item.id, n);
    if (!res.error) offer(t('{name}: {n} in {block}.', { name: nameOf(item), n: Math.max(1, n), block: s.name }), res.snap);
  }
  // v0.43.0 (Mehrfachauswahl): "Select" in an open block, then "Remove" takes many out at once (one Undo).
  let selKey = $state(null);
  const picked = new SvelteSet();
  const selBlock = $derived(selKey ? cards.find((c) => c.key === selKey) ?? null : null);
  const chosen = $derived(selBlock ? selBlock.items.filter((i) => picked.has(i.id)) : []);
  function selectIn(key) {
    selKey = selKey === key ? null : key;
    picked.clear();
  }
  const flipPick = (id) => (picked.has(id) ? picked.delete(id) : picked.add(id));
  async function takeOutMany() {
    const s = selBlock;
    const ids = chosen.map((i) => i.id);
    if (!s || !ids.length) return;
    const res = await assignSet(db, ids, s.key, { out: true });
    offer(tn(res.n, '{n} item taken out of {block}.', '{n} items taken out of {block}.', { block: blockLabel(s) }), res.n ? res.snap : null);
    picked.clear();
  }
  // "+ Add items": Gear in "Select", only the items not in this block yet (Gear reads ?fill=).
  const fillHref = (s) => `#/gear?fill=${encodeURIComponent(s.key)}`;
  /** "Tent · Mat · Gloves × 2 · +4": the names of the items that get packed. */
  const namesOf = (list, s = null) => {
    const shown = list.slice(0, NAMES_SHOWN).map((i) => {
      const n = s ? qtyOf(s, i.id) : 1;
      return n !== 1 ? `${nameOf(i)} × ${n}` : nameOf(i);
    });
    return list.length > NAMES_SHOWN ? [...shown, `+${list.length - NAMES_SHOWN}`] : shown;
  };
  // SN5+ F4: take over (or forget) what changed in the favourites of a block made from them.
  async function drift(s, keep = false) {
    const res = await takeDrift(db, s.key, { keep });
    if (!res.snap) return;
    offer(keep ? t('{block}: the changes are not taken over.', { block: blockLabel(s) }) : tn(res.n, '{block}: {n} change taken over.', '{block}: {n} changes taken over.', { block: blockLabel(s) }), res.snap);
  }
  // SN3: the main button of the head opens the name field of a new block right under it.
  async function startNew() {
    adding = true;
    error = '';
    await Promise.resolve();
    document.getElementById('new-block-name')?.focus();
  }
</script>

{#snippet summary(key, name, id, list, sum, s = null)}
  {@const Icon = blockIcon(key, name)}
  <!-- SN3: one row per block: its icon, the first names (or «noch leer»), count · weight right -->
  <summary class="srow">
    <span class="sib" class:ok={key === 'standard'} aria-hidden="true"><Icon size={18} /></span>
    <span class="sm">
      <b><span class="nm" {id}>{name}</span>{#if s && (typeof s.minC === 'number' || typeof s.maxC === 'number')}{' '}<small class="quiet num">{tempRange(s.minC, s.maxC, t)}</small>{/if}{#if s && OUTDOOR.includes(s.key)}{' '}<small class="quiet">{t('outdoor|block')}</small>{/if}{#if s && !s.builtIn}{' '}<i class="nbadge">{t('own|block')}</i>{/if}</b>
      <small>{#if list.length}{namesOf(list, s).join(', ')}{:else}{t('still empty')}{/if}</small>
      {#if auto && s && FIXED_WHEN[s.key]}<span class="rchip"><Zap size={14} aria-hidden="true" />{t('comes along:')} <b>{t(FIXED_WHEN[s.key])}</b></span>{/if}
    </span>
    <!-- Count and weight right in one column; an unknown weight is the scale, never 0 g. -->
    <span class="sv num" aria-hidden="true">{#if list.length}{list.length}{' · '}{#if sum.missing === list.length}<Scale size={16} class="scale" />{:else}{sum.missing ? '~' : ''}{formatWeight(sum.g)}{/if}{:else}–{/if}</span>
    <span class="sr">{tn(list.length, '{n} item', '{n} items')}{list.length && sum.missing < list.length ? `, ${sum.missing ? t('known: {w}', { w: formatWeight(sum.g) }) : formatWeight(sum.g)}` : ''}{sum.missing ? `, ${t('{n} not weighed', { n: sum.missing })}` : ''}</span>
    <ChevronRight class="schev chev" size={20} aria-hidden="true" />
  </summary>
{/snippet}

{#snippet sitRow(s)}
  {@const Icon = blockIcon(s.key, s.name)}
  {@const r = rules[s.key]}
  <!-- SN3+: one row per block «je nach Lage»: icon, names, when it comes; a tap opens its rule -->
  <!-- Impeccable (18.10.2026): an empty block says what it does not do and offers «+ Items» right there -->
  <li class="blk" class:empty={!auto && !s.inventory.length} aria-labelledby="blk-{s.key}">
    <button type="button" class="srow sitrow" aria-haspopup="dialog" onclick={() => (ruling = s.key)}>
      <span class="sib tone-{blockTone(s.key, s.name)}" aria-hidden="true"><Icon size={18} /></span>
      <span class="sm">
        <b><span class="nm" id="blk-{s.key}">{blockLabel(s)}</span>{#if s.key === firstNew}{' '}<i class="nbadge">{t('new|block')}</i>{/if}</b>
        <small>{#if s.inventory.length}{namesOf(s.inventory, s).join(', ')}{:else}{t('still empty: suggests nothing when packing')}{/if}</small>
        {#if auto}<span class="rchip" class:off={!r.on}>{#if r.on}<Zap size={14} aria-hidden="true" />{t('comes along:')} <b>{ruleLine(s.key, r)}</b>{:else}<ZapOff size={14} aria-hidden="true" />{t('Suggestion off')} · {ruleLine(s.key, r)}{/if}</span>{#if byHand(s.key)}{' '}<span class="hchip"><Hand size={14} aria-hidden="true" />{t('still by hand')}</span>{/if}{/if}
      </span>
      {#if s.inventory.length}<span class="sv num" aria-hidden="true">{s.inventory.length}{' · '}{#if s.missing === s.inventory.length}<Scale size={16} class="scale" />{:else}{s.missing ? '~' : ''}{formatWeight(s.g)}{/if}</span>{/if}
      <span class="sr">{tn(s.inventory.length, '{n} item', '{n} items')}</span>
      <ChevronRight class="schev" size={20} aria-hidden="true" />
    </button>
    {#if !auto && !s.inventory.length}<a class="btn sm addp" href={fillHref(s)} aria-label={t('Add items to {block}', { block: blockLabel(s) })}><Plus size={16} aria-hidden="true" />{t('Items|add')}</a>{/if}
    {@render extras(s)}
  </li>
{/snippet}

{#snippet extras(s)}
  <!-- v0.154.0: the stages of a block (4b: each its own rule and suggestion), then «+N neu» with Rückgängig (2a) -->
  {@const st = cardsOf(stagesOf(s.key))}
  {#if st.length}
    <ul class="stages" aria-label={t('Stages of {block}', { block: blockLabel(s) })}>
      {#each st as g (g.key)}
        {@const r = rules[g.key]}
        <li><button type="button" class="stchip" class:off={auto && !r.on} aria-haspopup="dialog" aria-label={blockLabel(g)} onclick={() => (ruling = g.key)}>{#if r.on || !auto}<Plus size={14} aria-hidden="true" />{:else}<ZapOff size={14} aria-hidden="true" />{/if}<span>{#if auto}<b>{ruleLine(g.key, r)}</b>:{' '}{/if}{stageName(g)} · {tn(g.inventory.length, '{n} item', '{n} items')}{#if auto && !r.on}{' '}· {t('Suggestion off')}{/if}</span></button></li>
      {/each}
    </ul>
  {/if}
  {#each [s, ...st] as g (g.key)}
    {@const nw = newOf(g.key)}
    {#if nw.length}
      <p class="newl" data-new={g.key}><Sparkles size={14} aria-hidden="true" /><span>{#if MORE_BLOCKS.includes(g.key)}{tn(nw.length, '{n} example item', '{n} example items')}{:else}<b>{tn(nw.length, '+{n} new item', '+{n} new items')}</b>{#if g.key !== s.key}{' '}({stageName(g)}){/if}: {nw.map(nameOf).join(', ')}{/if}</span>
        <button type="button" class="dlink" onclick={() => takeBack(g.key)} aria-label={t('Take back the new items of {block}', { block: blockLabel(g) })}>{t('Undo')}</button></p>
    {/if}
  {/each}
{/snippet}

{#snippet blockCard(s)}
  <li class="blk" aria-labelledby="blk-{s.key}">
    <details class="edit">
      {@render summary(s.key, blockLabel(s), `blk-${s.key}`, s.inventory, s, s)}
      <div class="body">
        <p class="note use">{setUse(s.builtIn ? s.key : null)}</p>
        {#if !s.builtIn}
          <!-- Paket H #260 «Regel-Editor» (Noah 19.10.2026 «3a»): an own block can come along by its own rule -->
          {@const r = ownRuleOf(s.rule)}
          <p class="note ownrule" data-own-rule>
            {#if r}<span class="rchip" class:off={!r.on}>{#if r.on}<Zap size={14} aria-hidden="true" />{t('comes along:')} <b>{ruleLine('own', r)}</b>{:else}<ZapOff size={14} aria-hidden="true" />{t('Suggestion off')} · {ruleLine('own', r)}{/if}</span>{:else}<span>{t('No rule yet: it comes only when you choose it.')}</span>{/if}
            <button type="button" class="btn sm" aria-haspopup="dialog" onclick={() => (ruling = s.key)}>{r ? t('Change rule') : t('Add a rule')}</button>
          </p>
        {/if}
        {#if s.note}<p class="note">{s.note}</p>{/if}
        {#if inTemplates(s.key)}<p class="note intpl">{tn(inTemplates(s.key), 'In {n} template: it changes with this block.', 'In {n} templates: they change with this block.')}</p>{/if}
        {#if s.items.length}
          <!-- One header for the columns, quiet icon buttons in the rows (no "Remove" on every row). -->
          <div class="cols"><span aria-hidden="true">{t('Item')}</span>{#if s.items.length > 1}<button type="button" class="selb" aria-pressed={selKey === s.key} onclick={() => selectIn(s.key)}>{selKey === s.key ? t('Done') : t('Select')}</button>{/if}<span aria-hidden="true">{selKey === s.key ? '' : t('Amount')}</span></div>
          <ul class="rows">
            {#each s.items as item (item.id)}
              {@const inv = isInventory(item)}
              {@const n = qtyOf(s, item.id)}
              {#if selKey === s.key}
                <li class:off={!inv} class="pickli">
                  <label class="pick" class:on={picked.has(item.id)}>
                    <input type="checkbox" checked={picked.has(item.id)} onchange={() => flipPick(item.id)} aria-label={nameOf(item)} />
                    <span class="iname">{nameOf(item)}{#if n !== 1}{' '}<b class="num">× {n}</b>{/if}</span>
                    <small class="num w">{inv ? formatWeight(itemWeight(item)) : t(OWNERSHIP[item.ownership] ?? item.ownership)}</small>
                  </label>
                </li>
              {:else}
              <li class:off={!inv}>
                <span class="in">
                  <span class="iname">{nameOf(item)}{#if n !== 1}{' '}<b class="num">× {n}</b>{/if}</span>
                  <small>{#if inv}<span class="num">{formatWeight(itemWeight(item))}</span>{:else}{t(OWNERSHIP[item.ownership] ?? item.ownership)} · {t('never packed')}{/if}</small>
                </span>
                <span class="racts row-acts">
                  {#if inv}
                    <span class="step" role="group" aria-label={t('Amount of {name}', { name: nameOf(item) })}>
                      <button type="button" class="sq" disabled={n <= 1} aria-label={t('Fewer: {name}', { name: nameOf(item) })} onclick={() => amount(s, item, n - 1)}><Minus size={16} aria-hidden="true" /></button>
                      <button type="button" class="sq" disabled={n >= 20} aria-label={t('More: {name}', { name: nameOf(item) })} onclick={() => amount(s, item, n + 1)}><Plus size={16} aria-hidden="true" /></button>
                    </span>
                  {/if}
                  <button type="button" class="sq quietx" aria-label={t('Remove {name} from {block}', { name: nameOf(item), block: s.name })} title={t('Remove')} onclick={() => takeOut(s, item)}><X size={16} aria-hidden="true" /></button>
                </span>
              </li>
              {/if}
            {/each}
          </ul>
        {/if}
        <div class="acts">
          <a class="btn" href={fillHref(s)} aria-label={t('Add items to {block}', { block: s.name })}>+ {t('Add items')}</a>
          <button type="button" class="btn" aria-label={t('Rename {name}', { name: blockLabel(s) })} onclick={() => (renaming = s)}>{t('Rename')}</button>
          <button type="button" class="btn del" aria-label={t('Delete {name}', { name: blockLabel(s) })} onclick={() => remove(s)}>{t('Delete')}</button>
        </div>
      </div>
    </details>
    {#if !s.builtIn && s.fav}
      {@const d = favDrift(s, items)}
      {#if d?.n}
        <!-- SN5+ F4: the stars of its kind changed since the copy; a quiet line, never a must -->
        <p class="drift" role="note"><Star size={14} aria-hidden="true" /><span>{tn(d.n, '{n} favourite has changed', '{n} favourites have changed')} ·</span>
          <button type="button" class="dlink" onclick={() => drift(s)} aria-label={t('Take over the changed favourites into {block}', { block: blockLabel(s) })}>{t('take over?')}</button>
          <button type="button" class="dlink quiet" onclick={() => drift(s, true)} aria-label={t('Do not take over the changed favourites into {block}', { block: blockLabel(s) })}>{t('no|drift')}</button>
        </p>
      {/if}
    {/if}
    {@render extras(s)}
  </li>
{/snippet}

<div class="blocks">
  {#if auto}
  <!-- «Packvorlagen auffindbar» Schritt 5: «Automatik», when a block comes by itself; the blocks themselves stay on Bausteine -->
  <PathHead title={t('Automatic|tab')} extra={autoSub} />
  <RulesOver hint />
  <div class="groups" data-automatik>
    <div class="gcol">
      {@render situationGroup()}
      {@render bathingGroup()}
      <Section title={t('Night and stages')} sub={t('come with the night or as one stage of a block')} id="g-more">
        <ul class="card slist">
          {#each filled(nightRules) as s (s.key)}{@render sitRow(s)}{/each}
          {#each stageParents as s (s.key)}{@render stageParent(s)}{/each}
        </ul>
        {@render emptyFold('night', empties(nightRules))}
      </Section>
      <Section title={t('Your own building blocks')} sub={t('come along by their own rule, or when you choose them')} id="g-own">
        {#if ownCards.length}
          <ul class="card slist">
            {#each ownShown as s (s.key)}{@render ownRow(s)}{/each}
          </ul>
          {#if ownSorted.length > OWN_SHOWN}<ShowMore n={ownSorted.length - OWN_SHOWN} text={ownAll ? t('Show fewer') : t('Show all {n}', { n: ownSorted.length })} aria-expanded={ownAll} onclick={() => (ownAll = !ownAll)} data-own-all />{/if}
        {:else}
          <Empty size="klein" text={t('No own building block yet. Make one on Building blocks; it can then get its own rule here.')} action={{ label: t('To the building blocks'), href: '#/blocks' }} />
        {/if}
      </Section>
    </div>
    <div class="gcol aside">
      <Section title={t('Where the app knows the situation from')} sub={t('only from what is already in the trip')} id="g-source">
        <ul class="card slist">
          <li class="srow"><span class="sib info" aria-hidden="true"><CloudSun size={20} /></span><span class="sm"><b>{t('Weather in Plan')}</b><small>{t('Cold, Heat, Rain · lowest and highest forecast over the days of the trip')}</small></span></li>
          <li class="srow"><span class="sib" aria-hidden="true"><Route size={20} /></span><span class="sm"><b>{t('Route (GPX)')}</b><small>{t('Pass & climbing, Long ride · climbing, highest point, riding time')}</small></span></li>
          <li class="srow"><span class="sib" aria-hidden="true"><MapPin size={20} /></span><span class="sm"><b>{t('Three buttons in Plan')}</b><small>{t('Pass, Abroad, Train · «Pass», the country, «Getting there: bike · train · car»')}</small></span></li>
          <!-- v0.154.0: two more sources -->
          <li class="srow"><span class="sib" aria-hidden="true"><CalendarDays size={20} /></span><span class="sm"><b>{t('Days and night of the trip')}</b><small>{t('Two nights, Sleep well · number of nights, tent or bivouac')}</small></span></li>
          <li class="srow"><span class="sib" aria-hidden="true"><Waves size={20} /></span><span class="sm"><b>{t('Bathing in Plan')} <span class="hchip"><Hand size={14} aria-hidden="true" />{t('still by hand')}</span></b><small>{t('Quick swim, Sauna and bath, Cold water · «Lake or river», «Sauna or bath», «Cold water»')}</small></span></li>
        </ul>
      </Section>
      {#if sample}
        <Section title={t('How it looks in Pack')} sub={t('A block that fits comes as a dashed suggestion')} id="g-look">
          <div class="card look">
            <div class="lookbtn" inert aria-hidden="true">
              <OptionButton size="lg" pressed={false} icon={blockIcon(sample.key, sample.name)} tone={blockTone(sample.key, sample.name)} label={blockLabel(sample)} sub={sample.inventory.length ? `${tn(sample.inventory.length, '{n} item', '{n} items')} · ${knownWeight(sample.g, sample.missing)}` : t('still empty')} badge={hitBadge({ kind: 'cold', c: 3 })} />
            </div>
            <p class="shint"><Hand size={16} aria-hidden="true" /><span>{t('One tap adds it, another tap takes it off again.')}</span></p>
          </div>
        </Section>
      {/if}
    </div>
  </div>
  {:else}
  <PathHead title={t('Blocks|tab')} extra={headSub}>
    <!-- v0.66.0 (Noah 4a): one block after the other, every item keep / out / elsewhere; SN3: a normal button -->
    <!-- Impeccable runde 2 (Bausteine 2): the button says what it checks; how many wait is the chip under the title -->
    <!-- Impeccable 20.10.2026: one way to the check; the button carries how many wait (the chip under the title is gone) -->
    <Btn icon={ListChecks} label={toCheck ? t('Check building blocks · {n}', { n: checkN }) : t('Check building blocks')} explain={toCheck ? t('{n} with suggestions. One building block after the other: keep, out or elsewhere', { n: checkN }) : t('One building block after the other: keep, out or elsewhere')} href="#/blocks/check" />
    <!-- «Packliste aufräumen» (Noah 21.10.2026 «5a»): fewer things that come by themselves, on one page -->
    <Btn icon={Eraser} label={t('Tidy up')} explain={t('Tidy up the packing list: what comes along by itself')} href="#/blocks/aufraeumen" />
    <Btn kind="hi" icon={Plus} label={t('New building block')} aria-expanded={adding} onclick={startNew} />
  </PathHead>
  <!-- Schritt 5: where the line «Regel mit Ende» stood, one quiet line says where the rules are now -->
  <p class="tp-small tp-muted toauto" data-head-auto><Zap size={16} aria-hidden="true" /><span><b>{t('Automatic|tab')}</b>: {t('when a building block comes along by itself, its rules and rules with an end.')} <a class="alink" href="#/blocks/automatik">{t('Look at it ›')}</a></span></p>
  <AreaIntro place="blocks" />
  {#if adding}
    <form class="newset card" onsubmit={create}>
      <label><span class="lbl">{t('Name of the new building block')}</span><input id="new-block-name" class="inp" bind:value={newName} placeholder={t('e.g. Rain')} /></label>
      <button type="submit" class="btn hi">{t('Create')}</button>
      <button type="button" class="btn" onclick={() => ((adding = false), (error = ''))}>{t('Cancel')}</button>
    </form>
  {/if}
  {#if error}<p class="err" role="alert">{error}</p>{/if}

  <!-- SN3+ «Bausteine je nach Lage» (mockup SN3e-a, answers 1a and «aufklappbar b»): only «Je nach Lage» is
       open; the other groups are one row each (name, the first names, the count), one tap opens them.
       Schritt 5 (19.12.2026): where the app knows the situation from and the look in Packen moved to «Automatik». -->
  <div class="groups one">
    <div class="gcol">
      <!-- v0.154.0 (Gesamtliste, mockup SN3h): Übernachtung first; folded like before -->
      <Section fold={!OPEN_GROUPS.includes('night')} title={t('Overnight|group')} sub={groupSub(t('come with the night'), nightCards)} count={nightCards.length} id="g-night">
        <ul class="card slist">
          {#each nightCards as s (s.key)}{#if hasRule(s.key)}{@render sitRow(s)}{:else}{@render blockCard(s)}{/if}{/each}
        </ul>
      </Section>

      <!-- 3a: «Standard» (before «Immer dabei») is the first row of «Auf jeder Fahrt» -->
      <Section fold={!OPEN_GROUPS.includes('every')} title={t('On every ride')} sub={groupSub(`${t('come on every trip, you can take them off')} · ${t('Standard|block')}`, everyCards)} count={everyCards.length + 1} id="g-every">
        <ul class="card slist">
          <li class="blk std" aria-labelledby="blk-standard">
            <details class="edit">
              {@render summary('standard', t('Standard|block'), 'blk-standard', standard.items, standard)}
              <div class="body">
                <p class="note use">{t('Comes into every new trip')}</p>
                {#if inTemplates('standard')}<p class="note intpl">{tn(inTemplates('standard'), 'In {n} template: it changes with this block.', 'In {n} templates: they change with this block.')}</p>{/if}
                {#if standard.items.length}
                  <p class="cols" aria-hidden="true"><span>{t('Item')}</span><span>{t('Weight')}</span></p>
                  <ul class="rows">
                    {#each standard.items as item (item.id)}
                      <li>
                        <span class="in"><span class="iname">{nameOf(item)}{#if comesOf(item).body}{' '}<small class="where"><UserRound size={14} aria-hidden="true" /> {t('On me')}</small>{/if}</span></span>
                        <small class="num w">{formatWeight(itemWeight(item))}</small>
                      </li>
                    {/each}
                  </ul>
                {/if}
                <p class="note">{t('To change: open the item in Gear, then "Comes along" → Standard.')}</p>
              </div>
            </details>
          </li>
          {#each everyCards as s (s.key)}{@render blockCard(s)}{/each}
        </ul>
      </Section>

      {@render situationGroup()}

      {@render bathingGroup()}

      <Section fold title={t('To add')} sub={groupSub(t('one tap when you make a trip'), addCards)} count={addCards.length} id="g-add" bind:open={addOpen}>
        <ul class="card slist">
          {#each addCards as s (s.key)}{@render blockCard(s)}{/each}
        </ul>
        <p class="shint"><Info size={16} aria-hidden="true" /><span>{t('Empty building blocks do not disturb: they only come along once an item is in them.')}</span></p>
        <p class="shint tl"><Layers size={16} aria-hidden="true" /><a class="tlink" href="#/pack/templates">{t('Templates')} <span class="num">({tplCount})</span></a></p>
      </Section>

      {#if gone.length}
        <!-- «Gruppen überall»: the deleted built-in blocks, each can come back (empty) -->
        <Section fold title={t('Deleted building blocks')} sub={t('come back empty, with their own name')} count={gone.length} id="g-gone">
          <ul class="card slist">
            {#each gone as g (g.key)}
              <li class="srow"><span class="sm"><b>{g.name}</b></span><button type="button" class="btn" aria-label={t('Bring back {name}', { name: g.name })} onclick={() => restore(g)}>{t('Bring back')}</button></li>
            {/each}
          </ul>
        </Section>
      {/if}
    </div>
  </div>
  {/if}
</div>

{#snippet situationGroup()}
      <Section title={t('Depending on the situation')} sub={`${t('come as a suggestion when the trip fits')} · ${tn(sitCards.length, '{n} building block', '{n} building blocks')}`} id="g-situation">
        {#if sitFull.length}
          <ul class="card slist">
            {#each sitFull as s (s.key)}{#if hasRule(s.key)}{@render sitRow(s)}{:else}{@render blockCard(s)}{/if}{/each}
          </ul>
        {/if}
        {#if sitEmpty}
          <details class="emptyfold" data-empty-blocks ontoggle={(e) => e.currentTarget.open && (emptySeen = true)}>
            <summary class="srow"><span class="sm"><b>{tn(sitEmpty, '{n} empty building block', '{n} empty building blocks')}</b><small>{t('Put in the items that should come along, for example in cold, heat or rain.')}</small></span><ChevronRight class="schev chev" size={20} aria-hidden="true" /></summary>
            {#if emptySeen}
              <ul class="card slist">
                {#each sitEmptyCards as s (s.key)}{#if hasRule(s.key)}{@render sitRow(s)}{:else}{@render blockCard(s)}{/if}{/each}
              </ul>
            {/if}
          </details>
        {/if}
        {#if auto && ownRain.length}<p class="shint"><CloudRain size={16} aria-hidden="true" /><span>{t('Your own block {names} follows the rule of {rain} too.', { names: ownRain.map((c) => `«${c.name}»`).join(', '), rain: blockLabel(sitCards.find((c) => c.key === 'rain') ?? { name: t('Rain|block') }) })}</span></p>{/if}
        {#if auto}
          <p class="shint"><Info size={16} aria-hidden="true" /><span>{t('Tap a block to change its rule, limit and items, or to switch the suggestion off. Never a must: in Pack it is dashed and can be left out.')}</span></p>
        {:else}
          <p class="shint" data-to-auto><Zap size={16} aria-hidden="true" /><span>{t('When a block comes by itself:')} <a class="tlink" href="#/blocks/automatik">{t('Automatic|tab')} ›</a></span></p>
        {/if}
      </Section>
{/snippet}

{#snippet bathingGroup()}
      <!-- v0.154.0: «Baden», a new group, open (5a) -->
      <Section title={t('Bathing|group')} sub={`${t('come as a suggestion when the trip fits')} · ${tn(bathCards.length, '{n} building block', '{n} building blocks')}`} id="g-bathing">
        {#if auto}
          {#if filled(bathCards).length}
            <ul class="card slist">
              {#each filled(bathCards) as s (s.key)}{@render sitRow(s)}{/each}
            </ul>
          {/if}
          {@render emptyFold('bath', empties(bathCards))}
        {:else}
          <ul class="card slist">
            {#each bathCards as s (s.key)}{@render sitRow(s)}{/each}
          </ul>
        {/if}
        {#if auto}<p class="shint"><Info size={16} aria-hidden="true" /><span>{t('Lakes, rivers and saunas along the route are not known to the app yet: you tap them in Plan («still by hand»). The water of Lake Zurich is in Aktiv.')}</span></p>{/if}
      </Section>
{/snippet}

{#snippet emptyFold(key, list)}
  <!-- impeccable F-21: on Automatik the empty blocks of a group are one folded row (like «Je nach Lage»); open, each shows its rule -->
  {#if list.length}
    <details class="emptyfold" data-empty-blocks={key} ontoggle={(e) => e.currentTarget.open && (foldSeen = { ...foldSeen, [key]: true })}>
      <summary class="srow"><span class="sm"><b>{tn(list.length, '{n} empty building block', '{n} empty building blocks')}</b><small>{list.map(blockLabel).join(', ')} · {t('suggest nothing until they have items')}</small></span><ChevronRight class="schev chev" size={20} aria-hidden="true" /></summary>
      {#if foldSeen[key]}
        <ul class="card slist">
          {#each list as s (s.key)}{@render sitRow(s)}{/each}
        </ul>
      {/if}
    </details>
  {/if}
{/snippet}

{#snippet stageParent(s)}
  {@const Icon = blockIcon(s.key, s.name)}
  <!-- Automatik: a block whose stages have their own rule (Kochen, Laden, Erste Hilfe, Hygiene); a stage chip opens its rule -->
  <li class="blk" aria-labelledby="blk-{s.key}">
    <p class="srow"><span class="sib tone-{blockTone(s.key, s.name)}" aria-hidden="true"><Icon size={18} /></span><span class="sm"><b><span class="nm" id="blk-{s.key}">{blockLabel(s)}</span></b><small>{t('the block itself comes as before, its stages by their rule')}</small></span></p>
    {@render extras(s)}
  </li>
{/snippet}

{#snippet ownRow(s)}
  {@const Icon = blockIcon(s.key, s.name)}
  {@const r = ownRuleOf(s.rule)}
  <!-- Automatik: an own block and its own rule (Paket H #260); one tap opens the rule -->
  <li class="blk" aria-labelledby="own-{s.key}">
    <button type="button" class="srow sitrow" aria-haspopup="dialog" onclick={() => (ruling = s.key)}>
      <span class="sib tone-{blockTone(s.key, s.name)}" aria-hidden="true"><Icon size={18} /></span>
      <span class="sm">
        <b><span class="nm" id="own-{s.key}">{blockLabel(s)}</span></b>
        {#if r}<span class="rchip" class:off={!r.on}>{#if r.on}<Zap size={14} aria-hidden="true" />{t('comes along:')} <b>{ruleLine('own', r)}</b>{:else}<ZapOff size={14} aria-hidden="true" />{t('Suggestion off')} · {ruleLine('own', r)}{/if}</span>{:else}<small>{t('No rule yet: it comes only when you choose it.')}</small>{/if}
      </span>
      <span class="sr">{r ? t('Change rule') : t('Add a rule')}</span>
      <ChevronRight class="schev" size={20} aria-hidden="true" />
    </button>
  </li>
{/snippet}

{#snippet autoSub()}
  <p class="bsub">{t('When a building block comes along by itself, as a dashed suggestion in Pack')}
    <Help label={t('Automatic|tab')}>
      <p>{t('A rule says when a building block fits a trip: by the weather, the route, the night or what you tapped in Plan. It is never a must: in Pack the block comes dashed and you take it or leave it.')}</p>
      <p>{t('The items of a block are changed on Building blocks.')}</p>
    </Help>
  </p>
{/snippet}

{#snippet headSub()}
  <!-- v0.40.0 (design check, Noah 7a): one line instead of four, the rest behind "?" -->
  <p class="bsub">{tn(cards.filter((c) => c.kind !== 'stage').length + 1, '{n} building block', '{n} building blocks')} · {t('groups of items that come along together')}
    <Help label={t('Building blocks')}>
      <p>{t('A building block is a group of items that comes along together. There are five groups: overnight, on every ride, depending on the situation, bathing and to add. Changing a block does not change trips you already made.')}</p>
      <p>{t('Tools are never called "not needed" in the debrief.')}</p>
    </Help>
  </p>
  <div class="bshare"><ShareBar label={t('Weight by group')} parts={weightParts} /></div>
  {#if heavyStd}
    <p class="stdheavy" role="note" data-std-heavy>
      <Info size={16} aria-hidden="true" />
      <span>{t('On bikepacking trips your Standard brings {kg} (without what you wear). «Tidy up» suggests {n} instead of {m} things.', { kg: formatWeight(heavyStd.g), n: heavyStd.suggested, m: heavyStd.n })} <a href="#/blocks/aufraeumen">{t('Look at it ›')}</a></span>
    </p>
  {/if}
{/snippet}

{#if selBlock}
  <!-- v0.43.0 (Mehrfachauswahl): the bar of a block's selection, with the Undo of the last change. -->
  <div class="undopad sel" aria-hidden="true"></div>
  <div class="undo selbar" role="region" aria-label={t('Selected items')}>
    {#if undo}<p class="ul" role="status"><span>{undo.text}</span>{#if undo.snap}<button type="button" class="btn hi" onclick={doUndo}>{t('Undo')}</button>{/if}</p>{/if}
    <div class="bacts">
      <b class="num" aria-live="polite">{tn(chosen.length, '{n} selected', '{n} selected')}</b>
      <button type="button" class="btn" disabled={chosen.length === selBlock.items.length} onclick={() => selBlock.items.forEach((i) => picked.add(i.id))}>{t('Select all')}</button>
      <button type="button" class="btn" disabled={!chosen.length} onclick={takeOutMany}>{t('Remove')}</button>
      <button type="button" class="btn" onclick={() => selectIn(null)}>{t('Done')}</button>
    </div>
  </div>
{:else if undo}
  <div class="undopad" aria-hidden="true"></div>
  <div class="undo" role="status">
    <span>{undo.text}</span>
    {#if undo.snap}<button type="button" class="btn hi" onclick={doUndo}>{t('Undo')}</button>{/if}
  </div>
{/if}

{#if rulingCard}
  {@const s = rulingCard}
  <RuleSheet own={isOwnRule(s)} block={{ ...s, name: blockLabel(s) }} rule={s.rule ?? null} until={untilIn($setsQ?.value, s.key)} onsave={(res) => saveRule(s, res)} onrename={() => ((ruling = null), (renaming = s))} ondelete={() => remove(s)} onclose={() => (ruling = null)} />
{/if}

{#if deleting}
  {@const d = deleting}
  {@const nT = inTemplates(d.key)}
  <GroupDeleteSheet
    title={t('Delete the building block "{name}"?', { name: blockLabel(d) })}
    count={d.items.length}
    what={(n) => tn(n, '{n} item', '{n} items')}
    none={t('In no building block')}
    noneHint={t('The items stay in your gear.')}
    targets={cards.filter((c) => c.key !== d.key).map((c) => ({ id: c.key, name: blockLabel(c) }))}
    note={nT ? tn(nT, 'The template that holds it keeps its items as extras.', 'The {n} templates that hold it keep its items as extras.') : ''}
    onconfirm={(to) => doDelete(d, to)}
    onclose={() => (deleting = null)}
  />
{/if}

{#if renaming}
  {@const r = renaming}
  <RenameSheet
    kicker={t('Building block')}
    title={t('Rename building block')}
    value={r.name}
    empty={r.builtIn ? builtInName(r.key) : ''}
    hint={[r.builtIn ? t('Empty: back to "{name}".', { name: builtInName(r.key) }) : '', inTemplates(r.key) ? tn(inTemplates(r.key), 'Changes with it in {n} template.', 'Changes with it in {n} templates.') : ''].filter(Boolean).join(' ')}
    onsave={(name) => rename(r, name)}
    onclose={() => (renaming = null)}
  />
{/if}

<style>
  /* SN3: the quiet link to the templates with a 44 px tap area */
  .tl {
    align-items: center;
  }
  /* Schritt 5: the way to «Automatik» inside the head line, a plain link (no tall tap row in running text) */
  .toauto {
    display: flex;
    gap: 6px;
    align-items: flex-start;
    margin: 0 0 var(--sp-3);
  }
  .toauto :global(svg) {
    flex: none;
    margin-top: 2px;
  }
  .alink {
    color: var(--ink-2);
    text-decoration: underline;
    text-underline-offset: 2px;
  }
  .tlink {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    color: var(--ink-2);
  }
  .blocks {
    max-width: 1240px;
  }
  .bshare {
    margin: 12px 0 0;
    max-width: 640px;
  }
  .bsub {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 6px;
    margin: 4px 0 0;
    color: var(--ink-3);
    font-size: var(--fs-body);
  }
  .err {
    color: var(--bad);
  }
  /* SN3+: the groups left (one column), where the app knows the situation from right */
  .groups {
    display: grid;
    gap: var(--sp-5);
  }
  @media (min-width: 1000px) {
    .groups:not(.one) {
      grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr);
      align-items: start;
    }
  }
  /* Schritt 5: Bausteine is one column of blocks, as wide as the left column was */
  .groups.one {
    max-width: var(--w-text);
  }
  .gcol {
    display: grid;
    gap: var(--sp-5);
    min-width: 0;
  }
  .sitrow {
    width: 100%;
    border-left: 0;
    border-right: 0;
    border-bottom: 0;
    background: none;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  /* Impeccable (18.10.2026): an empty block row with its «+ Items» on the right */
  .blk.empty {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
  }
  .blk.empty .sitrow {
    flex: 1 1 auto;
    min-width: 0;
  }
  /* .btn.sm also carries the class «sm» of the row text (Section): keep the button its own size */
  .blk.empty .addp {
    flex: none;
    gap: 4px;
  }
  /* on a phone the button goes under the text, in line with it (no squeezed row) */
  @media (max-width: 559px) {
    .blk.empty {
      flex-wrap: wrap;
      gap: 0;
    }
    .blk.empty .sitrow {
      flex-basis: 100%;
      flex-wrap: nowrap;
    }
    .blk.empty .addp {
      margin: -4px 0 12px 48px;
    }
  }
  .emptyhint {
    margin: 0 2px 10px;
  }
  .sitrow .sib.tone-blue {
    background: var(--info-soft);
  }
  .sitrow .sib.tone-amber {
    background: var(--warn-soft);
    color: var(--warn);
  }
  .rchip {
    display: inline-block;
    max-width: 100%;
    margin-top: 6px;
    padding: 2px 10px;
    border: 1px solid transparent;
    border-radius: 999px;
    background: var(--paper-2);
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .rchip :global(svg) {
    margin-right: 4px;
    vertical-align: -2px;
  }
  .sitrow .sm .rchip b {
    display: inline;
    font-weight: 600;
    color: var(--ink);
  }
  .srow .sm .rchip b {
    display: inline;
    font-weight: 600;
    color: var(--ink);
  }
  /* v0.154.0: «noch von Hand», the stages of a block, «+N neu» with Rückgängig */
  .hchip {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    margin-top: 6px;
    padding: 1px 8px;
    border: 1px dashed var(--line-strong);
    border-radius: 999px;
    color: var(--ink-2);
    font-size: var(--fs-small);
    font-weight: 400;
  }
  .stages {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    list-style: none;
    margin: -4px 0 10px 48px;
    padding: 0;
  }
  .stchip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: 32px;
    max-width: 100%;
    padding: 2px 10px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--paper-2);
    color: var(--ink-2);
    font: inherit;
    font-size: var(--fs-small);
    text-align: left;
    cursor: pointer;
    overflow-wrap: break-word;
  }
  .stchip b {
    color: var(--ink);
    font-weight: 600;
  }
  .stchip.off {
    border-style: dashed;
    background: transparent;
  }
  .newl {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px 8px;
    margin: -4px 0 8px 48px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .newl > span {
    flex: 1 1 200px;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .newl b {
    color: var(--ink);
  }
  @media (max-width: 479px) {
    .stages,
    .newl {
      margin-left: 12px;
    }
  }
  @media (pointer: coarse) {
    .stchip {
      min-height: var(--tap);
    }
  }
  .rchip.off {
    border: 1px dashed var(--line-strong);
    background: transparent;
  }
  .look .lookbtn {
    padding-top: 10px;
  }
  .newset {
    margin: 0 0 var(--sp-5);
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: 8px;
    width: 100%;
  }
  .newset label {
    display: grid;
    gap: 4px;
    flex: 1 1 200px;
    min-width: 0;
  }
  .blk {
    min-width: 0;
  }
  .nm {
    font-weight: 600;
  }
  .quiet {
    font-size: var(--fs-small);
    font-weight: 400;
    color: var(--ink-3);
  }
  .body {
    padding: 0 0 10px 48px;
  }
  @media (max-width: 479px) {
    .body {
      padding-left: 12px;
    }
  }
  .note {
    margin: 6px 0 0;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .note.use {
    margin-top: 0;
  }
  .edit > summary {
    cursor: pointer;
    list-style: none;
  }
  .edit > summary::-webkit-details-marker {
    display: none;
  }
  .edit[open] > summary :global(.chev) {
    transform: rotate(90deg);
  }
  .blk .edit > summary.srow {
    border-top: 0;
  }
  .cols {
    display: flex;
    justify-content: space-between;
    margin: 8px 0 0;
    font-size: var(--fs-small);
    font-weight: 600;
    color: var(--ink-3);
  }
  .rows {
    list-style: none;
    margin: 4px 0 10px;
    padding: 0;
  }
  .rows li {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 0;
    border-top: 1px solid var(--line);
    min-height: var(--tap-m);
  }
  .rows li.off {
    color: var(--ink-3);
  }
  .in {
    flex: 1 1 auto;
    min-width: 0;
    display: grid;
  }
  .iname {
    overflow-wrap: break-word;
  }
  .in small,
  .w {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .w {
    margin-left: auto;
    text-align: right;
  }
  .where {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .racts {
    flex: none;
    display: flex;
    gap: 4px;
    align-items: center;
  }
  .step {
    display: flex;
    gap: 4px;
  }
  .sq {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border: 1.5px solid var(--line-strong);
    border-radius: 6px;
    background: var(--paper);
    color: var(--ink);
    cursor: pointer;
  }
  .sq:disabled {
    opacity: 0.35;
    cursor: default;
  }
  .quietx {
    border-color: transparent;
    color: var(--ink-3);
  }
  @media (hover: hover) and (pointer: fine) {
    .sq {
      width: 36px;
      height: 36px;
    }
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 8px 0 4px;
  }
  .del {
    margin-left: auto;
    border-color: var(--bad);
    color: var(--bad);
  }
  .undopad {
    height: 80px;
  }
  /* v0.43.0 (Mehrfachauswahl): "Select" in the column header, rows with a box, the bar. */
  .cols {
    align-items: center;
  }
  .selb {
    min-height: var(--tap);
    margin: -8px 0;
    padding: 0 8px;
    border: 0;
    background: none;
    color: var(--ink-2);
    font: 600 var(--fs-small) var(--font-body);
    text-decoration: underline;
    cursor: pointer;
  }
  .rows li.pickli {
    padding: 0;
  }
  .pick {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: var(--tap-m);
    cursor: pointer;
  }
  .pick.on {
    background: var(--paper-2);
  }
  .pick input {
    width: 22px;
    height: 22px;
    margin: 0 0 0 2px;
    flex: none;
    accent-color: var(--ink);
  }
  .pick .iname {
    flex: 1;
    min-width: 0;
  }
  .undopad.sel {
    height: 150px;
  }
  .selbar {
    display: block;
  }
  .selbar .ul {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
    margin: 0 0 6px;
    padding-bottom: 6px;
    border-bottom: 1px solid var(--line);
  }
  .selbar .ul span {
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
  .undo {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 5;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    background: var(--paper);
    border-top: 1.5px solid var(--line-strong);
    box-shadow: 0 -4px 14px var(--shadow);
    padding: 8px max(12px, calc((100vw - 1560px) / 2)) calc(8px + env(safe-area-inset-bottom));
  }
  .undo span {
    flex: 1 1 180px;
    min-width: 0;
    overflow-wrap: break-word;
  }
  @media (max-width: 719px) {
    .undo {
      bottom: calc(76px + env(safe-area-inset-bottom));
      padding-bottom: 8px;
    }
  }
  /* SN5+ F4: the quiet line of a block made from the favourites whose stars changed */
  .drift {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px 8px;
    margin: -4px 0 8px 48px;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .dlink {
    min-height: 32px;
    padding: 0 4px;
    border: 0;
    background: none;
    color: var(--ink);
    font: inherit;
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }
  .dlink.quiet {
    color: var(--ink-3);
    font-weight: 400;
  }
  @media (pointer: coarse) {
    .dlink {
      min-height: var(--tap);
    }
  }
  /* Paket H #260: the rule line of an own block */
  .ownrule { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; }
  .emptyfold {
    margin-top: var(--sp-2);
  }
  .emptyfold > summary {
    list-style: none;
    cursor: pointer;
    border: 1px dashed var(--line);
    border-radius: 12px;
    background: var(--paper);
  }
  .emptyfold > summary::-webkit-details-marker {
    display: none;
  }
  .emptyfold[open] > summary :global(.chev) {
    transform: rotate(90deg);
  }
  .emptyfold > ul {
    margin-top: var(--sp-2);
  }
  .stdheavy {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    margin: var(--sp-2) 0 0;
    padding: 10px 12px;
    border-radius: 10px;
    background: var(--paper-2);
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .stdheavy a {
    color: var(--ink);
  }
</style>
