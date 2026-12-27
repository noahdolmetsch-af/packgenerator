<script>
  /**
   * «Kursblick» Was wäre, wenn (Noah «4a» 27.12.2026): under the groups of the whole picture. Pick a group, write an amount and see how the
   * shares would look after buying that much there; «To the goal» fills the amount that brings the group to its goal. The money can come
   * from another group (cash is a group) or from outside. Nothing is saved or bought: a calculation, no tip.
   * gruppen: [{ id, name, ziel }]; werte: { groupId: francs }.
   */
  import { t } from '../i18n.svelte.js';
  import { wasWaere, betragBisZiel } from './waswaere.js';
  import { zahl } from './format.js';
  import { wertAus } from './verteilung.js';

  let { gruppen = [], werte = {} } = $props();

  let gruppe = $state('');
  let aus = $state('');
  let betrag = $state('');
  const wahl = $derived(gruppen.some((g) => g.id === gruppe) ? gruppe : (gruppen.find((g) => g.ziel > 0)?.id ?? gruppen[0]?.id ?? ''));
  const ausOk = $derived(aus && aus !== wahl && gruppen.some((g) => g.id === aus) ? aus : '');
  const zahlBetrag = $derived(wertAus(betrag));
  const r = $derived(zahlBetrag > 0 ? wasWaere(gruppen, werte, { gruppe: wahl, betrag: zahlBetrag, aus: ausOk }) : null);
  const ziel = $derived(betragBisZiel(gruppen, werte, wahl, ausOk));
  const chf = (x) => `CHF ${zahl(x)}`;
  const pct = (x) => `${zahl(x, 1)} %`;
</script>

<section class="ww" data-waswaere aria-labelledby="ww-h">
  <h3 id="ww-h">{t('What if I buy …')}</h3>
  <div class="ww-felder">
    <label>{t('In group')}
      <select class="inp" value={wahl} onchange={(e) => (gruppe = e.currentTarget.value)} data-ww-gruppe>
        {#each gruppen as g (g.id)}<option value={g.id}>{g.name}</option>{/each}
      </select>
    </label>
    <label>{t('Amount in francs')}
      <input class="inp num" inputmode="decimal" bind:value={betrag} placeholder="1000" data-ww-betrag />
    </label>
    <label>{t('Paid from')}
      <select class="inp" value={ausOk} onchange={(e) => (aus = e.currentTarget.value)} data-ww-aus>
        <option value="">{t('Outside this picture')}</option>
        {#each gruppen.filter((g) => g.id !== wahl) as g (g.id)}<option value={g.id}>{g.name}</option>{/each}
      </select>
    </label>
  </div>
  {#if ziel}
    <p class="small" data-ww-ziel>
      {ziel.zuViel ? t('To reach its goal, this group would need {x}, more than the group you pay from holds.', { x: chf(ziel.betrag) }) : t('To reach its goal, this group would need {x}.', { x: chf(ziel.betrag) })}
      <button type="button" class="btn small" onclick={() => (betrag = String(ziel.betrag))} data-ww-ziel-nehmen>{t('Use this amount')}</button>
    </p>
  {/if}
  {#if r}
    <ul class="ww-liste" data-ww-ergebnis>
      {#each r.zeilen.filter((z) => z.wertJetzt > 0 || z.wertDanach > 0 || z.ziel > 0) as z (z.id)}
        <li data-ww-zeile={z.id}>
          <span>{z.name}</span>
          <span class="num">{pct(z.jetzt)} → <b>{pct(z.danach)}</b>{z.ziel > 0 ? ` · ${t('goal')} ${zahl(z.ziel, 0)} %` : ''}</span>
        </li>
      {/each}
    </ul>
    {#if r.zuViel}<p class="small warn" data-ww-zuviel>{t('The group you pay from holds less than this amount.')}</p>{/if}
  {:else if betrag.trim()}
    <p class="muted small" data-ww-fehler>{t('Write the amount as a number above zero.')}</p>
  {/if}
  <p class="muted small">{t('Only a calculation: nothing is bought and nothing is saved.')}</p>
</section>

<style>
  .ww {
    margin-top: var(--sp-3);
    padding-top: var(--sp-3);
    border-top: 1px solid var(--line);
  }
  .ww h3 {
    margin: 0 0 var(--sp-2);
  }
  .ww-felder {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
    gap: var(--sp-2);
  }
  .ww-felder label {
    display: grid;
    gap: var(--sp-1);
    font-size: var(--fs-small);
  }
  .ww-liste {
    display: grid;
    gap: var(--sp-1);
    margin: var(--sp-2) 0;
    padding: 0;
    list-style: none;
  }
  .ww-liste li {
    display: flex;
    justify-content: space-between;
    gap: var(--sp-3);
    flex-wrap: wrap;
  }
  .warn {
    color: var(--warn);
  }
</style>
