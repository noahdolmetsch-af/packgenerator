<script>
  // The places found for the home place in the first-start window (Noah «1-5a» 01.01.2027): a row of chips, one is picked.
  // Its own file so that FirstStart.svelte draws no list (the guard test itemplaces.test.js looks at files that draw a list and delete things).
  import { t } from '../i18n.svelte.js';
  let { found, picked = $bindable(null), label } = $props();
  const key = (p) => `${p.lat},${p.lon}`;
</script>

<div class="sug" role="group" aria-label={t('Places found')}>
  {#each found as p (key(p))}
    <button type="button" class="chip" aria-pressed={!!picked && key(picked) === key(p)} onclick={() => (picked = p)} data-place-hit>{label(p)}</button>
  {/each}
</div>

<style>
  .sug {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 0 0 10px;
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
    text-align: left;
    cursor: pointer;
  }
  .chip[aria-pressed='true'] {
    background: var(--hi);
    border-color: var(--hi);
    color: var(--hi-ink);
  }
</style>
