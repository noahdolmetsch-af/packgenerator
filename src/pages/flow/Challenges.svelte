<script>
  /**
   * «Challenges» (Noah 21.11.2026 «4a», Entwurf freigegeben 22.11.2026): #/flow/challenges, in Meilensteine. One page for
   * every challenge with a daily goal:
   *   «Running now»  Draussen (60 minutes outdoors, counts Strava by itself) and your own daily goals, each as a card with
   *                  «Tick off» (the goal of today is reached) and, under «More», smaller or larger amounts;
   *   «New challenge»  name, unit (minutes, a count, steps), goal per day, first and last day;
   *   «Ideas»        a few to take over, only ideas, nothing starts by itself;
   *   «Over»         ended ones with their days reached, to start again or delete (with Undo).
   * On top: every 10 days the card «Time for a look» (AskCard.svelte): a new challenge, a milestone or a crazy idea.
   * The older «do X n times until a day» challenges (src/lib/challenge.js) keep living on Meilensteine.
   */
  import { Plus, Lightbulb, Sprout } from '@lucide/svelte';
  import { liveQuery } from 'dexie';
  import { db } from '../../lib/db.js';
  import { OUTDOOR_KEY, outdoorOf } from '../../lib/outdoor.js';
  import { yearReady } from '../../lib/outdoor-year.js';
  import PageHead from '../../lib/ui/PageHead.svelte';
  import Crumb from '../../lib/flow/kit/Crumb.svelte';
  import OutdoorCard from '../../lib/home/OutdoorCard.svelte';
  import AskCard from '../../lib/challenges/AskCard.svelte';
  import ZielCard from '../../lib/challenges/ZielCard.svelte';
  import ZielSheet from '../../lib/challenges/ZielSheet.svelte';
  import SatzCard from '../../lib/challenges/SatzCard.svelte';
  import WocheCard from '../../lib/challenges/WocheCard.svelte';
  import { zieleQuery, saveOne, stopOne, removeWithUndo } from '../../lib/challenges/zieldb.js';
  import { running, standing, SUGGESTIONS } from '../../lib/tagesziel.js';
  import { localDay } from '../../lib/localday.js';
  import { t, tn, locale } from '../../lib/i18n.svelte.js';

  const today = localDay();
  const q = zieleQuery();
  const list = $derived($q ?? []);
  const now = $derived(running(list, today));
  const over = $derived(list.filter((c) => !now.includes(c)));
  const ideas = $derived(SUGGESTIONS.filter((s) => !list.some((c) => c.name === t(s.name))));

  // «Dein Draussen-Jahr» stays findable after «Close» (Noah «5.1» 06.12.2026): the look back at the challenge Outdoors that is over
  const oq = liveQuery(() => db.settings.get(OUTDOOR_KEY));
  const outdoorOver = $derived.by(() => {
    const r = outdoorOf($oq?.value);
    return r?.from && (r.closed || r.stopped) && yearReady(r, today) ? r : null;
  });
  // nothing runs (no own challenge, no Draussen): «Running now» stays away and the card «New challenge» says so in its first line (Fund F-17)
  const outdoorLive = $derived.by(() => {
    const r = outdoorOf($oq?.value);
    return !!(r?.from && !r.closed && !r.stopped);
  });
  const nothing = $derived(!now.length && !outdoorLive);
  const dayText = (x) => new Date(`${x}T12:00:00Z`).toLocaleDateString(locale(), { day: 'numeric', month: 'long', timeZone: 'UTC' });
  let YearC = $state(null);
  let yearOpen = $state(false);
  async function openYear() {
    YearC ??= (await import('../../lib/home/OutdoorYear.svelte')).default;
    yearOpen = true;
  }

  let open = $state(false);
  let edit = $state(null);
  let preset = $state(null);
  const start = (c = null, p = null) => ((edit = c), (preset = p), (open = true));
  const again = (c) => start(null, { name: c.name, unit: c.unit, word: c.word, goal: c.goal, days: standing(c, today)?.total });
  const reached = (c) => {
    const s = standing(c, today);
    return t('{n} of {total} days reached', { n: s.doneN, total: s.total });
  };
</script>

<div class="ch" data-challenges-page>
  <header class="ph">
    <Crumb path={[{ href: '#/flow/milestones', label: t('Milestones') }]} here={t('Challenges|page')} />
    <PageHead title={t('Challenges|page')} text={t('Goals per day that you set yourself: minutes, a count or steps. Every day that reaches the goal counts. All of it is changeable.')} />
  </header>

  <AskCard {today} onchallenge={() => start()} />

  {#if !nothing}
    <section class="blk" aria-labelledby="ch-now">
      <h2 id="ch-now" class="sh">{t('Running now')}</h2>
      <OutdoorCard {today} noOffer />
      {#each now as c (c.id)}<ZielCard {c} {today} onput={saveOne} onedit={() => start(c)} />{/each}
    </section>
  {/if}

  <!-- ONE card with the ways to start (Noah «jetzt» 11.12.2026, Fund F-17): the window, one sentence, and the quiet offer of Draussen -->
  <SatzCard {today} title={t('New challenge')}>
    {#snippet before()}
      <div class="newc" data-ziel-new-row>
        {#if nothing}<p data-challenges-empty>{t('Nothing is running. Start one, for example stretching for 10 minutes, 8000 steps or 8 glasses of water.')}</p>
        {:else}<p>{t('For example stretching for 10 minutes, 8000 steps or 8 glasses of water.')}</p>{/if}
        <button type="button" class="btn hi" onclick={() => start()} data-ziel-new><Plus size={16} aria-hidden="true" />{t('New challenge')}</button>
      </div>
    {/snippet}
    {#snippet after()}
      <div class="way"><OutdoorCard {today} offerOnly /></div>
    {/snippet}
  </SatzCard>

  <WocheCard {today} />

  {#if ideas.length}
    <section class="blk" aria-labelledby="ch-ideas">
      <h2 id="ch-ideas" class="sh"><Lightbulb size={16} aria-hidden="true" />{t('Ideas')}</h2>
      <p class="quiet">{t('Only ideas. You see the window first and can change everything.')}</p>
      {#each ideas as s (s.name)}
        <div class="cc row" data-ziel-idea>
          <span class="nm">{t(s.name)}</span>
          <button type="button" class="btn sm" onclick={() => start(null, s)}>{t('Take over')}</button>
        </div>
      {/each}
    </section>
  {/if}

  {#if over.length || outdoorOver}
    <section class="blk" aria-labelledby="ch-over">
      <h2 id="ch-over" class="sh">{t('Over')}</h2>
      {#if outdoorOver}
        <div class="cc row" data-outdoor-over-row>
          <span class="nm">{outdoorOver.name === 'Outdoors' ? t('Outdoors') : outdoorOver.name}<small>{dayText(outdoorOver.from)} – {dayText(outdoorOver.until)}</small></span>
          <button type="button" class="btn sm" onclick={openYear} data-outdoor-year-open><Sprout size={16} aria-hidden="true" />{t('Your outdoor year')}</button>
        </div>
      {/if}
      {#each over as c (c.id)}
        <div class="cc row" data-ziel-over={c.id}>
          <span class="nm">{c.name}<small>{reached(c)}</small></span>
          <button type="button" class="btn sm" onclick={() => again(c)}>{t('Start again')}</button>
          <button type="button" class="btn sm" onclick={() => removeWithUndo(c)}>{t('Delete')}</button>
        </div>
      {/each}
    </section>
  {/if}

  <p class="next"><a href="#/flow/milestones">{t('Back to Milestones')}</a></p>
</div>

{#if yearOpen && YearC && outdoorOver}<YearC rec={outdoorOver} {today} onclose={() => (yearOpen = false)} />{/if}

<ZielSheet bind:open c={edit} {preset} {today} onsave={saveOne} onstop={stopOne} onremove={removeWithUndo} />

<style>
  .ch {
    display: grid;
    gap: 16px;
    max-width: 720px;
  }
  .blk {
    display: grid;
    gap: 10px;
  }
  .sh {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0;
    font-size: var(--fs-body);
    color: var(--ink-2);
  }
  .cc {
    padding: 12px 16px;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: var(--card-shadow);
  }
  .way:not(:has(section)) {
    display: none;
  }
  .way {
    padding-top: 10px;
    border-top: 1px solid var(--card-line);
  }
  .newc {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 16px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--card-line);
  }
  .newc p {
    flex: 1 1 16rem;
    margin: 0;
    color: var(--ink-2);
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 12px;
  }
  .nm {
    flex: 1 1 10rem;
    display: grid;
    font-weight: 650;
  }
  .nm small {
    color: var(--ink-3);
    font-weight: 400;
    font-size: var(--fs-small);
  }
  .quiet {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .next {
    margin: 0;
  }
</style>
