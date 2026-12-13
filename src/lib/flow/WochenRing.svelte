<script>
  /**
   * «Wochenring» (Noah «D und E» 13.12.2026, Skizze D): the goals of the week as ONE ring, one segment per goal. A full segment is a goal reached, a pale one
   * is started, an empty one is still open. A row of the list under the ring (a real button) lights its segment and puts its numbers in the middle.
   * Only a look back: nothing is rated, no colour of «good» or «bad». The numbers come from weekGoalRows() (weekreview.js, the one calculation of the goals).
   */
  import { t, num } from '../i18n.svelte.js';

  /** rows: weekGoalRows() → [{ id, act, n, of, met, daily }]; nameOf: id → shown name */
  let { rows = [], nameOf = (r) => r.id } = $props();

  let pick = $state(null);
  let all = $state(false);
  const SHOW = 6; // the list shows this many rows; a long list of goals folds the rest behind one button
  const SIZE = 120;
  const MID = SIZE / 2;
  const R = 46;
  const GAP = 6; // degrees between segments
  const polar = (deg) => [MID + R * Math.sin((deg * Math.PI) / 180), MID - R * Math.cos((deg * Math.PI) / 180)];
  const arc = (from, to) => {
    const [x1, y1] = polar(from);
    const [x2, y2] = polar(to);
    return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${R} ${R} 0 ${to - from > 180 ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
  };
  /* the ring reads like a progress arc: reached first, then started, then open (the order of the list is the same) */
  const RANK = { met: 0, part: 1, open: 2 };
  const stateOf = (r) => (r.met ? 'met' : r.n > 0 ? 'part' : 'open');
  const sorted = $derived([...rows].sort((a, b) => RANK[stateOf(a)] - RANK[stateOf(b)]));
  const shownRows = $derived(all ? sorted : sorted.slice(0, SHOW));
  const segs = $derived.by(() => {
    const k = sorted.length || 1;
    const step = 360 / k;
    return sorted.map((r, i) => ({ r, d: arc(i * step + GAP / 2, (i + 1) * step - GAP / 2), state: stateOf(r) }));
  });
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
          <path d={s.d} class="seg {s.state}" class:on={pick === s.r.id} data-ring-seg={s.r.id} data-ring-state={s.state} />
        {/each}
      </svg>
      <div class="mid" aria-hidden="true">
        <b class="num">{shown ? t('{n} of {m}', { n: num(shown.n), m: num(shown.of) }) : t('{n} of {m}', { n: num(met), m: num(rows.length) })}</b>
        <small>{shown ? nameOf(shown) : t('Goals reached')}</small>
      </div>
    </div>
    <ul class="leg">
      {#each shownRows as r (r.id)}
        <li>
          <button type="button" class="row" class:on={pick === r.id} aria-pressed={pick === r.id} onclick={() => (pick = pick === r.id ? null : r.id)} data-ring-row={r.id}>
            <i class="swatch {r.met ? 'met' : r.n > 0 ? 'part' : 'open'}" aria-hidden="true"></i>
            <span class="nm">{nameOf(r)}</span>
            <span class="v num">{t('{n} of {m}', { n: num(r.n), m: num(r.of) })}<span class="rsr"> · {statusOf(r)}</span></span>
          </button>
        </li>
      {/each}
      {#if rows.length > SHOW}
        <li><button type="button" class="row more" onclick={() => (all = !all)} data-ring-all>{all ? t('Show fewer|ring') : t('Show all {n}|ring', { n: rows.length })}</button></li>
      {/if}
    </ul>
  </div>
  <p class="cap">{t('A full segment is a goal reached, a pale one is started, an empty one is still open. Tap a row to see its segment. Only a look back, nothing is rated.')}</p>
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
    inline-size: 9.5rem;
    aspect-ratio: 1;
  }
  svg {
    display: block;
    inline-size: 100%;
    block-size: 100%;
  }
  .seg {
    fill: none;
    stroke-width: 10;
    stroke-linecap: round;
    transition: stroke-width 0.15s var(--ease-out);
  }
  .seg.met,
  .swatch.met {
    stroke: var(--accent);
    background: var(--accent);
  }
  .seg.part,
  .swatch.part {
    stroke: color-mix(in srgb, var(--accent) 40%, var(--accent-soft));
    background: color-mix(in srgb, var(--accent) 40%, var(--accent-soft));
  }
  .seg.open,
  .swatch.open {
    stroke: var(--line);
    background: transparent;
  }
  .seg.on {
    stroke-width: 15;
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
  .leg {
    flex: 1 1 0;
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
    border: 2px solid var(--accent);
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
