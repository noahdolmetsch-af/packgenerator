<script>
  /**
   * «Kursblick» Kostenanalyse für deine Bank (Noah 30.11.2026): the person types the steps of the fee table of their bank
   * (up to … francs: a fixed fee plus a percent); Kursblick shows what example orders cost and what the buys and sales of the
   * portfolio cost over the last twelve months. Steps can be added and deleted (Undo). The table is one setting
   * (`kurse.gebuehren`, private, on the devices); no bank is named. Only numbers, no advice.
   * depot: the portfolio that is shown (its entries).
   */
  import { onMount } from 'svelte';
  import { Plus, X } from '@lucide/svelte';
  import { askDelete, deleteWithUndo } from '../ui/ask.js';
  import { db } from '../db.js';
  import { t } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import { GEBUEHREN_KEY, liesGebuehren, mitStufe, ohneStufe, beispiele, kostenJahr } from './kosten.js';
  import { zahl } from './format.js';

  let { depot } = $props();
  let st = $state.raw(liesGebuehren(null));
  let offen = $state(false);
  let bis = $state('');
  let fix = $state('');
  let prozent = $state('');
  let fehler = $state('');

  onMount(() => {
    db.settings.get(GEBUEHREN_KEY).then((r) => (st = liesGebuehren(r?.value))).catch(() => {});
  });
  const save = (next) => {
    st = next;
    return db.settings.put({ key: GEBUEHREN_KEY, value: JSON.parse(JSON.stringify(next)) }).catch(() => {});
  };
  const bsp = $derived(beispiele(st));
  const jahr = $derived(kostenJahr(depot, st, localDay()));
  const chf = (v, d = 2) => `CHF ${zahl(v, d)}`;
  const FEHLER = {
    bis: 'Write the limit as a number above zero, or leave it empty for «above all».',
    fix: 'Write the fixed fee as a number, zero or more.',
    prozent: 'Write the percent as a number from 0 to 10.',
    dup: 'There is a step with this limit already.',
  };

  async function add(e) {
    e.preventDefault();
    const r = mitStufe(st, { bis, fix, prozent });
    if (r.error) {
      fehler = t(FEHLER[r.error]);
      return;
    }
    await save(r.state);
    bis = fix = prozent = '';
    fehler = '';
    offen = false;
  }
  const stufeText = (x) => (x.bis == null ? t('above all') : `${t('up to')} ${chf(x.bis, 0)}`);
  async function remove(x) {
    const name = stufeText(x);
    if ((await askDelete({ title: t('Delete the step «{name}»?', { name }), text: t('Only this step goes from your fee table. You can undo this for a few seconds.') })) !== 'delete') return;
    await deleteWithUndo({
      run: async () => {
        const prev = st;
        await save(ohneStufe(st, x.bis));
        return prev;
      },
      undo: (prev) => save(prev),
      text: t('"{name}" deleted.', { name }),
      name,
    });
  }
</script>

<section class="card k-karte" data-kosten>
  <h2>{t('Costs at your bank')}</h2>
  {#if !st.stufen.length}
    <p class="muted" data-kosten-leer>{t('Write the steps of the fee table of your bank, then Kursblick works out what each buy and sale costs. The table stays on your devices.')}</p>
  {:else}
    <table class="tab" data-kosten-tabelle>
      <thead><tr><th>{t('Order|kurs')}</th><th class="r">{t('Fixed fee')}</th><th class="r">{t('Plus percent')}</th><th class="x-th"><span class="sr-only">{t('Delete')}</span></th></tr></thead>
      <tbody>
        {#each st.stufen as x (x.bis ?? 'offen')}
          <tr data-stufe={x.bis ?? 'offen'}>
            <th scope="row">{stufeText(x)}</th>
            <td class="r num">{chf(x.fix)}</td>
            <td class="r num">{zahl(x.prozent, 2)} %</td>
            <td><button type="button" class="x" onclick={() => remove(x)} aria-label={t('Delete the step «{name}»?', { name: stufeText(x) })}><X size={14} aria-hidden="true" /></button></td>
          </tr>
        {/each}
      </tbody>
    </table>
    <h3 class="h3">{t('What example orders cost')}</h3>
    <table class="tab" data-kosten-beispiele>
      <thead><tr><th>{t('Order|kurs')}</th><th class="r">{t('Fee')}</th><th class="r">{t('Share of the order')}</th></tr></thead>
      <tbody>
        {#each bsp as b (b.betrag)}
          <tr><th scope="row">{chf(b.betrag, 0)}</th><td class="r num">{b.gebuehr == null ? '–' : chf(b.gebuehr)}</td><td class="r num">{b.anteil == null ? '–' : `${zahl(b.anteil, 2)} %`}</td></tr>
        {/each}
      </tbody>
    </table>
  {/if}

  <button type="button" class="btn" aria-expanded={offen} onclick={() => (offen = !offen)} data-stufe-neu><Plus size={16} aria-hidden="true" /> {t('Add a step|kurs')}</button>
  {#if offen}
    <form class="eingabe" onsubmit={add} data-stufe-form>
      <label>{t('Up to CHF (empty: above all)')} <input class="inp num" inputmode="decimal" bind:value={bis} data-stufe-bis /></label>
      <label>{t('Fixed fee in CHF')} <input class="inp num" inputmode="decimal" bind:value={fix} data-stufe-fix /></label>
      <label>{t('Plus percent of the order')} <input class="inp num" inputmode="decimal" bind:value={prozent} data-stufe-prozent /></label>
      {#if fehler}<p class="warn small" role="alert" data-stufe-fehler>{fehler}</p>{/if}
      <div class="aktionen"><button type="submit" class="btn hi">{t('Save')}</button><button type="button" class="btn" onclick={() => (offen = false)}>{t('Discard')}</button></div>
    </form>
  {/if}

  {#if jahr}
    <h3 class="h3">{t('Your {name} in the last 12 months', { name: depot.name })}</h3>
    <dl class="rech" data-kosten-jahr>
      <div><dt>{t('Buys and sales')}</dt><dd class="num">{jahr.anzahl} · {chf(jahr.volumen, 0)}</dd></div>
      <div><dt>{t('Fees written down')}</dt><dd class="num">{chf(jahr.bezahlt)}</dd></div>
      {#if jahr.nachTabelle != null}<div><dt>{t('By your fee table')}</dt><dd class="num">{chf(jahr.nachTabelle)}</dd></div>{/if}
      {#if jahr.anteil != null}<div class="sum"><dt>{t('Share of the orders')}</dt><dd class="num">{zahl(jahr.anteil, 2)} %</dd></div>{/if}
    </dl>
  {:else if st.stufen.length}
    <p class="muted small" data-kosten-keine>{t('No buys or sales in the last 12 months in this portfolio.')}</p>
  {/if}
  <p class="muted small">{t('Only numbers, no advice. The table is what you typed; check it against your bank.')}</p>
</section>

<style>
  .k-karte {
    display: grid;
    gap: var(--sp-2);
    padding: var(--sp-4);
  }
  .k-karte h2,
  .h3 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .h3 {
    font-size: var(--fs-body);
    margin-top: var(--sp-2);
  }
  .muted {
    margin: 0;
    color: var(--ink-2);
  }
  .small {
    font-size: var(--fs-small);
  }
  .warn {
    margin: 0;
    color: var(--bad);
  }
  .tab {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--fs-small);
  }
  .tab th,
  .tab td {
    padding: var(--sp-1);
    border-bottom: 1px solid var(--line);
    text-align: left;
    font-weight: 400;
  }
  .tab thead th {
    font-weight: 600;
  }
  .tab .r {
    text-align: right;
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
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .eingabe {
    display: grid;
    gap: var(--sp-2);
  }
  .eingabe label {
    display: grid;
    gap: var(--sp-1);
    font-size: var(--fs-small);
  }
  .aktionen {
    display: flex;
    gap: var(--sp-2);
  }
  .rech {
    display: grid;
    gap: var(--sp-1);
    margin: 0;
  }
  .rech div {
    display: flex;
    justify-content: space-between;
    gap: var(--sp-3);
  }
  .rech dt,
  .rech dd {
    margin: 0;
  }
  .rech .sum {
    border-top: 1px solid var(--line);
    padding-top: var(--sp-1);
    font-weight: 700;
  }
</style>
