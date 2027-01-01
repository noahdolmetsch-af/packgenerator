<script>
  import KlappZeile from '../ui/KlappZeile.svelte';
  import BikeChips from '../bikes/BikeChips.svelte';
  import { activeBikes } from '../bikeretire.js';
  /**
   * «Verschleiss» (Noah 20.10.2026, answers «1 pro Teil, 2a+b, 3a, 4a+b, 5a»):
   * Bikes › Care › «Wear» (#/bikes?tab=care&view=wear&bike=<id>). Loaded only when opened (Bikes.svelte).
   * - the counter like a trip meter: the total km always stay; since the last service (km, days) and
   *   every period between two services;
   * - one row per wear part: a bar (km on the part / how long it lasts), «X km left», «about in March»
   *   from the km of the last 8 weeks, what the parts before it lasted, the cost per 1000 km;
   * - how long a part lasts: a start value that learns from the own changes, changeable per part,
   *   back to the suggestion, a part taken off or added to the page.
   * Everything comes from the part histories and the workshop visits (wear.js); nothing is counted twice.
   */
  import { liveQuery } from 'dexie';
  import { Gauge, RotateCcw, Plus, Trash2, ChevronRight, TriangleAlert, Check, MapPin } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, tn, num, dateOf, locale } from '../i18n.svelte.js';
  import { bikesHash, sortBikes } from '../bikes.js';
  import { localDay } from '../localday.js';
  import { withVisits } from '../workshop.js';
  import { partName, ensureParts } from '../care.js';
  import { FLAG_KINDS, flagChange, wearRows, weeklyKm, lifeChange, addableParts, servicePeriods, serviceDropDay, dueShown, WEEKS } from '../wear.js';
  import { askDelete, deleteWithUndo } from '../ui/ask.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { changeList, restoreLists, loadLists } from '../frei/shoplist.js'; // «Verschleiss → Einkaufsliste» (UI-Prüfung 07.11.2026, V1)
  import VeloHead from '../bikes/VeloHead.svelte';
  import VeloReiter from '../bikes/VeloReiter.svelte'; // «Eine Velo-Seite pro Velo»: Pflege · Verschleiss · Setup · Werkstatt · Mappe
  import ItemMenu from '../ui/ItemMenu.svelte'; // «Jedes Ding hat ein ⋯» (Noah «1-5a» 01.01.2027)
  import MoreFold from '../ui/MoreFold.svelte';
  import StartRun from './StartRun.svelte'; // «Startpunkte schnell setzen»: one window for every part without a start point
  import StartPointDialog from './StartPointDialog.svelte';
  import { withStart } from './startrun.js';
  import { tick } from 'svelte';
  import ChainRotation from './ChainRotation.svelte';
  import WearCosts from './WearCosts.svelte'; // idea C1 (02.11.2026)
  import GriffMore from './GriffMore.svelte';
  import WetChainHint from './WetChainHint.svelte';
  import NoiseCard from './NoiseCard.svelte';
  import ChainPlan from './ChainPlan.svelte'; // «Kette vorausschauend» (25.10.2026)
  import StandCheck from './StandCheck.svelte'; // Einzelidee Heute 6: after the standstill
  import TreadDraw from './TreadDraw.svelte';
  import { brandStats, bestFor } from '../griff.js';
  import './griff.css';

  let { bikeId = null } = $props();

  const today = localDay();
  const bikesQ = liveQuery(() => db.bikes.toArray());
  const visitsQ = liveQuery(() => db.visits.toArray());
  const kmQ = liveQuery(() => db.kmBook.toArray());
  const bikes = $derived(sortBikes(activeBikes($bikesQ ?? [])));
  const bike = $derived(bikes.find((b) => b.id === bikeId) ?? bikes[0] ?? null);
  const view = $derived(bike ? withVisits(bike, $visitsQ ?? []) : null);
  const entries = $derived($kmQ ?? []);
  const rows = $derived(view ? wearRows(view, { entries, today }) : []);
  const perWeek = $derived(bike ? weeklyKm(entries, bike.id, today) : null);
  const periods = $derived(bike ? servicePeriods(bike, today) : []);
  // Paket VG 1133: km per brand from the own used-up parts of all bikes
  const stats = $derived(brandStats(bikes.map((b) => withVisits(b, $visitsQ ?? []))));
  const now = $derived(periods.find((p) => p.now) ?? null);
  // the parts without a start point (no km): one line on top of the card and one window for all of them (Noah «1-5a» 01.01.2027, Frage 4a)
  const missing = $derived(rows.filter((r) => r.state === 'unknown'));
  // the counter says what the parts say (Frage 3a): without a «service of the whole bike» it names the newest service of a part
  const lastPart = $derived(rows.filter((r) => r.since?.date).toSorted((a, b) => b.since.date.localeCompare(a.since.date))[0] ?? null);
  const hidden = $derived(bike ? (bike.parts ?? []).filter((p) => bike.life && Object.hasOwn(bike.life, p.key) && bike.life[p.key] === null) : []);
  const addable = $derived(bike ? addableParts(bike).filter((p) => !hidden.some((h) => h.key === p.key)) : []);

  const month = (day) => new Date(`${day}T00:00:00Z`).toLocaleDateString(locale(), { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const STATE = { due: 'replace now', soon: 'soon', ok: 'fine|wear', unknown: 'km unknown' };
  const SOURCE = { own: 'your value', std: 'start value' };
  const srcText = (life) => (life.source === 'learned' ? tn(life.n, 'learned from {n} change', 'learned from {n} changes') : life.source ? t(SOURCE[life.source]) : '');
  const flagName = (why) => t(FLAG_KINDS.find((k) => k.key === why)?.name ?? 'Something else');
  const whyText = (r) => (r.why === 'flag' ? '' : r.why === 'measured' ? t('your last measurement says so') : r.why === 'work' ? t('work needed') : '');

  // V1b: a part that is due or soon goes on the shopping list in one tap (Undo), and the list is one tap away
  async function toShop(r) {
    const before = await loadLists();
    // with several bikes the item says which bike it is for: «Chain (Gravel)»; names the user typed never go through t()
    const name = bikes.length > 1 && bike ? `${r.name} (${bike.name})` : r.name;
    await changeList([name], t('Shopping list'));
    offerDone(t('"{name}" is on the shopping list.', { name }), () => restoreLists(before));
  }

  let editing = $state(null); // part key
  let lifeText = $state('');
  let msg = $state('');
  let addKey = $state('');
  let addLife = $state('');

  async function storeLife(key, value, text) {
    const before = bike.life ? { ...bike.life } : null;
    await db.bikes.update(bike.id, lifeChange(bike, key, value));
    offerDone(text, () => db.bikes.update(bike.id, { life: before ?? {} }));
  }
  async function edit(r) {
    flagging = null;
    editing = r.key;
    lifeText = String(r.life.km ?? '');
    msg = '';
    await tick();
    document.querySelector('[data-wear-life]')?.focus();
  }
  async function saveLife(e, r) {
    e.preventDefault();
    const n = Math.round(Number(String(lifeText).replace(/['’,\s]/g, '')));
    if (!(n >= 50 && n <= 200000)) return (msg = t('Type the km as a whole number, e.g. 3000.'));
    await storeLife(r.key, n, t('{part}: lasts {km} km.', { part: r.name, km: num(n) }));
    editing = null;
  }
  const backToStd = (r) => storeLife(r.key, null, t('{part}: back to the suggestion.', { part: r.name }));
  const hide = (r) => storeLife(r.key, 'off', t('{part} is off this page. Its history stays.', { part: r.name }));
  const show = (p) => storeLife(p.key, null, t('{part} is back on this page.', { part: partName(p) }));
  async function addPart(e) {
    e.preventDefault();
    const n = Math.round(Number(String(addLife).replace(/['’,\s]/g, '')));
    if (!addKey) return (msg = t('Choose a part.'));
    if (!(n >= 50 && n <= 200000)) return (msg = t('Type the km as a whole number, e.g. 3000.'));
    const p = bike.parts.find((x) => x.key === addKey);
    await storeLife(addKey, n, t('{part} is on this page now.', { part: partName(p) }));
    startPoint = { key: addKey }; // Noah «1-5a» 01.01.2027, Frage 4a: a new part asks when it was mounted, so it is not «km unknown»
    addKey = '';
    addLife = '';
    msg = '';
  }
  // Velo-Idee 74: a crash or a noise marks a part «check»
  let flagging = $state(null); // part key
  let flagWhy = $state('crash');
  let flagNote = $state('');
  function openFlag(r) {
    editing = null;
    flagging = r.key;
    flagWhy = 'crash';
    flagNote = '';
    tick().then(() => document.querySelector('[data-wear-flag-note]')?.focus());
  }
  // the entries of the ⋯ menu that are not a verb of the app: «Crash or noise?» (not while the part is marked «check») and «Set a start point»
  const rowExtra = (r) => [
    ...(r.state === 'unknown' ? [{ name: t('Set a start point'), explain: t('When the part was mounted, so the app can count its km'), icon: MapPin, run: () => (startPoint = { key: r.key }) }] : []),
    ...(!r.flag ? [{ name: t('Crash or noise?'), explain: t('Mark the part «check» until you have looked at it'), icon: TriangleAlert, run: () => openFlag(r) }] : []),
  ];
  // start points: one window for all parts without one (StartRun), one part alone (StartPointDialog, also right after «Follow another part»)
  let startRun = $state(null); // { keys }
  // «Mehr zum Verschleiss» (closed): the chain row points at the two cards for the chain that sit inside (jump-off from where the need arises, Fertig-Regel 2)
  let moreOpen = $state(false);
  async function openMore() {
    moreOpen = true;
    await tick();
    document.querySelector('[data-morefold="wear-more"]')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  let startPoint = $state(null); // { key }
  async function runSave(key, entry) {
    const b = await db.bikes.get(bike.id);
    await db.bikes.update(bike.id, { parts: withStart(b.parts, key, entry) });
    return b.parts;
  }
  const runUndo = (prev) => db.bikes.update(bike.id, { parts: prev });
  function finishRun({ set, before }) {
    if (set > 0 && before) offerDone(tn(set, '{n} start point set.', '{n} start points set.'), () => runUndo(before));
  }
  async function saveStartPoint(key, entry) {
    const before = await runSave(key, entry);
    offerDone(t('Start point saved: {part}, {date} · {km} km.', { part: partName(view.parts.find((p) => p.key === key) ?? { key }), date: dateOf(entry.date), km: num(entry.km) }), () => runUndo(before));
  }
  async function storeFlag(r, flag, text) {
    const b = await db.bikes.get(bike.id);
    const before = b.parts ?? null;
    await db.bikes.update(b.id, flagChange(ensureParts(b), r.key, flag));
    offerDone(text, () => db.bikes.update(b.id, { parts: before ?? [] }));
  }
  async function saveFlag(e, r) {
    e.preventDefault();
    await storeFlag(r, { why: flagWhy, date: today, note: flagNote }, t('{part} is marked «check».', { part: r.name }));
    flagging = null;
  }
  const clearFlag = (r) => storeFlag(r, null, t('{part}: checked, all fine.', { part: r.name }));
  async function dropPeriod(p) {
    if ((await askDelete({ title: t('Remove the service of {date}?', { date: dateOf(p.from) }), text: t('Only this point on the counter goes. The km stay.'), label: t('Remove') })) !== 'delete') return;
    await deleteWithUndo({
      name: dateOf(p.from),
      text: t('Service of {date} removed.', { date: dateOf(p.from) }),
      run: async () => {
        const b = await db.bikes.get(bike.id);
        const patch = serviceDropDay(b, p.from);
        if (patch) await db.bikes.update(b.id, patch);
        return b.service ?? {};
      },
      undo: (before) => db.bikes.update(bike.id, { service: before }),
    });
  }
</script>

<div class="wearp">
  <VeloHead
    crumbs={[{ label: t('Bike'), href: bikesHash({ tab: 'setup', bike: bike?.id ?? null }) }, { label: t('Care|tab'), href: bikesHash({ tab: 'care', bike: bike?.id ?? null, open: !!bike }) }]}
    title={t('Wear|page')}
    sub={t('km per part, what the parts before lasted, and when the next change is due')}
  />
  <VeloReiter view="wear" bikeId={bike?.id ?? null} />
  {#if !bike}
    <p class="quiet">{t('No bike yet. Add a bike under Bikes first.')}</p>
  {:else}
    {#if bikes.length > 1}
      <BikeChips {bikes} current={bike.id} label={t('Choose a bike')} hrefOf={(b) => bikesHash({ tab: 'care', view: 'wear', bike: b.id })} />
    {/if}

    <section class="wcard" aria-labelledby="w-parts" data-wear-parts>
      <h2 id="w-parts"><Gauge size={20} aria-hidden="true" />{t('Parts')}</h2>
      {#if missing.length >= 2}
        <p class="quiet miss" data-wear-missing>
          <span>{t('The start point is missing for {n} parts.', { n: missing.length })}</span>
          <button type="button" class="btn sm" onclick={() => (startRun = { keys: missing.map((r) => r.key) })} data-wear-start-run>{t('Set start points quickly')}</button>
        </p>
      {/if}
      {#if !rows.length}
        <p class="quiet">{t('No wear parts on this bike yet. Add parts in Bike care.')}</p>
      {/if}
      <ul class="rows">
        {#each rows as r (r.key)}
          <li class="row {r.state}" data-wear={r.key} data-wear-state={r.state}>
            <div class="top">
              <b>{r.name}</b>{#if r.model}<small class="model">{r.model}</small>{/if}
              <span class="badge {r.state}">{r.why === 'flag' ? t('check|wear') : t(STATE[r.state])}</span>
              <!-- «Jedes Ding hat ein ⋯» (Noah «1-5a» 01.01.2027, Frage 1a): three loose links per part became one menu -->
              <ItemMenu name={r.name} verbs={{ rename: { run: () => edit(r), explain: 'How many km the part lasts' }, hide: { run: () => hide(r), explain: 'Off this page, its history stays' } }} extra={rowExtra(r)} />
            </div>
            {#if r.km != null && r.life.km}
              <div class="bar" role="img" aria-label={t('{km} of {life} km', { km: num(r.km), life: num(r.life.km) })}><span style:width="{Math.min(100, Math.round(r.frac * 100))}%"></span></div>
              {#if r.key === 'tyres'}<div class="tread-row" data-wear-tread><TreadDraw frac={r.frac} /></div>{/if}
              <p class="num line">
                {t('{km} of {life} km', { km: num(r.km), life: num(r.life.km) })} ·
                {r.left > 0 ? t('{km} km left', { km: num(r.left) }) : t('{km} km over', { km: num(-r.left) })}{#if dueShown(r.due, today) && r.left > 0}{' · '}{t('about in {month}', { month: month(r.due) })}{/if}
              </p>
            {:else if r.state === 'unknown' && missing.length < 2}
              <!-- with two or more parts the line on top of the card says it once (Noah «1-5a» 01.01.2027, Frage 4a) -->
              <p class="quiet">{t('The app does not know when this part was mounted.')} <button type="button" class="lnk" onclick={() => (startPoint = { key: r.key })} data-wear-start={r.key}>{t('Set a start point')}</button></p>
            {/if}
            {#if whyText(r)}<p class="quiet">{whyText(r)}</p>{/if}
            {#if r.flag}
              <div class="flag" data-wear-flagged={r.flag.why}>
                <TriangleAlert size={16} aria-hidden="true" />
                <span>{t('To check: {what} on {date}', { what: flagName(r.flag.why), date: dateOf(r.flag.date) })}{#if r.flag.note}{' · '}{r.flag.note}{/if}<small>{t('The km alone do not show this. Look at the part, then tap «Checked».')}</small></span>
                <button type="button" class="btn sm" onclick={() => clearFlag(r)} data-wear-unflag><Check size={14} aria-hidden="true" />{t('Checked, all fine')}</button>
              </div>
            {/if}
            {#if r.meas}
              <p class="quiet num" data-wear-meas={r.byMeas ? 'counts' : 'fine'}>{t('Chain checker: {value} % at {km} km ({date})', { value: num(r.meas.value), km: num(r.meas.km), date: dateOf(r.meas.date) })}{' · '}{r.meas.left > 0 ? t('about {km} km to {limit} %', { km: num(r.meas.left), limit: num(r.meas.limit) }) : t('at the limit of {limit} %', { limit: num(r.meas.limit) })}{#if r.byMeas}{' · '}{t('the forecast follows your measurement')}{/if}</p>
            {:else if r.key === 'chain' && r.km != null}
              <p class="quiet" data-wear-meas="none">{t('Measure the chain with a chain checker: the forecast gets more exact.')}</p>
            {/if}
            {#if r.key === 'chain'}
              <p class="quiet" data-wear-chain-more>{t('More for the chain:')} <button type="button" class="lnk" onclick={openMore} data-wear-more-rotation>{t('Chain rotation')}</button>{' · '}<button type="button" class="lnk" onclick={openMore} data-wear-more-brands>{t('What lasts longest')}</button></p>
            {/if}
            {#if r.state === 'soon' || r.state === 'due'}<p class="quiet shopline"><button type="button" class="btn sm" onclick={() => toShop(r)} data-wear-shop={r.key}>{t('On the shopping list')}</button> <a href="#/me/alltag/einkauf" data-wear-shop-open>{t('Open the shopping list')}</a></p>{/if}
            {#if (r.state === 'soon' || r.state === 'due') && bestFor(stats, r.key)}<p class="quiet" data-wear-best>{t('Lasted longest for you: {brand}, about {km} km', { brand: bestFor(stats, r.key).brand, km: num(bestFor(stats, r.key).km) })}</p>{/if}
            {#if r.since}<p class="quiet num">{t('Since the last service on {date}: {km} km', { date: dateOf(r.since.date), km: num(r.since.km) })}</p>{/if}
            <p class="quiet src">{r.life.km ? t('Lasts about {km} km', { km: num(r.life.km) }) : ''}{r.life.km ? ` · ${srcText(r.life)}` : ''}{#if r.cost}{' · '}{t('CHF {chf} per 1000 km', { chf: num(r.cost.chf) })}{/if}</p>
            {#if r.past.length}
              <details class="fold">
                <KlappZeile>{tn(r.past.length, '{n} part before', '{n} parts before')}</KlappZeile>
                <ul class="past">{#each r.past as p (p.from)}<li class="num">{dateOf(p.from)} → {dateOf(p.to)}: {t('{km} km', { km: num(p.km) })}{#if p.model}{' · '}{p.model}{/if}</li>{/each}</ul>
              </details>
            {/if}
            {#if flagging === r.key}
              <form class="edit flagf" onsubmit={(e) => saveFlag(e, r)} data-wear-flag-form>
                <fieldset>
                  <legend class="lbl">{t('What happened?')}</legend>
                  {#each FLAG_KINDS as k (k.key)}<label class="chip"><input type="radio" name="flag-{r.key}" value={k.key} bind:group={flagWhy} />{t(k.name)}</label>{/each}
                </fieldset>
                <label class="wide"><span class="lbl">{t('Note (optional)')}</span><input class="inp" bind:value={flagNote} placeholder={t('e.g. fell on the left side, creaks uphill')} data-wear-flag-note /></label>
                <button type="submit" class="btn sm" data-wear-flag-save>{t('Mark «check»')}</button>
                <button type="button" class="btn sm quiet" onclick={() => (flagging = null)}>{t('Cancel')}</button>
              </form>
            {:else if editing === r.key}
              <form class="edit" onsubmit={(e) => saveLife(e, r)}>
                <label><span class="lbl">{t('Lasts how many km?')}</span><input class="inp num" type="text" inputmode="numeric" bind:value={lifeText} data-wear-life /></label>
                <button type="submit" class="btn sm">{t('Save')}</button>
                {#if r.life.source === 'own'}<button type="button" class="btn sm quiet" onclick={() => { editing = null; backToStd(r); }} data-wear-std><RotateCcw size={14} aria-hidden="true" />{t('Back to the suggestion')}</button>{/if}
                <button type="button" class="btn sm quiet" onclick={() => (editing = null)}>{t('Cancel')}</button>
              </form>
              {#if msg}<p class="err" role="alert">{msg}</p>{/if}
            {/if}
          </li>
        {/each}
      </ul>
      {#if addable.length}
        <form class="add" onsubmit={addPart}>
          <span class="lbl">{t('Follow another part')}</span>
          <select class="sel" aria-label={t('Part')} bind:value={addKey} data-wear-add-part>
            <option value="">{t('Choose a part')}</option>
            {#each addable as p (p.key)}<option value={p.key}>{partName(p)}</option>{/each}
          </select>
          <input class="inp num" type="text" inputmode="numeric" aria-label={t('Lasts how many km?')} placeholder={t('km, e.g. 5000')} bind:value={addLife} data-wear-add-life />
          <button type="submit" class="btn sm" data-wear-add><Plus size={14} aria-hidden="true" />{t('Add|part')}</button>
        </form>
        {#if msg && !editing}<p class="err" role="alert">{msg}</p>{/if}
      {/if}
      {#if hidden.length}
        <p class="quiet hid">{t('Off this page:')} {#each hidden as p, i (p.key)}<button type="button" class="lnk" onclick={() => show(p)} data-wear-show={p.key}>{partName(p)}</button>{i < hidden.length - 1 ? ', ' : ''}{/each}</p>
      {/if}
    </section>
    <section class="wcard" aria-labelledby="w-count" data-wear-counter>
      <h2 id="w-count">{t('Counter')}</h2>
      <p class="big num">{typeof bike.km === 'number' ? t('{km} km in total', { km: num(bike.km) }) : t('km not known yet')}</p>
      {#if now}
        <p class="num" data-wear-since>{now.km != null ? t('Since the last service on {date}: {km} km · {days} days', { date: dateOf(now.from), km: num(now.km), days: num(now.days) }) : t('Since the last service on {date}: {days} days', { date: dateOf(now.from), days: num(now.days) })}</p>
      {:else if lastPart}
        <p class="num" data-wear-since data-wear-since-part>{lastPart.since.km != null ? t('Last service: {date} ({part}) · {km} km since', { date: dateOf(lastPart.since.date), part: lastPart.name, km: num(lastPart.since.km) }) : t('Last service: {date} ({part})', { date: dateOf(lastPart.since.date), part: lastPart.name })}</p>
      {:else}
        <p class="quiet">{t('No service recorded yet. Log a workshop visit or tap «Service done» in Bike care.')}</p>
      {/if}
      {#if perWeek}<p class="quiet num">{t('Your pace: about {km} km a week (last {n} weeks).', { km: num(perWeek), n: WEEKS })}</p>{/if}
      {#if periods.length > 1}
        <details class="fold">
          <KlappZeile>{tn(periods.length, '{n} service period', '{n} service periods')}</KlappZeile>
          <ul class="periods">
            {#each periods as p (p.from)}
              <li data-wear-period={p.from}>
                <span class="num">{dateOf(p.from)} → {p.now ? t('today') : dateOf(p.to)}</span>
                <span class="num">{p.km != null ? `${num(p.km)} km · ` : ''}{tn(p.days, '{n} day', '{n} days')}</span>
                {#if p.visitId}<a class="lnk" href={bikesHash({ tab: 'shop', bike: bike.id, visit: p.visitId })}>{t('Visit')}</a>{:else}<button type="button" class="ib" aria-label={t('Remove the service of {date}', { date: dateOf(p.from) })} onclick={() => dropPeriod(p)}><Trash2 size={16} aria-hidden="true" /></button>{/if}
              </li>
            {/each}
          </ul>
        </details>
      {/if}
    </section>

    <!-- «Das Velo im Griff»: costs only while a part runs out; the rest of the small cards behind one closed line (Noah «1-5a» 01.01.2027, Frage 5a) -->
    <div class="gp">
      <WearCosts {rows} bike={view} />
    </div>
    <WetChainHint {bike} />
    <StandCheck {bike} />
    <ChainPlan {bike} />

    <details class="wcard how" data-wear-how>
      <KlappZeile>{t('How it works')}</KlappZeile>
      <ul>
        <li>{t('The total km of the bike always stay, like the odometer of a car.')}</li>
        <li>{t('A workshop visit sets the counters back: a replaced part starts again at 0 km, a serviced part at 0 km since the service. «Service of the whole bike» sets the bike counter to 0.')}</li>
        <li>{t('How long a part lasts starts with a suggestion and learns from your own changes. You can type your own value.')}</li>
        <li>{t('The date is a guess from your km of the last {n} weeks.', { n: WEEKS })}</li>
      </ul>
    </details>

    <div class="gp">
      <MoreFold id="wear-more" bind:open={moreOpen} title={t('More for wear')} sub={t('Chain rotation, noises, brands, reminders')}>
        <ChainRotation {bike} />
        <NoiseCard {bike} {view} />
        <GriffMore {bike} {stats} part="brands" />
        <GriffMore {bike} {stats} part="prefs" />
      </MoreFold>
      <GriffMore {bike} {stats} part="pages" />
    </div>
    <p class="quiet"><a class="lnk" href={bikesHash({ tab: 'shop', bike: bike.id })}>{t('Workshop visits and receipts')}<ChevronRight size={14} aria-hidden="true" /></a></p>
    {#if startRun}
      <StartRun bike={view} keys={startRun.keys} entries={entries.filter((e) => e.bikeId === bike.id)} {today} onsave={runSave} onundo={runUndo} onfinish={finishRun} onclose={() => (startRun = null)} />
    {/if}
    {#if startPoint && view.parts.find((p) => p.key === startPoint.key)}
      {#key startPoint.key}
        <StartPointDialog bike={view} part={view.parts.find((p) => p.key === startPoint.key)} {bikes} {entries} missing={[]} onsave={(e) => saveStartPoint(startPoint.key, e)} onclose={() => (startPoint = null)} />
      {/key}
    {/if}
  {/if}
</div>

<style>
  .tread-row {
    margin: 6px 0 2px;
  }
  .wearp {
    min-width: 0;
  }
  .wcard {
    margin: 0 0 14px;
    padding: 14px 16px;
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--paper);
    min-width: 0;
  }
  .how ul {
    margin: 0;
    padding-left: 18px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  h2 {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 8px;
    font-size: var(--fs-card);
  }
  .big {
    margin: 0 0 4px;
    font-size: var(--fs-sub);
    font-weight: 600;
  }
  p {
    margin: 0 0 6px;
    overflow-wrap: break-word;
  }
  .quiet {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .miss {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 12px;
    margin: 0 0 10px;
  }
  .shopline {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 12px;
  }
  .shopline a {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    color: var(--accent);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 0 0 14px;
  }
  .rows,
  .periods,
  .past {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .row {
    padding: 12px 0;
    border-top: 1px solid var(--line);
    min-width: 0;
  }
  .row:first-child {
    border-top: 0;
    padding-top: 0;
  }
  .top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 8px;
    margin: 0 0 6px;
  }
  .model {
    color: var(--ink-2);
  }
  .badge {
    margin-left: auto;
    padding: 1px 8px;
    border-radius: 999px;
    font-size: var(--fs-small);
    background: var(--paper-2);
    color: var(--ink-2);
  }
  .badge.due {
    background: var(--bad-soft);
    color: var(--bad);
  }
  .badge.soon {
    background: var(--warn-soft);
    color: var(--warn);
  }
  .badge.ok {
    background: var(--ok-soft);
    color: var(--ok);
  }
  .bar {
    height: 8px;
    border-radius: 4px;
    background: var(--paper-2);
    overflow: hidden;
    margin: 0 0 6px;
  }
  .bar span {
    display: block;
    height: 100%;
    background: var(--ok);
  }
  .soon .bar span {
    background: var(--warn);
  }
  .due .bar span {
    background: var(--bad);
  }
  .periods li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 12px;
    min-height: 40px;
    font-size: var(--fs-small);
  }
  .past li {
    font-size: var(--fs-small);
    padding: 2px 0;
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 14px;
  }
  .lnk {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: 40px;
    padding: 0;
    border: 0;
    background: none;
    color: var(--accent);
    font: inherit;
    font-size: var(--fs-small);
    cursor: pointer;
  }
  .ib {
    min-width: 40px;
    min-height: 40px;
    border: 0;
    background: none;
    color: var(--ink-2);
    cursor: pointer;
  }
  /* Velo-Idee 74: a part marked «check» */
  .flag {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 8px;
    margin: 6px 0;
    padding: 10px 12px;
    border-radius: 12px;
    background: var(--warn-soft);
    color: var(--ink);
  }
  .flag :global(svg) {
    color: var(--warn);
    margin-top: 3px;
  }
  .flag span {
    flex: 1 1 200px;
  }
  .flag small {
    display: block;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .flagf fieldset {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    flex: 1 0 100%;
    margin: 0;
    padding: 0;
    border: 0;
  }
  .flagf legend {
    margin-bottom: 4px;
  }
  .flagf .chip {
    flex-direction: row;
    align-items: center;
    gap: 6px;
    min-height: 40px;
    padding: 0 12px;
    border: 1px solid var(--line);
    border-radius: 99px;
  }
  .flagf .wide {
    flex: 1 0 100%;
  }
  .flagf .wide .inp {
    width: 100%;
  }
  .edit,
  .add {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 8px;
    margin: 8px 0 0;
  }
  .edit label {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .edit .inp,
  .add .inp {
    width: 9rem;
    min-height: var(--tap);
  }
  .add {
    padding-top: 12px;
    border-top: 1px solid var(--line);
  }
  .add .lbl {
    flex: 1 0 100%;
  }
  .add .sel {
    flex: 1 1 160px;
    min-width: 0;
    min-height: var(--tap);
  }
  .err {
    color: var(--bad);
    font-size: var(--fs-small);
  }
</style>
