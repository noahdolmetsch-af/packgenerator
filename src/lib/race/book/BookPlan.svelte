<script>
  /**
   * «Time plan» of the book (Noah 13.12.2026 «jetzt»): from the start and the pace, when you reach which kilometre, how long each race day is
   * (the sleep window cuts the day), where to sleep near its end, and every 25 km the arrival, the light and the height. An estimate, not a promise.
   * The settings stay on this device next to the book data (not in the backup, not synced); changed fields only, so the race date still leads.
   */
  import { planOf, planRows, sleepNear, totalHours, paramsOf, localOf } from '../../routenbuch/plan.js';
  import { planQuery, setPlan, resetPlan } from '../../routenbuch/bookstore.js';
  import { t, num } from '../../i18n.svelte.js';

  let { book, id, start = '' } = $props();
  const planQ = planQuery(id);
  const stored = $derived($planQ?.data ?? null);
  const lead = $derived(/^\d{4}-\d{2}-\d{2}/.test(start) ? { start: `${start.slice(0, 10)}T06:00` } : {});
  const params = $derived(paramsOf({ ...lead, ...stored }));
  const plan = $derived(planOf(book, params));
  const rows = $derived(planRows(plan, book, 25));
  const fmt = (x) => num(Math.round(x * 10) / 10);
  const WD = $derived([t('Sun|buch'), t('Mon|buch'), t('Tue|buch'), t('Wed|buch'), t('Thu|buch'), t('Fri|buch'), t('Sat|buch')]);
  const at = (ms) => {
    const z = localOf(ms, plan.off);
    return `${WD[z.wd]} ${String(z.h).padStart(2, '0')}:${String(z.mi).padStart(2, '0')}`;
  };
  const light = (x) => (x === 'day' ? t('Daylight|buch') : x === 'dusk' ? t('Dusk|buch') : x === 'night' ? t('Night|buch') : '');
  const FIELDS = $derived([
    ['hmh', t('Metres of climb per hour uphill|buch'), 'number'],
    ['vf', t('km/h on the flat|buch'), 'number'],
    ['pause', t('Breaks in %|buch'), 'number'],
    ['fat', t('Tiredness in % per day|buch'), 'number'],
    ['s0', t('Sleep from|buch'), 'time'],
    ['s1', t('Sleep until|buch'), 'time'],
  ]);
  const put = (k, v) => setPlan(id, { ...(stored ?? {}), [k]: v });
  const changed = $derived(!!stored && Object.keys(stored).length > 0);
  const hours = $derived(Math.round(totalHours(plan)));
  const last = $derived(plan.days.at(-1));
</script>

<section class="bk-card" data-bk-plan="set">
  <h2>{t('Your assumptions|buch')}</h2>
  <p class="bk-note">{t('Uphill at most so many metres of climb per hour, on the flat so many km/h, faster downhill; breaks in percent and a little tiredness per race day. The result is an estimate, not a promise. Swiss time.|buch')}</p>
  <div class="bk-pf">
    <label class="rc-lab">{t('Start (date and time)|buch')}<input class="inp" type="datetime-local" value={params.start} onchange={(e) => e.currentTarget.value && put('start', e.currentTarget.value)} data-bk-plan-field="start" /></label>
    {#each FIELDS as [k, label, type] (k)}
      <label class="rc-lab">{label}<input class="inp" {type} inputmode={type === 'number' ? 'decimal' : undefined} value={params[k]} onchange={(e) => put(k, e.currentTarget.value)} data-bk-plan-field={k} /></label>
    {/each}
  </div>
  {#if changed}<button type="button" class="btn sm" onclick={() => resetPlan(id)} data-bk-plan-reset>{t('Back to the standard|buch')}</button>{/if}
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
  .bk-pf { display: grid; grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr)); gap: var(--sp-2); align-items: end; margin-bottom: var(--sp-2); }
  .bk-dl { margin: 0; padding: 0; list-style: none; }
  .bk-dr { display: flex; gap: var(--sp-2); padding: var(--sp-2) 0; border-top: 1px solid var(--line); min-width: 0; }
  .bk-dr:first-child { border-top: 0; }
  .bk-dn { flex: none; min-width: 4.4rem; font-variant-numeric: tabular-nums; }
  .bk-dm { display: grid; gap: 2px; min-width: 0; overflow-wrap: break-word; }
  .bk-sub { color: var(--ink-3); font-size: var(--fs-small); }
</style>
