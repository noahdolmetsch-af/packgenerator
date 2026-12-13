<script>
  /**
   * «Auf den Edge» in the Routenbuch (Noah 13.12.2026 «1a 2a 3a 4a 5a»): the starred places as waypoints for the bike computer, with a look at the list before it goes
   * (how many, of which kind of star, how many with a phone), and «Before a gap»: the last stop before a long stretch without food or water, one tap to star it.
   * The stars are the shared ones (orte/sterne.js); nothing is sent anywhere, the file is saved on the device.
   */
  import { Download, Star } from '@lucide/svelte';
  import RaceBox from './RaceBox.svelte';
  import { t, num } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import { saveGpx } from '../gpxout.js';
  import { comfortList } from './routenbuch-lib.js';
  import { updateStars } from '../orte/starstore.js';
  import { addStars, toggleStar, exportOf, starsGpx, starCount, gapSuggestions, bedsWithoutPhone, TIER_MARK } from '../orte/sterne.js';

  let { ctx, value = null, food = [], water = [], total = 0 } = $props();
  const name = $derived(ctx.trip?.name || t('Route book'));
  const labels = $derived({ must: t('Must|stern'), tired: t('When I am too tired|stern'), maybe: t('Maybe|stern') });
  const out = $derived(exportOf(value, { labels }));
  const gaps = $derived(gapSuggestions({ food, water }, total, value, 40));
  const comfort = $derived(comfortList(ctx.pois ?? []));
  const noPhone = $derived(bedsWithoutPhone(value));
  let msg = $state('');

  const starAll = (list, tier) => updateStars((cur) => addStars(cur, list, { tier, day: localDay() }));
  const starOne = (p) => updateStars((cur) => toggleStar(cur, p, { day: localDay() }));
  async function save() {
    const r = await saveGpx(starsGpx(value, { name: `${name} ${t('Stars|stern')}`, labels }), `${name} ${t('Stars|stern')}`);
    if (r === 'cancelled') return;
    msg = r === 'shared' ? t('Shared.') : t('Saved. On the Garmin: copy it with Garmin Express or the Connect app; on the Wahoo: import it in the app.');
  }
  const groupName = (g) => (g === 'food' ? t('food|stern') : t('water|stern'));
</script>

<RaceBox id="rb-edge" title={t('To the bike computer|stern')} what="Sends the places you starred to the bike computer as waypoints." why="On the Edge you see your food, water and beds on the map, without the phone." from="The stars you set in this book and elsewhere in the app; they stay on this device and are saved in the backup.">
  {#if starCount(value) === 0}
    <p class="rc-empty">{t('No star yet. Tap the star at a place above, then it goes to the bike computer.|stern')}</p>
  {:else}
    <p class="rc-text" data-edge-count>{t('{n} waypoints: {a} must, {b} when I am too tired, {c} maybe.|stern', { n: num(out.count), a: num(out.byTier.must), b: num(out.byTier.tired), c: num(out.byTier.maybe) })} {t('{p} with a phone, {m} with a note.|stern', { p: num(out.withPhone), m: num(out.withNote) })}</p>
    <p class="rc-note">{t('On the device the name starts with {a} for must, {b} for when I am too tired, {c} for maybe.|stern', { a: TIER_MARK.must, b: TIER_MARK.tired, c: TIER_MARK.maybe })}</p>
    {#if out.cut > 0}<p class="rc-warn" data-edge-cut>{t('The device takes {max} waypoints. {n} stay out, the «maybe» ones first.|stern', { max: 250, n: num(out.cut) })}</p>{/if}
    {#if noPhone.length}<p class="rc-warn" data-edge-nophone>{t('{n} starred beds have no phone number. Add one in the note.|stern', { n: num(noPhone.length) })}</p>{/if}
  {/if}
  <div class="rc-acts">
    <button type="button" class="btn hi" onclick={save} disabled={out.count === 0} data-edge-save><Download size={20} aria-hidden="true" /> {t('Save waypoints ({n})|stern', { n: num(out.stops.length) })}</button>
    {#if comfort.length}<button type="button" class="btn" onclick={() => starAll(comfort, 'tired')} data-edge-comfort><Star size={20} aria-hidden="true" /> {t('Star all comfort hotels ({n})|stern', { n: num(comfort.length) })}</button>{/if}
  </div>
  {#if msg}<p class="rc-note" role="status">{msg}</p>{/if}
</RaceBox>

{#if gaps.length}
  <RaceBox id="rb-gaps" title={t('Before a gap|stern')} what="Shows the last stop before a long stretch without food or water." why="There you take supplies; a star puts the place on the bike computer." from="The same places; a stretch counts from 40 km.">
    <ul class="rc-list" data-edge-gaps>
      {#each gaps as g (g.group + g.place.id)}
        <li class="rc-row">
          <div class="rc-row-main">
            <b>{g.place.name || groupName(g.group)}</b>
            <small>{t('km {km}: then {d} km without {what}|stern', { km: num(Math.round(g.place.km)), d: num(g.gapKm), what: groupName(g.group) })}</small>
          </div>
          <button type="button" class="btn sm" onclick={() => starOne(g.place)} data-edge-gap-star={g.place.id}><Star size={16} aria-hidden="true" /> {t('Star|stern')}</button>
        </li>
      {/each}
    </ul>
  </RaceBox>
{/if}
