<script>
  /**
   * «Starte hier» (Noah 23.11.2026 «1-5a», V2): the card of an empty Heute. It used to be «First steps» with three
   * rows full of buttons. Now one main button (the next step: bike, then gear, then trip), the three steps as one
   * progress line, and three quiet lines (the tour, the sample race, a backup from before). Nothing here is a must.
   * Noah «1a-5a» 07.12.2026: it stands right under the greeting while the app is new (Idee 1), a quiet line «Look first?»
   * fills the examples later (Idee 3), and whoever picked only «Tick off every day» in the welcome window gets that as
   * the main step instead of the bike (Idee 4).
   * Noah «1-5a» 01.01.2027: the line «Planning a race?» (sample race) became «Connect your data?» (Strava, Fitbit); the sample race
   * stays under Trips › Races. The three steps of the welcome window already asked for the place and the name.
   */
  import { Check, ChevronDown } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';

  import { wantsTours } from '../firststart.js';

  let { steps, focus = null, canFill = false, onbike, onitem, ontrip, ondata, ontour, onfill } = $props();
  const tours = $derived(wantsTours(focus));
  const nothing = $derived(!steps.bike && !steps.gear && !steps.trip);
  const NEXT = $derived(!steps.bike ? 'bike' : !steps.gear ? 'gear' : 'trip');
  const LABEL = { bike: 'Bike|first', gear: 'Gear|first', trip: 'Trip|first' };
  const order = ['bike', 'gear', 'trip'];
</script>

<section class="card starte" aria-labelledby="sh-h" data-start-here>
  <h2 id="sh-h" class="title">{t('Start here')}</h2>
  <p class="muted">{t('One step, then Today shows your next trip.')}</p>
  {#if !tours}
    <a class="btn hi big" href="#/flow" data-start-main="tick">{t('Tick off your first activity')}</a>
  {:else if NEXT === 'bike'}
    <a class="btn hi big" href="#/bikes" onclick={onbike} data-start-main="bike">{t('Add your first bike')}</a>
  {:else if NEXT === 'gear'}
    <button type="button" class="btn hi big" onclick={onitem} data-start-main="gear">{t('Add your first item')}</button>
  {:else}
    <button type="button" class="btn hi big" onclick={ontrip} data-start-main="trip">{t('Plan your first trip')}</button>
  {/if}
  {#if tours}<ol class="prog" aria-label={t('Three steps')}>
    {#each order as k, i (k)}
      <li class:done={steps[k]} class:cur={NEXT === k}>
        {#if steps[k]}<span class="mark ok" role="img" aria-label={t('Done|task')}><Check size={14} aria-hidden="true" /></span>{:else}<span class="mark" aria-hidden="true">{i + 1}</span>{/if}
        <span class="lbl">{t(LABEL[k])}</span>
      </li>
    {/each}
  </ol>{/if}
  <ul class="quiet">
    {#if canFill && nothing}<li data-start-fill><span><b>{t('Look first?')}</b></span><button type="button" class="lk" onclick={onfill}>{t('Fill with examples ›')}</button></li>{/if}
    <li data-tourline><span><b>{t('New here?')}</b> {t('Tour, 2 minutes')}</span><button type="button" class="lk" onclick={ontour}>{t('Start ›|tour')}</button></li>
    <li data-start-data><span><b>{t('Connect your data?')}</b></span><a class="lk" href="#/me/connections">{t('Strava, Fitbit ›')}</a></li>
    <li data-start-backup><span><b>{t('Backup from before')}</b></span><button type="button" class="lk" onclick={ondata}>{t('Import ›')}</button></li>
  </ul>
  <!-- Noah «2a» 01.01.2027 (Paket 3): what the first days bring, closed, in the card that is there while the app is new (never above the content) -->
  <details class="days" data-first-days>
    <summary><span>{t('What to expect in the first days')}</span><ChevronDown size={16} aria-hidden="true" /></summary>
    <ul>
      <li><b>{t('Today')}:</b> {t('Plan your first trip. The app packs with you.')}</li>
      <li><b>{t('From day 3')}:</b> {t('One calm question about a first backup.')}</li>
      <li><b>{t('After your first ride')}:</b> {t('A short debrief. From it the app learns what suits you.')}</li>
      <li><b>{t('After 14 days or 10 trips')}:</b> {t('The app tells you what it noticed about you.')}</li>
    </ul>
  </details>
</section>

<style>
  .starte h2 {
    margin: 0;
    font-size: var(--fs-section); font-weight: 700;
  }
  .starte > p {
    margin: 4px 0 12px;
  }
  .big {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    min-height: var(--tap-m);
    text-align: center;
  }
  .prog {
    list-style: none;
    margin: 14px 0 10px;
    padding: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 10px;
  }
  .prog li {
    display: flex;
    align-items: center;
    gap: 6px;
    color: var(--ink-2);
  }
  .prog li + li::before {
    content: '';
    width: 22px;
    border-top: 1px solid var(--line-strong);
    margin-right: 4px;
  }
  .prog li.cur .lbl {
    font-weight: 600;
    color: var(--ink);
  }
  .mark {
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    border: 1.5px solid var(--ink-3);
    border-radius: 50%;
    font-size: var(--fs-small);
    font-weight: 700;
  }
  .prog li.cur .mark {
    border-color: var(--hi);
    background: var(--hi);
    color: var(--hi-ink);
  }
  .mark.ok {
    border-color: var(--ok);
    background: var(--ok);
    color: var(--paper);
  }
  .quiet {
    list-style: none;
    margin: 0;
    padding: 6px 0 0;
    border-top: 1px solid var(--line);
  }
  .quiet li {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
    min-height: var(--tap);
    padding: 6px 0;
  }
  .quiet span {
    min-width: 0;
    overflow-wrap: break-word;
  }
  .days {
    margin-top: 2px;
    border-top: 1px solid var(--line);
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .days summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-weight: 600;
    color: var(--ink);
    list-style: none;
    min-height: var(--tap);
    cursor: pointer;
  }
  .days[open] summary :global(svg) {
    transform: rotate(180deg);
  }
  .days ul {
    list-style: none;
    margin: 0 0 6px;
    padding: 0;
    display: grid;
    gap: 4px;
  }
  .lk {
    flex: none;
    background: none;
    border: 0;
    padding: 8px 0 8px 8px;
    min-height: var(--tap);
    display: inline-flex;
    align-items: center;
    font: inherit;
    color: var(--ink);
    text-decoration: underline;
    cursor: pointer;
  }
</style>
