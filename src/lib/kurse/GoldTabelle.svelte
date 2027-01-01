<script>
  /**
   * «Kursblick» Gold-Seite (Noah 30.11.2026 «3a»): the table «Today against earlier». One row for every period (3 days …
   * 10 years): the price then, the change and where the price stands between the lowest and the highest close of that
   * period (bar). A row is tapped to see its line below. Rows can be added (a number and a unit) and removed with Undo;
   * the rows are kept in the setting `kurse.zeilen` (device). goldChf: the series in francs per kilogram; value: the
   * chosen period; onchange(period).
   */
  import { onMount } from 'svelte';
  import { Plus, Pencil, X } from '@lucide/svelte';
  import { askDelete, deleteWithUndo } from '../ui/ask.js';
  import { db } from '../db.js';
  import { t } from '../i18n.svelte.js';
  import { liesZeilen, mitZeile, ohneZeile, lageImZeitraum, verglichenMit, eigenerZeitraum } from './rechnen.js';
  import { zahl, vorzeichen, tagKurz, ton } from './format.js';

  let { goldChf, value, onchange } = $props();
  const KEY = 'kurse.zeilen';
  let rows = $state(liesZeilen(undefined));
  let edit = $state(false);
  let adding = $state(false);
  let n = $state('45');
  let unit = $state('d');
  const UNITS = [['d', 'days'], ['w', 'weeks'], ['m', 'months'], ['y', 'years']];
  const UNIT = { d: ['{n} day', '{n} days'], w: ['{n} week', '{n} weeks'], m: ['{n} month', '{n} months'], y: ['{n} year', '{n} years'] };
  const name = (p) => t(UNIT[p.unit][p.n === 1 ? 0 : 1], { n: p.n });
  const ok = $derived(!!eigenerZeitraum(n, unit));

  onMount(() => {
    db.settings.get(KEY).then((r) => r && (rows = liesZeilen(r.value))).catch(() => {});
  });
  const save = (next) => {
    rows = next;
    return db.settings.put({ key: KEY, value: next.map(({ n: a, unit: u }) => ({ n: a, unit: u })) }).catch(() => {});
  };
  function add() {
    const p = eigenerZeitraum(n, unit);
    if (!p) return;
    save(mitZeile(rows, p.n, p.unit));
    onchange?.(p);
    adding = false;
  }
  async function remove(p) {
    const label = name(p);
    if ((await askDelete({ title: t('Delete the row «{name}»?', { name: label }), text: t('Only this row goes from the table. You can undo this for a few seconds.') })) !== 'delete') return;
    await deleteWithUndo({
      run: async () => {
        const prev = rows;
        await save(ohneZeile(rows, p.key));
        return prev;
      },
      undo: (prev) => save(prev),
      text: t('"{name}" deleted.', { name: label }),
      name: label,
    });
  }
  const tone = (v) => (v ? ton(v.pct, 1) : '');
  const LAGE_TEXT = (l) => t('{p} % of the way from the lowest to the highest close of this period', { p: zahl(l.p * 100, 0) });
</script>

<section class="card k-card" data-alle>
  <h2>{t('Today against earlier')}</h2>
  <p class="muted small">{t('Tap a row to see its line below. The bar shows where today\'s price stands between the lowest and the highest close of that period.')}</p>
  {#if rows.length}
    <table class="tab">
      <thead>
        <tr>
          <th>{t('Period')}</th>
          <th class="r">{t('CHF per kg then')}</th>
          <th class="r">{t('Change|kurs')}</th>
          <th class="lage-th">{t('Position|kurs')}</th>
        </tr>
      </thead>
      <tbody>
        {#each rows as p (p.key)}
          {@const v = verglichenMit(goldChf, p)}
          {@const l = lageImZeitraum(goldChf, p)}
          <tr class:sel={value?.key === p.key} data-zeile={p.key}>
            <th scope="row">
              <span class="zl-cell">
                {#if edit}
                  <button type="button" class="x" onclick={() => remove(p)} aria-label={t('Delete the row «{name}»?', { name: name(p) })}><X size={14} aria-hidden="true" /></button>
                {/if}
                <button type="button" class="zl" aria-pressed={value?.key === p.key} onclick={() => onchange?.(p)}>{name(p)}</button>
              </span>
            </th>
            <td class="r num">{v ? zahl(v.from[1], 0) : '–'}{#if v?.kurz}<span class="muted small"> · {t('since {day}', { day: tagKurz(v.from[0]) })}</span>{/if}</td>
            <td class="r num {tone(v)}">{v ? `${vorzeichen(v.pct, 1)} %` : '–'}</td>
            <td class="lage-td">
              {#if l}
                <span class="band" role="img" aria-label={LAGE_TEXT(l)} title={LAGE_TEXT(l)}><span class="marke" style:left={`${Math.round(l.p * 100)}%`}></span></span>
              {:else}
                <span class="muted small">–</span>
              {/if}
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  {:else}
    <p class="muted" data-alle-leer>{t('The table has no rows. Add a period or bring back the usual rows.')}</p>
  {/if}
  <div class="aktionen">
    <button type="button" class="btn" aria-expanded={adding} onclick={() => (adding = !adding)}><Plus size={16} aria-hidden="true" /> {t('Own period')}</button>
    <button type="button" class="btn" aria-pressed={edit} onclick={() => (edit = !edit)} data-zeilen-aendern><Pencil size={16} aria-hidden="true" /> {edit ? t('Done|kurs') : t('Change rows')}</button>
    {#if edit}<button type="button" class="btn" onclick={() => save(liesZeilen(undefined))} data-zeilen-standard>{t('Bring back the usual rows')}</button>{/if}
  </div>
  {#if adding}
    <div class="eigen" data-eigen-zeile>
      <label>{t('Back by|kurs')} <input class="inp num" type="number" inputmode="numeric" min="1" max="999" bind:value={n} aria-label={t('Number')} /></label>
      <select class="inp" bind:value={unit} aria-label={t('Unit|kurs')}>
        {#each UNITS as [k, u] (k)}<option value={k}>{t(u)}</option>{/each}
      </select>
      <button type="button" class="btn hi" disabled={!ok} onclick={add}>{t('Add row')}</button>
    </div>
  {/if}
</section>

<style>
  .k-card {
    display: grid;
    gap: var(--sp-2);
    padding: var(--sp-4);
  }
  .k-card h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .muted {
    margin: 0;
    color: var(--ink-2);
  }
  .small {
    font-size: var(--fs-small);
  }
  .up {
    color: var(--ok);
  }
  .down {
    color: var(--bad);
  }
  .tab {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--fs-small);
  }
  .tab th,
  .tab td {
    padding: var(--sp-1) var(--sp-1);
    border-bottom: 1px solid var(--line);
    text-align: left;
    font-weight: 400;
    vertical-align: middle;
  }
  .tab thead th {
    font-weight: 600;
  }
  .tab .r {
    text-align: right;
  }
  .tab tr.sel {
    background: var(--accent-soft);
  }
  .zl-cell {
    display: flex;
    align-items: center;
    gap: var(--sp-1);
  }
  .zl {
    white-space: nowrap;
    min-height: 40px;
    padding: 0 var(--sp-2);
    border: 0;
    border-radius: var(--r-ctl);
    background: transparent;
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
    text-decoration: underline;
    text-decoration-color: var(--line);
    text-underline-offset: 3px;
  }
  .zl[aria-pressed='true'] {
    font-weight: 700;
    text-decoration-color: var(--hi);
  }
  .x {
    display: inline-grid;
    place-items: center;
    min-width: 40px;
    min-height: 40px;
    border: 1px solid var(--line);
    border-radius: var(--r-ctl);
    background: var(--card, transparent);
    color: var(--ink-2);
    cursor: pointer;
  }
  .band {
    position: relative;
    display: block;
    height: 8px;
    min-width: 70px;
    border-radius: 4px;
    background: linear-gradient(90deg, var(--ok), var(--line) 20%, var(--line) 80%, var(--bad));
  }
  .marke {
    position: absolute;
    top: -4px;
    width: 4px;
    height: 16px;
    margin-left: -2px;
    border-radius: 2px;
    background: var(--ink);
  }
  .aktionen,
  .eigen {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-2);
  }
  .eigen input {
    width: 5.5em;
  }
  @media (max-width: 520px) {
    .lage-th,
    .lage-td {
      display: none;
    }
  }
</style>
