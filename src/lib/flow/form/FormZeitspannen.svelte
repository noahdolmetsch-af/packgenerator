<script>
  /**
   * «Try other time spans» (Lernprojekt, option b, Noah 09.12.2026 «weiter mit modell»): inside «Calculate it yourself». Two number
   * fields for the days of fitness and fatigue (the app counts 42 and 7) and the last 7 days with the form of the app next to the
   * form with your numbers. Only to look at: nothing is saved and the app keeps counting 42 and 7. Numbers: nachrechnen.js › trySpans.
   */
  import { trySpans, cleanSpan, DEFAULT_SPANS, SPAN_MIN, SPAN_MAX } from './nachrechnen.js';
  import { t, num, locale } from '../../i18n.svelte.js';

  let { acts, opts, day } = $props();

  let fitIn = $state(String(DEFAULT_SPANS.fit));
  let fatIn = $state(String(DEFAULT_SPANS.fat));
  const spans = $derived({ fit: cleanSpan(fitIn, DEFAULT_SPANS.fit), fat: cleanSpan(fatIn, DEFAULT_SPANS.fat) });
  const same = $derived(spans.fit === DEFAULT_SPANS.fit && spans.fat === DEFAULT_SPANS.fat);
  const rows = $derived(trySpans(acts, opts, day, spans));
  const last = $derived(rows.at(-1));
  const short = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'numeric', timeZone: 'UTC' });
  const signed = (v) => (v > 0 ? `+${num(v)}` : v < 0 ? `−${num(-v)}` : num(0));
  const reset = () => {
    fitIn = String(DEFAULT_SPANS.fit);
    fatIn = String(DEFAULT_SPANS.fat);
  };
</script>

<div class="zs" data-nr-spans>
  <h4 class="zh">{t('Try other time spans|nr')}</h4>
  <p class="w">{t('The app counts fitness over 42 days and fatigue over 7 days. Change the days and see what your form would say. Only to try: nothing is saved, the app keeps its numbers.|nr')}</p>
  <div class="row">
    <label class="fld"><span>{t('Fitness, days|nr')}</span><input class="inp" type="number" inputmode="numeric" min={SPAN_MIN} max={SPAN_MAX} bind:value={fitIn} data-nr-fit /></label>
    <label class="fld"><span>{t('Fatigue, days|nr')}</span><input class="inp" type="number" inputmode="numeric" min={SPAN_MIN} max={SPAN_MAX} bind:value={fatIn} data-nr-fat /></label>
    {#if !same}<button class="btn sm" type="button" onclick={reset} data-nr-reset>{t('Back to 42 and 7|nr')}</button>{/if}
  </div>
  <div class="tw">
    <table data-nr-span-table>
      <thead>
        <tr>
          <th scope="col">{t('Day|nr')}</th>
          <th scope="col">{t('Load|nr')}</th>
          <th scope="col">{t('Form, app|nr')}</th>
          <th scope="col">{t('Form, your days|nr')}</th>
        </tr>
      </thead>
      <tbody>
        {#each rows as r (r.day)}
          <tr>
            <th scope="row">{short(r.day)}</th>
            <td class="num">{num(r.load)}</td>
            <td class="num">{signed(r.standard)}</td>
            <td class="num"><b>{signed(r.own)}</b></td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
  {#if last}
    <p class="w" data-nr-span-line>
      {same
        ? t('With 42 and 7 days both columns are the same: that is what the app shows.|nr')
        : t('With {fit} days of fitness and {fat} days of fatigue your form on this day would be {own} instead of {std}.|nr', { fit: num(spans.fit), fat: num(spans.fat), own: signed(last.own), std: signed(last.standard) })}
    </p>
  {/if}
  <p class="w">{t('Fewer days: fitness and fatigue follow your last days faster, so the form swings more. More days: calmer, but slower to react.|nr')}</p>
</div>

<style>
  .zs {
    display: grid;
    gap: 8px;
    min-width: 0;
    padding-top: 10px;
    border-top: 1px solid var(--line);
  }
  .zh {
    margin: 0;
    font-size: var(--fs-body);
    font-weight: 700;
  }
  .w {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: 8px;
  }
  .fld {
    display: grid;
    gap: 4px;
    width: 8rem;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .fld :global(.inp) {
    min-width: 0;
    width: 100%;
  }
  .tw {
    overflow-x: auto;
  }
  table {
    border-collapse: collapse;
    width: 100%;
    font-size: var(--fs-small);
  }
  th,
  td {
    padding: 4px 6px;
    text-align: right;
    border-bottom: 1px solid var(--line);
  }
  th[scope='row'],
  thead th:first-child {
    text-align: left;
    font-weight: 500;
  }
</style>
