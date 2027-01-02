<script>
  /**
   * «Kursblick» Echter Gewinn (Noah «3 a b c» 27.12.2026): the profit the way the bank app shows it (price against cost price, no fees) and
   * what is left after the buys that were paid and after selling everything today (stamp duty plus the fee table of «Kosten bei deiner
   * Bank»). The stamp rates are one setting (`kurse.stempel`, private, on the devices): a standard rate and one rate per title. Fees you
   * did not write down are estimates, the card says so. Counted on the device from the entries; no advice.
   * depot: the portfolio; positionen: bewerteRechnung(...).positionen; gebuehren: the fee table (liesGebuehren); nameOf: title names.
   */
  import KlappZeile from '../ui/KlappZeile.svelte';
  import { onMount } from 'svelte';
  import { db } from '../db.js';
  import { t } from '../i18n.svelte.js';
  import { STEMPEL_KEY, liesStempel, pruefeSatz, stempelFuer, setzeStandard, setzeTitelSatz, echterGewinn } from './echtgewinn.js';
  import { zahl, vorzeichen } from './format.js';

  let { depot, positionen = [], gebuehren, nameOf = (k) => k } = $props();

  let st = $state.raw(liesStempel(null));
  let fehler = $state('');
  onMount(() => {
    db.settings.get(STEMPEL_KEY).then((r) => (st = liesStempel(r?.value))).catch(() => {});
  });
  const save = (next) => {
    st = next;
    fehler = '';
    return db.settings.put({ key: STEMPEL_KEY, value: JSON.parse(JSON.stringify(next)) }).catch(() => {});
  };
  function onStandard(v) {
    const p = pruefeSatz(v);
    if (p == null) return save(setzeStandard(st, liesStempel(null).standard));
    if (p.error) return (fehler = 'rate');
    save(setzeStandard(st, p));
  }
  function onTitel(titel, v) {
    const p = pruefeSatz(v);
    if (p?.error) return (fehler = 'rate');
    save(setzeTitelSatz(st, titel, p));
  }

  const r = $derived(echterGewinn(depot?.eintraege, positionen, gebuehren, st));
  const gehalten = $derived(positionen.filter((p) => p.menge > 0));
  const chf = (v, d = 2) => `CHF ${zahl(v, d)}`;
  const tone = (v) => (!v ? '' : v > 0 ? 'up' : 'down');
  const zyklus = $derived(r?.wert > 0 ? ((r.kaufKosten + r.verkaufKosten) / r.wert) * 100 : null);
</script>

{#if r}
  <section class="card eg-karte" data-echt aria-labelledby="eg-h">
    <h2 id="eg-h">{t('Real profit')}</h2>
    {#if r.fehlt.length}
      <p class="muted small" data-echt-fehlt>{t('No price right now for {what}: the real profit waits for it.', { what: r.fehlt.map(nameOf).join(', ') })}</p>
    {:else}
      <dl class="rech">
        <div><dt>{t('Profit by the price (like your bank, no fees)')}</dt><dd class="num {tone(r.kursGewinn)}" data-echt-kurs>{vorzeichen(r.kursGewinn, 2)} CHF</dd></div>
        <div><dt>{r.geschaetzt ? t('Fees of the buys (some estimated)') : t('Fees of the buys')}</dt><dd class="num" data-echt-kauf>− {chf(r.kaufKosten)}</dd></div>
        <div><dt>{t('Selling everything today would cost')}</dt><dd class="num" data-echt-verkauf>− {chf(r.verkaufKosten)}</dd></div>
        {#if r.dividenden > 0}<div><dt>{t('Dividends received')}</dt><dd class="num up" data-echt-dividenden>+ {chf(r.dividenden)}</dd></div>{/if}
        <div class="sum"><dt>{t('Real profit so far')}</dt><dd class="num {tone(r.echt)}" data-echt-summe>{vorzeichen(r.echt, 2)} CHF{r.echtPct == null ? '' : ` · ${vorzeichen(r.echtPct, 2)} %`}</dd></div>
      </dl>
      {#if zyklus != null}<p class="small" data-echt-zyklus>{t('Buying and selling once costs about {p} % of the value today.', { p: zahl(zyklus, 2) })}</p>{/if}
      {#if r.ohneTabelle}<p class="muted small" data-echt-ohne-tabelle>{t('Only the stamp duty is inside. Write the steps of your bank under «Costs at your bank» and the brokerage counts too.')}</p>{/if}
      {#if r.geschaetzt}<p class="muted small">{t('Fees you did not write down are estimated with your fee table and the stamp duty.')}</p>{/if}
      <p class="muted small">{t('Every sale order costs the fee again: selling in several parts is dearer than selling at once.')}</p>
    {/if}
    <details class="eg-stempel" data-stempel>
      <KlappZeile>{t('Set the stamp duty')}</KlappZeile>
      <p class="muted small">{t('The stamp duty is 0.075 % for a fund that is domiciled in Switzerland and 0.15 % for one that is not. The fact sheet of the fund says which one it is.')}</p>
      <label class="eg-satz">{t('Standard rate in %')}
        <input class="inp num" inputmode="decimal" value={st.standard} onchange={(e) => onStandard(e.currentTarget.value)} data-stempel-standard />
      </label>
      {#each gehalten as p (p.titel)}
        <label class="eg-satz">{nameOf(p.titel)}
          <input class="inp num" inputmode="decimal" value={st.titel[p.titel] ?? ''} placeholder={String(stempelFuer(st, p.titel))} onchange={(e) => onTitel(p.titel, e.currentTarget.value)} data-stempel-titel={p.titel} />
        </label>
      {/each}
      {#if fehler}<p class="err small" role="alert" data-stempel-fehler>{t('Write the rate as a number from 0 to 5.')}</p>{/if}
    </details>
  </section>
{/if}

<style>
  .rech {
    display: grid;
    gap: var(--sp-1);
    margin: 0;
  }
  .rech div {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--sp-3);
  }
  .rech dt,
  .rech dd {
    margin: 0;
  }
  .rech dd {
    text-align: right;
  }
  .rech .sum {
    border-top: 1px solid var(--line);
    padding-top: var(--sp-1);
    font-weight: 700;
  }
  .up {
    color: var(--ok);
  }
  .down {
    color: var(--bad);
  }
  .eg-karte {
    padding: var(--sp-3);
  }
  .eg-karte h2 {
    margin: 0 0 var(--sp-2);
    font-size: var(--fs-sub);
  }
  .eg-stempel {
    margin-top: var(--sp-3);
  }
  .eg-stempel summary {
    cursor: pointer;
    min-height: var(--tap);
    display: flex;
    align-items: center;
  }
  .eg-satz {
    display: grid;
    gap: var(--sp-1);
    font-size: var(--fs-small);
    margin-top: var(--sp-2);
  }
  .err {
    color: var(--bad);
  }
</style>
