<script>
  /**
   * «Weiterhören» (Noah 31.12.2026 «a»): the episode or chapter you began, with its place and one round tap to go on, as a quiet line in the greeting band of Heute
   * (block HoerenWeiterBlock). Rules in src/lib/hoeren/weiterhoeren.js. Only what is unfinished, only for 14 days; «Not today any more» puts it
   * away for the day on this device. While it stands here the small player pill does not (weiterheute.svelte.js).
   */
  import { Headphones, Play, Pause, Loader, X } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import { pl, toggle, restoreLast, peekLast } from '../hoeren/player.svelte.js';
  import { weiterLine, HEUTE_DAYS, AWAY_KEY, awayValue, putAway } from '../hoeren/weiterhoeren.js';
  import { weiterHeute } from '../hoeren/weiterheute.svelte.js';

  let { today } = $props();
  // the kept item is read once when the line is built and again whenever the player changes what is on
  const raw = $derived((pl.e, pl.restored, peekLast()));
  // an item only brought back paused (pl.restored) is read from what was kept with it, which also knows when it was heard to its end
  const line = $derived(weiterLine(raw, { live: pl.e && !pl.restored ? { e: pl.e, t: pl.t, d: pl.d } : null }));
  const sub = $derived(line ? (line.left ? `${line.show} · ${t('{n} min left', { n: line.left })}` : line.show) : '');
  const stored = (() => {
    try {
      return localStorage.getItem(AWAY_KEY);
    } catch {
      return null;
    }
  })();
  let away = $state(stored);
  const hidden = $derived(!line || (!pl.playing && putAway(away, today, line.id)));
  const on = $derived(!!pl.e && pl.e.id === line?.id && pl.playing);
  $effect(() => {
    weiterHeute.on = !hidden;
    return () => (weiterHeute.on = false);
  });
  async function go() {
    if (!pl.e) await restoreLast({ maxHours: HEUTE_DAYS * 24 });
    toggle(!pl.playing);
  }
  function putDown() {
    away = awayValue(today, line.id);
    try {
      localStorage.setItem(AWAY_KEY, away);
    } catch {
      /* the line just comes back after a reload */
    }
  }
</script>

{#if !hidden}
  <div class="wh" data-section="weiterhoeren">
    <div class="row" data-row="weiterhoeren">
      <a class="tx" href="#/hoeren" aria-label={t('Open the player')}>
        <small class="k"><Headphones size={14} aria-hidden="true" />{t('Keep listening')}</small>
        <b>{line.title}</b>
        <small>{sub}</small>
      </a>
      <button type="button" class="go" onclick={go} aria-label={on ? t('Pause') : t('Play')} data-weiter-play>
        {#if pl.loading && pl.playing && !pl.failed}<Loader size={22} aria-hidden="true" />{:else if on}<Pause size={22} aria-hidden="true" />{:else}<Play size={22} aria-hidden="true" />{/if}
      </button>
    </div>
    {#if !on}<button type="button" class="away" data-weiterhoeren-away onclick={putDown}><X size={16} aria-hidden="true" />{t('Not today any more')}</button>{/if}
  </div>
{/if}

<style>
  .wh {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 4px;
    margin: 0 0 14px;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: var(--row);
    padding: 8px 10px 8px 14px;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: var(--card-shadow);
    color: var(--ink);
  }
  .tx {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    flex: 1;
    min-width: 0;
    gap: 2px;
    overflow-wrap: break-word;
    color: inherit;
    text-decoration: none;
  }
  b {
    font-size: var(--fs-body);
    font-weight: 600;
  }
  small {
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .k {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: var(--hi);
    font-weight: 600;
  }
  .go {
    display: grid;
    flex: none;
    place-items: center;
    width: var(--tap-sq);
    height: var(--tap-sq);
    border: 0;
    border-radius: 50%;
    background: var(--hi);
    color: var(--hi-ink);
    cursor: pointer;
  }
  .go:focus-visible,
  .tx:focus-visible,
  .away:focus-visible {
    outline: var(--focus-ring);
    outline-offset: 2px;
  }
  .away {
    display: inline-flex;
    align-items: center;
    justify-self: end;
    gap: 6px;
    min-height: var(--tap);
    padding: 0 12px;
    border: 0;
    background: none;
    color: var(--ink-2);
    font: inherit;
    font-size: var(--fs-small);
    cursor: pointer;
  }
</style>
