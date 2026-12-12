<script>
  /**
   * «Spar-Anzeige» (Noah «2a» 09.12.2026, Liste nach dem 21.12., aufgehoben 12.12.): when the phone is not touched for 2
   * minutes the whole screen of the ride turns black and shows only what you need on the bike: the next turn as an arrow
   * with its distance, the pulse with the zone you are in, and the speed. On an AMOLED screen (Samsung A56) a black pixel
   * costs nothing. A web page cannot navigate with the screen off, so the screen stays on but nearly dark; the recording
   * and the voice go on. A touch, a warning or a turn within sight (the page decides) brings the map back.
   * No position logic: the page gives the numbers.
   *
   * Props: turn (from nextTurn in turns.js, or null), distM, hr (bpm or null), zone (1–5 or null), speed (km/h text or
   * ''), left (km to the goal text or ''), nothing else.
   */
  import { turnText } from './turns.js';
  import { TURN_ICON } from './turnicons.js';
  import { t, num } from '../i18n.svelte.js';

  let { turn = null, distM = null, hr = null, zone = null, speed = '', left = '' } = $props();
  const Icon = $derived(turn ? TURN_ICON[turn.dir] : null);
  const m = $derived(Number.isFinite(distM) ? distM : turn?.distM);
  const said = $derived(turn && Number.isFinite(m) ? turnText(turn, m) : null);
  const text = $derived(said ? t(said.key, Object.fromEntries(Object.entries(said.vars).map(([k, v]) => [k, num(v)]))) : '');
</script>

<div class="sp" class:solo={!(Icon && text) && !left} role="region" aria-label={t('Quiet screen')} data-live-spar>
  {#if Icon && text}
    <div class="sp-turn" data-live-spar-turn data-dir={turn.dir}>
      <Icon size={96} strokeWidth={2.5} aria-hidden="true" />
      <p>{text}</p>
    </div>
  {:else if left}
    <p class="sp-left" data-live-spar-left>{t('{km} km to go', { km: left })}</p>
  {/if}
  <div class="sp-row">
    <p class="sp-hr" data-live-spar-hr>
      <b>{hr ?? '–'}</b>
      <small>bpm</small>
      {#if zone}<span class="sp-zone" data-live-spar-zone={zone}><i style:background="var(--z{zone})" aria-hidden="true"></i>{t('Zone {z}', { z: zone })}</span>{/if}
    </p>
    {#if speed}<p class="sp-speed"><b>{speed}</b><small>km/h</small></p>{/if}
  </div>
  <p class="sp-hint">{t('Touch the screen: the map is back.')}</p>
</div>

<style>
  /* Black on purpose, in every theme: on an AMOLED screen a black pixel is off. Only white and grey on it. */
  .sp {
    position: absolute;
    inset: 0;
    z-index: 25;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: var(--sp-4);
    padding: var(--sp-5) var(--sp-4);
    overflow: hidden;
    background: black;
    color: white;
  }
  .sp p {
    margin: 0;
  }
  .sp-turn {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--sp-3);
    text-align: center;
  }
  .sp-turn p {
    font: 700 var(--fs-title) / 1.15 var(--font-body);
    overflow-wrap: break-word;
    max-width: 100%;
  }
  .sp-left {
    font: 700 var(--fs-title) / 1.15 var(--font-body);
    text-align: center;
  }
  .sp-row {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--sp-4);
    flex-wrap: wrap;
  }
  .sp-hr,
  .sp-speed {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 2px var(--sp-2);
    min-width: 0;
  }
  .sp b {
    font: 700 var(--fs-display) / 1 var(--font-body);
    font-variant-numeric: tabular-nums;
  }
  .sp small {
    font-size: var(--fs-label);
    color: color-mix(in srgb, white 60%, black);
  }
  .sp-zone {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: var(--fs-label);
    color: color-mix(in srgb, white 80%, black);
  }
  .sp-zone i {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    flex: none;
  }
  /* nothing to turn at and no goal: the pulse and the speed stand in the middle of the black screen */
  .solo .sp-row {
    margin-block: auto;
    justify-content: center;
    gap: var(--sp-5);
  }
  .sp-hint {
    text-align: center;
    font-size: var(--fs-tiny);
    color: color-mix(in srgb, white 45%, black);
  }
</style>
