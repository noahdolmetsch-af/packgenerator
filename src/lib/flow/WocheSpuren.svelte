<script>
  /**
   * «Spuren-Karte» (Noah «D und E» 13.12.2026, Skizze E): the week in tracks, one column per day: moving, the night after, resting pulse, mood.
   * «Mehr Spuren» (Noah «2a» 13.12.2026, Paket 2a): from the level «Mehr» on more tracks to choose (HRV, steps, active zone minutes, pulse zones),
   * «Dein Üblich» as a soft band behind the bars, the week before as a dashed line, and the minutes of moving in the colour of each sport.
   * Only a look back, nothing is rated, nothing is saved but the choice of tracks. The numbers come from weekTracks() / trackUsual() (weektracks.js);
   * a track without a value is not drawn. The bars grow in gently; «Bewegung: Aus» and «reduce motion» keep them still.
   */
  import { t, num, locale } from '../i18n.svelte.js';
  import { dauerSek } from '../dauer.js';
  import { spur, toggleSpur, setSpurPrev, SPUR_CALM } from './wochendetail.svelte.js';
  import { COLORS } from '../sportsbase.js';

  /**
   * tracks: weekTracks() → { days, has, show, note }; today: the day shown with a ring; more: from the level «Mehr» on;
   * usual: trackUsual() or null; prev: weekTracks() of the week before or null;
   * colorOf: sport id → the colour of the sport (as on its page) or null; nameOf: sport id → its name or null;
   * quiet: { secs, total } the meditation and stretching of the week (they count in the hours of the five numbers, not in the bars of moving) and the hours of the five numbers, or null
   */
  let { tracks, today, onday = null, more = false, usual = null, prev = null, colorOf = null, nameOf = null, quiet = null } = $props();
  const day = (d, o) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', ...o });
  const mins = (m) => dauerSek(m * 60);
  const zsum = (d) => (d?.zones ? d.zones.reduce((a, x) => a + x, 0) : null);
  /** the number a track draws for a day (zones: the seconds of all five) */
  const val = (d, k) => (k === 'zones' ? zsum(d) : d?.[k] ?? null);
  const PREV_KEYS = ['move', 'sleep', 'rhr', 'hrv', 'steps', 'azm', 'zones'];
  const showPrev = $derived(more && !!prev && spur.prev);
  const showBand = $derived(more && !!usual);

  const DEFS = $derived([
    { key: 'move', label: t('Moving|spur'), text: (d) => (d.move != null ? mins(d.move) : '') },
    { key: 'sleep', label: t('Sleep, the night after|spur'), text: (d) => (d.sleep != null ? mins(d.sleep) : '') },
    { key: 'rhr', label: t('Resting pulse|spur'), text: (d) => (d.rhr != null ? num(d.rhr) : '') },
    { key: 'mood', label: t('Mood|spur'), text: (d) => (d.mood != null ? `${num(d.mood)}` : '') },
    { key: 'hrv', label: t('HRV|spur'), text: (d) => (d.hrv != null ? num(d.hrv) : '') },
    { key: 'steps', label: t('Steps|spur'), text: (d) => (d.steps != null ? num(d.steps) : '') },
    { key: 'azm', label: t('Active zone minutes|spur'), text: (d) => (d.azm != null ? num(d.azm) : '') },
    { key: 'zones', label: t('Time in pulse zones|spur'), text: (d) => (d.zones ? dauerSek(zsum(d)) : '') },
  ]);
  /** the tracks the person can choose from: those with a value this week */
  const avail = $derived(DEFS.filter((r) => tracks.has[r.key] > 0));
  const rows = $derived(more ? avail.filter((r) => spur.on.includes(r.key)) : avail.filter((r) => SPUR_CALM.includes(r.key)));

  /** the top of a track: the biggest value of the week (and of the week before and of your usual, when they are drawn), at least a floor */
  const FLOOR = { move: 60, sleep: 480, rhr: 0, mood: 10, hrv: 20, steps: 2000, azm: 15, zones: 1800 };
  const topOf = (k) => {
    const vals = tracks.days.map((d) => val(d, k) ?? 0);
    if (showPrev && PREV_KEYS.includes(k)) vals.push(...prev.days.map((d) => val(d, k) ?? 0));
    if (showBand && k === 'move') vals.push(...usual.move.map((u) => u?.hi ?? 0));
    if (showBand && k === 'sleep' && usual.sleep) vals.push(usual.sleep.hi);
    return k === 'mood' ? 10 : Math.max(FLOOR[k], ...vals);
  };
  const tops = $derived(Object.fromEntries(DEFS.map((r) => [r.key, topOf(r.key)])));
  const rhrVals = $derived([...tracks.days.map((d) => d.rhr), ...(showPrev ? prev.days.map((d) => d.rhr) : [])].filter((v) => v != null));
  const rhrLo = $derived(Math.min(...rhrVals, 99999));
  const rhrHi = $derived(Math.max(...rhrVals, 0));
  /** height in %, at least a stub so a small value is still seen */
  const pct = (v, top) => `${Math.max(8, Math.round((v / top) * 100))}%`;
  const raw = (v, top) => `${Math.min(100, Math.round((v / top) * 100))}%`;
  /** resting pulse: a dot between 15 % and 85 % of the track, a high pulse stands higher */
  const dotAt = (v) => (rhrHi === rhrLo ? '50%' : `${Math.round(15 + ((v - rhrLo) / (rhrHi - rhrLo)) * 70)}%`);
  const none = $derived(t('nothing recorded|spur'));
  const prevOf = (i, k) => (showPrev && PREV_KEYS.includes(k) ? val(prev.days[i], k) : null);
  const bandOf = (i, k) => (showBand ? (k === 'move' ? usual.move[i] : k === 'sleep' ? usual.sleep : null) : null);

  /**
   * the sports of the week, biggest first, each with its colour. The colour is the one of the sport's page; the app's twelve colours repeat in a long list,
   * so when two sports of THIS week would get the same one, the later one takes a colour of the twelve that the week does not use yet (two neighbours never look alike).
   */
  const legend = $derived.by(() => {
    if (!colorOf) return [];
    const seen = new Map();
    for (const d of tracks.days) for (const k of d.kinds ?? []) seen.set(k.id, { id: k.id, name: nameOf?.(k.id) || k.name, min: (seen.get(k.id)?.min ?? 0) + k.min });
    const rows = [...seen.values()].sort((a, b) => b.min - a.min);
    const used = new Set();
    return rows.map((k) => {
      let color = colorOf(k.id);
      if (used.has(color)) color = COLORS.find((c) => !used.has(c.hex))?.hex ?? color;
      used.add(color);
      return { ...k, color };
    });
  });
  const colourOf = (id) => legend.find((k) => k.id === id)?.color ?? null;
  const ZONE_TINT = [10, 28, 48, 72, 100];
  const noteText = $derived(
    tracks.note
      ? t(tracks.note.shorter ? 'The night after {day} ({move}, your longest day) was {sleep}, shorter than the {rest} of your other nights this week.' : 'The night after {day} ({move}, your longest day) was {sleep}, longer than the {rest} of your other nights this week.', {
          day: day(tracks.note.day, { weekday: 'long' }),
          move: mins(tracks.note.move),
          sleep: mins(tracks.note.sleep),
          rest: mins(tracks.note.rest),
        })
      : '',
  );
</script>

<section class="card wcard spur" data-wr="spuren" data-wr-spuren aria-labelledby="wr-spuren">
  <h2 id="wr-spuren">{t('The week in tracks')}</h2>
  {#if more && avail.length > 1}
    <div class="chips" role="group" aria-label={t('Choose tracks|spur')}>
      {#each avail as r (r.key)}
        <button type="button" class="chip" aria-pressed={spur.on.includes(r.key)} data-spur-chip={r.key} onclick={() => toggleSpur(r.key)}>{r.label}</button>
      {/each}
      {#if prev}<button type="button" class="chip prev" aria-pressed={spur.prev} data-spur-prev onclick={() => setSpurPrev(!spur.prev)}>{t('Show the week before|spur')}</button>{/if}
    </div>
  {/if}
  <ul class="cols head">
    {#each tracks.days as d (d.day)}
      <li class:now={d.day === today} class:fut={d.future}>
        {#if onday}<button type="button" onclick={() => onday(d.day)} data-spur-day={d.day} aria-label={t('Open {day}', { day: day(d.day, { weekday: 'long' }) })}>{day(d.day, { weekday: 'short' }).replace('.', '')}</button>{:else}{day(d.day, { weekday: 'short' }).replace('.', '')}{/if}
      </li>
    {/each}
  </ul>
  {#each rows as r (r.key)}
    <div class="trk" data-spur={r.key}>
      <h3>{r.label}</h3>
      <ul class="cols" aria-label={r.label}>
        {#each tracks.days as d, i (d.day)}
          {@const v = d[r.key]}
          {@const band = bandOf(i, r.key)}
          {@const pv = prevOf(i, r.key)}
          <li class:fut={d.future} class:now={d.day === today} style="--i:{i}" aria-label="{day(d.day, { weekday: 'long' })}: {v != null ? r.text(d) : none}">
            <span class="plot" aria-hidden="true">
              {#if band && band.hi > 0}<i class="band" data-spur-band style="bottom:{raw(band.lo, tops[r.key])};height:{Math.max(4, Math.round(((band.hi - band.lo) / tops[r.key]) * 100))}%"></i>{/if}
              {#if v != null && r.key === 'rhr'}<i class="dot" style="bottom:{dotAt(v)}"></i>
              {:else if v != null && r.key === 'move' && colorOf && d.kinds?.length}
                <i class="stack" style="height:{pct(v, tops.move)}">{#each d.kinds as k (k.id)}<b class="seg" data-spur-seg={k.id} title={k.name} style="flex:{k.min} 1 0;background:{colourOf(k.id)}"></b>{/each}</i>
              {:else if v != null && r.key === 'zones'}
                <i class="stack" style="height:{pct(v, tops.zones)}">{#each d.zones as z, zi (zi)}{#if z > 0}<b class="seg" data-spur-zone={zi + 1} style="flex:{z} 1 0;background:color-mix(in srgb, var(--accent) {ZONE_TINT[zi]}%, var(--accent-soft))"></b>{/if}{/each}</i>
              {:else if v != null}<i class="bar {r.key}" style="height:{pct(v, tops[r.key])}"></i>
              {:else}<i class="none"></i>{/if}
              {#if pv != null && r.key === 'rhr'}<i class="dot old" data-spur-prev-mark style="bottom:{dotAt(pv)}"></i>
              {:else if pv != null}<i class="old line" data-spur-prev-mark style="bottom:{raw(pv, tops[r.key])}"></i>{/if}
            </span>
            <span class="val num" aria-hidden="true">{v != null ? r.text(d) : '–'}</span>
          </li>
        {/each}
      </ul>
      {#if r.key === 'move' && legend.length > 1}
        <div class="legend" role="list" data-spur-legend aria-label={t('Sports|spur')}>
          {#each legend as k (k.id)}<span role="listitem"><i style="background:{k.color}"></i>{k.name}</span>{/each}
        </div>
      {/if}
    </div>
  {/each}
  {#if tracks.note}<p class="say" data-spur-note>{noteText}</p>{/if}
  <p class="cap">{t('One column per day. Bars: minutes of moving, minutes of sleep in the night after that day, your mood answer (1–10). The dot is the resting pulse. Only what was recorded; nothing is rated.')}</p>
  {#if quiet?.secs > 0}<p class="cap" data-spur-quiet>{t('Meditation and stretching ({h}) count in the hours above, not in the bars of moving. With them it is the {total} of the five numbers.', { h: dauerSek(quiet.secs), total: dauerSek(quiet.total) })}</p>{/if}
  {#if showBand || showPrev}
    <p class="cap" data-spur-cap2>
      {#if showBand}{t('The soft band is your usual: the middle half of the same weekday in the weeks before, and of your nights.|spur')}{/if}
      {#if showPrev}{t('The dashed line is the week before.|spur')}{/if}
    </p>
  {/if}
</section>

<style>
  .spur {
    display: flex;
    flex-direction: column;
    gap: var(--sp-3);
    min-width: 0;
    margin: 0;
    padding: var(--sp-4);
  }
  .cols {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: var(--sp-2);
    margin: 0;
    padding: 0;
    list-style: none;
    text-align: center;
  }
  .head button {
    inline-size: 100%;
    min-block-size: var(--tap);
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-decoration: underline;
    cursor: pointer;
  }
  .head li {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .head li.now {
    color: var(--ink);
    font-weight: 700;
  }
  .trk {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }
  .trk h3 {
    margin: 0;
    color: var(--ink-2);
    font: 600 var(--fs-small) / 1.3 var(--font-body);
  }
  .plot {
    position: relative;
    display: block;
    block-size: 2.75rem;
    border-radius: var(--r-1);
    background: color-mix(in srgb, var(--line) 35%, transparent);
    overflow: hidden;
  }
  .bar,
  .stack,
  .dot,
  .none,
  .band,
  .old {
    position: absolute;
    display: block;
  }
  .stack {
    inset-inline: 18%;
    bottom: 0;
    display: flex;
    flex-direction: column-reverse;
    border-radius: 4px 4px 0 0;
    overflow: hidden;
  }
  .seg {
    display: block;
    min-block-size: 2px;
  }
  .band {
    inset-inline: 0;
    background: color-mix(in srgb, var(--ink-2) 16%, transparent);
  }
  .old.line {
    inset-inline: 6%;
    block-size: 0;
    border-top: 2px dashed var(--ink-2);
  }
  .dot.old {
    background: transparent;
    border: 2px solid var(--ink-2);
  }
  .now .plot {
    outline: 2px solid color-mix(in srgb, var(--accent) 45%, transparent);
    outline-offset: -2px;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
  }
  .chip {
    min-block-size: var(--tap);
    padding: 0 var(--sp-3);
    border: 1px solid var(--line-strong);
    border-radius: var(--radius);
    background: var(--paper);
    color: var(--ink-2);
    font: inherit;
    font-size: var(--fs-small);
    cursor: pointer;
  }
  .chip[aria-pressed='true'] {
    border-color: var(--accent);
    background: var(--accent-soft);
    color: var(--ink);
  }
  .chip.prev {
    border-style: dashed;
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-1) var(--sp-3);
    margin: var(--sp-1) 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .legend span {
    display: inline-flex;
    align-items: center;
    gap: var(--sp-1);
  }
  .legend i {
    inline-size: 0.7rem;
    block-size: 0.7rem;
    border-radius: var(--r-1);
  }
  /* the bars grow in, one after the other; «Bewegung: Aus» (html[data-motion='off']) and «reduce motion» keep them still */
  @media (prefers-reduced-motion: no-preference) {
    .bar,
    .stack {
      transform-origin: bottom;
      animation: grow 420ms ease-out both;
      animation-delay: calc(var(--i, 0) * 35ms);
    }
  }
  @keyframes grow {
    from {
      transform: scaleY(0);
    }
    to {
      transform: scaleY(1);
    }
  }
  .bar {
    inset-inline: 18%;
    bottom: 0;
    border-radius: 4px 4px 0 0;
  }
  .bar.move {
    background: var(--accent);
  }
  .bar.hrv,
  .bar.steps,
  .bar.azm {
    background: color-mix(in srgb, var(--accent) 62%, var(--accent-soft));
  }
  .bar.sleep {
    background: color-mix(in srgb, var(--accent) 50%, var(--accent-soft));
  }
  .bar.mood {
    background: color-mix(in srgb, var(--accent) 28%, var(--accent-soft));
  }
  .dot {
    inset-inline-start: 50%;
    inline-size: 0.7rem;
    block-size: 0.7rem;
    margin: 0 0 -0.35rem -0.35rem;
    border-radius: 50%;
    background: var(--ink);
    border: 2px solid var(--paper);
    box-sizing: border-box;
  }
  .none {
    inset-inline: 40%;
    bottom: 0;
    block-size: 2px;
    background: var(--line-strong);
  }
  .val {
    display: block;
    color: var(--ink-2);
    font-size: var(--fs-tiny);
    overflow-wrap: break-word;
  }
  .fut {
    opacity: 0.55;
  }
  .say {
    margin: 0;
  }
  .cap {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
