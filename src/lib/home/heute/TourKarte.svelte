<script>
  import { Route, Check, ChevronRight, Sun } from '@lucide/svelte';
  import { countdown } from '../heute.js';
  import TripState from '../../ui/TripState.svelte';
  import { t, tn, num } from '../../i18n.svelte.js';
  import { phone } from '../../media.svelte.js';
  import InProgress from '../../trip/InProgress.svelte';
  import { STEP_NAME } from '../../schedule.js';
  import { openTrip, openNew } from '../../nav.js';
  import Profile from '../../ui/Profile.svelte';
  import Btn from '../../ui/Btn.svelte';
  import { explain } from '../../ui/explain.js';
  import { countUse } from '../usage.js';
  import { heute } from './kontext.js';

  const h = heute();
  let { half = false } = $props();
  const allGood = h.allGood;
  const ask = $derived(h.ask);
  const bars = $derived(h.bars);
  const bikes = $derived(h.bikes);
  const cardIdx = $derived(h.cardIdx);
  const cardTrips = $derived(h.cardTrips);
  const cd = $derived(h.cd);
  const focus = $derived(h.focus);
  const go = h.go;
  const hrs = h.hrs;
  const isLead = $derived(h.isLead);
  const items = $derived(h.items);
  const left = $derived(h.left);
  const loaded = $derived(h.loaded);
  const meta = $derived(h.meta);
  const next = $derived(h.next);
  const nextBike = h.nextBike;
  const openSteps = $derived(h.openSteps);
  const packed = $derived(h.packed);
  const prof = $derived(h.prof);
  const sched = $derived(h.sched);
  const showFirst = $derived(h.showFirst);
  const shown = $derived(h.shown);
  const shownState = $derived(h.shownState);
  const slim = h.slim;
  const startLine = $derived(h.startLine);
  const startQuick = h.startQuick;
  const stepHere = h.stepHere;
  const stepNow = $derived(h.stepNow);
  const suggestion = $derived(h.suggestion);
  const today = $derived(h.today);
  const weight = $derived(h.weight);

  // Noah 31a: a swipe sideways on the card (touch); a short tap stays a tap.
  let sx = null;
  const pdown = (e) => {
    if (e.pointerType === 'touch' || e.pointerType === 'pen') sx = { x: e.clientX, y: e.clientY };
  };
  const pup = (e) => {
    if (!sx) return;
    const dx = e.clientX - sx.x;
    const dy = e.clientY - sx.y;
    sx = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
  };
</script>

{#if focus || shown}
  <section class="trip noswipe" class:wide2={!!prof && !half} class:half aria-labelledby="next-h" data-section="trip" data-trip={shown?.id} onpointerdown={pdown} onpointerup={pup} onpointercancel={() => (sx = null)}>
    <div class="tc">
      <div class="kl">
        <Route size={16} aria-hidden="true" />
        <!-- Gesamttest 20.10.2026: a trip under way is no «Geplant · Nächste Tour»; the countdown says «Unterwegs · Tag 2 von 3» -->
        {#if !(cd?.under && shownState === 'plan')}<TripState state={shownState} />{/if}
        {#if ask}
          <span class="cdn">{t('trip ended')}</span>
        {:else if cd}
          {#if !cd.under}<span class="sub">{isLead ? t('Next trip') : t('Later trip')}</span>{/if}
          <span class="cdn" class:near={cd.near} data-countdown>{cd.text}</span>
          <!-- Paket 3 (bug from the 0.136.0 pictures): «noch 23 h · 2 Tage», with a separator -->
          {#if Number(shown.days) > 1 && !cd.under}<span class="sub" data-trip-days>{'· '}{tn(Number(shown.days), '{n} day', '{n} days')}</span>{/if}
        {/if}
        <span class="kr">
          {#if cardTrips.length > 1}
            <button type="button" class="pos num" onclick={() => go(1)} aria-label={t('Trip {i} of {n}, show the next', { i: Math.min(cardIdx, cardTrips.length - 1) + 1, n: cardTrips.length })}>{t('Trip {i} of {n}', { i: Math.min(cardIdx, cardTrips.length - 1) + 1, n: cardTrips.length })} ›</button>
          {/if}
          {#if !phone.matches}<InProgress current={shown?.id} light label={(n) => t('Also in progress: {n}', { n })} />{/if}
        </span>
      </div>
      <div>
        <h2 id="next-h" class="tt">{ask ? t('How was {trip}?', { trip: shown.title }) : shown.title}</h2>
        <p class="meta num">{meta}{#if startLine && !phone.matches}{' · '}{startLine}{/if}</p>
      </div>
      {#if !ask && (left || openSteps || weight)}
        <dl class="boxes num" data-boxes>
          {#if left}
            {#if left.days}<div><dt>{left.days === 1 ? t('day|left') : t('days|left')}</dt><dd>{left.days}</dd></div>{/if}
            <div><dt>{left.hours === 1 ? t('hour|left') : t('hours|left')}</dt><dd>{left.hours}</dd></div>
          {/if}
          <div><dt>{t('open|steps')}</dt><dd>{openSteps}</dd></div>
          {#if weight}<div class="wt" data-weight><dt>{t('Base weight|box')}<span class="ws" data-pack-weight>{t('with food, water and worn items {w}', { w: weight.all })}</span></dt><dd>{weight.base}</dd></div>{/if}
        </dl>
      {/if}
      {#if !ask && packed}
        <div class="packed" data-packed>
          <div class="bar" role="progressbar" aria-label={t('Packed')} aria-valuemin="0" aria-valuemax={packed.of} aria-valuenow={packed.packed}><span style:width="{Math.round((packed.packed / packed.of) * 100)}%"></span></div>
          <p class="pl"><b>{t('{n} of {m} packed', { n: packed.packed, m: packed.of })}</b>{#if packed.left.length}<span>{t('Still: {list}', { list: packed.left.join(', ') })}</span>{/if}</p>
        </div>
      {/if}
      {#if bars.length}
        <ol class="steps" aria-label={t('Trip schedule')}>
          {#each bars as s (s.key)}
            {@const cur = s.key === sched.next?.key}
            <li class:done={s.state === 'done'} class:skip={s.state === 'skip'} class:cur class:late={s.late} aria-current={cur ? 'step' : undefined}>
              <span>{#if s.state === 'done'}<Check size={14} class="ic-in" aria-hidden="true" />{' '}{/if}{t(STEP_NAME[s.key])}</span>
            </li>
          {/each}
        </ol>
      {/if}
      <div class="acts">
        {#if ask}
          <button type="button" class="btn hi main" onclick={() => allGood()}>{t('All good')}</button>
          <a class="btn" href={focus.href} onclick={() => openTrip(shown.id)}>{t(focus.label)}</a>
        {:else if stepNow}
          <a class="btn hi main" href={stepNow.href} onclick={() => openTrip(shown.id)} data-step={sched.next.key}>{stepNow.button}<ChevronRight size={20} aria-hidden="true" /></a>
          {#each stepNow.links.slice(0, 1) as l (l.href)}<a class="btn" href={l.href} onclick={() => openTrip(shown.id)}>{l.label}</a>{/each}
          {#if stepNow.href !== stepHere(shown).href}<a class="btn" href={stepHere(shown).href} onclick={() => openTrip(shown.id)}>{t('Open the trip')}</a>{/if}
        {:else if focus && isLead}
          <a class="btn hi main" href={focus.href} onclick={() => openTrip(shown.id)}>{t(focus.label)}</a>
        {/if}
        {#if phone.matches}<InProgress current={shown?.id} light label={(n) => t('Also in progress: {n}', { n })} />{/if}
      </div>
    </div>
    {#if prof && !half}
      <div class="route" data-route>
        <dl class="boxes sm num">
          <div><dt>{t('Distance')}</dt><dd>{num(Math.round(shown.route.km))} km</dd></div>
          {#if shown.route.gainM}<div><dt>{t('Climbing')}</dt><dd>{num(Math.round(shown.route.gainM))} m</dd></div>{/if}
        </dl>
        <Profile detail points={prof} />
      </div>
    {/if}
    <!-- «Neuer Schwung» Stil S2 (Noah 26.10.2026 «1a»): a drawn landscape with the dashed route at the foot of the trip card -->
    <svg class="land" viewBox="0 0 400 44" preserveAspectRatio="none" aria-hidden="true" data-trip-land><path class="h1" d="M0 30 C60 14 110 18 160 26 S260 40 310 22 S380 12 400 18 V44 H0 Z" /><path class="h2" d="M0 38 C70 28 140 34 200 38 S330 30 400 34 V44 H0 Z" /><path class="rt" d="M8 40 C80 34 150 36 210 32 S320 18 392 16" /></svg>
  </section>
  {#if slim}
    <div class="srow" data-suggestion data-slim>
      <Sun size={20} aria-hidden="true" />
      <span class="st"><b>{t('Dry today')}:</b> <span>{t('Ride up to {h} h with the {bike}, today', { h: hrs(suggestion.hours), bike: suggestion.bike.name })}</span></span>
      <Btn label={t('Quick start')} explain={explain('Quick start')} onclick={startQuick} data-quickstart />
      {#if bikes.length > 1 && !phone.matches}<button type="button" class="linkq" onclick={nextBike}>{t('Other bike')}</button>{/if}
    </div>
  {/if}
{:else if loaded && !showFirst}
  <section class="trip none" aria-labelledby="next-h" data-section="trip">
    <div class="tc">
      <h2 id="next-h" class="tt">{t('No trip planned')}</h2>
      <p class="meta">{t('Start a packing list from a template, from your last trip or from Standard.')}</p>
      <div class="acts"><button type="button" class="btn hi main" onclick={() => (countUse('trip'), openNew('list'))} data-explain={t('Start a new trip')}>{t('New trip')}</button></div>
    </div>
  </section>
{/if}

<style>
  .land {
    grid-column: 1 / -1;
    display: block;
    width: 100%;
    height: 44px;
    margin-top: -4px;
  }
  .land .h1 {
    fill: color-mix(in srgb, var(--accent) 14%, var(--paper));
  }
  .land .h2 {
    fill: color-mix(in srgb, var(--accent) 24%, var(--paper));
  }
  .land .rt {
    fill: none;
    stroke: var(--accent);
    stroke-width: 2;
    stroke-dasharray: 6 6;
    stroke-linecap: round;
    vector-effect: non-scaling-stroke;
  }
  @media (prefers-reduced-motion: no-preference) {
    .land .rt {
      animation: land-go 1200ms ease-out 200ms backwards;
    }
  }
  @keyframes land-go {
    from {
      opacity: 0;
      stroke-dashoffset: 120;
    }
  }
  .linkq {
    min-height: var(--tap);
    padding: 0 2px;
    border: 0;
    background: none;
    color: var(--ink);
    font: 500 15px var(--font-body);
    text-decoration: underline;
    text-underline-offset: 2px;
    cursor: pointer;
    text-align: left;
  }
  /* 2. the trip card */
  .trip {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    overflow: hidden;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: var(--card-shadow);
    touch-action: pan-y;
  }
  @media (min-width: 900px) {
    .trip.wide2 {
      grid-template-columns: minmax(0, 1.4fr) minmax(260px, 1fr);
    }
  }
  .route {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
    padding: 0 14px 14px;
  }
  @media (min-width: 900px) {
    .route {
      padding: 22px 24px 18px 0;
    }
  }
  /* the number boxes: days, hours and open steps; the route's distance and climbing */
  .boxes {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(0, 1fr));
    gap: 8px;
    margin: 0;
  }
  .boxes div {
    display: flex;
    flex-direction: column-reverse;
    align-items: center;
    padding: 10px 8px;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
  }
  .boxes dd {
    margin: 0;
    font: 600 24px/1.15 var(--font-body);
  }
  .boxes dt {
    color: var(--ink-2);
    font-size: var(--fs-tiny);
    text-align: center;
  }
  .boxes .ws {
    display: block;
    color: var(--ink-3);
    font-size: var(--fs-tiny);
  }
  /* the weight box has the long line «with food, water and worn items …»: it takes its own row on every width (Heute-Test 29.12.2026: at 1440 the four boxes were 165 px tall and «4.9 kg (gewogen)» touched the edge) */
  .boxes:has(> [data-weight]) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .boxes div[data-weight] {
    grid-column: 1 / -1;
  }
  @media (max-width: 719px) {
    .boxes div {
      padding: 6px;
    }
    .boxes dd {
      font-size: 20px;
    }
  }
  .boxes.sm div {
    align-items: flex-start;
    padding: 8px 12px;
  }
  .boxes.sm dd {
    font-size: 18px;
  }
  .packed {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .bar {
    height: 8px;
    border-radius: 4px;
    background: var(--paper-2);
    overflow: hidden;
  }
  .bar span {
    display: block;
    height: 100%;
    border-radius: 4px;
    background: var(--hi);
  }
  .pl {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 2px 16px;
    margin: 0;
    font-size: var(--fs-small);
  }
  .pl b {
    font-weight: 600;
  }
  .pl span {
    color: var(--ink-2);
  }
  .tc {
    display: flex;
    flex-direction: column;
    gap: 14px;
    min-width: 0;
    padding: 22px 28px;
  }
  @media (max-width: 719px) {
    .tc {
      gap: 8px;
      padding: 12px 14px;
    }
  }
  .kl {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .kl > :global(svg) {
    flex: none;
  }
  .cdn {
    font-weight: 600;
    color: var(--ink-2);
  }
  .cdn.near {
    color: var(--hi);
  }
  .sub {
    color: var(--ink-2);
  }
  .kr {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-left: auto;
  }
  .pos {
    min-height: var(--tap);
    min-width: 44px;
    padding: 0 6px;
    border: 0;
    background: none;
    color: var(--ink-2);
    font: 500 14px var(--font-body);
    cursor: pointer;
  }
  .tt {
    margin: 0;
    font: 700 clamp(21px, 1vw + 14px, 28px) / 1.15 var(--font-body);
    overflow-wrap: break-word;
  }
  .meta {
    margin: 4px 0 0;
    color: var(--ink-2);
    overflow-wrap: break-word;
  }
  @media (max-width: 719px) {
    .meta {
      margin: 2px 0 0;
      font-size: 14px;
    }
  }
  .steps {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(0, 1fr));
    gap: 10px;
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: var(--fs-small);
  }
  .steps li {
    min-width: 0;
    padding-top: 6px;
    border-top: 3px solid var(--paper-2);
    color: var(--ink-2);
    overflow-wrap: break-word;
    hyphens: auto;
  }
  .steps li.done {
    border-top-color: var(--ok);
    color: var(--ink-2);
    font-weight: 500;
  }
  .steps li.skip {
    color: var(--ink-3);
  }
  .steps li.cur {
    border-top-color: var(--hi);
    color: var(--hi);
    font-weight: 600;
  }
  @media (max-width: 719px) {
    .steps {
      gap: 4px;
      font-size: 12.5px;
      line-height: 1.25;
    }
    /* a phone: five words in 60 px columns break mid-word, so only the current step is named, in one line under the bars */
    .steps {
      position: relative;
      padding-bottom: 22px;
    }
    .steps li {
      padding-top: 0;
    }
    .steps li span {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }
    .steps li.cur span {
      left: 0;
      bottom: 0;
      width: auto;
      height: auto;
      overflow: visible;
      clip: auto;
    }
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 18px;
  }
  .acts {
    gap: 8px 10px;
  }
  @media (max-width: 719px) {
    .btn.main {
      flex: 1 1 100%;
    }
  }
  /* v0.73.0 (Noah 1a): «Idea for tomorrow» beside a trip today is one slim row with a light button */
  .srow {
    display: flex;
    align-items: center;
    gap: var(--sp-2) var(--sp-3);
    min-height: var(--row);
    padding: var(--sp-2) 18px;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: var(--card-shadow);
  }
  .srow :global(svg) {
    flex: none;
    color: var(--head);
  }
  .st {
    flex: 1 1 0;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .st b {
    font-weight: 600;
  }
  .st span {
    color: var(--ink-2);
  }
  @media (max-width: 719px) {
    .srow {
      padding: var(--sp-2) var(--sp-3);
    }
    .st {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
  .trip.none .tc {
    gap: 10px;
  }
  .trip.half {
    height: 100%;
    box-sizing: border-box;
  }
</style>
