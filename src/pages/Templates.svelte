<script>
  import Recipes from '../lib/rezept/Recipes.svelte';
  import { askDelete, deleteWithUndo } from '../lib/ui/ask.js'; // «Rückmeldungen» 19.10.2026: the app's own question, then 4 s «Undo»
  /**
   * Templates (Noah, 4.10.2026, answer 9): all saved packing setups on their own page.
   * v0.39.0 (AP28, "Vorlagen neu"): one quiet row per template (no box), linked to the building
   * blocks (3a). Noah's choices:
   *   2a  the row: name and weight, "Standard + Rain + 2 extra", quietly "last 5 Oct · 4 trips";
   *   4a/5a  the area switch on top, only areas with templates plus All, remembered per device;
   *   6a  "long not used" after 12 months, with Archive (Undo) and Keep (12 months rest, Q6a);
   *   8a  "New trip" in the ••• (phone) and on hover or focus (computer); always inside the template.
   * Desktop: a table with Weight, Last, Trips (the header once). Archived templates fold away below.
   * #/pack/templates/new opens the 3 steps of a new template, #/pack/templates/<id> one template.
   * v0.102.0 Design-Refresh P4 «Touren» (T24, approved 12.10.2026 «T24 ok»): the new look. The sentence
   * with «Neue Vorlage», the areas as chips, «Deine Vorlagen» as a gallery (the three used last), «Alle
   * Vorlagen» as rows in a card, each with «Neue Tour» in sight and •••; on the side «Aus der aktuellen
   * Tour» (save it as a template) and the archived ones with «Zurückholen».
   * SN3 «Seiten neu» (Noah 13.10.2026 «ich gebe alle bild mockups frei», answer 3a): the gallery is gone.
   * The head with its path and «Neue Vorlage», one calm list «Deine Vorlagen» (last used first), each
   * row with «Neue Tour» and «…» (edit, duplicate, keep, archive, delete). On the side «Aus deinen
   * Touren»: a planned or rated trip can be saved as a template right here; a completed trip waits for
   * its debrief («Bewerten»).
   */
  import { liveQuery } from 'dexie';
  import { Archive, Plus, Backpack, Ellipsis, Tent, BedDouble, Bike, Mountain, Pencil, Route, Undo2, Check, Star, Type } from '@lucide/svelte';
  import Empty from '../lib/ui/Empty.svelte';
  import PathHead from '../lib/ui/PathHead.svelte';
  import HintCard from '../lib/pageinfo/HintCard.svelte';
  import TipLine from '../lib/pageinfo/TipLine.svelte';
  import Section from '../lib/ui/Section.svelte';
  import '../lib/ui/daumen.css'; // FE1
  import Btn from '../lib/ui/Btn.svelte';
  import ItemMenu from '../lib/ui/ItemMenu.svelte';
  import TripState from '../lib/ui/TripState.svelte';
  import TemplateDialog from '../lib/pack/TemplateDialog.svelte';
  import { tripStates } from '../lib/tripstate.js';
  import { offer } from '../lib/tpl/toast.svelte.js';
  import { db } from '../lib/db.js';
  import { TEMPLATES_KEY, saveTemplates, templateUse, isStale, templateAreas, tplDomain, templateWeight, duplicateTemplate, freeName, templateParts } from '../lib/templates.js';
  import { SETS_KEY } from '../lib/sets.js';
  import { knownWeight } from '../lib/gear.js';
  import { domainName } from '../lib/domains.js';
  import { templateHints } from '../lib/debrief.js';
  import { changeTemplates } from '../lib/tpl/toast.svelte.js';
  import Toast from '../lib/tpl/Toast.svelte';
  import { newTrip } from '../lib/nav.js';
  import { localDay } from '../lib/localday.js';
  import { lineOf, blocksShort, tripSources, tplOneHref, tplNewHref, softParts } from '../lib/tpl/view.js';
  import { isTechName, humanize } from '../lib/tpl/aufraeumen.js';
  import { tplByBike } from '../lib/templates.js';
  import TemplateEdit from './TemplateEdit.svelte';
  import TemplateNew from './TemplateNew.svelte';
  import Aufraeumen from '../lib/tpl/Aufraeumen.svelte';
  import Abschnitte from '../lib/ui/Abschnitte.svelte';
  import Vorschau from '../lib/tpl/Vorschau.svelte';
  import { GitCompare } from '@lucide/svelte';
  import { t, tn } from '../lib/i18n.svelte.js';

  // #/pack/templates/<id> opens one template; #/pack/templates/new?area=… a new one.
  let hash = $state(location.hash);
  $effect(() => {
    const update = () => (hash = location.hash);
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  });
  const sub = $derived(decodeURIComponent(hash.split('/')[3] ?? ''));
  // one template: `<id>?von=mitnehmen` (the place stays Velos und Material), new: `new?area=…&von=mitnehmen`
  const subId = $derived(sub.split('?')[0]);
  const editId = $derived(subId === 'new' ? '' : subId);
  const isNew = $derived(subId === 'new');
  const newArea = $derived(new URLSearchParams(sub.split('?')[1] ?? '').get('area'));

  const tplQ = liveQuery(() => db.settings.get(TEMPLATES_KEY));
  const itemsQ = liveQuery(() => db.items.toArray());
  const setsQ = liveQuery(() => db.settings.get(SETS_KEY));
  const tripsQ = liveQuery(() => db.trips.toArray());
  const debriefsQ = liveQuery(() => db.debriefs.toArray());
  const ridesQ = liveQuery(() => db.rides.toArray());
  const all = $derived($tplQ?.value ?? []);
  const items = $derived($itemsQ ?? []);
  const setsValue = $derived($setsQ?.value ?? []);
  const trips = $derived($tripsQ ?? []);
  const today = localDay();

  // Noah 5a: only the areas that have templates, plus All; the choice is remembered on this device.
  const AREA_KEY = 'templates.area';
  const areas = $derived(templateAreas(all));
  let picked = $state(readArea());
  function readArea() {
    try {
      return localStorage.getItem(AREA_KEY) || '';
    } catch {
      return '';
    }
  }
  function pickArea(key) {
    picked = key;
    try {
      localStorage.setItem(AREA_KEY, key);
    } catch {
      /* private mode: the choice lasts until the page closes */
    }
  }
  const area = $derived(picked === 'all' || areas.some((a) => a.key === picked) ? picked : (areas.find((a) => a.key === 'bikepacking') ?? areas[0])?.key ?? 'all');
  const showSwitch = $derived(areas.length > 1);
  const active = $derived(all.filter((x) => !x.archivedAt));
  const archived = $derived(all.filter((x) => x.archivedAt).sort((a, b) => a.name.localeCompare(b.name)));

  // One row per template: the last use first (Noah 7a: trips started or ridden), never used ones last.
  const rows = $derived(
    active
      .filter((x) => !showSwitch || area === 'all' || tplDomain(x) === area)
      .map((tp) => {
        const use = templateUse(tp, trips, today);
        const w = templateWeight(tp, items, setsValue);
        const hints = templateHints(tp, trips, $debriefsQ ?? [], items).length;
        // Impeccable Vorlagen 01.01.2027 (Noah «4a»): line 1 = items, weight, long unused; line 2 = the blocks, at most two and «+ 2» (blocksShort)
        return { tp, use, w, hints, blocks: blocksShort(tp, setsValue), stale: isStale(tp, trips, today) };
      })
      .sort((a, b) => (b.use.last ?? '').localeCompare(a.use.last ?? '') || (b.tp.createdAt ?? '').localeCompare(a.tp.createdAt ?? '') || a.tp.name.localeCompare(b.tp.name)),
  );
  // «12 templates» while the list shows 10 (the kind of trip chosen) was wrong: «10 of 12 templates» says what is shown
  const countText = $derived(!active.length ? '' : rows.length === active.length ? tn(active.length, '{n} template', '{n} templates') : t('{a} of {b} templates', { a: rows.length, b: active.length }));
  const weight = (w) => (w.n ? knownWeight(w.g, w.missing) : '–');
  // the trip Pack opens (the one chosen last on this device, else the next one): «save it as a template»
  const current = $derived.by(() => {
    let id = null;
    try {
      id = localStorage.getItem('pack.currentTrip');
    } catch {
      /* private mode */
    }
    const live = trips.filter((x) => !x.skipped && x.entries?.length);
    return live.find((x) => x.id === id) ?? live.filter((x) => (x.startDate ?? '') >= today).sort((a, b) => a.startDate.localeCompare(b.startDate))[0] ?? null;
  });
  const newHref = $derived(tplNewHref(showSwitch && area !== 'all' ? area : areas.length === 1 ? areas[0].key : '', hash));

  /* ---------- actions, each with Undo for a few seconds (tpl/toast.svelte.js) ---------- */
  const change = (fn, text) => changeTemplates(fn, text);
  const now = () => new Date().toISOString();
  const setOne = (id, patch) => (list) => list.map((x) => (x.id === id ? { ...x, ...patch, updatedAt: now() } : x));
  const archive = (tp) => change(setOne(tp.id, { archivedAt: now() }), t('{name} archived', { name: tp.name }));
  const restore = (tp) => change(setOne(tp.id, { archivedAt: null, keptAt: now() }), t('{name} is back', { name: tp.name }));
  const keep = (tp) => change(setOne(tp.id, { keptAt: now() }), t('{name} kept. No hint for 12 months.', { name: tp.name }));
  async function remove(tp) {
    const a = await askDelete({ title: t('Delete the template "{name}"?', { name: tp.name }), text: t('Trips made from it stay. You can bring it back for 8 seconds afterwards.'), archive: tp.archivedAt ? '' : t('Archive') });
    if (a === 'archive') return archive(tp);
    if (a !== 'delete') return;
    await change((list) => list.filter((x) => x.id !== tp.id), t('{name} deleted', { name: tp.name }));
  }
  async function duplicate(tp) {
    const id = `tpl-${Date.now().toString(36)}`;
    await change((list) => [...list, duplicateTemplate(tp, { id, name: freeName(t('{name} copy', { name: tp.name }), list), now: now() })], t('Copy made'));
    location.hash = tplOneHref(id, hash);
  }
  const start = (tp) => newTrip(tp.id, null, location.hash); // «Discard» in the window comes back here
  const open = (tp) => (location.hash = tplOneHref(tp.id, hash));
  // «Vorschau statt Editor» (Noah «alles verbessern» 01.01.2027): a tap on a template shows what is in it first; «Change» is the second step
  // (a click with Ctrl, Cmd or Shift, or the middle button, still opens the editor as a link does)
  let peek = $state(null); // { tp, compare }
  const peekClick = (e, tp) => {
    if (e.button > 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    peek = { tp, compare: false };
  };
  // «Jedes Ding hat ein ⋯» (Noah «alles verbessern» 01.01.2027): the row has the one menu of the app (ui/ItemMenu): Change, Copy, Hide (= archive), Delete, always in this order;
  // a right click on a computer and a long press on a phone open the same list. What only a template has (new trip, keep, bring back, a readable name) stands before «Delete».
  const verbsOf = (tp) => ({
    rename: { run: () => open(tp), explain: 'Blocks, single items, bike and days' },
    copy: () => duplicate(tp),
    ...(tp.archivedAt ? {} : { hide: { run: () => archive(tp), explain: 'Not offered for new trips any more, it stays under «Archived», nothing is deleted' } }),
    remove: () => remove(tp),
  });
  const extraOf = (tp, stale = false) => [
    ...(tp.archivedAt ? [{ name: t('Bring back'), explain: t('Offered for new trips again'), icon: Undo2, run: () => restore(tp) }] : [{ name: t('New trip'), explain: t('New trip from it'), icon: Route, run: () => start(tp) }]),
    ...(stale ? [{ name: t('Keep'), explain: t('No hint for 12 months'), icon: Check, run: () => keep(tp) }] : []),
    ...(active.filter((x) => x.id !== tp.id).length ? [{ name: t('Compare|templates'), explain: t('What only one of two templates holds'), icon: GitCompare, run: () => (peek = { tp, compare: true }) }] : []),
    ...(isTechName(tp.name) ? [{ name: t('Readable name'), explain: t('Take «{name}» as the name', { name: humanize(tp.name) }), icon: Type, run: () => readable(tp) }] : []),
  ];
  const readable = (tp) => change(setOne(tp.id, { name: freeName(humanize(tp.name), all.filter((x) => x.id !== tp.id)) }), t('Name changed'));
  // SN3: the icon of a template: the night it brings, else the bike or the backpack of its area.
  const iconOf = (tp) => (tp.overnight === 'outdoor' ? Tent : tp.overnight === 'lodging' ? BedDouble : tplByBike(tp) ? Bike : Backpack);
  const monthsSince = (iso) => (iso ? Math.max(12, Math.round((Date.parse(`${today}T12:00:00Z`) - Date.parse(`${iso.slice(0, 10)}T12:00:00Z`)) / (30.44 * 864e5))) : 12);

  /* ---------- SN3 «Aus deinen Touren»: save a planned or rated trip as a template ---------- */
  const infos = $derived(tripStates(trips, { debriefs: $debriefsQ ?? [], rides: $ridesQ ?? [], today }));
  // Noah «5a»: «From your trips» follows the chosen kind of trip (the «Area» chips)
  const sources = $derived(tripSources(trips, infos, all, today, showSwitch ? area : ''));
  let saving = $state(null); // the trip whose «Save as template» window is open
  // Design audit T2: from the empty page straight to "Save as template" on Pack.
  function saveCurrent() {
    try {
      localStorage.setItem('pack.saveTemplate', '1');
      if (current) localStorage.setItem('pack.currentTrip', current.id);
    } catch {
      /* private mode: Pack opens without the dialog */
    }
    location.hash = '#/pack';
  }
</script>

{#snippet nm(name)}{#each softParts(name) as p, i (i)}{#if i}<wbr />{/if}{p}{/each}{/snippet}
{#if isNew}
  <TemplateNew area={newArea} />
{:else if editId}
  <TemplateEdit id={editId} />
{:else}
  <div class="tpls">
    <PathHead title={t('Templates')} sub={[countText, t('Building blocks plus single items, so the next trip starts packed')].filter(Boolean).join(' · ')}>
      <!-- SN3: one main button; with no template yet the empty card below carries it -->
      <!-- FE1: on a phone «New template» sits at the bottom, in reach of the thumb -->
      <span class="daumen"><Btn kind={rows.length || archived.length ? 'hi' : 'normal'} icon={Plus} label={t('New template')} href={newHref} /></span>
    </PathHead>
    <!-- Noah 19.10 «2a»: one card per page; the Einstieg «Vorlagen» lives in the card «Was hier steht» -->
    <HintCard page="templates" intro="templates" />
    <!-- Impeccable Vorlagen 01.01.2027 (Noah «3a»): the calm closed line «Sections» instead of the two rows of chips «On this page» -->
    <Abschnitte sections={[
      { key: 'all', label: t('Your templates'), sel: '#tpl-all-h' },
      { key: 'src', label: t('From your trips'), sel: '#tpl-src-h' },
      { key: 'arch', label: t('Archived'), sel: '#tpl-arch-h' },
      { key: 'tidy', label: t('Tidy up'), sel: '#tpl-tidy-h' },
    ]} />

    {#if showSwitch}
      <div class="areas">
        <span class="albl" id="tpl-area">{t('Area')}</span>
        <div class="chips" role="group" aria-labelledby="tpl-area">
          {#each areas as a (a.key)}<button type="button" class="chip" aria-pressed={area === a.key} onclick={() => pickArea(a.key)}>{t(domainName(a.key))}<small class="num">{a.n}</small></button>{/each}
          <button type="button" class="chip" aria-pressed={area === 'all'} onclick={() => pickArea('all')}>{t('All|areas')}<small class="num">{active.length}</small></button>
        </div>
      </div>
    {/if}

    <div class="cols">
      <div class="mainc">
        {#if rows.length}
          <Section title={t('Your templates')} sub={t('last used first')} id="tpl-all-h">
            <ul class="card slist">
              {#each rows as r (r.tp.id)}
                {@const Icon = iconOf(r.tp)}
                <li class="srow row" data-tpl={r.tp.id}>
                  <span class="sib" class:ok={!r.stale} class:warn={r.stale} aria-hidden="true"><Icon size={18} /></span>
                  <ItemMenu name={r.tp.name} button={false} verbs={verbsOf(r.tp)} extra={extraOf(r.tp, r.stale)}>
                    <a class="sm main" href={tplOneHref(r.tp.id, hash)} onclick={(e) => peekClick(e, r.tp)}>
                      <b>{@render nm(r.tp.name)}</b>
                      <small>{[tn(r.w.n ?? 0, '{n} item', '{n} items'), weight(r.w), r.stale ? `${t('long not used')} (${tn(monthsSince(r.use.last ?? r.tp.createdAt), '{n} month', '{n} months')})` : ''].filter(Boolean).join(' · ')}</small>
                      {#if r.blocks}<small class="blk" data-tpl-blocks>{r.blocks}</small>{/if}
                      {#if r.hints}<span class="spill"><i class="pill">{tn(r.hints, '{n} suggestion', '{n} suggestions')}</i></span>{/if}
                    </a>
                  </ItemMenu>
                  <span class="rowacts">
                    <Btn label={t('New trip')} explain={t('New trip from it')} onclick={() => start(r.tp)} />
                    <ItemMenu name={r.tp.name} verbs={verbsOf(r.tp)} extra={extraOf(r.tp, r.stale)} />
                  </span>
                </li>
              {/each}
            </ul>
            <p class="shint"><Ellipsis size={16} aria-hidden="true" /><span>{t('Under «…»: change, copy, hide. Trips made from a template stay, also when it is gone.')}</span></p>
          </Section>
        {:else if !archived.length}
          <!-- v0.127.0 A-U2: the one empty building block -->
          <Empty icon={Backpack} title={t('No templates yet.')} text={t('A template is building blocks plus single items, so the next trip starts packed.')} action={{ label: t('As template|save'), onclick: saveCurrent, explain: t('Save the current trip as a template') }} />
        {/if}
        <!-- Gesamttest: the tip of the day comes after the content, not under the help box -->
        <TipLine page="templates" name={t('Templates')} />
      </div>

      <aside class="side">
        {#if sources.length}
          <!-- Impeccable Vorlagen 3: ridden trips first, the planned ones under «Noch geplant» -->
          <Section title={t('From your trips')} sub={t('Ridden trips first: they know what you really needed.')} id="tpl-src-h">
            <ul class="card slist">
              {#each sources as s, i (s.trip.id)}
                {#if s.state === 'plan' && i > 0 && sources[i - 1].state !== 'plan'}<li class="subh" data-src-planned>{t('Still planned')}</li>{/if}
                <li class="srow" data-src={s.trip.id}>
                  <span class="sib {s.state}" aria-hidden="true">{#if s.state === 'plan'}<Pencil size={20} />{:else if s.state === 'rated'}<Star size={20} />{:else}<Mountain size={20} />{/if}</span>
                  <span class="sm">
                    <b>{s.trip.title}</b>
                    <small>{s.state === 'done' ? t('possible after the debrief') : tn(s.trip.entries?.length ?? 0, '{n} item', '{n} items')}</small>
                    <span class="spill"><TripState state={s.state} /></span>
                  </span>
                  <span class="rowacts">
                    {#if s.state === 'done'}<Btn kind="quiet" label={t('Debrief')} href="#/debrief/{encodeURIComponent(s.trip.id)}" explain={t('Open the debrief')} />
                    {:else}<Btn icon={Plus} label={t('Save|template')} explain={t('Save {name} as a template', { name: s.trip.title })} onclick={() => (saving = s.trip)} />{/if}
                  </span>
                </li>
              {/each}
            </ul>
          </Section>
        {/if}
        {#if archived.length}
          <Section title={t('Archived')} sub={`${tn(archived.length, '{n} template', '{n} templates')} · ${t('not offered in «New trip»')}`} id="tpl-arch-h">
            <ul class="card slist">
              {#each archived as tp (tp.id)}
                <li class="srow row arch" data-tpl-arch={tp.id}>
                  <span class="sib" aria-hidden="true"><Archive size={20} /></span>
                  <ItemMenu name={tp.name} button={false} verbs={verbsOf(tp)} extra={extraOf(tp)}>
                    <a class="sm main" href={tplOneHref(tp.id, hash)} onclick={(e) => peekClick(e, tp)}><b>{@render nm(tp.name)}</b><small>{lineOf(tp, setsValue)}</small></a>
                  </ItemMenu>
                  <span class="rowacts">
                    <Btn label={t('Bring back')} onclick={() => restore(tp)} />
                    <ItemMenu name={tp.name} verbs={verbsOf(tp)} extra={extraOf(tp)} />
                  </span>
                </li>
              {/each}
            </ul>
          </Section>
        {/if}
        <!-- Aufräumen (Noah «1-5a» 19.12.2026): only when the app found something to tidy -->
        <Aufraeumen {items} {setsValue} templates={all} {trips} />
      </aside>
    </div>
    <!-- Persönliches Lernen Idee 5 (Noah 04.11.2026 «5a»): what worked on a good tour, kept as a recipe -->
    <Recipes />
  </div>
{/if}
{#if peek}
  <Vorschau tpl={peek.tp} {items} {setsValue} compare={peek.compare} others={active.filter((x) => x.id !== peek.tp.id)} {hash} onclose={() => (peek = null)} onnew={start} />
{/if}
{#if saving}
  <TemplateDialog trip={saving} templates={all} onclose={() => (saving = null)} onsaved={(name, id) => offer(t('Saved as template "{name}".', { name }), null, { label: t('New trip with it'), run: () => start({ id }) })} />
{/if}
<Toast />

<style>
  .tpls {
    max-width: 1240px;
  }
  .areas {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-2) var(--sp-3);
    margin: 0 0 var(--sp-5);
  }
  .albl {
    color: var(--ink-2);
    font-size: var(--fs-small);
    font-weight: 600;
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
    padding: 0 14px;
    border: 1px solid var(--line-strong);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font: 500 var(--fs-small) var(--font-body);
    cursor: pointer;
  }
  .chip[aria-pressed='true'] {
    border-color: var(--hi);
    background: var(--hi);
    color: var(--hi-ink);
  }
  .chip small {
    font-weight: 400;
    opacity: 0.8;
  }
  .cols {
    display: grid;
    gap: var(--sp-5);
  }
  @media (min-width: 1100px) {
    .cols {
      grid-template-columns: minmax(0, 1fr) 420px;
      align-items: start;
    }
  }
  .mainc,
  .side {
    display: grid;
    gap: var(--sp-5);
    min-width: 0;
  }
  .main {
    display: block;
    flex: 1 1 auto;
    min-width: 0;
    min-height: var(--tap);
    color: var(--ink);
    text-decoration: none;
  }
  /* long names: break after «/» and between written-together words (<wbr>), mid-word only when nothing else helps */
  .main b {
    overflow-wrap: break-word;
  }
  .srow > :global(.im) {
    flex: 1 1 0;
    min-width: 0;
  }
  .arch .main small {
    color: var(--ink-3);
  }
  /* Noah «4a»: the blocks stand quietly under the count */
  .blk {
    display: block;
    color: var(--ink-3);
  }
  /* Vorlagen 3: the small title over the planned trips in «Aus deinen Touren» */
  .subh {
    padding: var(--sp-3) 0 var(--sp-1);
    border-top: 1px solid var(--line);
    color: var(--ink-2);
    font: 600 var(--fs-small) / 1.3 var(--font-body);
  }
  /* Vorlagen 2: on a phone «Neue Tour» stays small at the right of the name, as on a computer */
  @media (max-width: 719px) {
    .mainc .srow,
    .side .srow {
      flex-wrap: nowrap;
    }
    .mainc .srow .sm,
    .side .srow .sm {
      flex: 1 1 0;
    }
    /* the name gets the room: the icon tile goes on a phone (the state stays in «lange nicht gebraucht») */
    .mainc .srow .sib,
    .side .srow .sib {
      display: none;
    }
    .mainc .rowacts,
    .side .rowacts {
      flex: none;
      width: auto;
      margin-left: 0;
      gap: 4px;
    }
    .mainc .rowacts > :global(.btn:not(.dots)),
    .side .rowacts > :global(.btn:not(.dots)) {
      flex: none;
      min-width: 0;
      min-height: var(--tap);
      padding-inline: 10px;
      font-size: var(--fs-small);
    }
  }
</style>
