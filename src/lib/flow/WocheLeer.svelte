<script>
  /**
   * «Ein leerer Zustand statt fünf» (Noah «1b 2a 3b» 12.12.2026, Skizze C): while nothing at all was ticked or recorded, Auswerten › Woche shows ONE calm card
   * with a pale preview of what will fill it, instead of the same hint under five cards (your day, what stands out, day total, week volume, the
   * empty report). The preview is drawn, with made-up bars, and says so. Observation only, nothing to do but the one button.
   */
  import { t } from '../i18n.svelte.js';
  const DAY = [18, 30, 10, 40, 22, 8, 48, 36, 14, 26, 34, 12];
  const WEEK = [30, 44, 26, 52, 38, 60, 42, 34];
</script>

<section class="card leer" data-woche-leer aria-labelledby="wl-h">
  <h2 id="wl-h">{t('Nothing ticked yet')}</h2>
  <p class="say">{t('Tick a sport on Active or connect Strava. Then these cards fill themselves:')}</p>
  <div class="pre" aria-hidden="true" data-woche-leer-pre>
    <div>
      <small>{t('Day total')}</small>
      <svg viewBox="0 0 120 52" preserveAspectRatio="none">{#each DAY as v, i (i)}<rect x={i * 10 + 1} y={50 - v} width="7" height={v} rx="2" />{/each}</svg>
    </div>
    <div>
      <small>{t('Week volume')}</small>
      <svg viewBox="0 0 120 64" preserveAspectRatio="none">{#each WEEK as v, i (i)}<rect x={i * 15 + 1} y={62 - v} width="10" height={v} rx="2" />{/each}</svg>
    </div>
  </div>
  <p class="cap">{t('Example pictures with made-up numbers.')}</p>
  <p class="go"><a class="btn hi" href="#/flow" data-woche-leer-go>{t('Tick off today')}</a></p>
</section>

<style>
  .leer {
    display: flex;
    flex-direction: column;
    gap: var(--sp-3);
    min-width: 0;
    margin: 0;
    padding: var(--sp-4);
  }
  h2 {
    margin: 0;
    font: 600 var(--fs-sub) / 1.3 var(--font-body);
  }
  .say {
    margin: 0;
    color: var(--ink-2);
  }
  .pre {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--sp-3);
    opacity: 0.45;
  }
  .pre small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .pre svg {
    display: block;
    width: 100%;
    height: 56px;
    fill: var(--accent);
  }
  .cap {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .go {
    margin: 0;
  }
</style>
