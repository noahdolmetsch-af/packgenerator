<script>
  /**
   * «Vereinfachen» 5 Stufe 1 (Noah 01.12.2026 «Stufe 1 jetzt»): Ich › «Träume, Wunschliste, Ideen» (#/me/ideen).
   * Three words, one overview: every place a dream, a wish or an idea lives in, each row with its origin and a way there.
   * Nothing is stored or moved here (the data stay where they are); the page only reads. Pure part: lib/ideen/uebersicht.js.
   */
  import { watchIdeen } from '../lib/ideen/data.js';
  import { SHOWN, IDEEN_HASH, ideenHref, wordOf } from '../lib/ideen/uebersicht.js';
  import VeloHead from '../lib/bikes/VeloHead.svelte';
  import Empty from '../lib/ui/Empty.svelte';
  import { t } from '../lib/i18n.svelte.js';
  import { ChevronRight } from '@lucide/svelte';
  import '../lib/ich/ich.css';

  let data = $state(null);
  $effect(() => watchIdeen((v) => (data = v)));
  // Vorschlag 3 (Noah «2b» 13.12.2026): one list with a filter; ?zeige=dreams|wishes|ideas comes from «… an einem Ort» on the other places
  let zeige = $state(wordOf(typeof location !== 'undefined' ? location.hash : ''));
  $effect(() => {
    const on = () => (zeige = wordOf(location.hash));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  });
  const total = $derived(data ? data.dreams.n + data.wishes.n + data.ideas.n : 0);

  /** The three words in the order of the page; each word: its title, what it is for, how to add. */
  const WORDS = [
    { key: 'dreams', title: 'Dreams|page', sub: 'Places and tours you long for', add: { label: 'Add a dream', href: '#/trips/dreams' } },
    { key: 'wishes', title: 'Wishlist|put', sub: 'Things for your gear and your bikes you want to get', add: { label: 'Add a wish', href: '#/gear?tab=wishlist' } },
    { key: 'ideas', title: 'Ideas|compass', sub: 'Everything else you want to try one day', add: { label: 'Add an idea', href: '#/me/compass' } },
  ];
  let all = $state({});
</script>

<div class="ich-page wuensche" data-page="wuensche">
  <VeloHead crumbs={[{ label: t('Trips|place'), href: '#/trips' }]} title={t('Dreams, wishlist, ideas')} sub={t('Everything you wish for and think of, in three words')} />
  {#if data}
    <nav class="wu-filter" aria-label={t('Show|wuensche')} data-wuensche-filter={zeige || 'all'}>
      <a href={IDEEN_HASH} aria-current={!zeige ? 'page' : undefined} data-zeige="">{t('All|wuensche')} <span class="num">{total}</span></a>
      {#each WORDS as w (w.key)}<a href={ideenHref(w.key)} aria-current={zeige === w.key ? 'page' : undefined} data-zeige={w.key}>{t(w.title)} <span class="num">{data[w.key].n}</span></a>{/each}
    </nav>
    {#each WORDS.filter((x) => !zeige || x.key === zeige) as w (w.key)}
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
  .wuensche .wu-filter {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
    margin: 0 0 var(--sp-3);
  }
  .wuensche .wu-filter a {
    display: inline-flex;
    align-items: center;
    gap: var(--sp-1);
    min-height: var(--tap);
    padding: 0 var(--sp-3);
    border: 1px solid var(--line);
    border-radius: 999px;
    color: var(--ink-2);
    text-decoration: none;
  }
  /* «gewählt ist gefüllt» (Noah 23.11.2026 «2a») */
  .wuensche .wu-filter a[aria-current='page'] {
    border-color: var(--hi);
    background: var(--hi);
    color: var(--hi-ink);
    font-weight: 700;
  }
  .wuensche .wu-more {
    margin: var(--sp-2) 0 0;
  }
  .wuensche .wu-homes {
    margin-top: var(--sp-2);
  }
</style>
