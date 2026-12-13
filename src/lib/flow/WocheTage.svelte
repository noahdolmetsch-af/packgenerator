<script>
  /**
   * «Tag für Tag» (Noah «1a» 13.12.2026, Detailgrad «Alles»): the week as a table, one row per day, with the numbers behind the cards: sessions
   * and time, km, Hm, the night after, the resting pulse, the mood. A tap on a day opens its Tagesblatt. Only reading (dayFacts in weektracks.js).
   */
  import { dauerSek } from '../dauer.js';
  import { t, num, locale } from '../i18n.svelte.js';

  /** rows: dayFacts() per day; onday: open the Tagesblatt */
  let { rows = [], today, onday } = $props();
  const label = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', weekday: 'short', day: 'numeric' }).replace('.', '');
  const dash = '–';
  const dur = (m) => dauerSek(Math.round(m) * 60);
</script>

<div class="wt" data-wr-tage>
  <h3>{t('Day by day|tage')}</h3>
  <div class="sc">
    <table>
      <thead>
        <tr>
          <th scope="col">{t('Day|tage')}</th>
          <th scope="col">{t('Sessions')}</th>
          <th scope="col">km</th>
          <th scope="col">{t('Hm')}</th>
          <th scope="col">{t('Sleep|tage')}</th>
          <th scope="col">{t('Resting pulse|spur')}</th>
          <th scope="col">{t('Mood|spur')}</th>
        </tr>
      </thead>
      <tbody>
        {#each rows as r (r.day)}
          <tr class:fut={r.future} class:now={r.day === today} data-tag={r.day}>
            <th scope="row"><button type="button" onclick={() => onday?.(r.day)} data-tag-open={r.day}>{label(r.day)}</button></th>
            <td class="num">{r.min != null ? `${r.sessions.length} · ${dur(r.min)}` : dash}</td>
            <td class="num">{r.km != null ? num(Math.round(r.km * 10) / 10) : dash}</td>
            <td class="num">{r.hm != null ? num(r.hm) : dash}</td>
            <td class="num">{r.sleepAfter != null ? dur(r.sleepAfter) : dash}</td>
            <td class="num">{r.rhr != null ? num(r.rhr) : dash}</td>
            <td class="num">{r.mood != null ? num(r.mood) : dash}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
  <p class="cap">{t('Sleep is the night after the day. A tap on a day opens everything of that day.')}</p>
</div>

<style>
  .wt {
    display: flex;
    flex-direction: column;
    gap: var(--sp-2);
    min-width: 0;
  }
  h3 {
    margin: var(--sp-2) 0 0;
    font-size: var(--fs-card);
  }
  .sc {
    overflow-x: auto;
  }
  table {
    inline-size: 100%;
    border-collapse: collapse;
    font-size: var(--fs-tiny);
  }
  th,
  td {
    padding: 2px 4px;
    text-align: end;
    white-space: nowrap;
    border-bottom: 1px solid var(--line);
  }
  @media (min-width: 700px) {
    table {
      font-size: var(--fs-small);
    }
    th,
    td {
      padding: 2px var(--sp-2);
    }
  }
  thead th {
    color: var(--ink-3);
    font-weight: 500;
  }
  th:first-child,
  td:first-child {
    text-align: start;
  }
  tbody th {
    font-weight: 600;
  }
  tbody th button {
    min-block-size: var(--tap);
    padding: 0;
    border: 0;
    background: none;
    color: var(--ink);
    font: inherit;
    font-weight: 600;
    text-decoration: underline;
    cursor: pointer;
  }
  .now th button {
    color: var(--accent);
  }
  .fut {
    opacity: 0.55;
  }
  .cap {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
