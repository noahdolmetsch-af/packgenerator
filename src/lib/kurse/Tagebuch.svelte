<script>
  /**
   * «Kursblick» Entscheidungs-Tagebuch (Noah «1a» 19.12.2026, Idee 37 des Befunds «Kursblick mit vielen neuen Ideen ausbauen»):
   * every buy or sale of the portfolio that has its sentence «why», the newest first, with what the price did 3 and 12 months
   * later against the price of the entry. A neutral number, never a verdict and never advice. The sentence is written in the
   * window of the entry; without one the card is not there. depot: the portfolio; basis: the price series the page has.
   */
  import { t } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import { schlussAm, titelText } from './preise.js';
  import { danach, mitWarum } from './leitsatz.js';
  import { vorzeichen, tagKurz } from './format.js';

  let { depot, basis = {} } = $props();
  const heute = localDay();
  const zeilen = $derived(mitWarum(depot?.eintraege).map((e) => ({ e, d: danach(e, (titel, tag) => schlussAm(titel, tag, basis)?.preis ?? null, heute) })));
  const ART = { kauf: 'Buy', verkauf: 'Sale' };
  const tone = (v) => (v == null || !v ? '' : v > 0 ? 'up' : 'down');
  const zahl = (x) => (x.offen ? t('on {day}|danach', { day: tagKurz(x.tag) }) : x.pct == null ? '–' : `${vorzeichen(x.pct, 1)} %`);
</script>

{#if zeilen.length}
  <section class="card tb" aria-labelledby="tb-h" data-tagebuch>
    <h2 id="tb-h">{t('Your reasons and what came after')}</h2>
    <p class="muted small">{t('The price of the title 3 and 12 months after a buy or a sale, against the price you wrote down.')}</p>
    <ul class="tb-liste">
      {#each zeilen as { e, d } (e.id)}
        <li data-tagebuch-zeile={e.id}>
          <b>{tagKurz(e.tag)}{' · '}{t(ART[e.art])}{' · '}{titelText(e.titel, basis, t)}</b>
          <span class="tb-warum">«{e.warum}»</span>
          <span class="tb-danach">
            <span>{t('after 3 months')} <b class="num {tone(d.drei.pct)}" data-nach-3>{zahl(d.drei)}</b></span>
            <span>{t('after 12 months')} <b class="num {tone(d.zwoelf.pct)}" data-nach-12>{zahl(d.zwoelf)}</b></span>
          </span>
        </li>
      {/each}
    </ul>
    <p class="muted small">{t('The past, not a forecast.')}</p>
  </section>
{/if}

<style>
  .tb {
    display: grid;
    gap: var(--sp-2);
    padding: var(--sp-4);
  }
  .tb h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .tb p {
    margin: 0;
  }
  .tb-liste {
    display: grid;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .tb-liste li {
    display: grid;
    gap: 2px;
    padding: var(--sp-2) 0;
    border-top: 1px solid var(--line);
  }
  .tb-warum {
    font-style: italic;
  }
  .tb-danach {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-1) var(--sp-4);
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .muted {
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
</style>
