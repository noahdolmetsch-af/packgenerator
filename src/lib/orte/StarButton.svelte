<script>
  /**
   * «Stern am Ort» (Noah 13.12.2026 «1a 2a 3a 4a 5a»): the star on a place. A tap stars it (it goes to the bike computer), a second tap takes it back.
   * `tall` = a full tap height (var(--tap)) for rows of that height; `edit` = false shows only the star; the kind of star and the note come with <StarEdit>. The phone and the facts are kept in the star (orte/sterne.js).
   * place: { id, name, kind, sub, lat, lon, phone }; `value` = the stored value (the page reads it once with starsQuery and gives it to every row).
   */
  import { Star } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import { isStarred, toggleStar } from './sterne.js';
  import { updateStars } from './starstore.js';

  let { place, value = null, tall = false } = $props();
  const on = $derived(isStarred(value, place));
  const tap = () => updateStars((cur) => toggleStar(cur, place, { day: localDay() }));
</script>

<button type="button" class="ost" class:tall class:on aria-pressed={on} aria-label={on ? t('Take the star from {name}|stern', { name: place.name || '' }) : t('Star {name} for the bike computer|stern', { name: place.name || '' })} data-star={place.id} onclick={tap}>
  <Star size={20} aria-hidden="true" fill={on ? 'currentColor' : 'none'} />
</button>

<style>
  .ost { display: inline-grid; place-items: center; flex: none; width: var(--tap-sq); height: var(--tap-sq); border: 0; border-radius: var(--r-pill); background: transparent; color: var(--ink-2); cursor: pointer; }
  /* a list row of full tap height (the supplies card of a tour) */
  .ost.tall { width: var(--tap); height: var(--tap); }
  .ost.on { color: var(--accent); background: var(--accent-soft); }
</style>
