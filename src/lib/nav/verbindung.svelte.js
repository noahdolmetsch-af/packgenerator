/**
 * The address whose path line knows «hängt zusammen mit …» right now (the list itself, without the steps of the path): the «?» window of that page
 * shows it (nav/Verbindung.svelte) and the line «Weiter zu …» at the end of that page stays away (one list, not two).
 */
export const verbunden = $state({ hash: '', list: [] });
/** The address whose path line is drawn right now: the row of chips under the tabs drops there (one row says where you are, not two). */
export const pfadZeigt = $state({ hash: '' });
