<script>
  /**
   * «Vereinfachen» 5 Stufe 1 (Noah 01.12.2026 «Stufe 1 jetzt»): Ich › «Träume, Wunschliste, Ideen» (#/me/ideen).
   * Three words, one overview: every place a dream, a wish or an idea lives in, each row with its origin and a way there.
   * Nothing is stored or moved here (the data stay where they are); the page only reads. Pure part: lib/ideen/uebersicht.js.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../lib/db.js';
  import { DREAMS_KEY } from '../lib/dreams.js';
  import { COMPASS_KEY } from '../lib/compass.js';
  import { LISTS_KEY } from '../lib/ownlists.js';
  import { overview, SHOWN } from '../lib/ideen/uebersicht.js';
  import VeloHead from '../lib/bikes/VeloHead.svelte';
  import Empty from '../lib/ui/Empty.svelte';
  import { t } from '../lib/i18n.svelte.js';
  import { ChevronRight } from '@lucide/svelte';
  import '../lib/ich/ich.css';

  let data = $state(null);
  $effect(() => {
    const sub = liveQuery(async () => {
      const [dr, co, li, items, longings] = await Promise.all([
        db.settings.get(DREAMS_KEY),
        db.settings.get(COMPASS_KEY),
        db.settings.get(LISTS_KEY),
        db.items.toArray(),
        db.frei.where('kind').equals('longing').toArray(),
      ]);
      return overview({ dreams: dr?.value, compass: co?.value, lists: li?.value, longings, items });
    }).subscribe({ next: (v) => (data = v), error: () => (data = overview()) });
    return () => sub.unsubscribe();
  });

  /** The three words in the order of the page; each word: its title, what it is for, how to add. */
  const WORDS = [
    { key: 'dreams', title: 'Dreams|page', sub: 'Places and tours you long for', add: { label: 'Add a dream', href: '#/trips/dreams' } },
    { key: 'wishes', title: 'Wishlist|put', sub: 'Things for your gear and your bikes you want to get', add: { label: 'Add a wish', href: '#/gear?tab=wishlist' } },
    { key: 'ideas', title: 'Ideas|compass', sub: 'Everything else you want to try one day', add: { label: 'Add an idea', href: '#/me/compass' } },
  ];
  let all = $state({});
</script>

<div class="ich-page wuensche" data-page="wuensche">
  <VeloHead crumbs={[{ label: t('Me|place'), href: '#/me' }]} title={t('Dreams, wishlist, ideas')} sub={t('Everything you wish for and think of, in three words')} />
  {#if data}
    {#each WORDS as w (w.key)}
      {@const d = data[w.key]}
      {@const rows = all[w.key] ? d.rows : d.rows.slice(0, SHOWN)}
      <section class="ich-sec" data-wuensche={w.key} aria-labelledby={`wu-${w.key}`}>
        <div class="ich-h"><div><h2 id={`wu-${w.key}`}>{t(w.title)} <small class="n num">{d.n}</small></h2><p class="ich-hs">{t(w.sub)}</p></div></div>
        {#if d.n}
          <ul class="card ich-list">
            {#each rows as r (r.id)}
              <li>
                <a class="ich-row" href={r.href} data-wuensche-row>
                  <span class="ich-m"><b>{r.text}</b><small>{t(r.from)}</small></span>
                  <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
                </a>
              </li>
            {/each}
          </ul>
          {#if d.n > SHOWN && !all[w.key]}<p class="wu-more"><button type="button" class="btn btn-link" onclick={() => (all = { ...all, [w.key]: true })}>{t('Show all {n}', { n: d.n })}</button></p>{/if}
        {:else}
          <Empty text={t('Whatever you add to «{word}» shows up here, from every place.', { word: t(w.title) })} action={{ label: t(w.add.label), href: w.add.href }} />
        {/if}
        <p class="ich-help wu-homes" data-wuensche-homes={w.key}>{t('Lives in')} {#each d.homes as h, i (h.href)}{i ? ' · ' : ' '}<a href={h.href}>{t(h.label)}</a>{/each}</p>
      </section>
    {/each}
  {/if}
</div>

<style>
  .wuensche .wu-more {
    margin: var(--sp-2) 0 0;
  }
  .wuensche .wu-homes {
    margin-top: var(--sp-2);
  }
</style>
