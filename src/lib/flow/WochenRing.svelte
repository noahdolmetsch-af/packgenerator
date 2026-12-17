<script>
  /**
   * «Wochenring» (Noah «D und E» 13.12.2026, Skizze D): the goals of the week as a ring, one segment per goal. A full segment is a goal reached, a pale one
   * is started, an empty one is still open. A row of the list under the ring (a real button) lights its segment and puts its numbers in the middle.
   * «Drei Ringe» (Noah «5a» 13.12.2026, Paket 2b): one ring per kind of activity (Bewegen, Erholung, Achtsam, Alltag; only those with a goal), the outer one is Bewegen,
   * with «Serie» («3 weeks in a row»). Only a look back: nothing is rated, no colour of «good» or «bad». The numbers come from weekGoalRows() (weekreview.js).
   */
  import { t, tn, num } from '../i18n.svelte.js';

  /** rows: weekGoalRows() → [{ id, act, n, of, met, daily }]; nameOf: id → shown name; streak: weekStreak() or null */
  let { rows = [], nameOf = (r) => r.id, streak = null } = $props();

  let pick = $state(null);
  let all = $state(false);
  const SHOW = 6; // the list shows this many rows; a long list of goals folds the rest behind one button
  const SIZE = 120;
  const MID = SIZE / 2;
  const STEP = 11; // distance between two rings
  const GAP = 6; // degrees between segments
  const KINDS = ['move', 'rest', 'mind', 'everyday']; // outside in
  const kindOf = (r) => (KINDS.includes(r.act?.ring) ? r.act.ring : 'everyday');
  const KIND_NAME = $derived({ move: t('Move|ring'), rest: t('Recovery|ring'), mind: t('Mindful|ring'), everyday: t('Everyday|ring') });
  const polar = (R, deg) => [MID + R * Math.sin((deg * Math.PI) / 180), MID - R * Math.cos((deg * Math.PI) / 180)];
  const arc = (R, from, to) => {
    const [x1, y1] = polar(R, from);
    const [x2, y2] = polar(R, to);
    return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${R} ${R} 0 ${to - from > 180 ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
  };
  /* a ring reads like a progress arc: reached first, then started, then open (the order of the list is the same) */
  const RANK = { met: 0, part: 1, open: 2 };
  const stateOf = (r) => (r.met ? 'met' : r.n > 0 ? 'part' : 'open');
  const byState = (a, b) => RANK[stateOf(a)] - RANK[stateOf(b)];
  /** the rings that have goals, outside in: { kind, rows, met } */
  const rings = $derived(KINDS.map((kind) => ({ kind, rows: rows.filter((r) => kindOf(r) === kind).sort(byState) })).filter((g) => g.rows.length).map((g) => ({ ...g, met: g.rows.filter((r) => r.met).length })));
  const sorted = $derived(rings.flatMap((g) => g.rows));
  /* a folded list shows SHOW rows, but every kind keeps at least its first row, so no ring is left without its heading */
  const shownRows = $derived.by(() => {
    if (all || sorted.length <= SHOW) return sorted;
    const keep = new Set(rings.map((g) => g.rows[0]));
    for (const r of sorted) if (keep.size < SHOW) keep.add(r);
    return sorted.filter((r) => keep.has(r));
  });
  /** the shown rows grouped by kind, outside in: { kind, rows, met, of } (the numbers are those of the whole kind, also when the list is folded) */
  const groups = $derived(rings.map((g) => ({ ...g, of: g.rows.length, rows: g.rows.filter((r) => shownRows.includes(r)) })).filter((g) => g.rows.length));
  const R0 = $derived(rings.length > 1 ? 50 : 46);
  const segs = $derived(
    rings.flatMap((g, gi) => {
      const k = g.rows.length || 1;
      const step = 360 / k;
      const R = R0 - gi * STEP;
      return g.rows.map((r, i) => ({ r, kind: g.kind, d: arc(R, i * step + GAP / 2, (i + 1) * step - GAP / 2), state: stateOf(r) }));
    }),
  );
  const met = $derived(rows.filter((r) => r.met).length);
  const shown = $derived(rows.find((r) => r.id === pick) ?? null);
  const statusOf = (r) => (r.met ? t('reached|ring') : r.n > 0 ? t('started|ring') : t('still open|ring'));
</script>

<section class="card wcard wring" data-wr="ring" data-wring aria-labelledby="wr-ring">
  <h2 id="wr-ring">{t('Goals as a ring')}</h2>
  <div class="body">
    <div class="rg" role="img" aria-label={t('{n} of {m} goals reached', { n: met, m: rows.length })}>
      <svg viewBox="0 0 {SIZE} {SIZE}" aria-hidden="true">
        {#each segs as s (s.r.id)}
          <path d={s.d} class="seg {s.state} k-{s.kind}" class:on={pick === s.r.id} data-ring-seg={s.r.id} data-ring-state={s.state} />
        {/each}
      </svg>
      <div class="mid" aria-hidden="true">
        <b class="num">{shown ? t('{n} of {m}', { n: num(shown.n), m: num(shown.of) }) : t('{n} of {m}', { n: num(met), m: num(rows.length) })}</b>
        <small>{shown ? nameOf(shown) : t('Goals reached')}</small>
      </div>
    </div>
    <div class="side">
      {#if streak && streak.n >= 2}
        <p class="streak" data-ring-streak>{tn(streak.n, 'Series: {n} week in a row with all goals reached in «{ring}».', 'Series: {n} weeks in a row with all goals reached in «{ring}».', { ring: KIND_NAME[streak.ring] })}</p>
      {/if}
      {#each groups as g (g.kind)}
        <section class="grp k-{g.kind}" data-ring-kind={g.kind} aria-label={KIND_NAME[g.kind]}>
          {#if rings.length > 1}<h3 class="gh"><i aria-hidden="true"></i>{KIND_NAME[g.kind]} <span class="num">{t('{n} of {m}', { n: num(g.met), m: num(g.of) })}</span></h3>{/if}
          <ul class="leg">
            {#each g.rows as r (r.id)}
              <li>
                <button type="button" class="row" class:on={pick === r.id} aria-pressed={pick === r.id} onclick={() => (pick = pick === r.id ? null : r.id)} data-ring-row={r.id}>
                  <i class="swatch k-{kindOf(r)} {r.met ? 'met' : r.n > 0 ? 'part' : 'open'}" aria-hidden="true"></i>
                  <span class="nm">{nameOf(r)}</span>
                  <span class="v num">{t('{n} of {m}', { n: num(r.n), m: num(r.of) })}<span class="rsr"> · {statusOf(r)}</span></span>
                </button>
              </li>
            {/each}
          </ul>
        </section>
      {/each}
      {#if rows.length > SHOW}
        <button type="button" class="row more" onclick={() => (all = !all)} data-ring-all>{all ? t('Show fewer|ring') : t('Show all {n}|ring', { n: rows.length })}</button>
      {/if}
    </div>
  </div>
  <p class="cap">{rings.length > 1 ? t('One ring per kind of activity, the outer one is Move. A full segment is a goal reached, a pale one is started, an empty one is still open. Tap a row to see its segment. Only a look back, nothing is rated.|rings') : t('A full segment is a goal reached, a pale one is started, an empty one is still open. Tap a row to see its segment. Only a look back, nothing is rated.')}</p>
</section>

<style>
  .wring {
    display: flex;
    flex-direction: column;
    gap: var(--sp-3);
    min-width: 0;
    margin: 0;
    padding: var(--sp-4);
  }
  .body {
    display: flex;
    align-items: center;
    gap: var(--sp-4);
    min-width: 0;
  }
  .rg {
    position: relative;
    flex: 0 0 auto;
    inline-size: 11rem;
    aspect-ratio: 1;
  }
  svg {
    display: block;
    inline-size: 100%;
    block-size: 100%;
  }
  .seg {
    fill: none;
    stroke-width: 8;
    stroke-linecap: round;
    transition: stroke-width 0.15s var(--ease-out);
  }
  /* one calm colour per kind of activity; the shade tells the state */
  .k-move {
    --c: var(--accent);
  }
  .k-rest {
    --c: #3f7fbf;
  }
  .k-mind {
    --c: #c98a1e;
  }
  .k-everyday {
    --c: #8c6bb8;
  }
  .seg.met,
  .swatch.met {
    stroke: var(--c, var(--accent));
    background: var(--c, var(--accent));
  }
  .seg.part,
  .swatch.part {
    stroke: color-mix(in srgb, var(--c, var(--accent)) 40%, var(--accent-soft));
    background: color-mix(in srgb, var(--c, var(--accent)) 40%, var(--accent-soft));
  }
  .seg.open,
  .swatch.open {
    stroke: var(--line);
    background: transparent;
  }
  .seg.on {
    stroke-width: 11;
  }
  .mid {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 22%;
    text-align: center;
    line-height: 1.15;
    min-width: 0;
  }
  .mid b {
    font-size: var(--fs-h3);
  }
  .mid small {
    color: var(--ink-2);
    font-size: var(--fs-tiny);
    overflow-wrap: break-word;
  }
  .side {
    flex: 1 1 0;
    display: flex;
    flex-direction: column;
    gap: var(--sp-2);
    min-width: 0;
  }
  .grp {
    min-width: 0;
  }
  .gh {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    margin: 0;
    color: var(--ink-2);
    font: 600 var(--fs-small) / 1.3 var(--font-body);
  }
  .gh i {
    inline-size: 0.7rem;
    block-size: 0.7rem;
    border-radius: 50%;
    background: var(--c);
  }
  .gh .num {
    font-weight: 400;
  }
  .streak {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .leg {
    min-width: 0;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .row {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    inline-size: 100%;
    min-block-size: var(--row);
    padding: 0 var(--sp-2);
    border: 0;
    border-radius: var(--radius);
    background: transparent;
    color: var(--ink);
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  .row.on {
    background: var(--accent-soft);
  }
  .more {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .swatch {
    flex: 0 0 auto;
    inline-size: 0.8rem;
    block-size: 0.8rem;
    border-radius: 50%;
    border: 2px solid var(--c, var(--accent));
  }
  .swatch.open {
    border-color: var(--line-strong);
  }
  .nm {
    flex: 1 1 auto;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .v {
    flex: 0 0 auto;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .rsr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .cap {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  @media (min-width: 900px) {
    .rg {
      inline-size: 13rem;
    }
  }
  @media (max-width: 420px) {
    .body {
      flex-direction: column;
      align-items: stretch;
    }
    .rg {
      align-self: center;
    }
  }
</style>
