<script>
  /**
   * «Kursblick» Depot wie bei der Bank (Noah «2a» 27.12.2026): the positions as a table with the columns of the bank app: pieces, total
   * value, change, gain or loss in francs and percent, price and cost price. A tap on a heading says what the column means. Nothing is
   * worked out here (tabelle.js reads what the portfolio already worked out). The name stays in place when the table is wider than the screen.
   * positionen: bewerteRechnung(...).positionen; reihen: the price series the page has; nameOf, einheit: names as the page writes them.
   */
  import { t } from '../i18n.svelte.js';
  import { SPALTEN, tabellenZeilen } from './tabelle.js';
  import { zahl, anzahl, vorzeichen, tagKurz } from './format.js';

  let { positionen = [], reihen = {}, nameOf = (k) => k, einheit = () => '' } = $props();

  const tab = $derived(tabellenZeilen(positionen, reihen));
  let offen = $state('');
  const spalte = $derived(SPALTEN.find((s) => s.key === offen));
  const tone = (v) => (!v ? '' : v > 0 ? 'up' : 'down');
  const pctText = (v) => (v == null ? '–' : `${vorzeichen(v, 2)} %`);
</script>

<section class="card bt-karte" data-positionen>
  <h2>{t('Positions')}</h2>
  <div class="bt-rolle">
    <table class="bt" data-bank-tabelle>
      <thead>
        <tr>
          <th scope="col" class="bt-name">{t('Product|bank')}</th>
          {#each SPALTEN as s (s.key)}
            <th scope="col" class="r"><button type="button" class="bt-kopf {offen === s.key ? 'on' : ''}" aria-expanded={offen === s.key} onclick={() => (offen = offen === s.key ? '' : s.key)} data-spalte={s.key}>{t(s.name)}</button></th>
          {/each}
        </tr>
      </thead>
      <tbody>
        {#each tab.zeilen as z (z.titel)}
          <tr data-position={z.titel}>
            <th scope="row" class="bt-name">{nameOf(z.titel)}</th>
            <td class="r num">{anzahl(z.menge, 4)} <small class="muted">{einheit(z.titel)}</small></td>
            <td class="r num">{z.wert == null ? '–' : zahl(z.wert, 2)}</td>
            <td class="r num {tone(z.aenderung?.pct)}" title={z.aenderung ? tagKurz(z.aenderung.tag) : ''}>{z.aenderung ? pctText(z.aenderung.pct) : '–'}</td>
            <td class="r num {tone(z.gewinn)}">{z.gewinn == null ? '–' : vorzeichen(z.gewinn, 2)}</td>
            <td class="r num {tone(z.pct)}">{pctText(z.pct)}</td>
            <td class="r num">{z.preis == null ? '–' : zahl(z.preis, 2)}</td>
            <td class="r num">{zahl(z.schnitt, 2)}</td>
          </tr>
        {/each}
      </tbody>
      {#if tab.summe && tab.zeilen.length > 1}
        <tfoot>
          <tr data-summe>
            <th scope="row" class="bt-name">{t('Total|bank')}</th>
            <td></td>
            <td class="r num">{zahl(tab.summe.wert, 2)}</td>
            <td></td>
            <td class="r num {tone(tab.summe.gewinn)}">{vorzeichen(tab.summe.gewinn, 2)}</td>
            <td class="r num {tone(tab.summe.pct)}">{pctText(tab.summe.pct)}</td>
            <td></td>
            <td></td>
          </tr>
        </tfoot>
      {/if}
    </table>
  </div>
  <p class="muted small bt-hilfe" aria-live="polite" data-spalte-hilfe>
    {#if spalte}<b>{t(spalte.name)}:</b> {t(spalte.erklaert)}{:else}{t('Tap a heading to see what the column means. All amounts in francs.')}{/if}
  </p>
</section>

<style>
  .up {
    color: var(--ok);
  }
  .down {
    color: var(--bad);
  }
  .bt-karte {
    padding: var(--sp-3);
    min-width: 0;
    max-width: 100%;
    overflow: hidden;
  }
  .bt-karte h2 {
    margin: 0 0 var(--sp-2);
  }
  .bt-rolle {
    overflow-x: auto;
    margin: 0 calc(-1 * var(--sp-3));
    padding: 0 var(--sp-3);
  }
  .bt {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--fs-small);
    white-space: nowrap;
  }
  .bt th,
  .bt td {
    padding: var(--sp-1) var(--sp-2);
    border-bottom: 1px solid var(--line);
  }
  .bt thead th {
    font-weight: 600;
    color: var(--ink-2);
    text-align: right;
  }
  .bt .bt-name {
    text-align: left;
    position: sticky;
    left: 0;
    background: var(--card, var(--bg));
    font-weight: 600;
    max-width: 9rem;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .r {
    text-align: right;
  }
  .bt-kopf {
    all: unset;
    cursor: pointer;
    font: inherit;
    font-weight: 600;
    color: inherit;
    padding: var(--sp-1) 0;
    border-bottom: 1px dotted currentColor;
  }
  .bt-kopf:focus-visible {
    outline: 2px solid var(--accent, currentColor);
    outline-offset: 2px;
  }
  .bt-kopf.on {
    color: var(--ink);
  }
  .bt tfoot th,
  .bt tfoot td {
    font-weight: 600;
    border-bottom: 0;
  }
  .bt-hilfe {
    margin: var(--sp-2) 0 0;
  }
</style>
