<script>
  /**
   * «Kursblick» Analysen auf der Titel-Seite (Noah «1a» 19.12.2026, Ideen 9 und 10 des Befunds «Kursblick mit vielen neuen
   * Ideen ausbauen»): the card under the price history. «Biggest setback»: the deepest fall below an earlier high in the last
   * 5, 10 or 20 years, how long it took to be back, and where the price stands against the high today. «The franc effect»: for
   * a title in another currency, the change of the last 12 months in its currency, the currency against the franc, and both
   * together in francs. Counted on the device from the prices the page has; the past, never a forecast or advice.
   * titel: { id, name, symbol, points, answer }; reihen: gold (dollars per ounce) and usdchf from the page.
   */
  import { untrack } from 'svelte';
  import Seg from '../ui/Seg.svelte';
  import { t, tn } from '../i18n.svelte.js';
  import { rueckschlag, monateZwischen, frankenEffekt } from './analysen.js';
  import { waehrungVon, kursId } from './bestand.js';
  import { ladeReihe } from './laden.js';
  import { zahl, vorzeichen, tagKurz } from './format.js';

  let { titel, reihen = {} } = $props();

  const JAHRE = [5, 10, 20];
  let jahre = $state(10);
  let fxGeladen = $state.raw({}); // id → points of a rate that is not on the page (EURCHF=X …), null when it did not come

  const r = $derived(titel?.points?.length > 2 ? rueckschlag(titel.points, jahre) : null);

  // the currency of the title: gold is priced in dollars, the SMI and Swiss titles in francs (no franc effect)
  const quelle = $derived.by(() => {
    if (!titel || titel.id === 'smi') return null;
    if (titel.id === 'gold') return { code: 'USD', points: reihen.gold?.points ?? null };
    const w = waehrungVon(titel.answer?.currency, titel.symbol);
    if (!w || w.code === 'CHF') return null;
    return { code: w.code, points: titel.points ?? null };
  });
  const fxId = $derived(quelle ? kursId(quelle.code) : null);
  const fx = $derived(fxId === 'usdchf' ? (reihen.usdchf?.points ?? null) : fxId ? (fxGeladen[fxId] ?? null) : null);
  $effect(() => {
    const id = fxId;
    if (!id || id === 'usdchf') return;
    untrack(() => {
      if (id in fxGeladen) return;
      ladeReihe(id)
        .then((a) => (fxGeladen = { ...fxGeladen, [id]: a?.points ?? null }))
        .catch(() => (fxGeladen = { ...fxGeladen, [id]: null }));
    });
  });
  const f = $derived(quelle?.points && fx ? frankenEffekt(quelle.points, fx, 12) : null);

  const pct = (v) => `${vorzeichen(v, 1)} %`;
  const tone = (v) => (!v ? '' : v > 0 ? 'up' : 'down');
  function dauer(von, bis) {
    const m = monateZwischen(von, bis);
    if (m < 1) return t('within a month');
    const y = Math.floor(m / 12);
    const rest = m % 12;
    if (!y) return tn(rest, '{n} month', '{n} months');
    const jahrText = tn(y, '{n} year', '{n} years');
    return rest ? t('{y} and {m}', { y: jahrText, m: tn(rest, '{n} month', '{n} months') }) : jahrText;
  }
  // the percentage points the currency gave or took in francs
  const punkte = $derived(f ? f.chf - f.eigen : 0);
</script>

{#if titel && (r || f)}
  <section class="card an" aria-labelledby="an-h" data-analysen>
    <h2 id="an-h">{t('Analyses: {name}', { name: titel.name })}</h2>

    {#if r}
      <div class="an-teil" data-rueckschlag>
        <div class="an-kopf">
          <p class="an-etikett">{t('Biggest setback')}</p>
          <Seg small full={false} label={t('Years to look back')} value={jahre} options={JAHRE.map((n) => ({ key: n, name: t('{n} years', { n }) }))} onchange={(k) => (jahre = k)} />
        </div>
        <p class="an-zahl num down" data-rueckschlag-pct>{pct(r.pct)}</p>
        <p>{t('From the high of {hoch} to the low of {tief}.', { hoch: tagKurz(r.hochTag), tief: tagKurz(r.tiefTag) })}</p>
        <p data-erholung>
          {#if r.zurueckTag}{t('Back at that high on {day}, {dauer} after the low.', { day: tagKurz(r.zurueckTag), dauer: dauer(r.tiefTag, r.zurueckTag) })}
          {:else}{t('Not back at that high since.')}{/if}
        </p>
        <p class="muted small" data-heute-hoch>
          {#if r.jetztPct > -0.05}{t('Today at the highest close since {day}.', { day: tagKurz(r.von) })}
          {:else}{t('Today {p} below the highest close since {day}.', { p: `${zahl(-r.jetztPct, 1)} %`, day: tagKurz(r.von) })}{/if}
        </p>
      </div>
    {/if}

    {#if f}
      <div class="an-teil" data-franken>
        <p class="an-etikett">{t('The franc effect over 12 months')}</p>
        <dl class="an-rech">
          <div><dt>{t('In {cur}', { cur: quelle.code })}</dt><dd class="num {tone(f.eigen)}">{pct(f.eigen)}</dd></div>
          <div><dt>{t('{cur} against the franc', { cur: quelle.code })}</dt><dd class="num {tone(f.waehrung)}">{pct(f.waehrung)}</dd></div>
          <div class="sum"><dt>{t('In francs')}</dt><dd class="num {tone(f.chf)}" data-in-franken>{pct(f.chf)}</dd></div>
        </dl>
        <p class="small" data-franken-satz>
          {#if Math.abs(punkte) < 0.5}{t('The exchange rate changed little: in francs it is about the same.')}
          {:else if punkte < 0}{t('The exchange rate took {p} percentage points away in francs: the {cur} got weaker.', { cur: quelle.code, p: zahl(-punkte, 1) })}
          {:else}{t('The exchange rate added {p} percentage points in francs: the {cur} got stronger.', { cur: quelle.code, p: zahl(punkte, 1) })}{/if}
        </p>
      </div>
    {/if}

    <p class="muted small">{t('The past, not a forecast.')}</p>
  </section>
{/if}

<style>
  .an {
    display: grid;
    gap: var(--sp-3);
    padding: var(--sp-4);
  }
  .an h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .an p {
    margin: 0;
  }
  .an-teil {
    display: grid;
    gap: var(--sp-1);
  }
  .an-teil + .an-teil {
    border-top: 1px solid var(--line);
    padding-top: var(--sp-3);
  }
  .an-kopf {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--sp-2);
  }
  .an-etikett {
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .an-zahl {
    font-size: var(--fs-num);
    font-weight: 700;
    line-height: 1.1;
  }
  .an-rech {
    display: grid;
    gap: var(--sp-1);
    margin: 0;
  }
  .an-rech div {
    display: flex;
    justify-content: space-between;
    gap: var(--sp-3);
  }
  .an-rech dt,
  .an-rech dd {
    margin: 0;
  }
  .an-rech .sum {
    border-top: 1px solid var(--line);
    padding-top: var(--sp-1);
    font-weight: 600;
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
