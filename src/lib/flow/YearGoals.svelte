<script>
  /**
   * «Werte überall» WU3 (Noah 13.10.2026 «1-5a», mockups approved «ich gebe alle bild mockups frei»):
   * Aktiv › Goals: one year goal per value (km, metres climbed, active zone minutes), each with a
   * switch, a bar and a tick for the plan until today; the goal number can be changed. Below it the
   * footprint of the year. Noah 19.10.2026 «2b und kann manuell geleert werden. jahresziele im frontend
   * bearbeitbar»: every goal number can be changed or emptied here (empty = no goal); the year sum of the
   * active zone minutes is not counted yet, their week is on Aktiv.
   */
  import { liveQuery } from 'dexie';
  import { Bike, Mountain, Timer, Leaf, Pencil, Sun } from '@lucide/svelte';
  import Sec from './kit/Sec.svelte';
  import { db } from '../db.js';
  import { withStravaRides, bikeActs, waitingSince } from '../kmbook.js';
  import { GOALS, YEAR_GOALS_KEY, CO2_PER_KM, goalsOf, yearSums, monthKm, summerStand, goalRow, co2Saved, typedGoal } from './yeargoals.js';
  import { t, tn, num } from '../i18n.svelte.js';

  let { today } = $props();
  const ICON = { km: Bike, hm: Mountain, azm: Timer, min: Sun };
  const ridesQ = liveQuery(() => db.rides.toArray());
  const kmQ = liveQuery(() => db.kmBook.toArray());
  const goalsQ = liveQuery(() => db.settings.get(YEAR_GOALS_KEY));
  const goals = $derived(goalsOf($goalsQ?.value));
  const actQ = liveQuery(() => bikeActs(db));
  const counted = $derived(withStravaRides($ridesQ ?? [], $kmQ ?? [], $actQ ?? []));
  const sums = $derived(yearSums(counted, today));
  // «Mein Jahr» (Noah «1-5a» 01.01.2027, 2a): the goal «at least … km in every summer month» reads the months of the same rides
  const stand = $derived(goals.min.of == null ? null : summerStand(monthKm(counted, today), goals.min.of, today));
  const year = $derived(today.slice(0, 4));
  // UI-Test T5: the Strava rides of this year that still wait in «Zum Prüfen» are named, not quietly left out
  const waiting = $derived(waitingSince($kmQ ?? [], `${year}-01-01`, today));
  const save = (key, change) => db.settings.put({ key: YEAR_GOALS_KEY, value: { ...goals, [key]: { ...goals[key], ...change } } });
  let editing = $state(null);
  function setOf(key, e) {
    const v = typedGoal(e.currentTarget.value);
    if (v !== undefined) save(key, { of: v });
    editing = null;
  }
  function clear(key) {
    save(key, { of: null });
    editing = null;
  }
  const unitText = (g, n) => (g.key === 'km' || g.key === 'min' ? `${num(n)} km` : g.key === 'hm' ? t('{n} m climbed', { n: num(n) }) : t('{n} min', { n: num(n) }));
</script>

<Sec id="yg-h" title={t('Year goals {year}', { year })} sub={t('tick = plan until today')}>
  <ul class="card yg" data-section="year-goals">
    {#each GOALS as g (g.key)}
      {@const I = ICON[g.key]}
      {@const s = goals[g.key]}
      {@const r = g.fitbit || g.summer || s.of == null ? null : goalRow(sums[g.key], s.of, today)}
      <li class:off={!s.on} data-goal={g.key}>
        <div class="r">
          <span class="ib" aria-hidden="true"><I size={18} /></span>
          <span class="m">
            <b>{t(g.label)}</b>
            {#if editing === g.key}
              <span class="ed">
                <!-- svelte-ignore a11y_autofocus -->
                <input class="inp sm num" type="text" inputmode="numeric" value={s.of ?? ''} autofocus aria-label={t('Goal for {name}', { name: t(g.label) })} onchange={(e) => setOf(g.key, e)} onblur={() => (editing = null)} />
                <button type="button" class="btn sm" data-clear onpointerdown={(e) => e.preventDefault()} onclick={() => clear(g.key)}>{t('Empty|goal')}</button>
              </span>
            {:else}
              <button type="button" class="ofb num" onclick={() => (editing = g.key)} aria-label={t('Change the goal for {name}', { name: t(g.label) })}><Pencil size={14} aria-hidden="true" />{s.of == null ? t('No goal · set one') : r ? t('{have} of {of}', { have: unitText(g, r.have), of: num(s.of) }) : t('Goal {of}', { of: unitText(g, s.of) })}</button>
            {/if}
          </span>
          <!-- Impeccable runde 2 (clarify): the switch says «zeigen», so the green box no longer reads as «reached» -->
          <label class="ygsw"><input type="checkbox" role="switch" checked={s.on} aria-label={t('Show the goal for {name}', { name: t(g.label) })} onchange={(e) => save(g.key, { on: e.currentTarget.checked })} /><span class="swt" aria-hidden="true">{t('show|goal')}</span></label>
        </div>
        {#if s.on && s.of != null}
          {#if r}
            <span class="bar" role="img" aria-label="{Math.round(r.fill * 100)} %"><i style="width:{Math.max(2, Math.round(r.fill * 100))}%"></i><span class="mk" style="left:{Math.round(r.plan * 100)}%"></span></span>
            <small class="num">{r.ahead >= 0 ? t('{n} ahead of the plan', { n: unitText(g, r.ahead) }) : t('{n} behind the plan', { n: unitText(g, -r.ahead) })}</small>
            {#if g.key === 'km'}<small class="src" data-goal-source>{t('Counted: every bike ride from Strava, uploaded rides and your recordings, as on Today.')}</small>
              {#if waiting}<a class="wt" href="#/bikes?tab=care&view=strava-check" data-goal-waiting>{tn(waiting, '+ {n} Strava ride to check', '+ {n} Strava rides to check')}</a>{/if}{/if}
          {:else if g.summer}
            <small class="num" data-goal-summer>{stand.passed ? t('{n} of {m} summer months reached so far', { n: stand.reached, m: stand.passed }) : t('The summer months April to October have not begun.')}{stand.open ? ` ${t('This month: {have} of {of} km.', { have: num(stand.open.km), of: num(s.of) })}` : ''}</small>
          {:else}
            <small class="soon">{t('Not counted for the year yet. Your minutes of this week are on Aktiv.')}</small>
          {/if}
        {/if}
      </li>
    {/each}
  </ul>
  <p class="hint">{t('Tap a goal to change it. Empty the field (or tap «Empty») for no goal.')} <a href="#/flow/jahr" data-goal-jahr>{t('Not sure what fits? Look back at your year.|jahr')}</a></p>
</Sec>

<Sec id="fp-h" title={t('Footprint {year}', { year })} sub={t('all rides')}>
  <div class="card fp" data-section="footprint">
    <span class="ib lf" aria-hidden="true"><Leaf size={24} /></span>
    <div>
      <b class="big num">{t('≈ {n} kg CO₂ saved', { n: num(co2Saved(sums.outKm)) })}</b>
      <small class="num">{t('{km} km by bike instead of by car', { km: num(sums.outKm) })}</small>
      <small class="cap">{t('Estimated with {kg} kg CO₂ per car km.', { kg: num(CO2_PER_KM) })}</small>
    </div>
  </div>
</Sec>

<style>
  .yg {
    display: grid;
    gap: 16px;
    margin: 0;
    padding: 14px 16px;
    list-style: none;
  }
  .yg li {
    display: grid;
    gap: 6px;
  }
  .wt {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    justify-self: start;
    font-size: var(--fs-small);
  }
  .src {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .yg li.off .m b,
  .yg li.off .ofb {
    color: var(--ink-3);
  }
  .r {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .ib {
    display: grid;
    flex: none;
    place-items: center;
    width: 34px;
    height: 34px;
    border-radius: 10px;
    background: var(--paper-2);
    color: var(--ink-2);
  }
  .m {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
  }
  .ofb {
    padding: 0;
    border: 0;
    background: none;
    color: var(--ink-2);
    font: inherit;
    font-size: var(--fs-small);
    text-align: left;
    text-decoration: underline dotted;
    cursor: pointer;
  }
  .ofb :global(svg) {
    margin-right: 4px;
    vertical-align: -1px;
  }
  .ed {
    display: flex;
    gap: 6px;
    align-items: center;
  }
  .inp.sm {
    max-width: 10ch;
  }
  .hint {
    margin: 6px 2px 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .ygsw {
    display: inline-flex;
    flex: none;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    color: var(--ink-2);
    font-size: var(--fs-small);
    cursor: pointer;
  }
  .ygsw input {
    width: 20px;
    height: 20px;
    margin: 0;
    accent-color: var(--hi);
  }
  .bar {
    position: relative;
    display: block;
    height: 8px;
    border-radius: 99px;
    background: var(--paper-2);
  }
  .bar i {
    display: block;
    height: 100%;
    border-radius: 99px;
    background: var(--hi);
  }
  .bar .mk {
    position: absolute;
    top: -3px;
    width: 2px;
    height: 14px;
    background: var(--ink);
  }
  small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .fp {
    display: flex;
    gap: 14px;
    align-items: center;
  }
  .fp div {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .lf {
    width: 48px;
    height: 48px;
    border-radius: 14px;
    background: var(--hi-soft);
    color: var(--hi);
  }
  .big {
    font: 700 var(--fs-sub) / 1.2 var(--font-body);
  }
  .cap {
    font-size: var(--fs-tiny);
  }
</style>
