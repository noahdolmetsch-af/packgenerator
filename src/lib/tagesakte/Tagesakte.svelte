<script>
  /**
   * «Tagesakte» (Noah «1a 2c 3c 4b 5c» 29.12.2026, Idee 2): the window behind «Alles von diesem Tag ansehen» in the window of a tapped day of a chart.
   * Everything of ONE day on one sheet: the body (the night that ended that morning, HFV, resting pulse, steps, zone minutes, each with your usual range),
   * what you did (activities and quiet things, ticks), what you answered, the weather, and what the app suggested that day. «Tag davor» and
   * «Nächster Tag» walk through the days without closing. The numbers come from akte.js (the same places as the pages); only reading, nothing is rated.
   * day: «YYYY-MM-DD»; onclose.
   */
  import { onMount } from 'svelte';
  import ChartSheet from '../charts/ChartSheet.svelte';
  import { akteOf } from './akte.js';
  import { readAkte } from './lesen.js';
  import { localDay } from '../localday.js';
  import { shiftDay, typeKey } from '../training.js';
  import { METRIC } from '../messwerte.js';
  import { WORD } from '../auswerten/normal.js';
  import { QUESTION } from '../abfragen.js';
  import { rowText, valueText, dayLong } from '../abfragen/words.js';
  import { actName } from '../flow/ui.svelte.js';
  import { watchTitle } from '../flow/uhrkurve.js';
  import { stravaName } from '../stravanames.js';
  import { hrefOfRow } from '../flow/abgeschlossen.js';
  import { dauerSek } from '../dauer.js';
  import { t, num } from '../i18n.svelte.js';

  let { day, onclose } = $props();
  const today = localDay();
  /** The farthest day back the arrows go (a bit more than the kept weather). */
  const FIRST = shiftDay(today, -400);
  let cur = $state(day);
  let data = $state(null);
  onMount(() => void readAkte().then((d) => (data = d)));

  const a = $derived(data ? akteOf({ ...data, day: cur, today }) : null);
  const actOf = (id) => (data?.acts ?? []).find((x) => x.id === id);
  const nameOf = (r) => (r.fromWatch ? watchTitle({ name: r.name, type: r.exType, km: r.exKm }, data?.acts ?? [], actName, t('Workout')).title : r.fromTick ? actName(actOf(r.actId)) || t('Activity') : stravaName(r.name) || t(typeKey(r.type)));
  const qOf = (r) => data.questions.find((x) => x.id === r.qid) ?? QUESTION[r.qid] ?? null;
  const dur = (s) => dauerSek(Math.round(s));
  const valueOf = (b) => (b.key === 'sleep' ? dur(b.value * 60) : b.key === 'rhr' ? `${num(Math.round(b.value))} bpm` : b.key === 'hrv' ? `${num(Math.round(b.value))} ms` : b.key === 'azm' ? `${num(Math.round(b.value))} min` : num(Math.round(b.value)));
  const labelOf = (key) => (key === 'sleep' ? t('Night to this day|akte') : t(METRIC[key].name));
  const placeText = (p) => (p === 'below' ? t('below your usual range|akte') : p === 'above' ? t('above your usual range|akte') : t('in your usual range|akte'));
  const whyOf = { night: 'Calm minutes: a short night|akte', hrv: 'Calm minutes: low HFV|akte', pulse: 'Calm minutes: high resting pulse|akte', akku: 'Calm minutes: low battery|akte', week: 'Calm minutes: a hard week|akte', tour: 'Calm minutes: the evening before a tour|akte' };
</script>

<ChartSheet kicker={t('Everything of this day|akte')} title={dayLong(cur)} onclose={() => onclose?.()} onprev={cur > FIRST ? () => (cur = shiftDay(cur, -1)) : null} onnext={cur < today ? () => (cur = shiftDay(cur, 1)) : null} prevLabel={t('Day before')} nextLabel={t('Next day')}>
  <div class="akte" data-akte={cur}>
    {#if !a}
      <p class="none" data-akte-laden>{t('Loading|akte')}</p>
    {:else if a.future}
      <p class="none" data-akte-empty>{t('This day has not happened yet.')}</p>
    {:else if a.empty}
      <p class="none" data-akte-empty>{t('Nothing was recorded on this day.')}</p>
    {:else}
      {#if a.body.length}
        <section data-akte-body>
          <h3>{t('Body|akte')}</h3>
          <dl>
            {#each a.body as b (b.key)}
              <div data-akte-wert={b.key}>
                <dt>{labelOf(b.key)}</dt>
                <dd><b class="num">{valueOf(b)}</b>{#if b.usual}<small>{t(WORD.short, { lo: b.key === 'sleep' ? dur(b.usual.lo * 60) : num(Math.round(b.usual.lo)), hi: b.key === 'sleep' ? dur(b.usual.hi * 60) : num(Math.round(b.usual.hi)) })}{' · '}{placeText(b.place)}</small>{/if}</dd>
              </div>
            {/each}
          </dl>
        </section>
      {/if}
      {#if a.moved.length || a.ticked.length || a.outdoorMin}
        <section data-akte-moved>
          <h3>{t('Done|akte')}</h3>
          <ul>
            {#each a.moved as r (r.id)}
              <li data-akte-zeile={r.id}>
                <a href={hrefOfRow(r)} onclick={() => onclose?.()}>{nameOf(r)}</a>
                <span class="num">{#if r.movingS}{dur(r.movingS)}{/if}{#if r.km >= 0.1}{r.movingS ? ' · ' : ''}{num(Math.round(r.km * 10) / 10)} km{/if}{#if r.hm >= 10}{' · '}{num(Math.round(r.hm))} m{/if}</span>
              </li>
            {/each}
            {#each a.ticked as id (id)}<li data-akte-haken={id}><span>{actName(actOf(id)) || t('Activity')}</span><span class="num">{t('Ticked off|tage')}</span></li>{/each}
            {#if a.outdoorMin}<li data-akte-draussen><span>{t('Outdoors (challenge)|akte')}</span><span class="num">{dur(a.outdoorMin * 60)}</span></li>{/if}
          </ul>
        </section>
      {/if}
      {#if a.felt.length}
        <section data-akte-felt>
          <h3>{t('Your answers|akte')}</h3>
          <ul>
            {#each a.felt as r (r.id)}<li data-akte-antwort={r.qid}><span>{rowText(r, data.questions)}</span><span class="num">{valueText(r, qOf(r))}</span></li>{/each}
          </ul>
        </section>
      {/if}
      {#if a.weather || a.events}
        <section data-akte-wetter>
          <h3>{t('Weather and day|akte')}</h3>
          <ul>
            {#if a.weather?.tmax != null}<li><span>{t('Warmest|akte')}</span><span class="num">{num(Math.round(a.weather.tmax))} °C</span></li>{/if}
            {#if a.weather?.rainMm != null}<li><span>{t('Rain|akte')}</span><span class="num">{num(a.weather.rainMm)} mm</span></li>{/if}
            {#if a.weather?.sunH != null}<li><span>{t('Sunshine|akte')}</span><span class="num">{num(a.weather.sunH)} h</span></li>{/if}
            {#if a.events}<li><span>{t('Appointments|akte')}</span><span class="num">{num(a.events)}</span></li>{/if}
          </ul>
        </section>
      {/if}
      {#if a.said}
        <section data-akte-said>
          <h3>{t('What the app suggested|akte')}</h3>
          <p>{t(whyOf[a.said.kind])}{#if a.said.helped}{' · '}{a.said.helped === 'yes' ? t('You said: it helped|akte') : t('You said: not really|akte')}{/if}</p>
        </section>
      {/if}
    {/if}
    <p class="cap">{t('Everything of this day on one sheet. Only reading, nothing is rated.')}</p>
  </div>
</ChartSheet>

<style>
  .akte {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
  }
  h3 {
    margin: 0 0 4px;
    font-size: var(--fs-card);
  }
  dl,
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 4px;
  }
  dl > div,
  li {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 10px;
    padding: 5px 0;
    border-top: 1px solid var(--line);
    font-size: var(--fs-body);
  }
  dt,
  li > :first-child {
    min-width: 0;
    overflow-wrap: break-word;
  }
  dt {
    flex: none;
    max-width: 48%;
  }
  dd {
    margin: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    text-align: right;
  }
  dd small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  a {
    color: var(--hi);
  }
  p {
    margin: 0;
  }
  .none,
  .cap {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
</style>
