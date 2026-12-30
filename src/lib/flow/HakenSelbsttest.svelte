<script>
  /**
   * «Wöchentlicher Selbsttest» (Noah 29.11.2026, Punkt 4 des Pakets «Haken-Verlauf»): at the end of the card «Haken-Verlauf». Once a week (and with «Check now») the
   * app compares its numbers with the raw ticks (flow/selbsttest.js) and says in words where they differ; it never corrects anything by itself.
   * Since Noah «alle Funde» 29.12.2026 (Fund F7, Frage 4a) the result is ONE quiet line («Selbsttest vom 29. Dez.: alles stimmt. Nochmal prüfen»); the count of numbers is gone.
   * The last result is kept (setting `haken.selbsttest`), so the line stays until the next run. acts, log: the page's; today: the local day.
   */
  import { liveQuery } from 'dexie';
  import { ShieldCheck, TriangleAlert } from '@lucide/svelte';
  import { db } from '../db.js';
  import { readZaehlen } from './zaehlenlese.js';
  import { pending } from './fitbitauto.js';
  import { selbsttest, dueNow } from './selbsttest.js';
  import { actName } from './ui.svelte.js';
  import { dayShort } from './words.js';
  import { normAct } from '../flow.js';
  import { t, tn, num } from '../i18n.svelte.js';

  let { acts = [], log = [], today } = $props();
  const KEY = 'haken.selbsttest';
  const q = liveQuery(async () => {
    const [last, gone, zaehlen] = await Promise.all([db.settings.get(KEY), db.settings.get('flow.goneActs'), readZaehlen(db, today)]);
    return { last: last?.value ?? null, goneIds: (gone?.value ?? []).map((a) => a.id), waiting: pending(zaehlen, today).ask };
  });
  const d = $derived($q);
  const live = $derived(acts.map(normAct));
  const nameOf = (id) => {
    const a = live.find((x) => x.id === id);
    return a ? actName(a) : t('Activity');
  };

  async function run() {
    if (!d) return;
    const result = selbsttest({ log, acts, goneIds: d.goneIds, waiting: d.waiting, today });
    await db.settings.put({ key: KEY, value: JSON.parse(JSON.stringify(result)) });
  }
  // once a week by itself: when the data of the page is there and the last run is a week old (or never was)
  let ran = false;
  $effect(() => {
    if (d && log.length && !ran && dueNow(d.last, today)) {
      ran = true;
      run().catch(() => {});
    }
  });

  const last = $derived(d?.last);
  const lines = $derived(
    (last?.issues ?? []).map((i) => {
      if (i.kind === 'raster') return { key: i.kind + i.actId, text: tn(i.days.length, '«{name}»: {n} day with a tick is missing in the grid ({days}).', '«{name}»: {n} days with a tick are missing in the grid ({days}).', { name: nameOf(i.actId), days: i.days.slice(0, 5).map(dayShort).join(', ') }) };
      if (i.kind === 'pause') return { key: i.kind, text: t('«Rests longest» says {a} days for «{name}», but the last tick is {b} days ago.', { a: num(i.says), name: nameOf(i.actId), b: i.real == null ? '–' : num(i.real) }) };
      if (i.kind === 'doppelt') return { key: i.kind + i.name, text: tn(i.actIds.length, '«{name}» is in your list {n} time.', '«{name}» is in your list {n} times, so the grid shows them in separate rows. Merge them above.', { name: i.name }) };
      if (i.kind === 'verwaist') return { key: i.kind, text: tn(i.n, '{n} tick belongs to an activity that no longer exists.', '{n} ticks belong to an activity that no longer exists.') };
      if (i.kind === 'zukunft') return { key: i.kind, text: tn(i.n, '{n} tick lies in the future.', '{n} ticks lie in the future.') };
      return { key: i.kind, text: '' };
    }),
  );
  const notes = $derived(
    (last?.notes ?? []).map((n) => ({ key: n.kind, text: tn(n.n, '{n} workout of the watch has been waiting for more than a week at «Count?». That is no difference, only a pointer.', '{n} workouts of the watch have been waiting for more than a week at «Count?». That is no difference, only a pointer.'), link: { href: '#/flow', text: t('To Active') } })),
  );
</script>

{#if last}
  <div class="st" data-selbsttest data-st-issues={last.issues.length}>
    <p class="det" data-st-line>
      {#if last.issues.length}
        <TriangleAlert size={16} aria-hidden="true" />
        {tn(last.issues.length, 'Self-test of {day}: {n} difference.', 'Self-test of {day}: {n} differences.', { day: dayShort(last.day) })}
      {:else}
        <ShieldCheck size={16} aria-hidden="true" />
        {t('Self-test of {day}: all agree.', { day: dayShort(last.day) })}
      {/if}
      <button type="button" class="btn btn-link" data-st-run onclick={run}>{t('Check again|st')}</button>
    </p>
    {#if lines.length}
      <ul>
        {#each lines as l (l.key)}<li data-st-issue={l.key}>{l.text}</li>{/each}
      </ul>
    {/if}
    {#each notes as n (n.key)}<p class="det" data-st-note={n.key}>{n.text} <a href={n.link.href}>{n.link.text}</a></p>{/each}
  </div>
{:else if d}
  <p class="det"><button type="button" class="btn btn-link" data-st-run onclick={run}>{t('Check the numbers against your ticks')}</button></p>
{/if}

<style>
  .st {
    display: flex;
    flex-direction: column;
    gap: var(--sp-1);
    border-top: 1px solid var(--line);
    padding-top: var(--sp-2);
  }
  .det {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-1) var(--sp-2);
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
    line-height: 1.45;
  }
  .det :global(svg) {
    flex: none;
    color: var(--accent);
  }
  ul {
    margin: 0;
    padding-left: 1.2em;
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.45;
  }
</style>
