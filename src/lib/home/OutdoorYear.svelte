<script>
  /**
   * «Dein Draussen-Jahr» (Noah «5.1» 06.12.2026, Thread «Die 5 stärksten Funktionen ausbauen»): the look back at the challenge
   * «Draussen» for its last day (31 December) and after. Days reached, time outdoors, the longest run of days in a row, the rainy
   * days you went out anyway and a suggestion for the next goal from your own numbers; as a picture to save or share, made on this
   * device (canvas, like the tour postcard). Every number comes from src/lib/outdoor-year.js (standing() and allMin() in outdoor.js,
   * the kept daily weather); nothing is stored. Observation, never a verdict: a missed day is not named, the suggestion is an offer.
   * `onnext(goalMin, span)`: the suggestion button (only where the start window is at hand: the card on Heute and Challenges).
   */
  import { onMount } from 'svelte';
  import { X, Send, Download, Sprout } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, locale } from '../i18n.svelte.js';
  import { backClose } from '../ui/backclose.js';
  import { outdoorActs } from '../outdoorquelle.js';
  import { standing, hm } from '../outdoor.js';
  import { yearOf, nextGoalOf, nextSpan } from '../outdoor-year.js';
  import '../bikes/velo-dlg.css';

  let { rec, today, onclose, onnext = null } = $props();

  let dialog;
  let y = $state(null);
  let days = $state([]);
  let ready = $state(false);
  onMount(async () => {
    const acts = await outdoorActs(db, rec.from, rec.until).catch(() => []);
    // the kept daily weather is only a look: without it the rainy-day line stays away
    const weather = await import('../daydata.js').then((m) => m.loadDayData(db, today)).then((x) => x.weather).catch(() => ({}));
    y = yearOf(rec, acts, today, weather);
    days = standing(rec, acts, today)?.days ?? [];
    ready = true;
  });
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });

  const name = $derived(rec.name === 'Outdoors' ? t('Outdoors') : rec.name);
  const dayText = (x, opts) => new Date(`${x}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', ...opts });
  const span = $derived(`${dayText(rec.from, { day: 'numeric', month: 'long' })} – ${dayText(rec.until, { day: 'numeric', month: 'long', year: 'numeric' })}`);
  const hmText = (min) => {
    const { h, m } = hm(min);
    return h && m ? t('{h} h {m} min', { h, m }) : h ? t('{h} h|duration', { h }) : t('{m} min', { m });
  };
  const next = $derived(y ? nextGoalOf(y, rec.goalMin) : null);
  const nextText = $derived(
    !next
      ? ''
      : next.kind === 'more'
        ? t('Nearly every day counted. How about {n} minutes a day next time, a little more?', { n: next.goalMin })
        : next.kind === 'same'
          ? t('Your pace fits. How about {n} minutes a day again?', { n: next.goalMin })
          : t('A smaller goal makes the start easier. How about {n} minutes a day next time?', { n: next.goalMin }),
  );
  const rainOut = $derived(y?.rain && y.rain.out > 0 ? y.rain : null);

  /* the picture */
  let url = $state('');
  let blob = null;
  let msg = $state('');
  const css = (n, fallback) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || fallback;
  async function draw() {
    const W = 1080;
    const H = 1350;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d');
    const brand = css('--accent', css('--brand', '#4a7360'));
    const ink = css('--ink', '#1d2621');
    const ink2 = css('--ink-2', '#4b5650');
    const font = (w, px) => `${w} ${px}px Inter, system-ui, sans-serif`;
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, W, H);
    g.fillStyle = brand;
    g.globalAlpha = 0.12;
    g.fillRect(0, 0, W, 330);
    g.globalAlpha = 1;
    g.fillStyle = ink;
    g.font = font(700, 66);
    g.fillText(t('Your outdoor year'), 64, 150);
    g.fillStyle = ink2;
    g.font = font(400, 36);
    g.fillText(fit(g, `${name} · ${span}`, W - 128), 64, 214);
    // the big numbers
    const stats = [
      [`${y.doneN}/${y.total}`, t('days reached')],
      [hmText(y.minutes), t('outdoors')],
      y.bestStreak > 1 ? [String(y.bestStreak), t('days in a row')] : null,
    ].filter(Boolean);
    let x = 64;
    for (const [v, u] of stats) {
      g.fillStyle = ink;
      g.font = font(700, 76);
      const wv = g.measureText(v).width;
      g.fillText(v, x, 470);
      g.fillStyle = ink2;
      g.font = font(400, 32);
      g.fillText(u, x, 518);
      x += Math.max(wv, g.measureText(u).width) + 60;
    }
    // every day as a dot, the days reached filled
    const cols = 10;
    const gap = (W - 128) / cols;
    const r = Math.min(30, gap / 2 - 8);
    days.forEach((d, i) => {
      const cx = 64 + gap * (i % cols) + gap / 2;
      const cy = 640 + Math.floor(i / cols) * gap;
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.fillStyle = d.state === 'ok' ? brand : '#e6ebe8';
      g.fill();
    });
    const rows = Math.ceil(days.length / cols);
    let ly = 640 + rows * gap + 20;
    g.fillStyle = ink2;
    g.font = font(400, 36);
    if (rainOut) {
      g.fillText(fit(g, t('{out} of {n} rainy days: you went out anyway.', { out: rainOut.out, n: rainOut.days }), W - 128), 64, ly);
      ly += 56;
    }
    if (y.best) g.fillText(fit(g, t('Longest day: {time} on {day}.', { time: hmText(y.best.min), day: dayText(y.best.day, { day: 'numeric', month: 'long' }) }), W - 128), 64, ly);
    g.fillStyle = brand;
    g.fillRect(0, H - 24, W, 24);
    blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.9));
    if (url) URL.revokeObjectURL(url);
    url = blob ? URL.createObjectURL(blob) : '';
  }
  function fit(g, text, max) {
    let s = String(text);
    while (s.length > 3 && g.measureText(s).width > max) s = s.slice(0, -2);
    return s === String(text) ? s : `${s.trimEnd()}…`;
  }
  $effect(() => {
    if (ready && y) draw().catch(() => (msg = t('The picture could not be made here.')));
  });
  $effect(() => () => url && URL.revokeObjectURL(url));

  const fileName = $derived(`${String(name).replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'draussen'}.jpg`);
  async function share() {
    msg = '';
    if (!blob) return;
    const file = new File([blob], fileName, { type: 'image/jpeg' });
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: t('Your outdoor year') });
        return;
      }
    } catch (e) {
      if (e?.name === 'AbortError') return;
    }
    msg = t('Sharing a picture does not work here. Use «Save» and send it yourself.');
  }
  function startNext() {
    const s = nextSpan(rec.until, today);
    dialog.close();
    onnext(next.goalMin, s);
  }
</script>

<dialog class="sheet vdlg from-below" bind:this={dialog} use:backClose {onclose} aria-labelledby="oy-h" data-outdoor-year>
  <div class="vd-head">
    <div class="vd-t">
      <h2 id="oy-h"><Sprout size={20} aria-hidden="true" />&nbsp;{t('Your outdoor year')}</h2>
      <p class="vd-sub">{name} · {span}</p>
    </div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>
  {#if y}
    <ul class="nums" data-year-numbers>
      <li data-year-days><b>{t('{n} of {total} days reached', { n: y.doneN, total: y.total })}</b></li>
      <li data-year-time>{t('{time} outdoors', { time: hmText(y.minutes) })}{#if y.avgMin}{' · '}{t('about {n} min on a day that counted', { n: y.avgMin })}{/if}</li>
      {#if y.bestStreak > 1}<li data-year-streak>{t('Longest run: {n} days in a row', { n: y.bestStreak })}</li>{/if}
      {#if rainOut}<li data-year-rain>{t('{out} of {n} rainy days: you went out anyway.', { out: rainOut.out, n: rainOut.days })}</li>{/if}
      {#if y.best}<li data-year-best>{t('Longest day: {time} on {day}.', { time: hmText(y.best.min), day: dayText(y.best.day, { day: 'numeric', month: 'long' }) })}</li>{/if}
    </ul>
    <span class="dots" role="img" aria-label={t('{ok} days reached, {miss} missed', { ok: y.doneN, miss: y.decided - y.doneN })}>
      {#each days as g (g.day)}<i class={g.state} title={dayText(g.day, { day: 'numeric' })}></i>{/each}
    </span>
    {#if y.partial}<p class="vd-sub part" data-year-partial>{t('The last day is still running. These are the numbers so far.')}</p>{/if}
    {#if next}
      <div class="next" data-year-next>
        <p>{nextText}</p>
        {#if onnext}<button type="button" class="btn sm" onclick={startNext} data-year-next-go>{t('Start with {n} min', { n: next.goalMin })}</button>{/if}
      </div>
    {/if}
  {:else if ready}
    <p class="vd-sub">{t('There is nothing to look back at yet.')}</p>
  {/if}
  <p class="tp-small" role="status">{msg}</p>
  <div class="vd-foot">
    {#if url}<a class="btn" href={url} download={fileName} data-year-save><Download size={16} aria-hidden="true" />{t('Save picture')}</a>{/if}
    <button type="button" class="btn hi" onclick={share} disabled={!url} data-year-share><Send size={16} aria-hidden="true" />{t('Share')}</button>
  </div>
</dialog>

<style>
  .nums {
    display: grid;
    gap: 6px;
    margin: 0 0 12px;
    padding: 0;
    list-style: none;
    font-size: var(--fs-body);
  }
  .part {
    margin: 0 0 8px;
  }
  .dots {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin: 0 0 12px;
  }
  .dots i {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: var(--paper-2);
    border: 1px solid var(--line);
  }
  .dots i.ok {
    background: var(--accent);
    border-color: var(--accent);
  }
  .dots i.miss {
    background: var(--paper-2);
  }
  .next {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 12px;
    margin: 0 0 8px;
    padding: 10px 12px;
    border-radius: var(--radius-card);
    background: var(--paper-2);
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .next p {
    flex: 1 1 14rem;
    margin: 0;
  }
  .vd-foot .btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
</style>
