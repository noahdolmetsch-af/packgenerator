<script>
  /**
   * «Rennplanung» (Noah 05.12.2026 «1a 2a 3a 4a 5b»): the first tab of a race. One list of the points you plan before a
   * long race, in four groups, each with its state and a link to the part where you do it. The state comes from what
   * the race already knows (planung-lib.js); a point you ticked off by hand counts as done. Gets `ctx` from RaceDetail.
   */
  import { Check, ChevronRight, TriangleAlert } from '@lucide/svelte';
  import { planungOf, countOf, tickPatch, GROUPS } from './planung-lib.js';
  import { t, tn, num, locale } from '../i18n.svelte.js';

  let { ctx } = $props();
  const points = $derived(planungOf(ctx, t));
  const count = $derived(countOf(points));
  const next = $derived(points.find((p) => p.state !== 'done') ?? null);
  const toStart = $derived(ctx.trip.startDate ? Math.round((Date.parse(`${ctx.trip.startDate}T12:00:00Z`) - Date.parse(`${ctx.today}T12:00:00Z`)) / 864e5) : null);
  const say = (p) => (p.text ? t(p.text, p.args ? { ...p.args, ...(p.args.kg != null ? { kg: num(p.args.kg) } : {}) } : undefined) : t('Nothing yet'));
  const dayOf = (d) => new Date(`${d}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short' });
  const tick = (p) => ctx.save(tickPatch(ctx.stored, p.key, !p.ticked));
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
  </section>

  {#each GROUPS as g (g.key)}
    {@const c = count.groups.find((x) => x.key === g.key)}
    <section class="pl-sec" aria-labelledby="pl-{g.key}" data-planung-group={g.key}>
      <div class="pl-sech">
        <h2 id="pl-{g.key}">{t(g.title)}</h2>
        <span class="pl-sub">{t('{a} of {b}', { a: c.done, b: c.of })}</span>
      </div>
      <ul class="pl-card">
        {#each points.filter((p) => p.group === g.key) as p (p.key)}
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
              {#if p.state === 'done'}<Check size={14} strokeWidth={3} aria-hidden="true" />{:else if p.state === 'warn'}<TriangleAlert size={14} aria-hidden="true" />{/if}
            </button>
            <a class="pl-go" href={p.href}>
              <span class="pl-tx"><b>{t(p.title)}</b><small>{say(p)}</small></span>
              {#if p.due && p.state !== 'done'}<span class="pl-due" class:late={p.due.days < 0}>{p.due.days < 0 ? t('overdue') : tn(p.due.days, 'in {n} day', 'in {n} days')}</span>{/if}
              <ChevronRight size={16} aria-hidden="true" />
            </a>
          </li>
        {/each}
      </ul>
    </section>
  {/each}
  <p class="pl-foot">{t('A point ticks itself when the race knows the answer. Everything else you tick off yourself.')}</p>
</div>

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
    grid-template-columns: auto minmax(0, 1fr);
    align-items: center;
    gap: 12px;
    border-top: 1px solid var(--line);
    min-width: 0;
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
  .pl-due {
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
