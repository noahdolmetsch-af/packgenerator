<script>
  /**
   * «Fakten der Einheit» (Noah 08.12.2026 «Daten 1a 2a 3a 4a»): up to four quiet lines under the numbers of an activity: the rise of the pulse, the recovery,
   * the night before, the cardio fitness. Only the lines that exist; nothing at all otherwise. Observation only, no grade. The numbers come from
   * flow/einheitfakten.js and flow/pulsdiagramm.js; this part only says them.
   * anstieg: { from, to, pct } | null; erholung: { e, rows: [{ k, b, d }] } | null; vorher: { sleepMin, hrv, rhr } | null; fitness: { now, before } | null.
   */
  import { dauer } from '../../dauer.js';
  import { t, num } from '../../i18n.svelte.js';

  let { anstieg = null, erholung = null, vorher = null, fitness = null } = $props();
  const minus = (d) => `${d > 0 ? '+' : '−'}${Math.abs(d)}`;
  const night = $derived(vorher ? [vorher.sleepMin ? t('Sleep {d}', { d: dauer(vorher.sleepMin) }) : '', vorher.hrv ? t('HRV {n}', { n: vorher.hrv }) : '', vorher.rhr ? t('Resting pulse {n}', { n: vorher.rhr }) : ''].filter(Boolean).join(' · ') : '');
</script>

{#if anstieg || erholung || night || fitness}
  <ul class="fk num" data-section="facts">
    {#if anstieg}<li data-fakt="anstieg"><b>{t('Pulse rise')}</b> {t('The pulse rose by {p} % towards the end (Ø {a} → {b})', { p: anstieg.pct, a: anstieg.from, b: anstieg.to })}</li>{/if}
    {#if erholung}<li data-fakt="erholung"><b>{t('Recovery|pulse')}</b> {t('At the end {b}', { b: erholung.e })}{#each erholung.rows as r (r.k)}{' · '}{t('After {k} min {b} ({d})', { k: r.k, b: r.b, d: minus(r.d) })}{/each}</li>{/if}
    {#if night}<li data-fakt="vorher"><b>{t('Night before')}</b> {night}</li>{/if}
    {#if fitness}<li data-fakt="fitness"><b>{t('Cardio fitness')}</b> {num(fitness.now)}{#if fitness.before != null}{' · '}{t('4 weeks before {n}', { n: num(fitness.before) })}{/if}</li>{/if}
  </ul>
{/if}

<style>
  .fk {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 4px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .fk b {
    color: var(--ink);
    font-weight: 600;
    margin-right: 4px;
  }
</style>
