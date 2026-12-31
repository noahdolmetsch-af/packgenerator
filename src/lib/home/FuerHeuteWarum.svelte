<script>
  /**
   * «Why?» of the card «For today» (Noah 29.11.2026): the values behind the sentence, each against your own usual range of the last
   * 12 months (recoveryParts in form.js, span from auswerten/normal.js), and the zone minutes of the week against the mean of the 4 weeks before. Only a look at your numbers: no cause, no advice,
   * never good or bad. «Not today» puts the card away for the day.
   */
  import { X } from '@lucide/svelte';
  import { MUTS } from '../tag/tageslage.js';
  import { backClose } from '../ui/backclose.js';
  import { t, tn, num } from '../i18n.svelte.js';
  import { WORD } from '../auswerten/heute.js';
  import { tplName } from '../flow/hobby/words.js';
  import '../bikes/velo-dlg.css';

  // ruhe: the calm card of the day (ruhe/anlass.js + uebung.js): { kind, uebung: { tpl, list } }, or null
  let { parts = [], azm = null, title = '', ruhe = null, mut = 'normal', shift = null, onmut, onforget, onno, onclose } = $props();
  /** «Why this exercise?» (Noah 19.12.2026 «1a 2a 3a 4b 5b»): the first three exercises for today's reason with what the days named calm showed. */
  const AFTER = {
    night: ['after {n} short night', 'after {n} short nights'],
    hrv: ['after {n} day with a low HRV', 'after {n} days with a low HRV'],
    pulse: ['after {n} day with a high resting pulse', 'after {n} days with a high resting pulse'],
    akku: ['after {n} day with a low battery', 'after {n} days with a low battery'],
    week: ['after {n} busy week', 'after {n} busy weeks'],
    tour: ['after {n} evening before a tour', 'after {n} evenings before a tour'],
  };
  const ruheRows = $derived(
    (ruhe?.uebung?.list ?? []).slice(0, 3).map(({ tpl, stat }) => ({
      id: tpl.id,
      name: tplName(tpl),
      sub: stat?.n ? tn(stat.n, ...AFTER[ruhe.kind]) : t('not tried yet on such a day'),
      // a guided exercise of Hören (Schritt 3) has no depth: it shows the answers of the next morning instead
      value: stat?.dN >= 2 ? t('Depth {d}', { d: num(stat.depth) }) : tpl.guided ? (stat?.asked ? t('helped {y} of {n}', { y: num(stat.yes), n: num(stat.asked) }) : '') : stat?.n ? t('{n} of {m}', { n: num(stat.dN), m: num(2) }) : '',
      small: stat?.dN >= 2 ? (stat.drop != null ? t('Pulse −{n}', { n: num(Math.round(stat.drop)) }) : '') : stat?.n && !(tpl.guided && stat.asked) ? t('still learning') : '',
      on: tpl.id === ruhe.uebung.tpl.id,
    })),
  );
  const MUT_NAME = { careful: 'Careful', normal: 'Normal|mut', bold: 'Bold|mut' };

  let dialog;
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });

  const hm = (min) => t('{h} h {m} min', { h: Math.floor(min / 60), m: Math.round(min % 60) });
  const sign = (n) => (n > 0 ? '↑' : n < 0 ? '↓' : '');
  // «üblich lo–hi» (Noah «4a» 16.12.2026, one «üblich» everywhere): the middle half of your 12 months, the same numbers as on Auswerten › Stand;
  // the distance next to the value is to the middle of that range; without 30 days no range and no distance
  const usualOf = (p, f) => (p.span ? t(WORD.short, { lo: f(p.span.lo), hi: f(p.span.hi) }) : '');
  // «Vor einem Jahr war es so» (Noah «alle Ideen 1-9» 29.12.2026, Idee 1): the middle of the last 4 weeks next to the same 4 weeks a year ago (health.js yearOf), a line under the range, never good or bad
  const yearOf = (p, f) => (p.year ? t('A year ago {then} · now {now} (4 weeks each)', { then: f(p.year.then), now: f(p.year.now) }) : '');
  const pct = (a, b) => Math.round(((a - b) / b) * 100);
  /** One row: name, value, «usual lo–hi» and the distance (a number with an arrow, no colour for good or bad). */
  function rowOf(p) {
    const r = (n) => num(Math.round(n));
    if (p.key === 'rhr') return { key: p.key, name: t('Resting pulse'), value: `${num(p.v)}`, usual: usualOf(p, r), year: yearOf(p, r), diff: p.span ? `${sign(p.v - p.span.median)} ${num(Math.abs(Math.round(p.v - p.span.median)))}` : '' };
    if (p.key === 'hrv') return { key: p.key, name: t('HRV'), value: `${num(Math.round(p.v))} ms`, usual: usualOf(p, r), year: yearOf(p, r), diff: p.span?.median > 0 ? `${sign(pct(p.v, p.span.median))} ${num(Math.abs(pct(p.v, p.span.median)))} %` : '' };
    if (p.key === 'sleep') return { key: p.key, name: t('Night sleep'), value: hm(p.v), usual: usualOf(p, hm), year: yearOf(p, hm), diff: p.span?.median > 0 ? `${sign(pct(p.v, p.span.median))} ${num(Math.abs(pct(p.v, p.span.median)))} %` : '' };
    return null;
  }
  const rows = $derived(parts.map(rowOf).filter(Boolean));
</script>

<dialog class="sheet vdlg fhw" bind:this={dialog} use:backClose onclose={() => onclose?.()} aria-labelledby="fhw-h" data-fuerheute-why>
  <div class="vd-head">
    <div class="vd-t">
      <h2 id="fhw-h">{t('Why «{title}»?', { title: t(title) })}</h2>
      <p class="vd-sub">{t('Your values of today against your own usual range of the last 12 months, never against others.')}</p>
    </div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>

  <ul class="rows" data-fuerheute-rows>
    {#each rows as r (r.key)}
      <li>
        <span class="nm">{r.name}<small>{r.usual}</small>{#if r.year}<small data-fh-year>{r.year}</small>{/if}</span>
        <span class="vl">{r.value}<small>{r.diff}</small></span>
      </li>
    {/each}
    {#if azm}
      <li>
        <span class="nm">{t('Zone minutes, 7 days')}<small>{t('mean of the 4 weeks before {v}', { v: num(Math.round(azm.base)) })}</small></span>
        <span class="vl">{num(Math.round(azm.recent))}<small>{sign(azm.dir)} {num(Math.abs(azm.pct))} %</small></span>
      </li>
    {/if}
  </ul>
  {#if ruhe}
    <h3 class="sl">{t('Why this exercise?')}</h3>
    <ul class="rows" data-ruhe-rows>
      {#each ruheRows as r (r.id)}
        <li class:on={r.on} data-ruhe-row={r.id}>
          <span class="nm">{r.name}<small>{r.sub}</small></span>
          <span class="vl">{r.value}<small>{r.small}</small></span>
        </li>
      {/each}
    </ul>
    <p class="hint">{t('At most twice a week. The app learns from the depth after a session, the pulse of your watch and your answer the next morning, never from others.')}</p>
  {/if}
  <p class="hint">{t('This is a look at your numbers, no diagnosis. It is only a suggestion: you decide.')}</p>

  <!-- a calm day does not get bolder or calmer: the slider would change nothing there, so it is not shown -->
  {#if !ruhe}
    <h3 class="sl">{t('How bold should it be?')}</h3>
    <div class="seg" role="radiogroup" aria-label={t('How bold should it be?')} data-fuerheute-mut>
      {#each MUTS as m (m)}
        <button type="button" role="radio" aria-checked={mut === m} class="btn sm" class:hi={mut === m} onclick={() => onmut?.(m)} data-fh-mut={m}>{t(MUT_NAME[m])}</button>
      {/each}
    </div>
    <p class="hint">{t('Careful suggests one step calmer, bold one step more. Only for this card.')}</p>
    {#if shift?.learned}
      <p class="hint" data-fh-learned>
        {shift.learned < 0 ? t('Because you noted «Too much for me» twice this week, the card is one step calmer.') : t('Because you noted «Too little for me» twice this week, the card is one step more.')}
        <button type="button" class="btn btn-link" onclick={() => onforget?.()} data-fh-forget>{t('Forget my notes')}</button>
      </p>
    {/if}
  {/if}

  <!-- «Design-Potenzial» (Noah «1-5a» 05.12.2026, Bereich 3): the card on Heute has one main button and «Nicht jetzt»; «Wrong for me» lives here -->
  {#if onno}<p class="hint"><button type="button" class="btn btn-link" onclick={() => (dialog.close(), onno())} data-fh-no>{t('Wrong for me')}</button></p>{/if}

  <div class="vd-foot">
    <button type="button" class="btn hi" onclick={() => dialog.close()} data-fuerheute-done>{t('Done')}</button>
  </div>
</dialog>

<style>
  ul {
    list-style: none;
    margin: 4px 0 0;
    padding: 0;
  }
  li {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 0;
    border-top: 1px solid var(--line);
  }
  .nm,
  .vl {
    font-weight: 600;
  }
  /* the exercise the card names today */
  li.on .nm {
    color: var(--hi);
  }
  .vl {
    text-align: right;
  }
  small {
    display: block;
    font-weight: 400;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .sl {
    margin: 14px 0 6px;
    font: 700 var(--fs-body) / 1.3 var(--font-body);
  }
  .seg {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
  .hint {
    margin: 10px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
