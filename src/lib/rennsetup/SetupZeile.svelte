<script>
  /**
   * «Setup für mein Rennen» (Noah «3a» 01.01.2027, Paket 2): one quiet line on the page of a race for each setup you tied to it on
   * «Rennsetups»: «Setup «x»: you have 9 of 12 parts, 3 are missing» with the way to the setup. No setup tied: nothing at all (no empty block).
   * ctx: the race page's context (ctx.trip.id). Reads `rennen.js`.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { setupsOfRace, setupStand } from './rennen.js';
  import { t, tn } from '../i18n.svelte.js';

  let { ctx } = $props();
  const linksQ = liveQuery(() => db.settings.get('rigLinks'));
  const itemsQ = liveQuery(() => db.items.toArray());
  const rows = $derived(setupsOfRace($linksQ?.value, ctx.trip.id).map((l) => setupStand(l, $itemsQ ?? [])));
</script>

{#each rows as r (r.link.id)}
  <p class="rz" data-race-setup={r.link.id}>
    {t('Setup «{name}»', { name: r.link.title })}: {r.missing ? `${t('you have {have} of {n} parts', { have: r.have, n: r.n })}, ${tn(r.missing, '{n} is missing', '{n} are missing')}.` : `${t('you have all {n} parts', { n: r.n })}.`}
    <a href="#/rennsetups?open={r.link.id}">{t('See the setup')}</a>
  </p>
{/each}

<style>
  .rz {
    margin: 0;
    color: var(--ink-2);
    overflow-wrap: break-word;
  }
</style>
