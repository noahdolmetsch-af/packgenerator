<script>
  /**
   * «Was die App über dich weiss» (Datenfluss, Noah 03.12.2026 «1-5a», Schritt 3), Ich › Was die App weiss (#/me/weiss): what the app has worked
   * out about you from your data, as short lines in three groups. Every line says where it comes from and has «Stimmt» and «Stimmt nicht»
   * (rueckmeldung.js, kept on this device). A line you called wrong moves to «Du hast gesagt, das stimmt nicht» with «Zurücknehmen», so
   * nothing is lost. Only reads and answers: observation, never a cause.
   */
  import { Check, X, Undo2 } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import { GROUPS } from './weiss.js';
  import { createWeiss } from './lernen.svelte.js';
  import WohinAntworten from '../antworten/WohinAntworten.svelte';
  import Empty from '../ui/Empty.svelte';
  import HebelTest from './HebelTest.svelte';
  import { leverLine } from '../erkenntnisse/words.js';
  import { num } from '../i18n.svelte.js';

  // the lines come from the one place `lernen.svelte.js`; the door on Auswerten › Stand reads the same (Noah «1a» 29.12.2026, Idee 3)
  const w = createWeiss({ journal: true });
  const lines = $derived(w.lines);
  const answers = $derived(w.answers);
  const wrong = $derived(w.wrong);
  const groups = $derived(GROUPS.map((g) => ({ ...g, lines: w.listed.filter((l) => l.group === g.key) })).filter((g) => g.lines.length));
  const answer = (id, a) => w.answer(id, a);
</script>

<div class="weiss" data-weiss>
  {#if !lines.length}
    <Empty size="klein" text={t('The app does not know enough about you yet. With about a month of Fitbit days and answers of «Wi gaht\'s?» the first lines appear here.')} action={{ label: t('Answer «Wi gaht\'s?»'), href: '#/me/abfragen' }} />
  {:else}
    {#each groups as g (g.key)}
      <section class="card pad grp" aria-labelledby="wg-{g.key}" data-weiss-group={g.key}>
        <h2 id="wg-{g.key}" class="wh">{t(g.name)}</h2>
        <ul>
          {#each g.lines as l (l.id)}
            <li data-weiss-line={l.id}>
              <p class="tx">{l.text}{#if w.neu.has(l.id)}{' '}<span class="neu" data-weiss-neu>{t('New this week|weiss')}</span>{/if}</p>
              <p class="src">{l.source}</p>
              {#if l.group === 'levers'}
                {@const held = w.holdOf(l.id)}
                {#if held != null && held >= 0}<p class="src" data-weiss-hold={held}>{held >= 90 ? t('Has shown for at least 3 months.') : held >= 60 ? t('Has shown for at least 2 months.') : held >= 30 ? t('Has shown for at least a month.') : t('Shows only since the last weeks.')}</p>{/if}
              {/if}
              <div class="ans" role="group" aria-label={t('Does this fit?')}>
                <button type="button" class="btn sm" class:on={answers[l.id]?.a === 'yes'} aria-pressed={answers[l.id]?.a === 'yes'} onclick={() => answer(l.id, answers[l.id]?.a === 'yes' ? null : 'yes')} data-weiss-yes><Check size={14} aria-hidden="true" /> {t('Fits|weiss')}</button>
                <button type="button" class="btn sm" onclick={() => answer(l.id, 'no')} data-weiss-no><X size={14} aria-hidden="true" /> {t('Does not fit')}</button>
              </div>
              {#if l.group === 'levers' && l.lever}<HebelTest x={l.lever} />{/if}
            </li>
          {/each}
        </ul>
      </section>
    {/each}
    {#if w.gone.length}
      <section class="card pad grp" aria-labelledby="wg-gone" data-weiss-gone>
        <h2 id="wg-gone" class="wh">{t('Seen before, not visible today')}</h2>
        <p class="src">{t('These went with your better days earlier. The days since then no longer show them.')}</p>
        <ul>
          {#each w.gone as g (g.id)}
            <li data-weiss-gone-line={g.id}>
              <p class="tx">{leverLine(t, (x) => num(x), () => '', g.row)}</p>
              <p class="src">{t('Still visible {n} days ago, not today.', { n: g.ago })}</p>
            </li>
          {/each}
        </ul>
      </section>
    {/if}
    {#if wrong.length}
      <section class="card pad grp wrong" aria-labelledby="wg-no" data-weiss-wrong>
        <h2 id="wg-no" class="wh">{t('You said this does not fit')}</h2>
        <ul>
          {#each wrong as l (l.id)}
            <li data-weiss-line={l.id}>
              <p class="tx">{l.text}</p>
              <div class="ans"><button type="button" class="btn sm" onclick={() => answer(l.id, null)} data-weiss-back><Undo2 size={14} aria-hidden="true" /> {t('Take back|weiss')}</button></div>
            </li>
          {/each}
        </ul>
      </section>
    {/if}
  {/if}
  <!-- «Wohin deine Antworten fliessen» (Noah «4a» 08.12.2026): after the lines, never above them -->
  <WohinAntworten />
</div>

<style>
  .weiss {
    display: grid;
    gap: var(--sp-3);
  }
  .grp ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
  }
  .grp li {
    padding: var(--sp-3) 0;
    border-top: 1px solid var(--line);
  }
  .grp li:first-child {
    border-top: 0;
    padding-top: 0;
  }
  .tx {
    margin: 0;
    font-size: var(--fs-body);
    overflow-wrap: break-word;
  }
  .src {
    margin: 2px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .ans {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 8px;
  }
  .btn.on {
    background: var(--accent-soft, var(--surface-2));
  }
  .neu {
    display: inline-block;
    margin-left: 4px;
    padding: 0 8px;
    border-radius: 999px;
    background: var(--accent-soft, var(--surface-2));
    color: var(--ink-2);
    font-size: var(--fs-small);
    white-space: nowrap;
  }
  .wrong .tx {
    color: var(--ink-2);
  }
</style>
