<script>
  /**
   * «Was bewirkt dieser Haken?» (Noah 21.12.2026 «2c», Klicktest Auswerten live, Vorschlag C2). One block of lines for a sport (`sport` = its key, a card on the
   * page of the sport) or a list of the sports that have enough days (`sport` empty, the closed group «What a tick does» under Good for you). A line says what the
   * NEXT morning looks like after a day with a tick against after the days without: sleep, HRV, resting pulse and the energy you felt. The rule is in
   * lib/auswerten/hakenwirkung.js; the units come from training/wochenzahlen.js, the values from the catalogue of Analyse. Only looking: «an observation,
   * not a cause», nothing is advised.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { analyseData } from '../analyse/data.svelte.js';
  import { analyseGroups, itemsByKey } from '../analyse/catalog.js';
  import { loadSportUnits, looseLabel } from '../training/wochenzahlen.js';
  import { actName } from '../flow/ui.svelte.js';
  import { hakenWirkung, wirkungen, WIRKUNG_MIN, WIRKUNG_DAYS } from './hakenwirkung.js';
  import { addDays } from '../flow.js';
  import { localDay } from '../localday.js';
  import { hoursMin } from '../charts/exact.js';
  import { t, num } from '../i18n.svelte.js';

  let { sport = '', max = 6 } = $props();

  const today = localDay();
  const data = analyseData({ from: () => addDays(today, -(WIRKUNG_DAYS + 40)) });
  const groups = $derived(analyseGroups({ table: data.table, weights: data.weights, ctx: data.ctx, acts: data.acts, log: data.log, ownKeys: data.ownKeys, period: 30 }));
  const byKey = $derived(itemsByKey(groups));
  const q = liveQuery(() => loadSportUnits(db));
  const src = $derived($q);
  const get = (key) => (d) => byKey.get(key === 'energy' ? 'felt:energy' : key)?.get?.(d) ?? null;

  // a page of a sport counts its movement units; the collection also counts rings (sauna, cold water, meditation …)
  const rows = $derived.by(() => {
    if (!src || data.loading) return null;
    if (sport) {
      const days = new Set(src.all.filter((u) => u.sport === sport).map((u) => u.day));
      const lines = hakenWirkung({ today, days, get });
      return days.size >= WIRKUNG_MIN && lines.length ? [{ sport, days, lines }] : [];
    }
    return wirkungen({ today, units: src.all, get }).slice(0, max);
  });

  const nameOf = (s) => {
    const act = src?.acts.find((a) => a.id === s);
    return act ? actName(act) : t(looseLabel(String(s).replace(/^strava:/, '')));
  };
  const LINE = {
    sleep: { name: () => t('Sleep of the night after'), unit: '' },
    hrv: { name: () => t('HRV the morning after'), unit: 'ms' },
    rhr: { name: () => t('Resting pulse the morning after'), unit: 'bpm' },
    energy: { name: () => t('Energy felt the morning after'), unit: '' },
  };
  // sleep comes in minutes and reads «7 h 30»; the others carry their unit
  const one = (key, v) => (key === 'sleep' ? hoursMin(v) : num(v));
  const val = (key, v) => `${one(key, v)}${LINE[key].unit ? ` ${LINE[key].unit}` : ''}`;
  const span = (key, s) => `${one(key, s[0])}–${one(key, s[1])}${LINE[key].unit ? ` ${LINE[key].unit}` : ''}`;
  const word = (w) => (w === 'up' ? t('higher') : w === 'down' ? t('lower') : t('the same'));
</script>

{#if rows}
  {#if rows.length}
    <div class="hw" data-haken-wirkung>
      {#each rows as r (r.sport)}
        <section class="card hw-sec" data-hw-sport={r.sport} aria-labelledby="hw-{r.sport}">
          <h3 id="hw-{r.sport}">{sport ? t('What a tick of this sport goes with') : nameOf(r.sport)}</h3>
          <p class="hw-hs">{t('On {n} days of the last 12 months, the morning after against the days without a tick. An observation, not a cause.', { n: num(r.days.size) })}</p>
          <ul class="hw-rows">
            {#each r.lines as l (l.key)}
              <li data-hw-line={l.key}>
                <span>{LINE[l.key].name()}</span>
                <b class="num" data-hw-with>{val(l.key, l.withMean)}</b>
                <small data-hw-word>{word(l.word)}</small>
                <small class="hw-sub num">{t('against {x} without a tick', { x: val(l.key, l.withoutMean) })} · {t('middle half {a} with, {b} without', { a: span(l.key, l.withSpan), b: span(l.key, l.withoutSpan) })} · {t('{a} against {b} mornings', { a: num(l.nWith), b: num(l.nWithout) })}</small>
              </li>
            {/each}
          </ul>
        </section>
      {/each}
    </div>
  {:else if !sport}
    <p class="hw-empty" data-hw-empty>{t('Not enough yet: a sport needs {n} days with a tick and {n} without, each with a morning value after it. It shows up by itself.', { n: num(WIRKUNG_MIN) })}</p>
  {/if}
{/if}

<style>
  .hw {
    display: grid;
    gap: 12px;
    min-width: 0;
  }
  .hw-sec {
    display: grid;
    gap: 8px;
    min-width: 0;
    padding: 16px 18px;
  }
  .hw-sec h3 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .hw-hs,
  .hw-empty {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .hw-rows {
    display: grid;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .hw-rows li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto 5.5rem;
    align-items: baseline;
    gap: 2px 8px;
    min-height: var(--tap);
    padding: 6px 0;
    border-top: 1px solid var(--line);
  }
  .hw-rows small {
    color: var(--ink-3);
    text-align: right;
    font-size: var(--fs-small);
  }
  .hw-rows .hw-sub {
    grid-column: 1 / -1;
    text-align: left;
    overflow-wrap: break-word;
  }
</style>
