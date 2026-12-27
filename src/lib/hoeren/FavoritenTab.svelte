<script>
  /**
   * «Favoriten» on Hören (Noah 20.12.2026 «zudem müssen wir einen Ort schaffen, an dem die Favoriten landen»): everything you starred or kept
   * in Hören in one place, by kind: episodes saved for later, the newest of your favourite shows, audiobooks, stations, videos, films and exercises.
   * Each group shows only when it has something; each row plays from here (a video and an exercise open their tab and start there).
   * Taking one out goes through its star or its «…» › Delete, with Undo. The lists stay in the setting `hoeren` (favoriten.js).
   * st: the state of Hören; onput(next): saves it; rows: the episode rows of the page (snippet); saved, favEps: the episodes; loading: the
   * directory has not answered yet.
   */
  import { liveQuery } from 'dexie';
  import { Star, Play, Wind, Brain, PersonArmsSpread, Bookmark } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, tn } from '../i18n.svelte.js';
  import Section from '../ui/Section.svelte';
  import Empty from '../ui/Empty.svelte';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import Btn from '../ui/Btn.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import BookRow from './BookRow.svelte';
  import StationRow from './StationRow.svelte';
  import VideoRow from './VideoRow.svelte';
  import { BOOKPOS_KEY, withBook } from './buecher.js';
  import { favBooks } from './regal.js';
  import { withStation, startStation } from './radio.js';
  import { withoutVideo } from './videos.js';
  import { withoutFilm, filmHref } from './meinefilme.js';
  import { exerciseOf, PLAY_PARAM } from './uebungen.js';
  import { favCounts, withExFav, watchHref } from './favoriten.js';
  import { withFav } from './hoeren.js';
  import { play } from './player.svelte.js';
  import { removeBookmark, markPlace } from './lesezeichen-db.js';

  let { st, onput, rows, saved = [], favEps = [], loading = false } = $props();

  const counts = $derived(favCounts(st));
  const posQ = liveQuery(async () => (await db.meta.get(BOOKPOS_KEY))?.value ?? {});
  const atOf = (id) => Number($posQ?.[id]?.ch) || 0;
  const exercises = $derived((st.exfavs ?? []).map(exerciseOf).filter(Boolean));
  const ICONS = { breath: Wind, meditation: Brain, stretch: PersonArmsSpread };

  async function change(next, text) {
    const before = JSON.parse(JSON.stringify(st));
    await onput(next);
    offerDone(text, () => onput(before));
  }
  const gone = (what) => t('«{what}» is no longer under Favourites.', { what });
  const showOf = (s) => (s.note ? t(s.note) : s.info || t('Radio live'));
  const exHref = (ex) => `#/hoeren?tab=uebungen&${PLAY_PARAM}=${ex.id}`;
</script>

<div class="favs" data-hoeren-favoriten>
  {#if !counts.all}
    <Empty
      icon={Star}
      title={t('Your favourites land here')}
      text={t('Tap ☆ at an episode, an audiobook, a station or an exercise, or keep a video or a film: it lands here, all in one place.')}
      action={{ label: t('To the podcasts'), href: '#/hoeren' }}
      action2={{ label: t('To the audiobooks'), href: '#/hoeren?tab=buecher' }}
    />
  {:else}
    {#if saved.length}
      <div data-favs-group="saved">
        <Section title={t('Saved for later')} sub={tn(saved.length, '{n} episode', '{n} episodes')}>
          {@render rows(saved)}
        </Section>
      </div>
    {/if}

    {#if counts.shows}
      <div data-favs-group="shows">
        <Section title={t('Favourite shows')} sub={(st.favs ?? []).map((f) => f.name).filter(Boolean).join(' · ') || tn(counts.shows, '{n} show', '{n} shows')}>
          {#if favEps.length}
            {@render rows(favEps)}
          {:else if loading}
            <p class="quiet">{t('Loading …')}</p>
          {:else}
            <ul class="card slist" data-favs-shows>
              {#each st.favs as f (f.id)}
                <li class="srow">
                  <span class="sm"><b>{f.name}</b><small>{t('No new episode right now')}</small></span>
                  <span class="rowacts"><ItemMenu name={f.name} verbs={{ remove: () => change(withFav(st, f.id, f.name, false), gone(f.name)) }} /></span>
                </li>
              {/each}
            </ul>
          {/if}
        </Section>
      </div>
    {/if}

    {#if counts.books}
      <div data-favs-group="books">
        <Section title={t('Audiobooks')} sub={tn(counts.books, '{n} audiobook', '{n} audiobooks')}>
          <ul class="card slist">
            {#each favBooks(st) as b (b.id)}
              <BookRow {b} mine onstar={(x, on) => change(withBook(st, x, on), gone(x.title))} at={atOf(b.id)} verbs={{ remove: () => change(withBook(st, b, false), gone(b.title)) }} />
            {/each}
          </ul>
        </Section>
      </div>
    {/if}

    {#if counts.bookmarks}
      <div data-favs-group="bookmarks">
        <Section title={t('Bookmarks')} sub={tn(counts.bookmarks, '{n} bookmark', '{n} bookmarks')}>
          <ul class="card slist" data-favs-bookmarks>
            {#each st.bookmarks as m (`${m.e.id}-${m.at}`)}
              <li class="srow" data-favs-bookmark>
                <Bookmark size={20} aria-hidden="true" />
                <span class="sm"><b>{m.e.title}</b><small>{[m.e.book ? m.e.bookTitle : m.e.show, markPlace(m)].filter(Boolean).join(' · ')}</small></span>
                <span class="rowacts">
                  <Btn kind="hi" icon={Play} label={t('Play')} explain={t('Plays from the bookmark')} onclick={() => play(m.e, { at: m.t })} data-favs-bookmark-play />
                  <ItemMenu name={`${m.e.title} · ${markPlace(m)}`} verbs={{ remove: () => removeBookmark(m) }} />
                </span>
              </li>
            {/each}
          </ul>
        </Section>
      </div>
    {/if}

    {#if counts.stations}
      <div data-favs-group="stations">
        <Section title={t('Radio')} sub={tn(counts.stations, '{n} station|radio', '{n} stations|radio')}>
          <ul class="card slist">
            {#each st.stations as s (s.id)}
              <StationRow {s} show={showOf(startStation(s.id) ?? s)} mine onstar={(x, on) => change(withStation(st, x, on), gone(x.name))} verbs={{ remove: () => change(withStation(st, s, false), gone(s.name)) }} />
            {/each}
          </ul>
        </Section>
      </div>
    {/if}

    {#if counts.videos}
      <div data-favs-group="videos">
        <Section title={t('Videos')} sub={tn(counts.videos, '{n} video', '{n} videos')}>
          <ul class="card slist">
            {#each st.videos as v (v.id)}
              <VideoRow {v} yt show={t('Plays in the tab Videos')} onwatch={() => (location.hash = watchHref(v.id))} verbs={{ remove: () => change(withoutVideo(st, v.id), gone(v.title)) }} />
            {/each}
          </ul>
        </Section>
      </div>
    {/if}

    {#if counts.films}
      <div data-favs-group="films">
        <Section title={t('Films')} sub={tn(counts.films, '{n} film', '{n} films')}>
          <ul class="card slist">
            {#each st.films as f (f.id)}
              <VideoRow v={f} show={t('Plays in the tab Videos, under Free films')} onwatch={() => (location.hash = filmHref(f.id))} verbs={{ remove: () => change(withoutFilm(st, f.id), gone(f.title)) }} />
            {/each}
          </ul>
        </Section>
      </div>
    {/if}

    {#if exercises.length}
      <div data-favs-group="exercises">
        <Section title={t('Exercises|guided')} sub={tn(exercises.length, '{n} exercise', '{n} exercises')}>
          <ul class="card slist">
            {#each exercises as ex (ex.id)}
              {@const Icon = ICONS[ex.kind] ?? Wind}
              <li class="srow" data-fav-exercise={ex.id}>
                <span class="sib info" aria-hidden="true"><Icon size={20} /></span>
                <span class="sm"><b>{t(ex.name)}</b><small>{t(ex.for)} · {t('{n} min', { n: ex.min })}</small></span>
                <span class="rowacts">
                  <a class="btn hi" href={exHref(ex)} data-explain={t('Opens the exercise in the tab Exercises; Start begins it')}><Play size={16} aria-hidden="true" /> {t('Start')}</a>
                  <ItemMenu name={t(ex.name)} verbs={{ remove: () => change(withExFav(st, ex.id, false), gone(t(ex.name))) }} />
                </span>
              </li>
            {/each}
          </ul>
        </Section>
      </div>
    {/if}

    <p class="quiet">{t('Everything you star in Hören lands here. It is part of your backup; the episodes themselves are not.')}</p>
  {/if}
</div>

<style>
  .favs {
    display: grid;
    gap: var(--sp-4);
  }
  .favs > * {
    min-width: 0;
  }
</style>
