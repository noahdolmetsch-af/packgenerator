<script>
  /**
   * «Einstieg» of a page (plan notes/bereich-einstieg, Noah 15.10.2026 «1a 2a 3a 4a»; GPX-Weg «Dein Tempo», Noah 15.10.2026 «1-5 a»).
   * Since «Hilfe und Inhalt zuerst» (Noah 01.12.2026 «1-5a», Paket 2) it is no longer a card on the page: the content stands first and
   * help has one place, the «?» window (nav/HelpButton → ui/GuideSheet.svelte). This part only says what the guide of the page holds:
   * a kicker, a title and one sentence, the steps, one tip, one «Good to know» and the links. All texts arrive translated (t() at the caller).
   */
  import { sayHere } from '../pageinfo/here.svelte.js';

  let { key, kicker, title, sub = '', steps = [], tip = '', know = '', links = [] } = $props();
  // an object would lose its identity inside the page's help state: it travels as text
  $effect(() => sayHere({ guide: JSON.stringify({ key, kicker, title, sub, steps, tip, know, links }) }));
</script>
