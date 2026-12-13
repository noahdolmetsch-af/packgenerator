<script>
  /**
   * One stop of the book (Noah 13.12.2026): the distance on the left (+km from here, the kilometre of the race, the metres of climb),
   * the name with kind and detour, the opening times as small tags, the phone and a link to the map, and the star on the right.
   * `p` is the leading place of the stop, `more` the other places of the same stop (shown in a fold). `variant` 'comfort' adds the
   * hotel facts (stars, spa, the kind of comfort) and the links to book; `back` shows a place behind you with a minus.
   */
  import { Phone } from '@lucide/svelte';
  import StarButton from '../../orte/StarButton.svelte';
  import StarEdit from '../../orte/StarEdit.svelte';
  import { hoursOf, gainAt, starPlace } from '../../routenbuch/book.js';
  import { t, num } from '../../i18n.svelte.js';

  let { book, p, more = [], km = 0, slot = 'egal', status = '', stars = null, variant = 'stop', back = false } = $props();
  const fmt = (x) => num(Math.round(x * 10) / 10);
  const d = $derived(Math.abs(p.km - km));
  const g = $derived(gainAt(book, p.km) - gainAt(book, km));
  const name = $derived(p.name || p.sub);
  const place = $derived(starPlace(p));
  const call = $derived(String(p.phone ?? '').replace(/[^\d+]/g, ''));
  const maps = (q) => `https://www.google.com/maps/search/?api=1&query=${q.lat},${q.lon}`;
  const web = $derived(p.webs ? (/^https?:/.test(p.webs) ? p.webs : `https://${p.webs}`) : '');
  const booking = $derived(`https://www.booking.com/searchresults.html?ss=${encodeURIComponent(`${p.name || 'Hotel'} Hotel Schweiz`)}`);
  const detour = (q) => (q.off <= 60 ? t('right on the route|buch') : q.off > 600 ? t('{m} m off the route, {d} km there and back|buch', { m: num(q.off), d: fmt((2 * q.off) / 1000) }) : t('{m} m off the route|buch', { m: num(q.off) }));
  const h = $derived(hoursOf(p));
</script>

<li class="bk-row" data-bk-stop={p.kind} data-bk-km={p.km}>
  <div class="bk-dist">
    <b>{back ? '−' : '+'}{fmt(d)} km</b>
    <small>km {fmt(p.km)}</small>
    <small>{g >= 0 ? '+' : ''}{num(Math.round(g))} {t('m up|buch')}</small>
  </div>
  <div class="bk-main">
    <span class="bk-name"><b>{name}</b></span>
    <small class="bk-sub">{p.name ? `${p.sub} · ` : ''}{detour(p)}{p.extra ? ` · ${p.extra}` : ''}</small>
    <span class="bk-tags">
      {#if variant === 'comfort'}
        {#if p.top}<span class="bk-tag ok">{t('Top hotel {n}|buch', { n: p.top })}</span>{/if}
        {#if p.lx === 3}<span class="bk-tag ok">{t('Luxury suspected|buch')}</span>{:else if p.lx === 2}<span class="bk-tag">{t('Comfort|buch')}</span>{:else if p.lx === 1}<span class="bk-tag q">{t('simpler, only an emergency|buch')}</span>{/if}
        {#if p.st}<span class="bk-tag">{'★'.repeat(p.st)} OSM</span>{/if}
        {#if p.spa}<span class="bk-tag">{t('Spa or wellness (name or tag)|buch')}</span>{/if}
      {:else}
        {#if status === 'ok'}<span class="bk-tag ok">{t('open|buch')}</span>{:else if status === 'part'}<span class="bk-tag">{t('partly open|buch')}</span>{:else if status === '?'}<span class="bk-tag q">{t('hours unclear|buch')}</span>{/if}
        {#if h.water === 'sure'}<span class="bk-tag ok">{t('drinking water|buch')}</span>
        {:else if h.water === 'unsure'}<span class="bk-tag q">{t('drinking water unconfirmed|buch')}</span>
        {:else if h.h24}<span class="bk-tag ok">{t('24 h|buch')}</span>
        {:else if h.week}<span class="bk-tag">{t('early {f} noon {m} evening {a} Sat {sa} Sun {so}|buch', { f: h.week.wf, m: h.week.wm, a: h.week.wa, sa: h.week.sa, so: h.week.so })}{h.week.sp ? ` · ${t('22:00 ●|buch')}` : ''}{h.week.nt ? ` · ${t('night ●|buch')}` : ''}</span>
        {:else if h.text}<span class="bk-tag q">{t('Hours: {text}|buch', { text: h.text })}</span>
        {:else if h.unknown}<span class="bk-tag q">{t('hours unknown|buch')}</span>{/if}
        {#if p.conf === 'low' && p.kind !== 'water'}<span class="bk-tag q">{t('uncertain|buch')}</span>{/if}
        {#if p.src !== 'osm'}<span class="bk-tag">{t('in your own list|buch')}</span>{/if}
      {/if}
      {#if p.phone}<span class="bk-tag">☎ {p.phone}</span>{:else if variant === 'comfort'}<span class="bk-tag q">{t('no number: Booking or map|buch')}</span>{/if}
    </span>
    <small class="bk-links">
      <a href={maps(p)} target="_blank" rel="noopener noreferrer">{t('Map|buch')}</a>
      {#if variant === 'comfort'}{' · '}<a href={booking} target="_blank" rel="noopener noreferrer">Booking</a>{#if web}{' · '}<a href={web} target="_blank" rel="noopener noreferrer">{t('Website|buch')}</a>{/if}{/if}
    </small>
    {#if more.length}
      <details class="bk-more">
        <summary>{t('+{n} more here|buch', { n: more.length })}</summary>
        {#each more as m (m.id)}
          <small class="bk-sub">{m.sub}: {m.name || t('(no name)|buch')} · {t('{m} m beside it|buch', { m: num(m.off) })}</small>
        {/each}
      </details>
    {/if}
    <StarEdit {place} value={stars} />
  </div>
  <div class="bk-side">
    {#if call}<a class="bk-call" href="tel:{call}" aria-label={t('Call {name}', { name })}><Phone size={20} aria-hidden="true" /></a>{/if}
    <StarButton {place} value={stars} />
  </div>
</li>

<style>
  .bk-row { display: grid; grid-template-columns: 4.6rem minmax(0, 1fr) auto; grid-template-areas: 'dist main side'; align-items: start; gap: var(--sp-2); padding: var(--sp-2) 0; border-top: 1px solid var(--line); min-width: 0; }
  .bk-row:first-child { border-top: 0; }
  .bk-dist { grid-area: dist; display: grid; font-variant-numeric: tabular-nums; }
  .bk-dist small { color: var(--ink-3); font-size: var(--fs-small); }
  .bk-main { grid-area: main; display: grid; gap: 2px; min-width: 0; }
  .bk-name { overflow-wrap: break-word; }
  .bk-sub { color: var(--ink-3); font-size: var(--fs-small); overflow-wrap: break-word; }
  .bk-tags { display: flex; flex-wrap: wrap; gap: 4px; }
  .bk-tag { padding: 0 var(--sp-2); border: 1px solid var(--line-strong); border-radius: var(--r-pill); color: var(--ink-3); font-size: var(--fs-small); white-space: nowrap; }
  .bk-tag.ok { border-color: var(--ok); color: var(--ok); }
  .bk-tag.q { border-style: dashed; }
  .bk-links { font-size: var(--fs-small); }
  .bk-more summary { color: var(--ink-3); font-size: var(--fs-small); cursor: pointer; }
  .bk-side { grid-area: side; display: flex; align-items: center; gap: 2px; }
  .bk-call { display: inline-grid; place-items: center; width: var(--tap-sq); height: var(--tap-sq); color: var(--ink-2); }
  /* on a phone the distance is one small line above the name, so the name and the tags get the whole width */
  @media (max-width: 600px) {
    .bk-row { grid-template-columns: minmax(0, 1fr) auto; grid-template-areas: 'dist side' 'main main'; row-gap: 2px; }
    .bk-dist { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--sp-1) var(--sp-2); }
  }
</style>
