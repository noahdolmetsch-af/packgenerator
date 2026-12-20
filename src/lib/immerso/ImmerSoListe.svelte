<script>
  /**
   * «Immer so?» (Probe 5 von «Mutiger bedienen», Noah «1-5a» 19.12.2026, docs/decisions/immerso.md): the list «Always like this» on
   * «What the app learned» (#/gelernt). Every rule you made with «Ja» stands here with its day; the one menu of the app (⋯) has «Löschen»:
   * the rule goes and the thing goes back to how it was (lib/immerso/apply.js forgetRule, with Undo). Behind the switch «Immer so?».
   */
  import { liveQuery } from 'dexie';
  import { Repeat } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t } from '../i18n.svelte.js';
  import { BAG } from '../gear.js';
  import { ROW_KINDS } from '../home/rows.js';
  import { shortDate } from '../dayride.js';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import { IMMER_KEY, immerOf } from './zaehlen.js';
  import { forgetRule } from './apply.js';

  const cfgQ = liveQuery(() => db.settings.get(IMMER_KEY));
  const rules = $derived(immerOf($cfgQ?.value).rules.toSorted((a, b) => String(b.at).localeCompare(String(a.at))));

  const bag = (key) => (BAG[key] ? t(BAG[key]) : key);
  function textOf(r) {
    if (r.kind === 'bag') return t('{item}: {bag}|immerso', { item: r.name, bag: bag(r.slot) });
    if (r.kind === 'care') return t('{care} on the {bike} every {km} km', { care: t(r.careName), bike: r.bikeName, km: r.everyKm });
    return t('«{row}» stays away from «Up now»', { row: t(ROW_KINDS.find((k) => k.kind === r.rowKind)?.name ?? r.rowKind) });
  }
  // «Löschen»: the rule goes, the thing goes back to how it was, with Undo for 8 seconds
  async function remove(r) {
    const undo = await forgetRule($state.snapshot(r));
    offerDone(t('Forgotten. It is back as it was.'), undo);
  }
</script>

<section class="rv-sec immerso" aria-labelledby="is-h" data-immerso-liste>
  <h2 id="is-h">{t('Always like this?')}</h2>
  {#if rules.length}
    <ul class="rv-box">
      {#each rules as r (r.id)}
        <li class="rv-row" data-immerso-rule={r.kind}>
          <span class="rv-ic" aria-hidden="true"><Repeat size={16} /></span>
          <span class="rv-m"><span class="rv-t">{textOf(r)}</span><span class="rv-s">{t('Since {day}, after your «Yes»', { day: shortDate(r.at) })}</span></span>
          <ItemMenu name={textOf(r)} verbs={{ remove: () => remove(r) }} />
        </li>
      {/each}
    </ul>
    <p class="rv-sub">{t('Delete a rule and the thing goes back to how it was.')}</p>
  {:else}
    <p class="rv-sub quiet">{t('No rule yet. When you do the same thing three times, Today asks once «Always like this?».')}</p>
  {/if}
</section>

<style>
  .immerso h2 {
    margin: 0 0 10px;
    font: 600 var(--fs-sub) / 1.3 var(--font-body);
  }
  .immerso .rv-row {
    align-items: center;
  }
</style>
