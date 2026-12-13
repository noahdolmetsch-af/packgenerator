<script>
  /**
   * «Touren neu ordnen» (Noah «3» 12.12.2026, `docs/decisions/touren-fahrten.md`): the page «Mehr» of the tab «Fahrten»: the pages that are rarely needed
   * (Tempo, Pässe, Sammel-Wand, Tourenpass, Fahrtechnik, Was war gut?, Neuland, Heatmap …). They stood as the section «Mehr» at the end of the Rückblick before.
   */
  import { localDay } from '../localday.js';
  import { t } from '../i18n.svelte.js';
  import { storyReady } from '../lernen/jahrstory.js';
  import { Compass, Flame, GraduationCap, Images, CircleHelp, Stamp, Smile, LayoutGrid, Mountain, Bike, Gauge, Sparkles, ChevronRight } from '@lucide/svelte';
  import './review.css';
  const today = localDay();
</script>

<section class="rv-sec" aria-labelledby="hmore-h" data-fahrten-mehr>
  <h2 id="hmore-h" class="vh">{t('More')}</h2>
  {#if storyReady(today)}<p class="rv-note" data-story-ready><Sparkles size={16} aria-hidden="true" /><a href="#/jahr">{t('Your year as pictures is ready')}</a></p>{/if}
  <ul class="rv-box">
    <!-- Paket M «Aus Touren lernen»: Neuland, Chronik, Was die App gelernt hat, Jahr als Bildgeschichte, Quiz -->
    <li><a class="rv-row" href="#/neuland" data-m-row="neuland"><span class="rv-ic" aria-hidden="true"><Compass size={20} /></span><span class="rv-m"><span class="rv-t">{t('New ground')}</span><span class="rv-s">{t('Cantons, passes, huts and more you reached for the first time')}</span></span><ChevronRight class="rv-chev" size={20} aria-hidden="true" /></a></li>
    <li><a class="rv-row" href="#/heatmap" data-m-row="heatmap"><span class="rv-ic" aria-hidden="true"><Flame size={20} /></span><span class="rv-m"><span class="rv-t">{t('Heatmap')}</span><span class="rv-s">{t('All your rides on one map, stronger where you ride often')}</span></span><ChevronRight class="rv-chev" size={20} aria-hidden="true" /></a></li>
    <li><a class="rv-row" href="#/gelernt" data-m-row="gelernt"><span class="rv-ic" aria-hidden="true"><GraduationCap size={20} /></span><span class="rv-m"><span class="rv-t">{t('What the app learned')}</span><span class="rv-s">{t('Month card and year letter')}</span></span><ChevronRight class="rv-chev" size={20} aria-hidden="true" /></a></li>
    <li><a class="rv-row" href="#/jahr" data-m-row="jahr"><span class="rv-ic" aria-hidden="true"><Images size={20} /></span><span class="rv-m"><span class="rv-t">{t('Your year as pictures')}</span><span class="rv-s">{t('Your trips of a year as a picture story')}</span></span><ChevronRight class="rv-chev" size={20} aria-hidden="true" /></a></li>
    <li><a class="rv-row" href="#/quiz" data-m-row="quiz"><span class="rv-ic" aria-hidden="true"><CircleHelp size={20} /></span><span class="rv-m"><span class="rv-t">{t('Quiz the evening before')}</span><span class="rv-s">{t('3 questions on gear and route, your own ones too')}</span></span><ChevronRight class="rv-chev" size={20} aria-hidden="true" /></a></li>
    <li><a class="rv-row" href="#/debrief/pace" data-m-row="pace"><span class="rv-ic" aria-hidden="true"><Gauge size={20} /></span><span class="rv-m"><span class="rv-t">{t('Your pace')}</span><span class="rv-s">{t('How fast you ride, from your own rides')}</span></span><ChevronRight class="rv-chev" size={20} aria-hidden="true" /></a></li>
    <li><a class="rv-row" href="#/debrief/sammlung" data-m-row="sammlung"><span class="rv-ic" aria-hidden="true"><LayoutGrid size={20} /></span><span class="rv-m"><span class="rv-t">{t('Collection wall')}</span><span class="rv-s">{t('Stamps, passes, summits and new ground on one page')}</span></span><ChevronRight class="rv-chev" size={20} aria-hidden="true" /></a></li>
    <li><a class="rv-row" href="#/debrief/paesse" data-m-row="paesse"><span class="rv-ic" aria-hidden="true"><Mountain size={20} /></span><span class="rv-m"><span class="rv-t">{t('Passes')}</span><span class="rv-s">{t('Passes you rode over as yellow signs')}</span></span><ChevronRight class="rv-chev" size={20} aria-hidden="true" /></a></li>
    <li><a class="rv-row" href="#/debrief/freude" data-m-row="freude"><span class="rv-ic" aria-hidden="true"><Smile size={20} /></span><span class="rv-m"><span class="rv-t">{t('What made it good?')}</span><span class="rv-s">{t('Fun, nature, flow and company of your tours')}</span></span><ChevronRight class="rv-chev" size={20} aria-hidden="true" /></a></li>
    <li><a class="rv-row" href="#/debrief/technik" data-m-row="technik"><span class="rv-ic" aria-hidden="true"><Bike size={20} /></span><span class="rv-m"><span class="rv-t">{t('Riding technique diary')}</span><span class="rv-s">{t('What you practised and want to practise')}</span></span><ChevronRight class="rv-chev" size={20} aria-hidden="true" /></a></li>
    <li><a class="rv-row" href="#/debrief/tourenpass" data-m-row="tourenpass"><span class="rv-ic" aria-hidden="true"><Stamp size={20} /></span><span class="rv-m"><span class="rv-t">{t('Tour pass')}</span><span class="rv-s">{t('A stamp for every trip you looked back on')}</span></span><ChevronRight class="rv-chev" size={20} aria-hidden="true" /></a></li>
  </ul>
</section>

<style>
  .vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
</style>
