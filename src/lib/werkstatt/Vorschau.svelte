<script>
  /**
   * «Was kommt als Nächstes und was kostet es» (Noah «1 a b c» 01.01.2027, Idee b): under the order for the bike shop one closed line with
   * what falls due soon on the bikes and about what it costs, from the own receipts (werkstatt/vorschau.js). A row opens the care page of
   * the bike. Without anything coming up the line is not there (the order above already says when nothing is due).
   */
  import { liveQuery } from 'dexie';
  import { ChevronRight } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, tn, locale } from '../i18n.svelte.js';
  import { chfText } from '../money.js';
  import { bikesHash } from '../bikes.js';
  import { localDay } from '../localday.js';
  import KlappZeile from '../ui/KlappZeile.svelte';
  import { nextUp } from './vorschau.js';

  let { bikes = [], visits = [], pick = null } = $props();
  const kmQ = liveQuery(() => db.kmBook.toArray());
  const all = $derived(nextUp(bikes, visits, $kmQ ?? [], localDay()));
  const list = $derived(all.list.filter((x) => !pick || x.bike.id === pick));
  const count = $derived(list.reduce((n, x) => n + x.rows.length, 0));
  const total = $derived(list.reduce((s, x) => s + x.total, 0));
  const unknown = $derived(list.reduce((n, x) => n + x.unknown, 0));
  const day = (d) => new Date(`${d}T12:00:00`).toLocaleDateString(locale(), { month: 'short', year: 'numeric' });
  const price = (r) => (r.chf != null ? t('about {chf}, last {date}', { chf: chfText(r.chf), date: day(r.from.date) }) : t('no price yet'));
</script>

{#if count}
  <details class="card nxt" data-shop-next>
    <KlappZeile data-shop-next-sum>{t('Coming up')} <small class="num">{count}</small>{#if total}<span class="sum">{t('about {chf}', { chf: chfText(total) })}</span>{/if}</KlappZeile>
    {#each list as x (x.bike.id)}
      <div class="grp">
        {#if !pick && all.list.length > 1}<h3 class="bk">{x.bike.name}</h3>{/if}
        <ul class="nrows">
          {#each x.rows as r (r.key)}
            <li>
              <a class="lrow" href={bikesHash({ tab: 'care', bike: x.bike.id })} data-next-row={r.key}>
                <span class="m"><span class="t">{r.name}</span><span class="s">{r.next}</span><span class="s p">{price(r)}</span></span>
                <ChevronRight class="chev" size={20} aria-hidden="true" />
              </a>
            </li>
          {/each}
        </ul>
      </div>
    {/each}
    <p class="quiet note">{unknown ? t('{n} of them without a price from your receipts yet.', { n: unknown }) : t('The prices are what the shop charged you last time, not an offer.')}</p>
  </details>
{/if}

<style>
  .nxt {
    margin: 0 0 24px;
  }
  .sum {
    margin-left: 8px;
    color: var(--ink-3);
    font-size: var(--fs-small);
    font-weight: 400;
  }
  .grp {
    padding: 0 16px;
  }
  .bk {
    margin: 10px 0 0;
    font: 600 var(--fs-small) / 1.3 var(--font-body);
    color: var(--ink-3);
  }
  .nrows {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .nrows > li + li {
    border-top: 1px solid var(--line);
  }
  .nrows .lrow {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    padding: 8px 0;
    color: inherit;
    text-decoration: none;
  }
  .nrows .m {
    flex: 1;
    min-width: 0;
  }
  .nrows .t,
  .nrows .s {
    display: block;
  }
  .nrows .s {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .nrows .p {
    color: var(--ink);
  }
  .note {
    margin: 8px 16px 12px;
  }
</style>
