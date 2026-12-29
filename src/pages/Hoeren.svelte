<script>
  /**
   * «Hören» (Noah 05.12.2026 «1a und b später 2a 3a»): a small library of podcast episodes for the topics the app covers. Ich › Hören.
   * - Topics («Regale»: Bikepacking and races, Training, Recovery and sleep, Meditation, Ski touring, Tennis, Cooking, Inspiration outdoors) have search
   *   words, a language and words to leave out (Noah «1b»); the episodes come from Apple's free podcast directory (no account, no server of ours).
   *   Shows you choose yourself can be added to a topic.
   * - The topic that fits today comes first (low recovery value: calm; a trip is near: races; evening: recovery; else outdoors). Only a suggestion (Noah «5b»).
   * - «Play» plays the episode right here (player card on top; it goes on in the background and on other pages, Noah 19.12.2026). The star makes a show a favourite;
   *   the favourites have their own block with their newest episodes. Marks: saved for later, heard, do not show again (all with Undo); they teach the page what to leave out.
   * - Topics and shows are yours: add, rename, delete (Themen-Fenster), also switch off the line «Listen today» on Heute.
   * - «Browse» (Noah 19.12.2026 «1b 2a 3b 4a 5a»): a closed part under the topics with links out to big free collections (Apple's categories
   *   and charts, lists by people, SRF, ARD, Deutschlandfunk) and your own links (Stoebern.svelte, stoebern.js).
   * - Tabs (Noah 19.12.2026 «5a»): «Podcasts» (all of the above) and «Radio» (stations live in the same player, RadioTab.svelte), «Videos»
   *   (YouTube links and video podcasts in the page, VideoTab.svelte) «Audiobooks» (LibriVox chapter by chapter, BuecherTab.svelte) and
   *   «Exercises» (guided breathing, meditation, stretching, spoken by the device, UebungenTab.svelte); the address says which
   *   (#/hoeren, #/hoeren?tab=radio, …=videos, …=buecher, …=uebungen). The player card stands on top of every tab while something plays.
   * - «On this phone» (Noah 20.12.2026 «Offline hören»): episodes and chapters kept on this phone (… › Save to phone, or the list «For the ride» on the tour)
 *   stand first in Podcasts while there are some; they also show when the directory cannot be reached (AufDemHandy.svelte, offline.js).
 * Content first: the page starts with the episodes (the player card only while an episode is on), help is the closed line at the end.
   */
  import { untrack, onMount } from 'svelte';
  import { liveQuery } from 'dexie';
  import { Settings2, WifiOff, ChevronsDown } from '@lucide/svelte';
  import { db } from '../lib/db.js';
  import { t, tn } from '../lib/i18n.svelte.js';
  import { localDay } from '../lib/localday.js';
  import { phone } from '../lib/media.svelte.js';
import { shownLevel } from '../lib/tag/lage-lokal.js';
  import { homeTrips } from '../lib/home/heute.js';
  import { offerDone } from '../lib/ui/rename.svelte.js';
  import PageHead from '../lib/ui/PageHead.svelte';
  import Section from '../lib/ui/Section.svelte';
  import Cols from '../lib/ui/Cols.svelte';
  import Empty from '../lib/ui/Empty.svelte';
  import Skeleton from '../lib/ui/Skeleton.svelte';
  import Btn from '../lib/ui/Btn.svelte';
    import EpisodeRow from '../lib/hoeren/EpisodeRow.svelte';
  import ThemenSheet from '../lib/hoeren/ThemenSheet.svelte';
  import PlayerCard from '../lib/hoeren/PlayerCard.svelte';
  import AlsNaechstes from '../lib/hoeren/AlsNaechstes.svelte'; // «Als Nächstes» (Noah 20.12.2026 «4a»)
  import { restoreLast } from '../lib/hoeren/player.svelte.js';
  import Stoebern from '../lib/hoeren/Stoebern.svelte';
  import PodSuche from '../lib/hoeren/PodSuche.svelte';
  import SendungSheet from '../lib/hoeren/SendungSheet.svelte';
  import RadioTab from '../lib/hoeren/RadioTab.svelte';
  import BuecherTab from '../lib/hoeren/BuecherTab.svelte';
  import VideoTab from '../lib/hoeren/VideoTab.svelte';
  import UebungenTab from '../lib/hoeren/UebungenTab.svelte';
  import FavoritenTab from '../lib/hoeren/FavoritenTab.svelte';
  import { favCounts } from '../lib/hoeren/favoriten.js';
  import AufDemHandy from '../lib/hoeren/AufDemHandy.svelte';
  import { OFFLINE_KEY, indexOf } from '../lib/hoeren/offline.js';
  import ReiterLinks from '../lib/ui/ReiterLinks.svelte';
  import { HOEREN_KEY, stateOf, shelfEpisodes, savedEpisodes, todayShelf, keep, sigOf, isFav, withFav, favEpisodes, MORE_STEP, isFyyd } from '../lib/hoeren/hoeren.js';
  import { episodesFor, loadDeeper } from '../lib/hoeren/api.js';

  const today = localDay();
  // «Weiterhören, wo ich war» (Noah 20.12.2026): what was on last comes back in the player card, paused at its place
  onMount(() => void restoreLast());
  const stQ = liveQuery(async () => ({ v: (await db.settings.get(HOEREN_KEY))?.value ?? null }));
  const tripsQ = liveQuery(() => db.trips.toArray());
  const offQ = liveQuery(async () => (await db.meta.get(OFFLINE_KEY))?.value ?? null);
  const offline = $derived(indexOf($offQ));
  const loaded = $derived($stQ !== undefined);
  const st = $derived(stateOf($stQ?.v, t));
  const trips = $derived(homeTrips($tripsQ ?? []));
  // what the directory is asked for: changes when a topic gets other words or another show
  const askKey = $derived(JSON.stringify([st.shelves.map((s) => [s.id, sigOf(s), s.shows.map((x) => x.id)]), st.favs.map((f) => f.id)]));
  let level = $state(null);
  shownLevel(today).then((l) => (level = l)).catch(() => {});

  let cache = $state.raw(null);
  let stale = $state(false);
  let failed = $state(false);
  let sheet = $state(false);
  let shown = $state({}); // «Load more» (Noah 21.12.2026): how many episodes a topic shows
  let showSheet = $state(null); // the show whose window is open: { id, name }
  let busy = $state({});
  let trouble = $state({});

  // «Topics one by one» (impeccable 29.12.2026 F1, Noah «1a»): the page and the search field stand at once; a topic shows when its searches are done.
  // On the phone only the two topics that are open are asked first (4 searches instead of 29); a folded one is asked when it is opened.
  // The Favourites tab asks only the shows (`[]`: no topic).
  let asking = $state({}); // topic id → its searches are on their way
  let opened = $state({}); // topic id → its folded row is open (phone)
  let chain = Promise.resolve(); // one asking at a time: two at once would ask the directory twice for the same
  const haveShelf = (s) => cache?.byShelf?.[s.id]?.sig === sigOf(s);
  function load(force = false, ids = undefined) {
    chain = chain.then(() => ask(force, ids));
    return chain;
  }
  async function ask(force, ids) {
    failed = false;
    const want = ids ?? (tab === 'favoriten' ? [] : phone.matches ? order.slice(0, 2).map((s) => s.id) : null);
    asking = Object.fromEntries((want ?? st.shelves.map((s) => s.id)).map((id) => [id, true]));
    try {
      const r = await episodesFor(st, {
        force,
        shelfIds: want,
        onPart: (c) => {
          cache = c;
          asking = Object.fromEntries(Object.keys(asking).filter((id) => !st.shelves.some((s) => s.id === id && haveShelf(s) && !force)).map((id) => [id, true]));
        },
      });
      cache = r.cache;
      stale = r.stale;
    } catch {
      failed = true;
    } finally {
      asking = {};
    }
  }
  $effect(() => {
    if (loaded && (tab === 'podcasts' || (tab === 'favoriten' && st.favs.length))) untrack(() => load(false));
  });
  // a folded topic that was not asked yet is asked when it is opened
  $effect(() => {
    if (!loaded || tab !== 'podcasts' || !cache || !phone.matches) return;
    // (also the two first ones: the order can change after the first asking, e.g. when the topic of a tour moves to the top)
    if (stale || failed) return;
    order.forEach((s, i) => {
      if ((i < 2 || opened[s.id]) && s.terms.length && !haveShelf(s) && !asking[s.id]) untrack(() => load(false, [s.id]));
    });
  });
  // a show or search word changed in the window is asked for when the window closes: ask again only then
  let lastAsk = '';
  $effect(() => {
    if (!loaded || sheet || tab !== 'podcasts') return;
    if (lastAsk && lastAsk !== askKey) untrack(() => load(false));
    lastAsk = askKey;
  });

  const saved = $derived(savedEpisodes(st));
  const fit = $derived(todayShelf(st, { today, hour: new Date().getHours(), trips, level }));
  const opts = $derived({ today });
  // «Hör-Tipp» meets «Hören» (Noah 17.12.2026): the card «Ready for today?» leads here with ?topic=<id>; that topic stands first, so it is open
  let hash = $state(location.hash);
  $effect(() => {
    const on = () => (hash = location.hash);
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  });
  const TAB_KEYS = ['favoriten', 'podcasts', 'radio', 'videos', 'buecher', 'uebungen'];
  const tab = $derived.by(() => {
    const m = hash.match(/[?&]tab=([a-z]+)/);
    return m && TAB_KEYS.includes(m[1]) ? m[1] : 'podcasts';
  });
  // «Favoriten» (Noah 20.12.2026 «einen Ort schaffen, an dem die Favoriten landen»): first, with the number of favourites; Podcasts stays the start
  const favN = $derived(favCounts(st).all);
  const tabs = $derived([
    { key: 'favoriten', name: favN ? t('Favourites ({n})', { n: favN }) : t('Favourites'), href: '#/hoeren?tab=favoriten' },
    { key: 'podcasts', name: t('Podcasts'), href: '#/hoeren' },
    { key: 'radio', name: t('Radio'), href: '#/hoeren?tab=radio' },
    { key: 'videos', name: t('Videos'), href: '#/hoeren?tab=videos' },
    { key: 'buecher', name: t('Audiobooks'), href: '#/hoeren?tab=buecher' },
    { key: 'uebungen', name: t('Exercises|guided'), href: '#/hoeren?tab=uebungen' },
  ]);
  const want = $derived.by(() => {
    const m = hash.match(/[?&]topic=([^&]+)/);
    const id = m ? decodeURIComponent(m[1]) : '';
    return id ? (st.shelves.find((s) => s.id === id) ?? null) : null;
  });
  const first = $derived(want ?? fit?.shelf ?? null);
  const order = $derived(first ? [first, ...st.shelves.filter((s) => s.id !== first.id)] : st.shelves);

  const total = (s) => shelfEpisodes(s, cache, st.marks, 999, opts).length;
  const nOf = (s) => shown[s.id] ?? 3;
  /**
   * «Mehr laden» (Noah 21.12.2026 «noch mehr episoden laden können», answer c; before: «Other suggestions», Noah 05.12.2026): MORE_STEP more
   * episodes of this topic below the ones shown; when they are used up, the directory is asked once for many more hits (loadDeeper).
   */
  async function more(s) {
    const next = nOf(s) + MORE_STEP;
    trouble = { ...trouble, [s.id]: false };
    if (next > total(s) && s.terms.length && !cache?.byShelf?.[s.id]?.deep) {
      busy = { ...busy, [s.id]: true };
      try {
        // a topic shows while the others are still asked: the deeper answer queues behind them (and the next asking behind it), or one would overwrite the other
        const deep = chain.catch(() => {}).then(() => loadDeeper(s));
        chain = deep.catch(() => {});
        cache = await deep;
        stale = false;
      } catch {
        trouble = { ...trouble, [s.id]: true };
        return;
      } finally {
        busy = { ...busy, [s.id]: false };
      }
    }
    shown = { ...shown, [s.id]: Math.min(next, total(s)) };
  }
  const allIn = (s) => nOf(s) >= total(s) && (!s.terms.length || !!cache?.byShelf?.[s.id]?.deep);
  const snap = (x) => JSON.parse(JSON.stringify(x));
  async function save(next, text) {
    const prev = snap(st);
    await db.settings.put({ key: HOEREN_KEY, value: snap(next) });
    if (text) offerDone(text, () => db.settings.put({ key: HOEREN_KEY, value: prev }));
  }
  const TEXT = { saved: 'Saved for later.', heard: 'Marked as heard.', hidden: 'This episode will not show again.' };
  function onmark(e, m) {
    const marks = { ...st.marks };
    if (m) marks[e.id] = m === 'saved' ? { s: m, at: today, e: keep(e) } : { s: m, at: today };
    else delete marks[e.id];
    return save({ ...st, marks }, m ? t(TEXT[m]) : t('Mark removed.'));
  }
  function onfav(e, on) {
    return save(withFav(st, e.showId, e.show, on), on ? t('«{what}» is now a favourite.', { what: e.show }) : t('«{what}» is no longer a favourite.', { what: e.show }));
  }
  const favs = $derived(favEpisodes(st, cache, 6, { today }));
  const whyText = (f) => (f.why === 'Your trip «{name}» is coming up' ? t(f.why, { name: f.name }) : t(f.why));
  const count = (s) => (s.terms.length ? (s.terms.length === 1 && s.terms[0].trim().toLowerCase() === s.name.trim().toLowerCase() ? '' : s.terms.join(', ') ) : tn(s.shows.length, '{n} show', '{n} shows'));
</script>

{#snippet rows(list)}
  <ul class="card slist" data-hoeren-list>
    {#each list as e (e.id)}<EpisodeRow {e} mark={st.marks[e.id]?.s} {today} {onmark} fav={isFav(st, e.showId)} onfav={isFyyd(e.showId) ? undefined : onfav} kept={!!(e.audio && offline.items[e.audio])} onshow={(x) => (showSheet = { id: x.showId, name: x.show })} />{/each}
  </ul>
{/snippet}

<div class="hoeren">
  <PageHead title={t('Listen|place')} text={t('Podcasts for the topics of your app, live radio, videos, free audiobooks and guided exercises. Everything plays right here.')} />
  <div class="tabs6"><ReiterLinks options={tabs} value={tab} label={t('What to listen to')} /></div>

  <PlayerCard />
  <AlsNaechstes />
  {#if tab === 'podcasts'}<AufDemHandy off={offline} />{/if}

  {#if tab === 'favoriten'}
    {#if loaded}<FavoritenTab {st} onput={(v) => save(v)} {rows} {saved} favEps={favs} loading={!cache && !failed && st.favs.length > 0} />{:else}<Skeleton kind="list" rows={5} />{/if}
  {:else if tab === 'radio'}
    {#if loaded}<RadioTab {st} onput={(v) => save(v)} onshow={(x) => (showSheet = x)} />{:else}<Skeleton kind="list" rows={5} />{/if}
  {:else if tab === 'videos'}
    {#if loaded}<VideoTab {st} onput={(v) => save(v)} {hash} forYou={fit?.shelf?.terms?.[0] ? { term: fit.shelf.terms[0], why: whyText(fit) } : null} />{:else}<Skeleton kind="list" rows={5} />{/if}
  {:else if tab === 'uebungen'}
    <UebungenTab {hash} {st} onput={(v) => save(v)} />
  {:else if tab === 'buecher'}
    {#if loaded}<BuecherTab {st} onput={(v) => save(v)} epRows={rows} />{:else}<Skeleton kind="list" rows={5} />{/if}
  {:else if !loaded}
    <Skeleton kind="list" rows={5} />
  {:else if failed && !cache}
    <Empty icon={WifiOff} text={t('The episodes could not be loaded. Probably there is no connection right now.')} action={{ label: t('Try again'), onclick: () => load(true) }} />
  {:else}
    {#if stale}<p class="quiet" data-hoeren-stale><WifiOff size={14} aria-hidden="true" /> {t('No connection. These are the episodes from the last time.')}</p>{/if}

    <PodSuche {rows} onshow={(x) => (showSheet = x)} />

    {#if favs.length}
      <div data-hoeren-favs>
        <Section title={t('Favourite shows')} sub={tn(st.favs.length, '{n} show', '{n} shows')}>
          {@render rows(favs)}
        </Section>
      </div>
    {/if}

    {#if saved.length}
      <Section title={t('Saved for later')} sub={tn(saved.length, '{n} episode', '{n} episodes')}>
        {@render rows(saved)}
      </Section>
    {/if}

    <Cols min={440} gap="var(--sp-6)" data-hoeren-shelves>
      {#each order as s, i (s.id)}
        {@const list = shelfEpisodes(s, cache, st.marks, nOf(s), opts)}
        {@const why = want?.id === s.id ? t('For your tour') : fit && fit.shelf.id === s.id ? whyText(fit) : ''}
        <div class="shelf" data-shelf={s.id} data-fit={why ? '' : undefined}>
          <Section title={s.name} sub={why || count(s)} fold={phone.matches && i >= 2} bind:open={() => !!opened[s.id], (v) => (opened[s.id] = v)} count={list.length}>
            {#if list.length}
              {@render rows(list)}
              {#if !allIn(s)}
                <div class="other">
                  <Btn icon={ChevronsDown} label={busy[s.id] ? t('Loading …') : t('Load more')} explain={t('Shows more episodes of this topic below')} onclick={() => more(s)} disabled={busy[s.id]} data-hoeren-more />
                  {#if trouble[s.id]}<p class="quiet" role="alert">{t('No more could be loaded. Probably there is no connection.')}</p>{/if}
                </div>
              {:else if list.length > 3}
                <p class="quiet" data-hoeren-all>{t('These are all new episodes of this topic.')}</p>
              {/if}
            {:else if asking[s.id] || (!cache && !failed) || (!haveShelf(s) && s.terms.length && !stale && !failed)}
              <Skeleton kind="list" rows={2} />
            {:else}
              <Empty size="klein" text={s.terms.length || s.shows.length ? t('Nothing new here right now.') : t('No search word and no show in this topic yet.')} action={{ label: t('Topics and shows'), onclick: () => (sheet = true) }} />
            {/if}
          </Section>
        </div>
      {/each}
    </Cols>

    <Stoebern {st} onput={(v) => save(v)} />

    {#if !st.shelves.length}
      <Empty icon={Settings2} text={t('No topic yet. Add one and choose the shows you like.')} action={{ label: t('Topics and shows'), onclick: () => (sheet = true) }} />
    {/if}

    <div class="foot">
      <Btn icon={Settings2} label={t('Topics and shows')} explain={t('Add, rename or delete topics, change search words, language and your own shows')} onclick={() => (sheet = true)} data-hoeren-manage />
      <p class="quiet">{t('The episodes come from the free Apple Podcasts directory. Nothing is saved here except your marks. When you play one, your device loads it straight from the show.')}</p>
    </div>
  {/if}
</div>

{#if showSheet}<SendungSheet show={showSheet} fav={isFav(st, showSheet.id)} onfav={isFyyd(showSheet.id) ? undefined : (x, on) => save(withFav(st, x.id, x.name, on), on ? t('«{what}» is now a favourite.', { what: x.name }) : t('«{what}» is no longer a favourite.', { what: x.name }))} {rows} onclose={() => (showSheet = null)} />{/if}
{#if sheet}<ThemenSheet {st} onsave={save} onclose={() => (sheet = false)} />{/if}

<style>
  /* six tabs (Favoriten 20.12.2026): on the phone three and three, not five and one alone */
  @media (max-width: 719px) {
    .tabs6 :global(.rl > a) {
      flex-basis: 30%;
    }
  }
  .hoeren {
    display: grid;
    gap: var(--sp-4);
  }
  .quiet {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .shelf {
    min-width: 0;
  }
  .other {
    display: grid;
    justify-items: start;
    gap: var(--sp-2);
    margin-top: var(--sp-2);
    margin-bottom: var(--sp-3);
  }
  .foot {
    display: grid;
    justify-items: start;
    gap: var(--sp-2);
  }
</style>
