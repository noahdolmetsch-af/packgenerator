<script>
  /**
   * «Sterne aufräumen» in Danach (Noah 13.12.2026 «1a 2a 3a 4a 5a», idea 4): after the race the app asks which of the starred places were good. «Good» keeps the star and
   * writes a thumb up into «Meine Einkehr-Orte» (orte/meine.js), «Not again» takes the star away and writes a thumb down, «Star off» only takes the star away.
   * Only the stars of this race are shown (the ones whose place is in the list of the race). Nothing is lost: the stars come back with a tap.
   */
  import { ThumbsUp, ThumbsDown, StarOff } from '@lucide/svelte';
  import RaceBox from './RaceBox.svelte';
  import { t } from '../i18n.svelte.js';
  import { db } from '../db.js';
  import { liveQuery } from 'dexie';
  import { localDay } from '../localday.js';
  import { starredAll, removeStars } from '../orte/sterne.js';
  import { starsQuery, updateStars } from '../orte/starstore.js';
  import { MINE_KEY, meineOf, rate } from '../orte/meine.js';

  let { ctx } = $props();
  const starQ = starsQuery();
  const mineQ = liveQuery(async () => (await db.settings.get(MINE_KEY))?.value ?? null);
  const ids = $derived(new Set((ctx.pois ?? []).map((p) => String(p.id))));
  const mine = $derived(meineOf($mineQ));
  const list = $derived(starredAll($starQ ?? null).filter((s) => ids.has(String(s.id))).sort((a, b) => a.name.localeCompare(b.name)));
  const KIND = { sleep: 'Place to sleep', water: 'Water', food: 'Food', shop: 'Shop' };

  async function thumb(s, which) {
    const cur = (await db.settings.get(MINE_KEY))?.value ?? null;
    if (meineOf(cur)[s.id]?.thumb === which) return;
    await db.settings.put({ key: MINE_KEY, value: rate(cur, { id: s.id, name: s.name, kind: s.kind }, { thumb: which }, localDay()) });
  }
  async function good(s) {
    await thumb(s, 'up');
  }
  async function notAgain(s) {
    await thumb(s, 'down');
    await updateStars((cur) => removeStars(cur, [s.id]));
  }
  const off = (s) => updateStars((cur) => removeStars(cur, [s.id]));
</script>

<RaceBox id="after-stars" title={t('Tidy up the stars|stern')} what="Lists the places you starred in this race and asks which were good." why="The good ones stay as your places, the others leave the bike computer next time." from="Your stars (Route book) and «My stops» (Supplies).">
  {#if list.length === 0}
    <p class="rc-empty">{t('No starred places in this race.|stern')}</p>
  {:else}
    <ul class="rc-list" data-after-stars>
      {#each list as s (s.id)}
        <li class="rc-row sa-row" data-after-star={s.id}>
          <div class="rc-row-main">
            <b>{s.name || t(KIND[s.kind] ?? 'Other stop')}</b>
            <small>{t(KIND[s.kind] ?? 'Other stop')}{#if mine[s.id]?.thumb === 'up'}{' · '}{t('You liked it here.|mine')}{:else if mine[s.id]?.thumb === 'down'}{' · '}{t('You would not stop here again.|mine')}{/if}</small>
          </div>
          <div class="sa-acts">
            <button type="button" class="btn sm" onclick={() => good(s)} data-after-good><ThumbsUp size={16} aria-hidden="true" /> {t('Good, keep|stern')}</button>
            <button type="button" class="btn sm" onclick={() => notAgain(s)} data-after-bad><ThumbsDown size={16} aria-hidden="true" /> {t('Not again|mine')}</button>
            <button type="button" class="btn sm" onclick={() => off(s)} data-after-off><StarOff size={16} aria-hidden="true" /> {t('Star off|stern')}</button>
          </div>
        </li>
      {/each}
    </ul>
  {/if}
</RaceBox>

<style>
  .sa-row { flex-wrap: wrap; }
  .sa-acts { display: flex; flex-wrap: wrap; gap: 6px; flex: 1 0 100%; }
</style>
