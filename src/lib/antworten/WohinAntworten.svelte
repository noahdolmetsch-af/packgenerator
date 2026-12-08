<script>
  /**
   * «Wohin deine Antworten fliessen» (Noah «4a» 08.12.2026, Paket «Antworten überall nutzen»): on «Was die App über dich weiss», for every question of
   * «Wi gaht's?» how often you answered in the last 90 days and where the answers are used (nutzung.js). Three groups: used, too few days for a
   * pattern, not used anywhere yet. A question that nothing reads can be changed in «Deine Abfragen». Observation only: nothing is changed here.
   */
  import { historyQuery } from '../abdb.js';
  import { t, tn, num } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import { qText } from '../abfragen/words.js';
  import { SHORT } from '../abfragen/kern.js';
  import { useRows, PLACES, MIN_USE, USE_DAYS } from './nutzung.js';

  const today = localDay();
  const hist = historyQuery();
  const rows = $derived($hist?.rows ?? []);
  const list = $derived(useRows(rows, $hist?.cfg ?? null, today));
  const groups = $derived([
    { key: 'used', title: t('Used|antw'), items: list.filter((x) => x.state === 'used') },
    { key: 'few', title: t('Needs more days'), items: list.filter((x) => x.state === 'few') },
    { key: 'none', title: t('Not used anywhere yet'), items: list.filter((x) => x.state === 'none') },
  ].filter((g) => g.items.length));
  const total = $derived(list.reduce((s, x) => s + x.total, 0));
  /** The short name of the four core questions, else the question as asked. */
  const nameOf = (x) => (SHORT[x.id] ? t(SHORT[x.id]) : qText(x.q));
  /** «72 Tage · Form und Erholung · Wochenblick»: the days, then the places. */
  const meta = (x) => [tn(x.days, '{n} day', '{n} days'), ...x.places.map((k) => t(PLACES[k].name))].join(' · ');
</script>

{#if list.length}
  <section class="card pad wohin" aria-labelledby="wohin-h" data-weiss-wohin>
    <h2 id="wohin-h" class="wh">{t('Where your answers go')}</h2>
    <p class="intro" data-wohin-intro>{total > 0 ? tn(total, 'In the last {d} days you gave {n} answer. This is where they are used.', 'In the last {d} days you gave {n} answers. This is where they are used.', { d: USE_DAYS }) : t('You have not answered in the last {d} days. This is where your answers will be used.', { d: USE_DAYS })}</p>
    {#each groups as g, i (g.key)}
      <details class="grp" open={i === 0} data-wohin-group={g.key}>
        <summary><span>{g.title}</span><b class="num">{num(g.items.length)}</b></summary>
        <ul>
          {#each g.items as x (x.id)}
            <li data-wohin-q={x.id}>
              <span class="q">{nameOf(x)}</span>
              <span class="m">{meta(x)}</span>
              {#if x.state === 'few'}<span class="m">{t('A pattern needs about {n} days.', { n: MIN_USE })}</span>{/if}
              {#if x.state === 'none'}<span class="m">{t('Only kept in your history so far.')}</span>{/if}
            </li>
          {/each}
        </ul>
      </details>
    {/each}
    <a class="btn more" href="#/me/abfragen" data-wohin-aendern>{t('Change the questions')}</a>
  </section>
{/if}

<style>
  .wohin {
    display: grid;
    gap: var(--sp-3);
  }
  .intro {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .grp summary {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    min-height: var(--tap);
    cursor: pointer;
    font-weight: 600;
  }
  .grp ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
  }
  .grp li {
    display: grid;
    gap: 2px;
    padding: var(--sp-2) 0;
    border-top: 1px solid var(--line);
  }
  .q {
    overflow-wrap: break-word;
  }
  .m {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .more {
    justify-self: start;
  }
</style>
