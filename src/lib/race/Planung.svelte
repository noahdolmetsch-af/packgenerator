<script>
  /**
   * «Rennplanung» (Noah 05.12.2026 «1a 2a 3a 4a 5b»): the first tab of a race. One list of the points you plan before a
   * long race, in four groups, each with its state and a link to the part where you do it. The state comes from what
   * the race already knows (planung-lib.js); a point you ticked off by hand counts as done. Gets `ctx` from RaceDetail.
   */
  import { Check, ChevronRight, TriangleAlert, Bell } from '@lucide/svelte';
  import { planungOf, countOf, tickPatch, hidePatch, sumPatch, remindsToMove, remindPatch, snapsOf, takeCounts, GROUPS } from './planung-lib.js';
  import LinkRow from '../ui/LinkRow.svelte'; // the two quiet links in one row of chips (Noah «1-5a» 18.12.2026)
  import Cols from '../ui/Cols.svelte';
  import ItemMenu from '../ui/ItemMenu.svelte'; // «Jedes Ding hat ein ⋯»: every point can be hidden for this race
  import { offerDone } from '../ui/rename.svelte.js';
  import PlanungSheet from './PlanungSheet.svelte';
  import { lackedPast, excessPast, lackedByPoint, lackedTexts } from './lacked-lib.js';
  import PlanungUebernehmen from './PlanungUebernehmen.svelte';
  import PlanungStaende from './PlanungStaende.svelte';
  import { liveQuery } from 'dexie';
  import { sunTimes } from '../blockplan.js';
  import { wearRows, wearForTrip } from '../wear.js'; // «Verschleiss»: parts that run out before or on the race
  import { withVisits } from '../workshop.js';
  import { db } from '../db.js';
  import { updateTodo } from '../merkendb.js';
  import { t, tn, num, locale } from '../i18n.svelte.js';

  let { ctx } = $props();
  // the sun at the start of the route, so the lights can be counted against the night
  const startPt = $derived(ctx.pts?.[0] ?? null);
  const kmQ = liveQuery(() => db.kmBook.toArray());
  const homeQ = liveQuery(() => db.settings.get('homePlace'));
  const visitsQ = liveQuery(() => db.visits.toArray());
  const wear = $derived(ctx.bike && ctx.trip?.startDate ? wearForTrip(wearRows(withVisits(ctx.bike, $visitsQ ?? []), { entries: $kmQ ?? [], today: ctx.today }), { ...ctx.trip, route: ctx.stored?.route ?? ctx.trip.route }, ctx.today) : []);
  const pctx = $derived({ ...ctx, wear, sun: (day) => (startPt ? sunTimes(day, Number(startPt.lat), Number(startPt.lon)) : null), sunAt: (lat, lon, day) => sunTimes(day, lat, lon), home: $homeQ?.value ?? null });
  const points = $derived(planungOf(pctx, t));
  // «What was missing?» (Noah 12.12.2026 «7»): what you wrote down after your earlier races, by point
  const lackedBy = $derived(lackedByPoint(lackedPast(pctx)));
  const lackedSay = (key) => {
    const tx = lackedTexts(lackedBy[key] ?? []);
    return tx.slice(0, 2).join(', ') + (tx.length > 2 ? ' …' : '');
  };
  // «What was too much?» (Noah 13.12.2026 «a»): the same, for what you carried but did not need
  const excessBy = $derived(lackedByPoint(excessPast(pctx)));
  const excessSay = (key) => {
    const tx = lackedTexts(excessBy[key] ?? []);
    return tx.slice(0, 2).join(', ') + (tx.length > 2 ? ' …' : '');
  };
  let openKey = $state('');
  let taking = $state(false);
  let keeping = $state(false);
  const openPoint = $derived(points.find((p) => p.key === openKey) ?? null);
  // the start day moved: the reminders that count from it move with it (their to-dos too)
  let moving = false;
  $effect(() => {
    const moves = remindsToMove(ctx.stored, ctx.trip.startDate ?? '');
    if (!moves.length || moving) return;
    moving = true;
    (async () => {
      for (const m of moves) {
        await updateTodo(db, m.todoId, { due: m.day });
        await ctx.save((cur) => (cur.planung?.remind?.[m.key] ? { ...cur, ...remindPatch(cur, m.key, { ...cur.planung.remind[m.key], day: m.day }) } : cur));
      }
      moving = false;
    })();
  });
  const snapN = $derived(snapsOf(ctx.stored).length);
  // «Take over» is quiet while no other race has a planning: it still opens (and says so), but it does not look like an action
  const canTake = $derived((ctx.trips ?? []).some((tr) => tr.id !== ctx.trip.id && ctx.races?.[tr.id] && Object.values(takeCounts(ctx.races[tr.id])).some((n) => n > 0)));
  const count = $derived(countOf(points));
  const next = $derived(points.find((p) => !p.hidden && p.state !== 'done') ?? null);
  const hiddenPoints = $derived(points.filter((p) => p.hidden));
  let showHidden = $state(false);
  const toStart = $derived(ctx.trip.startDate ? Math.round((Date.parse(`${ctx.trip.startDate}T12:00:00Z`) - Date.parse(`${ctx.today}T12:00:00Z`)) / 864e5) : null);
  const seenArgs = (a) => (a ? { ...a, ...(a.h != null ? { h: num(a.h) } : {}) } : undefined);
  const say = (p) => (p.text ? t(p.text, p.args ? { ...p.args, ...(p.args.kg != null ? { kg: num(p.args.kg) } : {}), ...(p.args.h != null ? { h: num(p.args.h) } : {}) } : undefined) : p.ticked ? t('Ticked off by you|planung') : p.hint ? t(p.hint) : t('Nothing yet'));
  const dayOf = (d) => new Date(`${d}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short' });
  // every save builds its change from the record as it is in the store at that moment (two quick taps must both count)
  const tick = (p) => ctx.save((cur) => ({ ...cur, ...tickPatch(cur, p.key, !p.ticked) }));
  // «Erledigt» in the window of a point (Noah «1-5a» 18.12.2026): ticks it off and offers Undo
  async function markDone(key) {
    const title = t(points.find((p) => p.key === key)?.title ?? key);
    await ctx.save((cur) => ({ ...cur, ...tickPatch(cur, key, true) }));
    offerDone(t('«{title}» is ticked off.|planung', { title }), () => ctx.save((cur) => ({ ...cur, ...tickPatch(cur, key, false) })));
  }
  // «Ausblenden» (Noah «2a» 10.12.2026): a point that does not fit this race goes away from the list and from the count; nothing is deleted, «Hidden» brings it back
  const setHidden = (key, on) => ctx.save((cur) => ({ ...cur, ...hidePatch(cur, key, on) }));
  async function hide(p) {
    const key = p.key;
    await setHidden(key, true);
    offerDone(t('«{title}» is hidden for this race.', { title: t(p.title) }), () => setHidden(key, false));
  }
  // the count is kept with the race, so the race row in Touren can name it (planung-lib.js sumPatch); it refreshes whenever this tab is open
  $effect(() => {
    if (!sumPatch(ctx.stored, points)) return;
    ctx.save((cur) => {
      const patch = sumPatch(cur, points);
      return patch ? { ...cur, ...patch } : cur;
    });
  });
</script>

<div class="pl" data-race-part="planung" data-planung>
  <section class="pl-sum" data-planung-sum data-race-box="planung">
    <div class="pl-big"><b>{count.done}</b> {t('of {n}', { n: count.of })}</div>
    <p class="pl-sub">
      {t('points done')}{#if toStart != null && toStart >= 0}{' '}· {tn(toStart, 'starts in {n} day', 'starts in {n} days')}{/if}
    </p>
    <div class="pl-bar" aria-hidden="true">
      {#each count.groups as g (g.key)}
        <i style:flex={g.of}><b style:width="{g.of ? Math.round((g.done / g.of) * 100) : 0}%"></b></i>
      {/each}
    </div>
    {#if next}<p class="pl-next">{t('Next: {title}', { title: t(next.title) })}</p>{/if}
    <LinkRow class="pl-acts">
      <button type="button" class="btn btn-link" class:pl-quiet={!canTake} onclick={() => (taking = true)} data-planung-take-open>{t('Take over from another race')}</button>
      <button type="button" class="btn btn-link" onclick={() => (keeping = true)} data-planung-snaps-open>{t('Keep a state')}{#if snapN}{' '}({snapN}){/if}</button>
    </LinkRow>
  </section>

  <Cols min={420} gap="var(--sp-6)" rowGap="16px" data-planung-groups>
  {#each GROUPS as g (g.key)}
    {@const c = count.groups.find((x) => x.key === g.key)}
    {#if c.of > 0}
    <section class="pl-sec" aria-labelledby="pl-{g.key}" data-planung-group={g.key}>
      <div class="pl-sech">
        <h2 id="pl-{g.key}">{t(g.title)}</h2>
        <span class="pl-sub">{t('{a} of {b}', { a: c.done, b: c.of })}</span>
      </div>
      <ul class="pl-card">
        {#each points.filter((p) => p.group === g.key && !p.hidden) as p (p.key)}
          <li class="pl-row" data-planung-point={p.key} data-state={p.state}>
            <button
              type="button"
              class="pl-st"
              class:done={p.state === 'done'}
              class:begun={p.state === 'begun'}
              class:warn={p.state === 'warn'}
              aria-pressed={p.state === 'done'}
              aria-label={p.state === 'done' ? t('Done: {title}. Tap to take the tick back.', { title: t(p.title) }) : t('Tick off: {title}', { title: t(p.title) })}
              disabled={p.auto && !p.ticked}
              onclick={() => tick(p)}
            >
              {#if p.state === 'done'}<Check size={14} strokeWidth={2.5} aria-hidden="true" />{:else if p.state === 'warn'}<TriangleAlert size={14} aria-hidden="true" />{/if}
            </button>
            <ItemMenu name={t(p.title)} verbs={{ hide: { run: () => hide(p), explain: 'Away from the list and the count, it comes back under «Hidden»' } }}>
            <button type="button" class="pl-go" onclick={() => (openKey = p.key)} data-planung-open={p.key}>
              <span class="pl-tx"><b>{t(p.title)}</b>{#if p.text || !p.seen}<small>{say(p)}</small>{/if}{#if p.seen}<small class="pl-seen" data-planung-seen={p.key}>{t(p.seen.text, seenArgs(p.seen.args))}</small>{/if}{#if lackedBy[p.key]}<small class="pl-lack" data-planung-lacked={p.key}>{t('Missing last time: {what}', { what: lackedSay(p.key) })}</small>{/if}{#if excessBy[p.key]}<small class="pl-lack" data-planung-excess={p.key}>{t('Too much last time: {what}', { what: excessSay(p.key) })}</small>{/if}</span>
              {#if p.remind}<span class="pl-due" data-planung-bell><Bell size={14} aria-hidden="true" /> {dayOf(p.remind.day)}</span>{:else if p.due && p.state !== 'done'}<span class="pl-due" class:late={p.due.days < 0}>{p.due.days < 0 ? t('overdue') : tn(p.due.days, 'in {n} day', 'in {n} days')}</span>{/if}
              <ChevronRight size={16} aria-hidden="true" />
            </button>
            </ItemMenu>
          </li>
        {/each}
      </ul>
    </section>
    {/if}
  {/each}
  </Cols>
  {#if hiddenPoints.length}
    <section class="pl-hid" data-planung-hidden>
      <button type="button" class="pl-take" aria-expanded={showHidden} onclick={() => (showHidden = !showHidden)} data-planung-hidden-open>{t('Hidden ({n})', { n: hiddenPoints.length })}</button>
      {#if showHidden}
        <ul class="pl-card">
          {#each hiddenPoints as p (p.key)}
            <li class="pl-hrow" data-planung-hidden-point={p.key}>
              <span>{t(p.title)}</span>
              <button type="button" class="pl-take" onclick={() => setHidden(p.key, false)} data-planung-unhide={p.key}>{t('Show again|planung')}</button>
            </li>
          {/each}
        </ul>
      {/if}
    </section>
  {/if}
  <p class="pl-foot">{t('A point ticks itself when the race knows the answer. Everything else you tick off yourself.')}</p>
</div>
{#if openPoint}<PlanungSheet ctx={pctx} point={openPoint} onclose={() => (openKey = '')} onmarkdone={markDone} />{/if}
{#if taking}<PlanungUebernehmen {ctx} onclose={() => (taking = false)} />{/if}
{#if keeping}<PlanungStaende {ctx} onclose={() => (keeping = false)} />{/if}

<style>
  .pl {
    display: grid;
    gap: 16px;
    grid-template-columns: minmax(0, 1fr);
    min-width: 0;
  }
  .pl h2 {
    margin: 0;
    font: 700 var(--fs-section) / 1.2 var(--font-body);
  }
  .pl p {
    margin: 0;
  }
  .pl-sub {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .pl-sum {
    display: grid;
    gap: 8px;
    grid-template-columns: minmax(0, 1fr);
    padding: 16px;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: var(--card-shadow);
  }
  .pl-big {
    color: var(--ink-2);
    font-size: var(--fs-sub);
  }
  .pl-big b {
    color: var(--ink);
    font-size: var(--fs-num);
    font-variant-numeric: tabular-nums;
  }
  .pl-bar {
    display: flex;
    gap: 4px;
  }
  .pl-bar i {
    display: block;
    min-width: 0;
    height: 8px;
    border-radius: 4px;
    background: var(--paper-2);
    overflow: hidden;
  }
  .pl-bar b {
    display: block;
    height: 8px;
    background: var(--accent);
  }
  .pl-next {
    color: var(--ink-2);
    font-size: var(--fs-label);
  }
  .pl-quiet {
    color: var(--ink-3);
  }
  .pl-take {
    min-height: var(--tap);
    padding: 0;
    border: 0;
    background: none;
    color: var(--accent);
    font: 600 var(--fs-label) var(--font-body);
    text-decoration: underline;
    cursor: pointer;
  }
  .pl-sec {
    display: grid;
    gap: 8px;
    grid-template-columns: minmax(0, 1fr);
    min-width: 0;
  }
  .pl-sech {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 10px;
  }
  .pl-card {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    margin: 0;
    padding: 0 16px;
    list-style: none;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: var(--card-shadow);
    min-width: 0;
  }
  .pl-row {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: 12px;
    border-top: 1px solid var(--line);
    min-width: 0;
  }
  /* the menu wraps the row's button; its «…» becomes the third cell of the row */
  .pl-row :global(.im) {
    display: contents;
  }
  .pl-hid {
    display: grid;
    gap: 8px;
    justify-items: start;
  }
  .pl-hid .pl-card {
    justify-self: stretch;
  }
  .pl-hrow {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    min-height: var(--row);
    border-top: 1px solid var(--line);
  }
  .pl-hrow:first-child {
    border-top: 0;
  }
  .pl-hrow span {
    min-width: 0;
    overflow-wrap: break-word;
  }
  .pl-row:first-child {
    border-top: 0;
  }
  .pl-st {
    display: grid;
    place-items: center;
    width: var(--tap-sq);
    height: var(--tap-sq);
    padding: 0;
    border: 2px solid var(--ink-3);
    border-radius: 50%;
    background: transparent;
    color: var(--paper);
    cursor: pointer;
  }
  .pl-st.begun {
    border-color: var(--accent);
    background: linear-gradient(90deg, var(--accent) 50%, transparent 50%);
  }
  .pl-st.done {
    border-color: var(--ok);
    background: var(--ok);
  }
  .pl-st.warn {
    border-color: var(--warn);
    color: var(--warn);
  }
  .pl-st:disabled {
    cursor: default;
  }
  .pl-go {
    width: 100%;
    border: 0;
    background: none;
    text-align: left;
    font: inherit;
    cursor: pointer;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto auto;
    align-items: center;
    gap: 8px;
    min-height: var(--row);
    padding: 8px 0;
    color: var(--ink);
    text-decoration: none;
    min-width: 0;
  }
  .pl-tx {
    display: grid;
    min-width: 0;
  }
  .pl-tx b {
    font: 600 var(--fs-body) / 1.3 var(--font-body);
    overflow-wrap: break-word;
  }
  .pl-tx small {
    color: var(--ink-3);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
  .pl-tx .pl-seen,
  .pl-tx .pl-lack {
    color: var(--ink-2);
  }
  .pl-due {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: var(--ink-2);
    font-size: var(--fs-small);
    white-space: nowrap;
  }
  .pl-due.late {
    color: var(--warn);
  }
  .pl-foot {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
</style>
