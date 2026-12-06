<script>
  /**
   * «Ziele im Blick» (Noah 05.12.2026, Thread «Motivierendes Ziel-Dashboard»; «1c 2c 3b 4a 5a 6a 7c 8b»): #/flow/ziele, the tab «Ziele» of Woche. One look over
   * every goal of the app: the sentence («4 von 6 Zielen sind auf Kurs»), the bar, at most three offers «Jetzt etwas Gas», then the goals in order of their time
   * frame (Heute, Diese Woche, Bis zum Termin, Dieses Jahr, Fast geschafft, Nebenbei). Only goals that want something are listed one by one; the quiet ones
   * of the activities sit in one closed line. It only looks: it changes no goal, every row leads to the place where the goal lives. Rules: src/lib/ziele/.
   */
  import { onMount } from 'svelte';
  import VeloHead from '../../lib/bikes/VeloHead.svelte';
  import Empty from '../../lib/ui/Empty.svelte';
  import Cols from '../../lib/ui/Cols.svelte';
  import ZieleKopf from '../../lib/ziele/ZieleKopf.svelte';
  import ZielZeile from '../../lib/ziele/ZielZeile.svelte';
  import AzmNachladen from '../../lib/ziele/AzmNachladen.svelte';
  import ZielFenster from '../../lib/ziele/ZielFenster.svelte';
  import { zieleQuery } from '../../lib/ziele/daten.svelte.js';
  import { nearStars } from '../../lib/ziele/laden.js';
  import { itemsOf } from '../../lib/ziele/quellen.js';
  import { sections, calmCounts } from '../../lib/ziele/modell.js';
  import { muster } from '../../lib/ziele/muster.js';
  import { horizonTitle, calmText, musterText, musterQuelle } from '../../lib/ziele/words.js';
  import { hobbyQuery } from '../../lib/flow/data.svelte.js';
  import { shownLevel } from '../../lib/tag/lage-lokal.js';
  import { localDay } from '../../lib/localday.js';
  import { t } from '../../lib/i18n.svelte.js';
  import '../../lib/ich/ich.css';

  const today = localDay();
  const q = zieleQuery(today);
  // the milestones near the next star: the page reads them (Heute never does)
  const hq = hobbyQuery(today);
  const bundle = $derived($q ?? null);
  const hobby = $derived($hq ?? null);
  const items = $derived(bundle ? itemsOf({ ...bundle, milestones: nearStars(hobby, today) }) : []);
  const parts = $derived(sections(items));
  const patterns = $derived(bundle ? muster({ today, tickDays: bundle.tickDays ?? [], items }) : []);
  // the form of the day: the same answer as «Für heute» (slider and learning applied); none while it is not known
  let level = $state(null);
  onMount(() => {
    let live = true;
    shownLevel(today)
      .then((l) => live && (level = l))
      .catch(() => {});
    return () => (live = false);
  });
  // the goal whose window is open (by id: the data may change while it is open)
  let openId = $state(null);
  const openItem = $derived(openId ? (items.find((i) => i.id === openId) ?? null) : null);
  // the offer to load the year from Fitbit stays on the page once it was shown, so its answer («n Tage sind dazugekommen») is not gone when the data arrives
  const azmPartial = $derived(items.some((i) => i.id === 'year:azm' && i.extra?.partial));
  let azmSeen = $state(false);
  $effect(() => {
    if (azmPartial) azmSeen = true;
  });
  const hasGoals = $derived(items.some((i) => i.count));
</script>

<div class="zp" data-ziele-seite>
  <VeloHead
    crumbs={[{ label: t('Week|tab'), href: '#/week' }]}
    here={t('Goals at a glance|ziele')}
    title={t('Goals at a glance|ziele')}
    sub={t('Where you are on course and where a little gas fits. All of it is an offer, nothing is an order.|ziele')}
  />

  {#if !bundle}
    <p class="hint" data-ziele-laden>{t('Reading your goals …|ziele')}</p>
  {:else}
    {#if hasGoals}
      <ZieleKopf {items} {level} acts={bundle.acts} />
    {:else}
      <Empty
        text={t('No goal with a time frame yet. A goal for the week, the year or a day in the calendar shows up here by itself.|ziele')}
        action={{ label: t('Set a first goal|ziele'), href: '#/flow/sports' }}
      />
    {/if}

    {#each parts as s (s.horizon)}
      <section class="zs" aria-labelledby="zs-{s.horizon}" data-ziele-abschnitt={s.horizon}>
        <h2 id="zs-{s.horizon}">{horizonTitle(s.horizon)}</h2>
        {#if s.shown.length}
          <Cols min={300} tag="ul" gap="var(--sp-3)" rowGap="var(--sp-3)">
            {#each s.shown as i (i.id)}<li><ZielZeile item={i} acts={bundle.acts} onopen={(x) => (openId = x.id)} /></li>{/each}
          </Cols>
        {/if}
        {#if s.calm.length}
          <details class="calm" data-ziele-ruhig={s.horizon}>
            <summary>{calmText(calmCounts(s))}</summary>
            <Cols min={300} tag="ul" gap="var(--sp-3)" rowGap="var(--sp-3)">
              {#each s.calm as i (i.id)}<li><ZielZeile item={i} acts={bundle.acts} onopen={(x) => (openId = x.id)} /></li>{/each}
            </Cols>
          </details>
        {/if}
        {#if s.horizon === 'year' && (azmPartial || azmSeen)}<AzmNachladen />{/if}
      </section>
    {/each}

    {#if patterns.length}
      <section class="zs" aria-labelledby="zs-muster" data-ziele-muster>
        <h2 id="zs-muster">{t('Patterns|ziele')}</h2>
        <p class="hint">{t('Observations from your own days, without a rating.|ziele')}</p>
        <ul class="mu">
          {#each patterns as m (m.id)}
            <li data-muster={m.kind}>
              <p>{musterText(m, bundle.acts)}</p>
              <details><summary>{t('Where does the number come from?|ziele')}</summary><p class="hint">{musterQuelle(m, bundle.acts)}</p></details>
            </li>
          {/each}
        </ul>
      </section>
    {/if}

    {#if openItem}<ZielFenster item={openItem} acts={bundle.acts} onclose={() => (openId = null)} />{/if}

    <p class="end hint">
      {t('Change a goal where it lives: tap its row. New goals: My sports, Challenges, the Wochenplan or the year goals.|ziele')}
      <a href="#/flow/challenges">{t('Challenges|page')}</a>
    </p>
    <p class="end hint">{t('How the whole week went:|ziele')} <a href="#/auswerten/woche" data-ziele-rueckblick>{t('Week in review')}</a></p>
  {/if}
</div>

<style>
  .zp {
    display: grid;
    gap: var(--sp-5);
    min-width: 0;
  }
  .zs {
    display: grid;
    gap: var(--sp-3);
  }
  .zs h2 {
    margin: 0;
    font-size: var(--fs-section);
    font-weight: 700;
  }
  .zs :global(ul) {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .calm summary {
    display: flex;
    align-items: center;
    min-height: var(--tap);
    color: var(--ink-2);
    cursor: pointer;
  }
  .calm[open] summary {
    margin-bottom: var(--sp-3);
  }
  .end {
    margin: 0;
  }
  .mu {
    display: grid;
    gap: var(--sp-3);
  }
  .mu li {
    display: grid;
    gap: var(--sp-1);
    padding: var(--sp-3) var(--sp-4);
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
  }
  .mu p {
    margin: 0;
  }
  .mu summary {
    display: flex;
    align-items: center;
    min-height: var(--tap);
    color: var(--ink-2);
    font-size: var(--fs-small);
    cursor: pointer;
  }
</style>
