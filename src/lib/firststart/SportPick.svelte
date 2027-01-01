<script>
  // «Welche Sportart zuerst?» (Noah «1a» 01.01.2027, Paket 3): a row of chips under «Wofür kommst du?», none picked at first, all optional.
  // The first pick is the area the first new trip opens with (Starte hier). Its own file so that FirstStart.svelte draws no list (itemplaces.test.js).
  import { t } from '../i18n.svelte.js';
  import { DOMAIN } from '../domains.js';
  import { FIRST_SPORTS } from '../firststart.js';
  let { picked = $bindable([]) } = $props();
  const nameOf = (k) => t(DOMAIN[k]?.sportName ?? DOMAIN[k]?.name ?? k);
  const flip = (k) => (picked = picked.includes(k) ? picked.filter((x) => x !== k) : [...picked, k]);
</script>

<div class="sp" role="group" aria-labelledby="fs-sport" data-sport-pick>
  <b id="fs-sport">{t('Which sport first? You can also pick none.')}</b>
  <div class="row">
    {#each FIRST_SPORTS as k (k)}
      <button type="button" class="chip" aria-pressed={picked.includes(k)} onclick={() => flip(k)} data-sport={k}>{nameOf(k)}</button>
    {/each}
  </div>
</div>

<style>
  .sp {
    margin: 0 0 14px;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 6px;
  }
  .chip {
    border: 1px solid var(--line-strong);
    border-radius: 999px;
    padding: 6px 12px;
    min-height: var(--tap);
    background: none;
    font: inherit;
    font-size: var(--fs-small);
    color: var(--ink);
    cursor: pointer;
  }
  .chip[aria-pressed='true'] {
    background: var(--hi);
    border-color: var(--hi);
    color: var(--hi-ink);
  }
</style>
