<script>
  /**
   * «Jedes Ding hat ein ⋯» (Noah 06.12.2026 «1b 2a 3a 4b»): wraps one thing (a chip, a row, a card) and gives it the menu of
   * the app: a «…» button that is always there, a right click on a computer and a long press on a phone open the same list.
   * The verbs and their order come from ui/itemverbs.js; the list itself is ui/MoreActions.svelte (a sheet on a phone, a
   * list under the button on a computer, Escape, arrow keys and the focus back are done there).
   *
   *   <ItemMenu name="Sauna" verbs={{ rename: …, replace: …, remove: … }}><button …>Sauna</button></ItemMenu>
   *
   * name     what the menu is about (head line and the button's name for the screen reader)
   * verbs    { rename, replace, copy, move, hide, remove }: a function or { run, explain }; leave out what does not fit
   * button   false: no «…» button (a quiet chip); the long press and the right click still open the list
   * title    the head line of the list (default: the name)
   * extra    more entries of this one place (not a verb of the app), shown before «Delete»: [{ name, explain, icon, run }]
   * sheet    always as a sheet, also on a computer: for a chip inside a column that scrolls or clips (the list under the button would be cut off there)
   */
  import MoreActions from './MoreActions.svelte';
  import { longPress } from './longpress.js';
  import { itemActions } from './itemverbs.js';
  import { t } from '../i18n.svelte.js';

  let { name = '', verbs = {}, extra = [], button = true, small = true, title = '', sheet = false, children } = $props();
  let menu = $state();
  const actions = $derived.by(() => {
    const list = itemActions(verbs);
    if (!extra.length) return list;
    const at = list.findIndex((a) => a.danger);
    return at < 0 ? [...list, ...extra] : [...list.slice(0, at), ...extra, ...list.slice(at)];
  });
</script>

{#if actions.length}
  <span class="im" data-item-menu use:longPress={() => menu?.show()}>
    {@render children?.()}
    <MoreActions bind:this={menu} {small} {sheet} quiet={!button} title={title || name} label={t('More for {name}', { name })} {actions} />
  </span>
{:else}
  {@render children?.()}
{/if}

<style>
  .im {
    display: inline-flex;
    align-items: center;
    min-width: 0;
  }
</style>
