<script>
  /**
   * v0.51.0 «Im Flow»: «Heute abhaken», one button per activity. One tap ticks it (the amount of the
   * goal, the place still open) with «Rückgängig»; tapping again takes today's tick back. A long press
   * (right click on a computer) opens the sheet for place, amount, duration or the countdown.
   * v0.86.0 «Meditation einfach»: with `onmed`, a tap on the meditation activity calls onmed(state)
   * (Aktiv opens its start sheet, lib/flow/MedStartSheet.svelte); without it the tap ticks as before.
   * v0.105.0 Design-Refresh P8 «Aktiv» (A1): `big` draws the new tiles of the Aktiv page (the symbol in a
   * square on top, the name, one quiet line; a ticked tile framed with a tick); Today keeps the small row.
   * KT «Kacheln antippbar» (Noah 14.10.2026, 2a, mockup KT4): a small round «•••» at the top right of each
   * tile does what the long press does (the sheet for duration, place, stopwatch); a sibling of the tile
   * button, never inside it. `help` adds one quiet line under the grid (Today's «Im Flow» card).
   * «Aktiv neu» (Noah 20.10.2026 «1a»): `compact` draws small tiles, the symbol and the name in one line
   * (the state line goes into the button's label), for Aktiv › Heute.
   * «Haken zuerst» (Noah 19.11.2026 «1-5a», T2): with `jump` (only Aktiv) a tap that ticks opens the page «Geschafft» for this tick
   * at once (duration and feeling are optional there); the message after the tick is closed, the page has its own «Rückgängig».
   * Exceptions: a tick that wins a new star stays (the star window and the message with the link), and the line «almost a star»
   * stays as the message on the page. A tap that takes a tick back stays here. Heute does not jump.
   * «Abhaken auf einen Blick» (Noah 27.11.2026 «1a»): `dense` (with `compact`) draws every activity of «Heute abhaken» as a small field,
   * three per row on a phone and as many as fit on a computer, the symbol and the name in one line. There is no «•••» in a dense
   * field (it would take a third of the width): a long press, a right click or the context-menu key opens the sheet, and the page
   * Aktiv keeps the «•••».
   * «Kette geölt» (Noah 29.12.2026 «1b»): `extra` { id, label, icon, onpick } adds one more tile at the end that is no activity (it counts in
   * no «x of y», sets no tick); Heute uses three of them (`extra` may be a list, Noah «5a» 01.01.2027): «Chain lubed», «Bike washed», «Tyres pumped», a tap writes it for the bike ridden last.
   */
  import { Check, Hand, Ellipsis } from '@lucide/svelte';
  import ActIcon from './ActIcon.svelte';
  import { uniqueSymbols } from './symbole.js';
  import { press } from './press.js';
  import { ui, tapAct, actName, closeToast } from './ui.svelte.js';
  import { tileSub } from './words.js';
  import { isMedAct } from './hobby/medstart.js';
  import { zieleQuery } from '../challenges/zieldb.js';
  import { medGoalOf } from '../challenges/medchallenge.js';
  import { standing } from '../tagesziel.js';
  import { t } from '../i18n.svelte.js';
  import { tickPop, tickFlash } from '../ui/rowout.js'; // «Bewegung» 4a: the tick of a tile that was just ticked pops once
  import { buzz } from '../bedienung.svelte.js'; // «Rückmeldung beim Tippen» (Noah 25.11.2026 «1a», «2a»): a short buzz and a soft ring when something gets ticked
  let { states = [], today, cols = 2, onmed = null, big = false, compact = false, dense = false, help = false, medHelp = false, jump = false, extra = null } = $props();
  // every field its own symbol, as far as symbols are free (Noah «4a» 02.01.2027): two activities with the same one get another that fits their name
  const symbols = $derived(uniqueSymbols(states, (s) => actName(s.act)));
  const extras = $derived([extra].flat().filter(Boolean));
  // «Eine Sache nur einmal» (Noah «2a» 01.01.2027): the meditation challenge that runs says «Day n of m» on the tile «Meditation»; its own card is not shown next to this grid
  const zq = zieleQuery();
  const medMark = $derived.by(() => {
    const c = medGoalOf($zq ?? [], today, t);
    const st = c ? standing(c, today) : null;
    return st ? t('Day {n} of {total}', { n: st.dayNo, total: st.total }) : '';
  });
  const tap = async (s, el) => {
    if (onmed && isMedAct(s.act)) return onmed(s);
    const ticking = !s.todayDone;
    if (ticking) {
      buzz();
      tickFlash(el);
    }
    const e = await tapAct(s, today);
    if (ticking) requestAnimationFrame(() => tickPop(el?.querySelector?.('.ic')));
    // a new star keeps its own window and the message (nothing opens over a celebration); «almost a star» stays as the message's line
    if (jump && e && !ui.star) {
      if (ui.toast?.hint) ui.toast = { ...ui.toast, next: null };
      else closeToast();
      location.hash = `#/flow/geschafft?e=${encodeURIComponent(e.id)}`;
    }
  };
</script>

<ul class="tg" class:big class:compact class:dense style:--cols={cols} style:--min={cols > 2 ? '150px' : '0px'}>
  {#each states as s (s.act.id)}
    <li>
      <button
        type="button"
        class="tile tap-fx {s.act.ring}"
        class:done={s.todayDone}
        data-act={s.act.id}
        aria-pressed={s.todayDone}
        title={compact ? tileSub(s) : undefined}
        aria-description={t('Long press: place, amount, duration or the countdown')}
        use:press={{ tap: (ev) => tap(s, ev?.currentTarget), long: () => (ui.tick = s.act.id) }}
      >
        <span class="ic" aria-hidden="true">{#if s.todayDone}<Check size={big ? 18 : 20} strokeWidth={2.5} />{:else}<ActIcon icon={symbols.get(s.act.id) ?? s.act.icon} ring={s.act.ring} box={false} size={18} />{/if}</span>
        <span class="tx"><b>{actName(s.act)}</b>{#if compact}<small class="sr">{tileSub(s)}</small>{:else}<small>{tileSub(s)}</small>{/if}{#if medMark && isMedAct(s.act)}<small class="mk" data-tile-challenge>{medMark}</small>{/if}</span>
      </button>
      <!-- KT (2a): the long press as a button, for everyone who does not know it -->
      {#if !dense}<button type="button" class="more" data-more={s.act.id} aria-label={t('More for {name}: duration, place or stopwatch', { name: actName(s.act) })} onclick={() => (ui.tick = s.act.id)}><Ellipsis size={16} strokeWidth={2.5} aria-hidden="true" /></button>{/if}
    </li>
  {/each}
  {#each extras as x (x.id)}
    <li>
      <button type="button" class="tile tap-fx everyday" data-tile-extra={x.id} onclick={() => x.onpick?.()}>
        <span class="ic" aria-hidden="true"><x.icon size={18} /></span>
        <span class="tx"><b>{x.label}</b></span>
      </button>
    </li>
  {/each}
</ul>
{#if help && states.length}
  <!-- KT (2a): one quiet line what a tap and a long press do -->
  <p class="tghelp" data-tick-help><Hand size={16} aria-hidden="true" /><span><b>{t('Tap|tick help')}</b> {t('ticks|tick help')} · <b>{t('long press|tick help')}</b> {t('or •••: duration, place, stopwatch')}{#if medHelp}{' '}·{' '}{t('Tap Meditation: start or tick off.')}{/if}</span></p>
{/if}

<style>
  .tg {
    display: grid;
    /* at most --cols columns; v0.76.0 «Fünf Orte»: next to the sidebar a row of 5 is too narrow, so
       a tile is at least 150 px wide on a computer (fewer per row), names stay whole */
    grid-template-columns: repeat(auto-fill, minmax(max(var(--min, 0px), calc((100% - (var(--cols) - 1) * 8px) / var(--cols))), 1fr));
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  /* v0.97.0 (Inter, a little wider than Fira Sans): a narrow tile measures itself, see the end */
  li {
    position: relative;
    container-type: inline-size;
  }
  /* KT (2a): the round «•••» on the right; its tap area is 44 px (::after), the name keeps clear of it */
  /* Analyse PR 1 (Noah 27.10.2026 «Der Text wird von den Symbolen abgeschnitten»): the «•••» has a fixed
     size (--dots) that nothing outside may enlarge, sits in the middle of the right edge, and the tile keeps
     exactly that room free (padding-right), so a name never runs under it */
  li {
    --dots: 26px;
  }
  .more {
    position: absolute;
    top: 50%;
    right: 6px;
    transform: translateY(-50%);
    box-sizing: border-box;
    display: grid;
    place-items: center;
    width: var(--dots);
    height: var(--dots);
    min-width: 0;
    min-height: 0;
    max-width: var(--dots);
    max-height: var(--dots);
    padding: 0;
    border: 1px solid var(--line);
    border-radius: 50%;
    background: var(--paper);
    color: var(--ink-2);
    cursor: pointer;
    /* Gesamttest 21.10.2026 (C6): above the next tile, so its 44 px tap area is not covered */
    z-index: 1;
  }
  .more::after {
    content: '';
    position: absolute;
    inset: -9px;
  }
  .more:hover {
    background: var(--paper-2);
    color: var(--ink);
  }
  .tghelp {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin: 8px 0 0;
    padding: 8px 12px;
    border-radius: 12px;
    background: var(--paper-2);
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.35;
  }
  .tghelp :global(svg) {
    flex: none;
    margin-top: 1px;
  }
  .tghelp b {
    color: var(--ink);
    font-weight: 600;
  }
  .tile {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: 54px;
    padding: 7px 10px;
    border: 1px solid var(--line);
    border-radius: 14px;
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
    touch-action: manipulation;
    padding-right: calc(var(--dots) + 12px); /* room for «•••» (its own column) */
  }
  .tile:hover {
    background: var(--paper-2);
  }
  .ic {
    flex: none;
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    border: 1.5px solid currentColor;
  }
  .move .ic {
    color: var(--hi);
  }
  .mind .ic {
    color: var(--l4);
  }
  .rest .ic {
    color: var(--l3);
  }
  .everyday .ic {
    color: var(--ink-3);
  }
  .tx {
    min-width: 0;
    line-height: 1.25;
  }
  .tx b {
    display: block;
    font-weight: 500;
    overflow-wrap: break-word;
    hyphens: auto; /* v0.69.1 G: «draussen» on a done tile at 320 px: a syllable break, not mid-letter */
  }
  .tx small {
    display: block;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .tx small.mk {
    color: var(--ink-3);
    font-size: var(--fs-tiny);
    line-height: 1.15;
  }
  .tile.done {
    border-color: transparent;
    background: var(--accent-soft);
  }
  .tile.done .ic {
    border-color: var(--accent);
    background: var(--accent);
    color: var(--paper);
  }
  .tile.done small {
    color: var(--accent);
  }
  /* a narrow tile (two per row on a phone, the 150 px ones next to the sidebar): the name one step
     smaller, so «Spaziergang» and «Liegestütze» stay whole */
  @container (max-width: 179px) {
    .tx b {
      font-size: var(--fs-label);
    }
    /* KT: a smaller «•••» and symbol, so the name keeps its room and is never broken. Set on the
       tile and the «•••» (inside the li), since a container query cannot style the li itself */
    .tile,
    .more {
      --dots: 22px;
    }
    .tg:not(.big) .tile {
      gap: 6px;
      padding-left: 8px;
      padding-right: calc(var(--dots) + 8px);
    }
    .tg:not(.big) .ic {
      width: 28px;
      height: 28px;
    }
    .tg:not(.big) .more {
      right: 4px;
    }
    .tg:not(.big) .more::after {
      inset: -11px;
    }
  }
  /* v0.105.0 Design-Refresh P8 «Aktiv» (A1): the big tiles */
  .big {
    grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
    gap: var(--sp-3);
  }
  .big .tile {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    height: 100%;
    min-height: 116px;
    padding: 14px;
    border: 2px solid transparent;
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: var(--card-shadow);
    outline: 1px solid var(--card-line);
  }
  /* the big tiles keep the «•••» in the top corner, above the symbol row */
  .big .more {
    top: 8px;
    right: 8px;
    transform: none;
  }
  .big .tile:hover {
    background: var(--paper-2);
  }
  .big .ic {
    width: 34px;
    height: 34px;
    margin-bottom: 4px;
    border: 0;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
    color: var(--ink-2);
  }
  .big .tx b {
    font-weight: 600;
  }
  .big .tx small {
    color: var(--ink-3);
  }
  .big .tile.done {
    border-color: var(--hi);
    outline-color: transparent;
    background: var(--hi-soft);
  }
  .big .tile.done .ic {
    background: var(--hi);
    color: var(--hi-ink);
  }
  .big .tile.done small {
    color: var(--ink-2);
  }
  /* «Aktiv neu» «1a»: the small tiles, one line; the state line stays for screen readers */
  .compact .tile {
    min-height: 46px;
    padding-block: 6px;
    gap: 8px;
  }
  .compact .ic {
    width: 26px;
    height: 26px;
  }
  .compact .ic :global(svg) {
    width: 16px;
    height: 16px;
  }
  /* «Abhaken auf einen Blick» (Noah 27.11.2026 «1a»): the dense fields of Heute. Written with the long selector so the narrow-tile rules above
     (container query, small phone) do not undo it. Phone: 3 per row, name 12 px in up to two lines; computer: as many as fit, 13 px. */
  .tg.dense {
    grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
    gap: 6px;
  }
  .tg.dense:not(.big) .tile {
    min-height: 48px;
    gap: 3px;
    padding: 5px 4px 5px 5px;
    border-radius: 12px;
  }
  .tg.dense:not(.big) .ic {
    width: 16px;
    height: 16px;
    border: 0;
    border-radius: 0;
  }
  .tg.dense:not(.big) .ic :global(svg) {
    width: 16px;
    height: 16px;
  }
  .tg.dense:not(.big) .tile.done .ic {
    background: none;
    color: var(--accent);
  }
  .tg.dense:not(.big) .tx b {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3; /* «Stretching + Mini-Workout» needs three short lines on a phone; a name is never cut with «…» */
    line-clamp: 3;
    overflow: hidden;
    font-size: var(--fs-tiny);
    line-height: 1.15;
  }
  /* a very small phone (320): two per row, or a name like «Spaziergang» would break in the middle */
  @media (max-width: 359px) {
    .tg.dense {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (min-width: 600px) {
    .tg.dense {
      grid-template-columns: repeat(auto-fill, minmax(148px, 1fr));
    }
    .tg.dense:not(.big) .tile {
      gap: 8px;
      padding: 6px 10px;
    }
    .tg.dense:not(.big) .ic,
    .tg.dense:not(.big) .ic :global(svg) {
      width: 18px;
      height: 18px;
    }
    .tg.dense:not(.big) .tx b {
      font-size: var(--fs-small);
    }
  }
  /* a small phone: the words need the room, the symbol goes (a done button keeps its tick) */
  @media (max-width: 359px) {
    .tile {
      gap: 7px;
      padding-inline: 10px calc(var(--dots) + 10px);
    }
    .tg:not(.big) .tile:not(.done) .ic {
      display: none;
    }
    .big .tile {
      padding: 12px 10px;
    }
  }
</style>
