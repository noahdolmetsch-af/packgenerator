<script>
  /**
   * «Gipfelbuch im Jahresrückblick» (Noah «alles umsetzen» 01.01.2027, Idee c): the block of the summit book for the year review
   * («Mein Jahr 2026»). The year review takes it in and calculates nothing itself: `<GipfelJahr year={2026} />`. It loads the book,
   * the weather of the visits and the rides on its own; every number comes from gipfelJahr() in src/lib/gipfeljahr.js.
   * Without a visit in that year it says so in one line and links to the book. It has its own title and the link, so the page
   * around it needs no heading for it.
   */
  import { liveQuery } from 'dexie';
  import { Mountain } from '@lucide/svelte';
  import Empty from '../ui/Empty.svelte';
  import { db } from '../db.js';
  import { GB_KEY, bookOf, clock } from '../gipfelbuch.js';
  import { WX_KEY, wxMapOf } from '../gipfelwetter.js';
  import { gipfelJahr } from '../gipfeljahr.js';
  import { t, tn, num, locale } from '../i18n.svelte.js';

  let { year = new Date().getFullYear() } = $props();

  const q = liveQuery(async () => {
    const [row, wx, acts] = await Promise.all([db.settings.get(GB_KEY), db.settings.get(WX_KEY), db.activities.toArray()]);
    return { book: bookOf(row?.value), wx: wxMapOf(wx?.value), acts };
  });
  const data = $derived($q);
  const r = $derived(data ? gipfelJahr(data.book, year, data.wx, { acts: data.acts }) : null);

  const NB = '\u00a0';
  const dayShort = (day) => (day ? new Date(`${day}T12:00:00Z`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', timeZone: 'UTC' }) : '');
  const monthName = (m) => new Date(Date.UTC(2000, m - 1, 15)).toLocaleDateString(locale(), { month: 'long', timeZone: 'UTC' });
  const deg = (v) => `${num(v)}${NB}°C`;
  const place = (id) => `#/flow/gipfelbuch/${encodeURIComponent(id)}`;
</script>

{#if data}
  <section class="card gj" aria-labelledby="gj-h" data-gipfeljahr>
    <h2 id="gj-h"><Mountain size={20} aria-hidden="true" /> {t('Summit book {year}', { year })}</h2>
    {#if !r}
      <div data-gj-none><Empty size="klein" text={t('The summit book has no visit in {year} yet.', { year })} action={{ label: t('Open the summit book'), href: '#/flow/gipfelbuch' }} /></div>
    {:else}
      <dl>
        <div data-gj-visits><dt>{t('Visits')}</dt><dd>{tn(r.visits, '{n} visit', '{n} visits')} · {tn(r.places, '{n} place', '{n} places')}</dd></div>
        <div data-gj-fresh><dt>{t('New places')}</dt><dd class="num">{r.fresh}</dd></div>
        {#if r.top}<div data-gj-top><dt>{t('Highest point')}</dt><dd><a href={place(r.top.placeId)}>{r.top.name}</a> · <span class="num">{num(r.top.ele)}{NB}m</span></dd></div>{/if}
        {#if r.hm > 0}<div data-gj-hm><dt>{t('Metres climbed')}</dt><dd class="num">{num(r.hm)}{NB}Hm</dd></div>{/if}
        {#if r.warmest}<div data-gj-warm><dt>{t('Warmest day')}</dt><dd><span class="num">{deg(r.warmest.t)}</span> · <a href={place(r.warmest.placeId)}>{r.warmest.name}</a> · {dayShort(r.warmest.day)}</dd></div>{/if}
        {#if r.coldest}<div data-gj-cold><dt>{t('Coldest day')}</dt><dd><span class="num">{deg(r.coldest.t)}</span> · <a href={place(r.coldest.placeId)}>{r.coldest.name}</a> · {dayShort(r.coldest.day)}</dd></div>{/if}
        {#if r.faster}<div data-gj-faster><dt>{t('Faster than before')}</dt><dd>{t('{n} of {of} places', { n: r.faster.n, of: r.faster.of })}{#each r.faster.list as f (f.placeId)}{' · '}<a href={place(f.placeId)}>{f.name}</a>{' '}<span class="num">{t('{d} faster', { d: clock(f.gain) })}</span>{/each}</dd></div>{/if}
        {#if r.month}<div data-gj-month><dt>{t('Favourite month')}</dt><dd>{monthName(r.month.m)} · {tn(r.month.n, '{n} visit', '{n} visits')}</dd></div>{/if}
      </dl>
    {/if}
    {#if r}<p class="more"><a href="#/flow/gipfelbuch">{t('Open the summit book')}</a></p>{/if}
  </section>
{/if}

<style>
  .gj {
    padding: var(--sp-4);
  }
  .gj h2 {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    margin: 0 0 var(--sp-3);
    font-size: var(--fs-card);
    font-weight: 600;
  }
  .gj h2 :global(svg) {
    flex: none;
    color: var(--accent);
  }
  dl {
    display: grid;
    gap: var(--sp-2);
    margin: 0;
  }
  dl > div {
    display: grid;
    grid-template-columns: minmax(7.5rem, 30%) 1fr;
    gap: var(--sp-3);
    align-items: baseline;
  }
  dt {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  dd {
    margin: 0;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .more {
    margin: var(--sp-3) 0 0;
    font-size: var(--fs-small);
  }
</style>
