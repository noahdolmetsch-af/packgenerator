<script module>
  // v0.116.0 «Strava-Verbindung» (4b, S4): a changed Strava bike asks here, on top, until you choose
  export const slot = 'vor-abfrage';
  export const order = 10;
  export const show = (h) => !h.editing;
</script>

<script>
  import StravaChanges from '../../../strava/StravaChanges.svelte';
  import { phone } from '../../../media.svelte.js';
</script>

<StravaChanges wide={!phone.matches} />
