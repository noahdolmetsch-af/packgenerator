<script>
  /**
   * «Time plan» of the book (Noah 13.12.2026 «jetzt»; since 14.12.2026 «1-5a» it calculates nothing of its own): the times come from the plan of the race
   * (the Strategie: start, pace, breaks, sleep and the way to sleep), laid over the book's height line. So a change of the start, the days or the pace
   * shows here at once, like on the race map and in Race mode. Shown: when you reach which kilometre, how long each race day is, where to sleep near its
   * end, and every 25 km the arrival, the light and the height. An estimate, not a promise.
   * Only a race with a book but without a route to play through still gets a plain estimate, from the same values of the Strategie.
   */
  import { planOf, planFromRace, paramsFromRace, planRows, sleepNear, totalHours, localOf } from '../../routenbuch/plan.js';
  import { resetPlan } from '../../routenbuch/bookstore.js';
  import { WAYS } from '../strategy.js';
  import { raceHref } from '../parts.js';
  import { t, isDe, num } from '../../i18n.svelte.js';

  let { book, id, ctx } = $props();
  const own = $derived(planFromRace(book, ctx.plan, ctx.route?.km));
  const plan = $derived(own ?? planOf(book, paramsFromRace(ctx.race, ctx.as)));
  // the old own settings of the book (start 08:00, other pace) are not read any more: remove them once
  $effect(() => {
    resetPlan(id);
  });
  const rows = $derived(planRows(plan, book, 25));
  const fmt = (x) => num(Math.round(x * 10) / 10);
  const WD = $derived([t('Sun|buch'), t('Mon|buch'), t('Tue|buch'), t('Wed|buch'), t('Thu|buch'), t('Fri|buch'), t('Sat|buch')]);
  const at = (ms) => {
    const z = localOf(ms, plan.off);
    return `${WD[z.wd]} ${String(z.h).padStart(2, '0')}:${String(z.mi).padStart(2, '0')}`;
  };
  const startText = $derived(new Date(plan.t0).toLocaleString(isDe() ? 'de-CH' : 'en-GB', { timeZone: 'Europe/Zurich', weekday: 'short', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }));
  const light = (x) => (x === 'day' ? t('Daylight|buch') : x === 'dusk' ? t('Dusk|buch') : x === 'night' ? t('Night|buch') : '');
  const val = (k) => num(ctx.as?.[k]?.value ?? 0);
  const wayName = $derived(t(WAYS.find((w) => w.key === ctx.way)?.name ?? 'Mixed: hotel or bivy'));
  const hours = $derived(Math.round(totalHours(plan)));
  const last = $derived(plan.days.at(-1));
  // a book of another length than the route of the race (an old route in the race, a new one in the book)
  const off = $derived(own && ctx.route?.km > 0 && book.k1 > 0 && Math.abs(ctx.route.km / book.k1 - 1) > 0.015);
</script>

<section class="bk-card" data-bk-plan="set">
  <h2>{t('Where the times come from|buch')}</h2>
  <p class="bk-note" data-bk-plan-source>
    {#if own}
      {t('The times come from the plan of the race, «Strategy» ({way}): start {start}, {kmh} km/h on the flat, {mh} m of climb per hour, breaks {pause} %. Nothing is calculated here on its own.|buch', { way: wayName, start: startText, kmh: val('flatKmh'), mh: val('climbMh'), pause: val('pausePct') })}
    {:else}
      {t('The race has no plan yet (the route is missing). A plain estimate with the values of «Strategy»: start {start}, {kmh} km/h on the flat, {mh} m of climb per hour, breaks {pause} %.|buch', { start: startText, kmh: val('flatKmh'), mh: val('climbMh'), pause: val('pausePct') })}
    {/if}
  </p>
  {#if off}<p class="bk-note" data-bk-plan-off>{t('The book is {a} km long, the route of the race {b} km. The times are converted; it is better to have the same route in both.|buch', { a: num(Math.round(book.k1)), b: num(Math.round(ctx.route.km)) })}</p>{/if}
  <a class="btn sm" href={raceHref(id, 'strategy')} data-bk-plan-edit>{t('Change in Strategy ›|buch')}</a>
</section>

<section class="bk-card" data-bk-plan="days">
  <h2 data-bk-plan-total>{t('Finish after {n} days, arrival {at}|buch', { n: plan.days.length, at: at(last.t1) })}</h2>
  <p class="bk-note">{t('{h} h from the start to the finish, sleep included.|buch', { h: num(hours) })}</p>
  <ol class="bk-dl">
    {#each plan.days as d (d.n)}
      {@const s = d.last ? null : sleepNear(book, d.k1)}
      <li class="bk-dr" data-bk-plan-day>
        <b class="bk-dn">{t('Day {n}|buch', { n: d.n })}</b>
        <div class="bk-dm">
          <span>km {fmt(d.k0)} · {at(d.t0)} → km {fmt(d.k1)} · {at(d.t1)}</span>
          <small class="bk-sub">{t('{km} km, +{hm} m|buch', { km: fmt(d.k1 - d.k0), hm: num(d.hm) })}</small>
          {#if d.last}
            <small class="bk-sub">{t('Finish|buch')}</small>
          {:else}
            <small class="bk-sub">
              {#each s.beds as p (p.id)}🛏 km {fmt(p.km)} {p.name || p.sub} ({p.sub})<br />{/each}
              {#each s.comfort as p (p.id)}⭐ km {fmt(p.km)} {p.name || p.sub} ({p.lx === 3 ? t('luxury?|buch') : t('comfort|buch')})<br />{/each}
              {#if !s.beds.length && !s.comfort.length}{t('no bed in reach|buch')}{/if}
            </small>
          {/if}
        </div>
      </li>
    {/each}
  </ol>
</section>

<section class="bk-card" data-bk-plan="rows">
  <h2>{t('Every 25 km|buch')}</h2>
  <ul class="bk-dl">
    {#each rows as r (r.km)}
      <li class="bk-dr" data-bk-plan-row>
        <b class="bk-dn">km {r.km}</b>
        <div class="bk-dm">
          <span>{at(r.t)}{#if r.light}{' · '}{light(r.light)}{/if}</span>
          <small class="bk-sub">{num(r.ele)} m</small>
        </div>
      </li>
    {/each}
  </ul>
  {#if !book.rt}<p class="bk-note">{t('The light needs the line of the route: load the newest book file in «Info».|buch')}</p>{/if}
</section>

<style>
  .bk-card { min-width: 0; margin: var(--sp-3) 0; padding: var(--sp-3) var(--sp-4); border: 1px solid var(--line); border-radius: var(--r-3); background: var(--card); }
  h2 { margin: 0 0 var(--sp-2); font-size: var(--fs-h3); }
  .bk-note { margin: var(--sp-2) 0; color: var(--ink-3); font-size: var(--fs-small); }
  .bk-dl { margin: 0; padding: 0; list-style: none; }
  .bk-dr { display: flex; gap: var(--sp-2); padding: var(--sp-2) 0; border-top: 1px solid var(--line); min-width: 0; }
  .bk-dr:first-child { border-top: 0; }
  .bk-dn { flex: none; min-width: 4.4rem; font-variant-numeric: tabular-nums; }
  .bk-dm { display: grid; gap: 2px; min-width: 0; overflow-wrap: break-word; }
  .bk-sub { color: var(--ink-3); font-size: var(--fs-small); }
</style>
