<script>
  /**
   * Paket P2 «Skitour» (mockups V1/V2/V5 and R8, Noah 21.10.2026 «1a … 4a»): #/ski/plan[/<trip>] plans a ski
   * tour the evening before. The avalanche danger level of the bulletin (1–5 and the sub-level, typed in by
   * the user; the app never decides), «Dein Morgen» (get up, leave, ascent, peak, turnaround, last train),
   * the conditions (temperature, wind, a note), and the plan in numbers (metres climbed, time moving) that
   * «Nach der Tour» compares with what really happened. Everything saves on its own and stays changeable.
   * No trip given: the next ski tour. Since Noah 19.12.2026 «1-5a» (Frage 5) ordered by time: «Jetzt» (Dein Morgen with «Fill in the times», the
   * train, the numbers, the route), «Am Vorabend (ab 17 Uhr)» (danger level, problems, before the tour; one closed row before that) and «Am Parkplatz»
   * (the start check).
   */
  import { ChevronLeft, ChevronRight, ExternalLink, TriangleAlert } from '@lucide/svelte';
  import { skiQuery, setPlan, setTripDayWithUndo } from '../../lib/ski/skidb.js';
  import { nextSkiTrip, parseDuration, durationText, SKI } from '../../lib/ski.js';
  import { DANGER_LEVELS, SUB_LEVELS, BULLETIN_URL, dangerOf } from '../../lib/skiplan.js';
  import { eveningOpen } from '../../lib/ski/zeiten.js';
  import { newTrip } from '../../lib/nav.js';
  import { localDay } from '../../lib/localday.js';
  import { daylight } from '../../lib/skiday.js';
  import SkiHoehe from '../../lib/ski/SkiHoehe.svelte'; // «Temperaturen nach Höhe» (Noah 05.11.2026 «4b»)
  import Empty from '../../lib/ui/Empty.svelte';
  import DateInput from '../../lib/ui/DateInput.svelte';
  import LinkRow from '../../lib/ui/LinkRow.svelte';
  import FlugKnopf from '../../lib/flug/FlugKnopf.svelte'; // the 3D flight over the route
  import SkiMorgen from '../../lib/ski/SkiMorgen.svelte'; // «Dein Morgen» with «Fill in the times» (Noah 19.12.2026 «1-5a», Frage 5)
  import KlappZeile from '../../lib/ui/KlappZeile.svelte';
  import SkiZug from '../../lib/ski/SkiZug.svelte'; // the timetable to the start and back
  import SkiOffline from '../../lib/ski/SkiOffline.svelte'; // the map of the route offline (one closed line)
  import SkiZone from '../../lib/ski/SkiZone.svelte'; // the bulletin's height and aspects against the route
  import SkiLawinen from '../../lib/ski/SkiLawinen.svelte'; // «Lawinenprobleme» and «Vor der Tour» (Noah 18.12.2026 «1a 2a 3a 4a 5a»)
  import SkiSteil from '../../lib/skivorschlaege/SkiSteil.svelte'; // the steepness of the route in classes
  import { lawinenLinks } from '../../lib/skivorschlaege/lawinenlinks.js'; // the four White Risk pages
  import { t, locale } from '../../lib/i18n.svelte.js';

  let { id = '' } = $props();
  const today = localDay();
  const q = skiQuery();
  const data = $derived($q);
  const trip = $derived(data ? (id ? (data.trips.find((x) => x.id === id) ?? null) : (nextSkiTrip(data.trips, today)?.trip ?? null)) : null);
  const ski = $derived(trip?.ski ?? {});
  const plan = $derived(ski.plan ?? {});
  const level = $derived(dangerOf(plan.level));
  const sun = $derived(trip?.startDate ? daylight(trip.startDate, null) : null);
  // Noah 19.12.2026 «1-5a», Frage 5: the page by time. «Am Vorabend» is one closed row until the bulletin of the evening before (17:00) or until something is in it.
  const eveOpen = $derived(trip ? eveningOpen(trip.startDate, new Date(), plan) : false);
  // once open it stays open (taking the last problem away must not close the row under the finger)
  let eveKept = $state(false);
  $effect(() => {
    if (eveOpen) eveKept = true;
  });
  const routeLine = $derived(Array.isArray(trip?.route?.line) && trip.route.line.length > 1 ? trip.route.line : null);
  /** The day of the tour: a tour made from a suggestion starts on the next weekend, here it is changed (with Undo). */
  function changeDay(day) {
    if (!trip || !day || day === trip.startDate) return;
    return setTripDayWithUndo(trip.id, day, t('Day of the tour changed.'));
  }
  const SUB_NAMES = { '-': 'low within the level', '=': 'middle', '+': 'high within the level' };

  const pickLevel = (n) => setPlan(trip.id, plan.level === n ? { level: null, sub: '' } : { level: n, sub: n === 5 ? '' : (plan.sub ?? '') });
  const pickSub = (s) => setPlan(trip.id, { sub: plan.sub === s ? '' : s });
  const setNum = (key, value) => {
    const n = Number(String(value).replace(/[^\d-]/g, ''));
    return setPlan(trip.id, { [key]: String(value).trim() && Number.isFinite(n) ? n : null });
  };
</script>

<div class="sk">
  <p class="sk-back"><a href="#/ski"><ChevronLeft size={16} aria-hidden="true" />{t('Ski tours')}</a></p>
  <div>
    <h1 class="sk-h1" tabindex="-1" data-page-title>{t('Plan the tour')}</h1>
    {#if trip}
      <p class="sk-sub sk-daybar">
        <span>{trip.ski?.peak?.trim() || trip.title}</span>
        <DateInput class="inp date sk-day" value={trip.startDate} aria-label={t('Day of the tour')} onchange={changeDay} data-plan-day />
      </p>
    {/if}
  </div>
  {#if data && !trip}
    <Empty text={t('No ski tour planned yet. Plan one first, then the morning and the danger level.')} action={{ label: t('Plan a ski tour'), onclick: () => newTrip('standard', SKI) }} />
  {:else if trip}
    <p class="sk-quiet">{t('Everything here saves on its own and stays changeable. «After the tour» compares the plan with the day.')}</p>
    <p class="zlabel when" data-when="now">{t('Now|skiplan')}</p>
    <div class="sk-cols">
      <div class="col">
        <SkiMorgen {trip} line={routeLine} {sun} />

        {#if routeLine}<SkiZug {trip} line={routeLine} />{/if}

        <section class="surf sk-pad box" aria-labelledby="pl-h" data-plan="numbers">
          <h2 id="pl-h" class="sk-title">{t('The plan in numbers')}</h2>
          <div class="sk-grid2">
            <label class="sk-field"><span>{t('Metres climbed (planned)')}</span><input class="inp num" inputmode="numeric" value={plan.hm ?? ''} onchange={(e) => setNum('hm', e.currentTarget.value)} data-f="hm" /></label>
            <label class="sk-field"><span>{t('Time moving (planned)')}</span><input class="inp num" value={durationText(plan.timeMin)} placeholder="3:30" onchange={(e) => setPlan(trip.id, { timeMin: parseDuration(e.currentTarget.value) })} data-f="time" /></label>
          </div>
        </section>
      </div>
      <div class="col">
        {#if routeLine}
          <section class="surf sk-pad box" aria-labelledby="st-h" data-plan="steep">
            <h2 id="st-h" class="sk-title">{t('Steepness of the route')}</h2>
            <SkiSteil line={routeLine} />
            <LinkRow><FlugKnopf line={routeLine} name={trip.ski?.peak?.trim() || trip.title} ski /></LinkRow>
          </section>
          <SkiZone {trip} {plan} line={routeLine} />
          <SkiOffline {trip} line={routeLine} />
        {/if}

        <section class="surf sk-pad box" aria-labelledby="cd-h" data-plan="conditions">
          <h2 id="cd-h" class="sk-title">{t('Conditions')}</h2>
          <div class="sk-grid2">
            <label class="sk-field"><span>{t('Temperature at the start (°C)')}</span><input class="inp num" inputmode="numeric" value={plan.temp ?? ''} onchange={(e) => setNum('temp', e.currentTarget.value)} data-f="temp" /></label>
            <label class="sk-field"><span>{t('Wind')}</span><input class="inp" value={plan.wind ?? ''} onchange={(e) => setPlan(trip.id, { wind: e.currentTarget.value.trim() })} placeholder={t('e.g. «north-west, strong on the ridge»')} data-f="wind" /></label>
          </div>
          <label class="sk-field"><span>{t('Notes for the plan')}</span><textarea class="inp sk-text" value={plan.notes ?? ''} onchange={(e) => setPlan(trip.id, { notes: e.currentTarget.value.trim() })} placeholder={t('e.g. «key spot: the steep step below the saddle»')} data-f="notes"></textarea></label>
        </section>

        <SkiHoehe {trip} {plan} />
      </div>
    </div>

    <p class="zlabel when" data-when="evening">{t('The evening before (from 17:00)|skiplan')}</p>
    <details class="eve" open={eveOpen || eveKept} ontoggle={(e) => { if (e.currentTarget.open) eveKept = true; }} data-evening>
      <KlappZeile class="surf sk-pad eve-row" data-evening-row>{t('Avalanche danger, problems, before the tour')}</KlappZeile>
      <div class="sk-cols eve-body">
        <div class="col">
          <section class="surf sk-pad box" aria-labelledby="dg-h" data-plan="danger">
            <h2 id="dg-h" class="sk-title">{t('Avalanche danger')}</h2>
            <p class="sk-quiet">{t('Read the bulletin and tap its level. The app does not judge the slope: that stays your decision.')}</p>
            <div class="sk-chips" role="group" aria-labelledby="dg-h">
              {#each DANGER_LEVELS as d (d.level)}
                <button type="button" class="sk-chip lv lv{d.level}" aria-pressed={plan.level === d.level} onclick={() => pickLevel(d.level)} data-level={d.level}><b class="num">{d.level}</b>{t(d.name)}</button>
              {/each}
            </div>
            {#if level}
              {#if level.level < 5}
                <div class="sk-chips" role="group" aria-label={t('Sub-level')}>
                  {#each SUB_LEVELS as s (s)}
                    <button type="button" class="sk-chip num" aria-pressed={plan.sub === s} onclick={() => pickSub(s)} data-sub={s} title={t(SUB_NAMES[s])}>{level.level}{s === '-' ? '−' : s}<span class="sr">{t(SUB_NAMES[s])}</span></button>
                  {/each}
                </div>
              {/if}
              <p class="sk-tip" data-level-text>{#if level.level >= 4}<TriangleAlert size={16} aria-hidden="true" />{/if}<span>{t(level.text)}</span></p>
            {/if}
            <a class="ext" href={BULLETIN_URL} target="_blank" rel="noopener">{t('Open the avalanche bulletin (SLF)')}<ExternalLink size={14} aria-hidden="true" /></a>
            <LinkRow data-whiterisk>
              {#each lawinenLinks(locale()) as l (l.key)}<a class="btn btn-link" href={l.url} target="_blank" rel="noopener noreferrer">{t(l.name)}</a>{/each}
            </LinkRow>
          </section>
        </div>
        <div class="col">
          <SkiLawinen {trip} {plan} part="problems" />
          <SkiLawinen {trip} {plan} part="pre" />
        </div>
      </div>
    </details>

    <p class="zlabel when" data-when="park">{t('At the car park|skiplan')}</p>
    <a class="surf sk-pad park" href={`#/ski/start/${trip.id}`} data-plan-start><span>{t('Start check')}</span><ChevronRight size={16} aria-hidden="true" /></a>
    <a class="btn hi sk-go" href="#/ski" data-plan-done>{t('To the ski tours')}</a>
  {/if}
</div>

<style>
  .when {
    margin-bottom: -6px;
  }
  .eve {
    display: flex;
    flex-direction: column;
  }
  .eve > :global(.eve-row) {
    padding: 4px 18px;
  }
  .eve[open] > :global(.eve-row) {
    margin-bottom: 14px;
  }
  .park {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: var(--row);
    color: var(--ink);
    text-decoration: none;
  }
  .col {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .box {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .lv b {
    margin-right: 6px;
  }
  .lv1[aria-pressed='true'] b {
    color: var(--ok);
  }
  .lv3[aria-pressed='true'] b,
  .lv4[aria-pressed='true'] b,
  .lv5[aria-pressed='true'] b {
    color: var(--warn);
  }
  .ext {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    color: var(--accent);
    align-self: flex-start;
  }
  @media (max-width: 359px) {
    .sk-grid2 {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
