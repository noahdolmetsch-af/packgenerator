<script>
  /**
   * «Gefühlt und gemessen» (Noah «1a 2a» 08.12.2026, Paket «Antworten überall nutzen»): on «Form und Erholung», your answer about the night next to
   * what the watch measured, the last 7 days as pairs of bars and one sentence about the last 30 days (gefuehl.js). Only when you answered the
   * question at least once in the last 30 days; the sentence needs 10 days with both. Observation only, nothing is judged.
   * f: formOf() of the page (table); today: «YYYY-MM-DD».
   */
  import { historyQuery } from '../abdb.js';
  import { dailyValues } from '../abauswertung.js';
  import { addDays } from '../flow.js';
  import { t, num, locale } from '../i18n.svelte.js';
  import { feltVsWatch, MIN_PAIRS, WINDOW } from './gefuehl.js';
  import AusAntworten from './AusAntworten.svelte';

  let { f, today } = $props();
  const hist = historyQuery();
  const rows = $derived($hist?.rows ?? []);
  const felt = $derived(dailyValues(rows, 'erholung.schlaf'));
  const watch = $derived(Object.fromEntries([...(f?.table?.values() ?? [])].filter((r) => Number.isFinite(r?.sleep) && r.sleep > 0).map((r) => [r.day, Math.round((r.sleep / 60) * 10) / 10])));
  const res = $derived(feltVsWatch(felt, watch, today));
  const from = $derived(addDays(today, -(WINDOW - 1)));
  const answered = $derived(Object.keys(felt).filter((d) => d >= from && d <= today).length);
  const hasWatch = $derived(res.week.some((x) => x.watch != null));
  const dayName = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { weekday: 'short', timeZone: 'UTC' });
  const sentence = $derived.by(() => {
    if (res.state === 'worse') return t('On {n} of {m} days you felt worse than the watch says.', { n: num(res.worse), m: num(res.pairs) });
    if (res.state === 'better') return t('On {n} of {m} days you felt better than the watch says.', { n: num(res.better), m: num(res.pairs) });
    if (res.state === 'together') return t('Your feeling and the watch mostly go together: {n} of {m} days.', { n: num(res.same), m: num(res.pairs) });
    return hasWatch ? t('The comparison comes with {n} days that have your answer and a night of the watch. So far: {k}.', { n: MIN_PAIRS, k: num(res.pairs) }) : '';
  });
</script>

{#if answered > 0}
  <div class="card fg" data-form-gefuehl>
    <div class="cols" role="img" aria-label={t('The last 7 days: how you felt about the night next to the sleep of the watch')}>
      {#each res.week as d (d.day)}
        <div class="col">
          <div class="pair">
            <i class="b f" style="height:{d.felt == null ? 0 : Math.max(3, d.felt * 6)}px" title={d.felt == null ? '' : num(d.felt)}></i>
            {#if hasWatch}<i class="b m" style="height:{d.watch == null ? 0 : Math.max(3, Math.min(10, d.watch) * 6)}px" title={d.watch == null ? '' : `${num(d.watch)} h`}></i>{/if}
          </div>
          <span class="dn">{dayName(d.day)}</span>
        </div>
      {/each}
    </div>
    <p class="leg"><span><i class="k f"></i>{t('How you felt (1–10)')}</span>{#if hasWatch}<span><i class="k m"></i>{t('Sleep of the watch (hours)')}</span>{/if}</p>
    {#if sentence}<p class="say" data-form-gefuehl-satz>{sentence}</p>{/if}
    <AusAntworten {rows} qids={['erholung.schlaf']} n={answered} of={WINDOW} title={t('Your answers about sleep')} how={t('Your answer to «How did you sleep?» of each day, next to the hours of sleep that the watch measured. Both are ranked among your own days, so a day counts as different only when it lies clearly apart.')} />
  </div>
{/if}

<style>
  .fg {
    display: grid;
    gap: var(--sp-3);
    padding: var(--sp-3);
  }
  .cols {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 6px;
  }
  .col {
    display: grid;
    justify-items: center;
    gap: 4px;
  }
  .pair {
    display: flex;
    align-items: flex-end;
    gap: 3px;
    height: 62px;
  }
  .b {
    display: block;
    width: 11px;
    border-radius: var(--r-1) var(--r-1) 0 0;
  }
  .b.f,
  .k.f {
    background: var(--accent);
  }
  .b.m,
  .k.m {
    background: var(--bar);
  }
  .dn {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .leg {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 14px;
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .k {
    display: inline-block;
    width: 10px;
    height: 10px;
    margin-right: 5px;
    border-radius: 2px;
  }
  .say {
    margin: 0;
    font-size: var(--fs-body);
  }
</style>
