<script>
  /**
   * «Kursblick» ruhiger Wochensatz (Noah «1a 2a 3a 4a» 19.12.2026, thread «Kursblick mit ruhigem Wochensatz»): the first thing on the start
   * of Kursblick. «The week to Friday, …», one calm sentence about the markets and, quieter, one about the person's own things (a goal
   * that is near or reached, else gold against the reference day; worked out only on this device). «Earlier weeks» opens the eight
   * weeks before, worked out again from the series (nothing is saved). Same week and numbers as the card «The week in numbers»
   * (woche.js); the rules are in wochensatz.js, the words in satztext.js. Nothing shows while no series has a week.
   */
  import { onMount } from 'svelte';
  import { db } from '../db.js';
  import { t } from '../i18n.svelte.js';
  import KlappZeile from '../ui/KlappZeile.svelte';
  import { tagMitte } from './format.js';
  import { ladeReihe } from './laden.js';
  import { reihenId } from './maerkte.js';
  import { ZIELE_KEY, lies as liesZiele } from './ziele.js';
  import { gemeinsamesEnde, bis } from './woche.js';
  import { wochenKette, duSatz, zielAmFreitag } from './wochensatz.js';
  import { ladeWochenReihen } from './wochenreihen.js';
  import { marktText, duText, kopfText } from './satztext.js';

  let { reihen = {}, goldChf = [], referenz = null } = $props();
  let extra = $state.raw({});
  let ziele = $state.raw([]);
  let titel = $state.raw({}); // SYMBOL → points of a goal on a title

  onMount(async () => {
    extra = await ladeWochenReihen();
    try {
      ziele = liesZiele((await db.settings.get(ZIELE_KEY))?.value).ziele;
    } catch {
      ziele = [];
    }
    const next = {};
    for (const z of ziele.filter((x) => x.was === 'titel')) next[z.symbol] = await ladeReihe(reihenId(z.symbol)).then((r) => r.points).catch(() => null);
    titel = next;
  });

  const punkte = $derived({ smi: reihen.smi?.points, usdchf: reihen.usdchf?.points, gold: goldChf.length ? goldChf : undefined, ...extra });
  const ende = $derived(gemeinsamesEnde(punkte));
  const kette = $derived(ende ? wochenKette(punkte, ende, 8) : []);
  const satz = $derived(kette[0] ?? null);
  const frueher = $derived(kette.slice(1));
  const du = $derived(
    satz
      ? duSatz({
          goldChf: bis(goldChf, ende),
          referenz,
          ende,
          ziele: ziele.map((z) => ({ ziel: z, jetzt: zielAmFreitag(z, { goldChf, smi: reihen.smi?.points ?? [], titel }, ende) })),
        })
      : null,
  );
</script>

{#if satz}
  <section class="ws" aria-labelledby="ws-h" data-wochensatz data-art={satz.art}>
    <p class="ws-kopf" id="ws-h">{kopfText(satz.ende)}</p>
    <p class="ws-satz" data-wochensatz-markt>{marktText(satz)}</p>
    {#if du}<p class="ws-du" data-wochensatz-du={du.art}>{duText(du)}</p>{/if}
    {#if frueher.length}
      <details class="ws-frueher" data-wochensatz-frueher>
        <KlappZeile>{t('Earlier weeks')}</KlappZeile>
        <ul>
          {#each frueher as f (f.ende)}
            <li data-woche-ende={f.ende}><small>{t('to {day}|week', { day: tagMitte(f.ende) })}</small><span>{marktText(f)}</span></li>
          {/each}
        </ul>
        <p class="ws-fuss">{t('Only observations, no advice. Worked out on this device from the closing prices.')}</p>
      </details>
    {/if}
  </section>
{/if}

<style>
  .ws {
    display: grid;
    gap: var(--sp-1);
    padding: var(--sp-3) var(--sp-4);
    border: 1px solid var(--line);
    border-radius: var(--radius-card);
    background: var(--paper-2);
  }
  .ws p {
    margin: 0;
  }
  .ws-kopf {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .ws-satz {
    color: var(--ink);
    font-size: var(--fs-sub);
    font-weight: 600;
    line-height: 1.35;
    text-wrap: pretty;
  }
  .ws-du {
    color: var(--ink-2);
    text-wrap: pretty;
  }
  .ws-frueher ul {
    display: grid;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .ws-frueher li {
    display: grid;
    grid-template-columns: 6.5em minmax(0, 1fr);
    gap: var(--sp-2);
    padding: var(--sp-2) 0;
    border-top: 1px solid var(--line);
    font-size: var(--fs-small);
  }
  .ws-frueher li small {
    color: var(--ink-2);
    white-space: nowrap;
    font-size: inherit;
  }
  .ws-fuss {
    padding-top: var(--sp-2);
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
