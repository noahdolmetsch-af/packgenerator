<script>
  /**
   * The sign «Aus deinen Antworten» under «What counts today» (Noah «2a» 08.12.2026): the felt sleep and the battery of today count in the readiness
   * (form.js recoveryParts, from the answers of «Wi gaht's?»); this says so. Only when one of them counted today. r: the readiness of the page.
   */
  import { historyQuery } from '../abdb.js';
  import { t } from '../i18n.svelte.js';
  import AusAntworten from './AusAntworten.svelte';

  let { r = null } = $props();
  const hist = historyQuery();
  const rows = $derived($hist?.rows ?? []);
  const on = $derived((r?.parts ?? []).filter((p) => p.key === 'feltSleep' || p.key === 'energy').map((p) => p.key));
  const qids = $derived([...(on.includes('feltSleep') ? ['erholung.schlaf'] : []), ...(on.includes('energy') ? ['erholung.akku'] : [])]);
</script>

{#if qids.length}
  <AusAntworten {rows} {qids} title={t('Your answers in the readiness')} how={t('Your answers of today about sleep and battery count in the readiness next to the values of the watch: a 6 is neutral, above it helps, below it holds back.')} />
{/if}
