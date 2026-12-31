<script>
  /**
   * «Rennatlas» one race (Noah 24.11.2026): the facts of the file in a window, the two marks (favourite,
   * registered), the link to the organiser and the button that makes a race of the app of it (or opens it
   * when it is one already).
   */
  import { Star, Check, ExternalLink, Bell, Lightbulb, ChevronRight } from '@lucide/svelte';
  import RaceSheet from './RaceSheet.svelte';
  import { raceHref } from './parts.js';
  import { statusOf } from './atlas-view.js';
  import { statusText, longDay, daysLabel, kmText, hmText } from './atlas-text.js';
  import { hmBasis, goalOf } from './atlas.js';
  import { CITIES } from './atlas-cities.js';
  import { wakeable, wakeDays } from './atlas-wecker.js';
  import { t, tn, num, locale } from '../i18n.svelte.js';
  const dayShort = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { day: 'numeric', month: 'long', timeZone: 'UTC' });

  let { row, today, trip = null, experience = [], busy = false, onmark, onwake, oncreate, onclose } = $props();
  const st = $derived(statusText(statusOf(row, today)));
  const facts = $derived(
    [
      [t('Start|race'), [longDay(row.date) || t('no date yet'), row.quality].filter(Boolean).join(' · ')],
      [t('Place|race'), [row.city, row.land].filter(Boolean).join(', ')],
      [t('Distance|race'), kmText(row), row.fromRoute ? t('from your route') : ''],
      [t('Climb|race'), row.hm ? hmText(row) : t('not known'), row.fromRoute ? t('from your route') : hmBasis(row)],
      [t('Length|race'), daysLabel(row)],
      [t('Ground|race'), row.surface],
      [t('Support|race'), row.support],
      [t('Registration|race'), st.text],
      [t('Opens|race'), longDay(row.opens)],
      [t('Closes|race'), longDay(row.closes)],
      [t('Deadline|race'), row.closes ? '' : row.deadline],
      [t('Last edition|race'), [row.date2026, row.edition].filter(Boolean).join(' · ')],
    ].filter(([, v]) => v),
  );
  const goal = $derived(goalOf(row));
  const goalText = $derived(goal.kind === 'point' ? goal.city || t('Goal on the map') : goal.kind === 'loop' ? t('Same as the start (loop)') : t('Not known yet'));
  const goalPick = $derived(goal.kind === 'point' && CITIES.some((c) => c[0] === row.goalCity) ? row.goalCity : goal.kind === 'loop' ? '|loop' : goal.kind === 'point' ? '|file' : '');
  const de = $derived(locale().startsWith('de'));
  const places = $derived([...CITIES].sort((a, b) => (de ? a[0] : a[1]).localeCompare(de ? b[0] : b[1])));
  function setGoal(v) {
    if (v === '|file' || v === goalPick) return;
    if (v === '') return onmark({ goalCity: '', goalLat: null, goalLon: null, loop: false, goalMine: true });
    if (v === '|loop') return onmark({ goalCity: '', goalLat: null, goalLon: null, loop: true, goalMine: true });
    const c = CITIES.find((x) => x[0] === v);
    if (c) onmark({ goalCity: c[0], goalLat: c[2], goalLon: c[3], loop: false, goalMine: true });
  }
  const canWake = $derived(wakeable(row, today));
  const wakeList = $derived(row.wecker ? wakeDays(row, today).map((w) => dayShort(w.day)).join(', ') : '');
  function save() {
    if (trip) location.hash = raceHref(trip.id);
    else return oncreate();
  }
</script>

<RaceSheet title={row.name} sub={[row.city, row.land].filter(Boolean).join(', ')} saveLabel={trip ? t('Open the race') : t('Create race')} onsave={save} {onclose}>
  <div class="ad" data-atlas-detail>
    <div class="ad-marks">
      <button type="button" class="btn" class:hi={row.fav} aria-pressed={row.fav} onclick={() => onmark({ fav: !row.fav })} data-atlas-detail-fav><Star size={16} aria-hidden="true" fill={row.fav ? 'currentColor' : 'none'} />{row.fav ? t('Favourite') : t('Make favourite')}</button>
      <button type="button" class="btn" class:hi={row.registered} aria-pressed={row.registered} onclick={() => onmark({ registered: !row.registered })} data-atlas-detail-reg><Check size={16} aria-hidden="true" />{row.registered ? t('Registered|race') : t('Mark as registered')}</button>
      {#if canWake}<button type="button" class="btn" class:hi={row.wecker} aria-pressed={row.wecker === true} onclick={() => onwake?.()} data-atlas-detail-wake><Bell size={16} aria-hidden="true" fill={row.wecker ? 'currentColor' : 'none'} />{row.wecker ? t('Alarm on') : t('Remind me on the phone')}</button>{/if}
    </div>
    {#if canWake && row.wecker}<p class="ad-wake" data-atlas-detail-wakeline>{t('You get a reminder at 08:00 on: {days}.', { days: wakeList })}</p>{/if}
    <dl class="ad-dl">
      {#each facts as [k, v, hint] (k)}<div><dt>{k}</dt><dd>{v}{#if hint}<small class="ad-hint" data-atlas-detail-hint>{hint}</small>{/if}</dd></div>{/each}
    </dl>
    <label class="ad-goal" data-atlas-detail-goal>
      <span>{t('Goal|race')}</span>
      <select class="inp" value={goalPick} onchange={(e) => setGoal(e.currentTarget.value)} data-atlas-goal-select>
        <option value="">{t('Not known yet')}</option>
        <option value="|loop">{t('Same as the start (loop)')}</option>
        {#if goalPick === '|file'}<option value="|file">{goalText}</option>{/if}
        {#each places as c (c[0])}<option value={c[0]}>{de ? c[0] : c[1]}</option>{/each}
      </select>
    </label>
    {#if goal.kind === 'point' && row.goalSource}<p class="ad-wake" data-atlas-detail-goalsrc>{t('Goal from {source}, checked {day}.', { source: row.goalSource, day: row.goalChecked ? longDay(row.goalChecked) : '–' })}</p>{/if}
    {#if row.note}<p class="ad-note">{row.note}</p>{/if}
    {#if row.url}<a class="btn" href={row.url} target="_blank" rel="noopener noreferrer" data-atlas-detail-link><ExternalLink size={16} aria-hidden="true" />{t('To the organiser')}</a>{/if}
    {#if row.urlLast || row.urlMore}
      <p class="ad-more" data-atlas-detail-more>
        {#if row.urlLast}<a href={row.urlLast} target="_blank" rel="noopener noreferrer" data-atlas-detail-last>{t('Last edition|race')}</a>{/if}
        {#if row.urlMore}<a href={row.urlMore} target="_blank" rel="noopener noreferrer" data-atlas-detail-more-link>{t('More information')}</a>{/if}
      </p>
    {/if}
    {#if experience.length}
      <section class="ad-exp" aria-labelledby="ad-exp-h" data-atlas-exp>
        <h3 id="ad-exp-h" class="ad-exp-h">{t('Your experience')}</h3>
        {#each experience as e (e.id)}
          <div class="ad-exp-item" data-atlas-exp-item={e.id}>
            <p class="ad-exp-top"><b>{e.year}</b><span>{[tn(e.days, '{n} day', '{n} days'), e.km ? `${num(e.km)} km` : ''].filter(Boolean).join(' · ')}</span></p>
            {#if e.note}<p class="ad-exp-note">{e.note}</p>{/if}
            {#if e.learns.length}
              <ul class="ad-exp-list">
                {#each e.learns as l (l.id)}<li><Lightbulb size={14} aria-hidden="true" /><span>{l.rule}{#if l.action}{' · '}{l.action}{/if}</span></li>{/each}
              </ul>
            {/if}
            {#if e.more}<p class="ad-exp-more">{tn(e.more, '{n} more learning', '{n} more learnings')}</p>{/if}
            <a class="ad-exp-link" href={raceHref(e.id, 'after')} data-atlas-exp-link>{t('To «After the race»')}<ChevronRight size={14} aria-hidden="true" /></a>
          </div>
        {/each}
      </section>
    {/if}
    {#if trip}<p class="ad-here">{t('This race is already one of your races.')}</p>{/if}
  </div>
</RaceSheet>

<style>
  .ad {
    display: grid;
    gap: 12px;
    justify-items: start;
    padding-top: 3px;
  }
  .ad-marks {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .ad-dl {
    display: grid;
    width: 100%;
    margin: 0;
  }
  .ad-dl div {
    display: grid;
    grid-template-columns: minmax(96px, 36%) 1fr;
    gap: 10px;
    padding: 8px 0;
    border-top: 1px solid var(--line);
  }
  dt {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  dd {
    margin: 0;
    font-weight: 600;
  }
  .ad-hint {
    display: block;
    color: var(--ink-3);
    font-size: var(--fs-small);
    font-weight: 400;
  }
  .ad-more {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 16px;
    margin: 0;
    font-size: var(--fs-small);
  }
  .ad-more a {
    color: var(--ink-2);
  }
  .ad-note {
    margin: 0;
    padding: 10px 12px;
    border-left: 4px solid var(--line-strong);
    border-radius: 8px;
    background: var(--paper-2);
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .ad-wake {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .ad-goal {
    display: grid;
    gap: 6px;
    width: 100%;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .ad-exp {
    display: grid;
    gap: 10px;
    width: 100%;
    padding: 12px;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper-2);
  }
  .ad-exp-h {
    margin: 0;
    font-size: var(--fs-body);
  }
  .ad-exp-item {
    display: grid;
    gap: 6px;
    min-width: 0;
  }
  .ad-exp-item + .ad-exp-item {
    padding-top: 10px;
    border-top: 1px solid var(--line);
  }
  .ad-exp-top {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 10px;
    margin: 0;
  }
  .ad-exp-top span,
  .ad-exp-more {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .ad-exp-note,
  .ad-exp-more {
    margin: 0;
  }
  .ad-exp-list {
    display: grid;
    gap: 4px;
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: var(--fs-small);
  }
  .ad-exp-list li {
    display: flex;
    gap: 6px;
    align-items: flex-start;
    overflow-wrap: break-word;
  }
  .ad-exp-link {
    display: inline-flex;
    align-items: center;
    min-height: 32px;
    justify-self: start;
    color: var(--accent);
    font-size: var(--fs-small);
    font-weight: 600;
  }
  .ad-here {
    margin: 0;
    color: var(--accent);
    font-size: var(--fs-small);
    font-weight: 600;
  }
</style>
