<script>
  /**
   * «Spuren-Karte» (Noah «D und E» 13.12.2026, Skizze E): the week in tracks, one column per day: moving, the night after, resting pulse, mood.
   * Only a look back, nothing is rated, nothing is saved. The numbers come from weekTracks() (weektracks.js); a track without a value is not drawn.
   */
  import { t, num, locale } from '../i18n.svelte.js';
  import { dauerSek } from '../dauer.js';

  /** tracks: weekTracks() → { days, has, show, note }; today: the day shown with a ring */
  let { tracks, today, onday = null } = $props();
  const day = (d, o) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', ...o });
  const max = (k, floor) => Math.max(floor, ...tracks.days.map((d) => d[k] ?? 0));
  const moveMax = $derived(max('move', 60));
  const sleepMax = $derived(max('sleep', 480));
  const rhrVals = $derived(tracks.days.map((d) => d.rhr).filter((v) => v != null));
  const rhrLo = $derived(Math.min(...rhrVals, 99999));
  const rhrHi = $derived(Math.max(...rhrVals, 0));
  /** height in %, at least a stub so a small value is still seen */
  const pct = (v, top) => `${Math.max(8, Math.round((v / top) * 100))}%`;
  /** resting pulse: a dot between 15 % and 85 % of the track, a high pulse stands higher */
  const dotAt = (v) => (rhrHi === rhrLo ? '50%' : `${Math.round(15 + ((v - rhrLo) / (rhrHi - rhrLo)) * 70)}%`);
  const mins = (m) => dauerSek(m * 60);
  const none = $derived(t('nothing recorded|spur'));
  const rows = $derived(
    [
      { key: 'move', label: t('Moving|spur'), has: tracks.has.move, text: (d) => (d.move != null ? mins(d.move) : '') },
      { key: 'sleep', label: t('Sleep, the night after|spur'), has: tracks.has.sleep, text: (d) => (d.sleep != null ? mins(d.sleep) : '') },
      { key: 'rhr', label: t('Resting pulse|spur'), has: tracks.has.rhr, text: (d) => (d.rhr != null ? num(d.rhr) : '') },
      { key: 'mood', label: t('Mood|spur'), has: tracks.has.mood, text: (d) => (d.mood != null ? `${num(d.mood)}` : '') },
    ].filter((r) => r.has > 0),
  );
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
        {#each tracks.days as d (d.day)}
          {@const v = d[r.key]}
          <li class:fut={d.future} aria-label="{day(d.day, { weekday: 'long' })}: {v != null ? r.text(d) : none}">
            <span class="plot" aria-hidden="true">
              {#if v != null && r.key === 'rhr'}<i class="dot" style="bottom:{dotAt(v)}"></i>
              {:else if v != null}<i class="bar {r.key}" style="height:{pct(v, r.key === 'move' ? moveMax : r.key === 'sleep' ? sleepMax : 10)}"></i>
              {:else}<i class="none"></i>{/if}
            </span>
            <span class="val num" aria-hidden="true">{v != null ? r.text(d) : '–'}</span>
          </li>
        {/each}
      </ul>
    </div>
  {/each}
  {#if tracks.note}<p class="say" data-spur-note>{noteText}</p>{/if}
  <p class="cap">{t('One column per day. Bars: minutes of moving, minutes of sleep in the night after that day, your mood answer (1–10). The dot is the resting pulse. Only what was recorded; nothing is rated.')}</p>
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
  .dot,
  .none {
    position: absolute;
    display: block;
  }
  .bar {
    inset-inline: 18%;
    bottom: 0;
    border-radius: 4px 4px 0 0;
  }
  .bar.move {
    background: var(--accent);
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
