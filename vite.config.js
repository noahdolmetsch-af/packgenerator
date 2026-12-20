import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { VitePWA } from 'vite-plugin-pwa';
import { sizeGuard } from './scripts/size-guard.mjs';
import { viewportZoom } from './scripts/viewport-zoom.mjs';
import { bootShell } from './scripts/boot-shell.mjs';
import { deSplit } from './scripts/de-split.mjs';
import { startGroupTests } from './scripts/start-chunks.mjs';

// GitHub Pages serves the app from https://<user>.github.io/packgenerator/.
// A test link (a Vercel preview per pull request, or a Cloudflare Pages preview, so Noah can test
// before the merge) serves it from the root. Cloudflare Pages sets CF_PAGES=1 during its build.
const vercel = !!process.env.VERCEL || !!process.env.CF_PAGES;
const base = vercel ? '/' : '/packgenerator/';

import { writeNewsIndex } from './scripts/news.mjs';

// Version at merge time (Noah 27.10.2026 «1a»): the version comes from the order of merges on main
// (scripts/news.mjs), not from package.json; this also writes src/lib/news/index.gen.js.
const pkg = { version: writeNewsIndex().version };

// Speicher (Noah 23.11.2026): Chrome counts every map tile it kept as an «opaque» answer (an <img> without CORS) with about
// 8 MB, although it is 25 KB. The tiles are now asked for with CORS; an old opaque answer must not be handed to such a
// request (the browser would refuse it), so it is dropped and the tile comes from the network. Stands alone: Workbox
// copies the functions into the worker as text.
const noOpaqueForCors = {
  cachedResponseWillBeUsed: async ({ cachedResponse, request }) => (cachedResponse && cachedResponse.type === 'opaque' && request.mode === 'cors' ? null : cachedResponse),
};

// «Grösse» (06.12.2026): the modules the start imports statically go into two chunks instead of 330 small ones (scripts/start-chunks.mjs)
const START = startGroupTests();

export default defineConfig({
  base,
  preview: { host: "127.0.0.1" },
  server: { host: "0.0.0.0", allowedHosts: ["terminal.local"] },
  // Replaces __APP_VERSION__ in the code with the version (scripts/news.mjs).
  // APP_VERSION_OVERRIDE: only the update test (tests/e2e/live/update.spec.js) builds an «older» app with it.
  define: { __APP_VERSION__: JSON.stringify(process.env.APP_VERSION_OVERRIDE || pkg.version), __PREVIEW__: JSON.stringify(vercel) },
  // v0.21.0: Vitest runs the unit tests only; the browser test in tests/e2e runs with `npm run e2e`.
  test: { include: ['tests/*.test.js'] },
  // «Grösse» (19.10.2026): vh and vw stay the screen size while the app is zoomed (scripts/viewport-zoom.mjs)
  css: { postcss: { plugins: [viewportZoom()] } },
  // Kleine Apps (Noah 14.10.2026): each small app is its own page …/apps/<key>/ with its own manifest
  // (public/apps/<key>/), so the phone installs it with its own icon; same bundle, same data.
  build: {
    rolldownOptions: {
      input: {
        main: 'index.html',
        meditation: 'apps/meditation/index.html',
        packliste: 'apps/packliste/index.html',
        velopflege: 'apps/velopflege/index.html',
        werkzeug: 'apps/werkzeug/index.html',
        kursblick: 'apps/kursblick/index.html',
        // Termine buchen (BU2 + BU3): the page the people who book open, without the app
        buchen: 'buchen/index.html',
      },
      output: {
        // Tempo «Seiten später laden» (19.10.2026): pages load on their first visit (App.svelte PAGES), the rest
        // is split automatically. Only the icons go into one file, else each icon would be its own small file.
        codeSplitting: { groups: [{ name: 'icons', test: /node_modules[\\/]@lucide/ },
          // «Grösse» (06.12.2026): the German texts are the two virtual modules of scripts/de-split.mjs (the first screen's: «de-core»,
          // read before it; the rest: «de-rest», read right after it). They stay two files of their own, so a page's chunk never holds them.
          { name: 'de-core', test: /virtual:de-core/ },
          { name: 'start-lib', includeDependenciesRecursively: false, test: START.lib },
          { name: 'start-ui', includeDependenciesRecursively: false, test: START.ui },
          { name: 'de-rest', test: /virtual:de-rest/ }] },
      },
    },
  },
  plugins: [
    svelte(),
    // «Grösse» (06.12.2026): the German texts in two sets, the first screen's (virtual:de-core) and the rest (virtual:de-rest), scripts/de-split.mjs
    deSplit(),
    // «Sofort ein Bild» (23.11.2026): the quiet frame of index.html, its colours read from app.css (scripts/boot-shell.mjs)
    bootShell(),
    // Wächter: no JavaScript file over 3 MB (the offline store keeps up to 6 MiB per file)
    sizeGuard(),
    // 20.10.2026 (src/lib/behind.js): version.json tells an app stuck on an old offline copy that a newer one is
    // online. It is not in the offline copy (globPatterns has no json), so it always comes from the internet.
    {
      name: 'version-json',
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ version: process.env.APP_VERSION_OVERRIDE || pkg.version }) });
      },
    },
    VitePWA({
      // 27.11.2026 (Noah: «die App lädt von alleine immer wieder neu»): a new service worker WAITS (no skipWaiting) and is only
      // switched on while the app is in the background (src/lib/swupdate.js sends SKIP_WAITING), so the open page never changes under the person's hands.
      registerType: 'prompt',
      includeAssets: ['icons/*.svg', 'icons/*.png'],
      manifest: {
        name: 'Pack Generator',
        short_name: 'Pack',
        description: 'Gear inventory, packing and debriefs. Works offline.',
        start_url: base,
        scope: base,
        display: 'standalone',
        background_color: '#D9DED4',
        theme_color: '#0F2E27',
        icons: [
          { src: 'icons/app-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/app-512.png', sizes: '512x512', type: 'image/png' },
        ],
        // Quick note (v0.19.3, answer 3a): long-press the app icon → "New note"; and Pack Generator
        // in the Android share sheet (text and links; a photo is added in the note itself).
        // Paket U3 «Live-Karte» (Noah 19.10.2026 «2a»): long-press the app icon → «Start a ride».
        // The phone shows these names as they are (a manifest has no t()), so they are in German, the
        // language of the app on Noah's phone (check of 27.10.2026: they were still in English).
        shortcuts: [{ name: 'Neue Notiz', short_name: 'Notiz', url: `${base}#/inbox/new`, icons: [{ src: 'icons/app-192.png', sizes: '192x192' }] }, { name: 'Ausfahrt starten', short_name: 'Ausfahrt', url: `${base}#/live`, icons: [{ src: 'icons/app-192.png', sizes: '192x192' }] }],
        // v0.41.0 (Noah 5): a GPX file shared from another app ("Teilen an Pack Generator") opens the
        // ride upload. A file needs POST with multipart/form-data; the service worker answers that POST
        // (public/share-target.js): a file goes to #/debrief/ride/shared, text and links still go to
        // the Inbox quick note as ?title=…&text=…&url=… (the GET of v0.19.3).
        share_target: {
          action: `${base}share-target`,
          method: 'POST',
          enctype: 'multipart/form-data',
          params: {
            title: 'title',
            text: 'text',
            url: 'url',
            // Noah 19.10.2026 «2b»: a shared picture always goes to «Dokumente» (field "doc"); a TWINT screenshot
            // is chosen in Rechnungen instead («Choose a TWINT screenshot», QR6). P3b «Abgleich Handy–Computer»: a backup file (.json) shared to the app opens «Check import»
            files: [
              { name: 'ride', accept: ['.gpx', '.tcx', 'application/gpx+xml', 'application/vnd.garmin.tcx+xml', 'application/xml', 'text/xml'] },
              { name: 'backup', accept: ['.json', 'application/json'] },
              // Dokumente-PDF: photos and PDFs from the gallery or other apps go to «Dokumente» (field "doc")
              { name: 'doc', accept: ['image/jpeg', 'image/png', 'image/webp', 'image/*', 'application/pdf', '.pdf', '.jpg', '.jpeg', '.png'] },
            ],
          },
        },
      },
      workbox: {
        skipWaiting: false,
        clientsClaim: true,
        // Everything the app needs is stored on the device at install time.
        // v0.44.1 (AP22): the Latin fonts too (about 350 KB), else offline the app falls back to the system font.
        // Paket NE: mjs too (the PDF reader's worker), so PDFs in notes open offline.
        globPatterns: ['**/*.{js,mjs,css,html,svg,png,webmanifest}', '**/*-latin-*.woff2'],
        // Noah «3b» 19.12.2026 (Thread «App kleiner und schlanker machen»): the PDF reader (pdf.js and its worker) and the HEIC
        // photo converter are about 3.2 MB raw and used rarely; they are not stored at install time but on first use (runtime
        // rule below), so the phone keeps 3 MB less in the app files and every update downloads less.
        globIgnores: ['assets/heic2any-*.js', 'assets/pdf-*.js', 'assets/pdf.worker.min-*.mjs'],
        // v0.68.0: the one app bundle passed Workbox's default 2 MiB; without this it would not be stored
        // on the device and the app would not start offline. 4 MiB leaves room.
        // v0.135.0 «Paket 2» (Meditation, Timer, Training, Rechnungen): the bundle passed 4 MiB (about 4.4 MB);
        // 6 MiB keeps the app stored on the device and offline.
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        // v0.41.0: the small handler for the shared file (POST), loaded before Workbox's own routes.
        // Erinnerungen aufs Handy (Web-Push): show the messages of api/push.js and open the app on a tap.
        // «Offline hören» (Noah 20.12.2026): hoeren-offline-sw.js plays the episodes and chapters kept on the phone.
        importScripts: ['update-sw.js', 'share-target.js', 'push-sw.js', 'offline-map-sw.js', 'hoeren-offline-sw.js'],
        // 19.10.2026: the server project «packgen» serves this app too; its service worker must never answer
        // /api/… (the Google and Strava logins come back to /api/…/callback and would land in the app instead).
        navigateFallbackDenylist: [/^\/api\//],
        runtimeCaching: [
          {
            // The rarely used big tools left out of the install-time cache above: stored the first time they are opened,
            // so they work offline from then on. Hashed names; the oldest entries go when a new version brings new ones.
            urlPattern: /\/assets\/(heic2any|pdf|pdf\.worker\.min)-[^/]+\.m?js$/,
            handler: 'CacheFirst',
            options: { cacheName: 'pg-werkzeuge', expiration: { maxEntries: 8 }, cacheableResponse: { statuses: [200] } },
          },
          {
            // «Bilder bei jeder Neuheit» (Noah 23.11.2026): the pictures of «What is new» (public/news/) are not in the install-time
            // cache (globPatterns has no webp, they would be megabytes); a picture seen once stays, so the card reads the same offline.
            urlPattern: /\/news\/[^/]+\/\d+-(nachher|vorher)\.webp$/,
            handler: 'CacheFirst',
            options: { cacheName: 'pg-news-bilder', expiration: { maxEntries: 600 }, cacheableResponse: { statuses: [200] } },
          },
          {
            // Paket L «Werkzeugkasten»: «Freistellen» loads its reader once from jsdelivr (the model itself is
            // kept by transformers.js in its own cache), «Bildformat» its HEIC reader; kept here so both work
            // offline afterwards.
            urlPattern: /^https:\/\/cdn\.jsdelivr\.net\/npm\/(@huggingface\/transformers|onnxruntime-web|onnxruntime-common|heic2any)@/,
            handler: 'CacheFirst',
            options: { cacheName: 'pg-cutout-lib', expiration: { maxEntries: 40, maxAgeSeconds: 60 * 60 * 24 * 365 } },
          },
          {
            // Trail Journal fonts: cached after the first online visit.
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'google-fonts', expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 } },
          },
          {
            // Paket J #161: the swisstopo map tiles you looked at stay for the mountains without the internet.
            urlPattern: /^https:\/\/wmts\.geo\.admin\.ch\/.*/,
            handler: 'CacheFirst',
            options: { cacheName: 'swisstopo-tiles', expiration: { maxEntries: 800, maxAgeSeconds: 60 * 60 * 24 * 30 }, cacheableResponse: { statuses: [200] }, plugins: [noOpaqueForCors] },
          },
          {
            // Paket S «Reise-Spur»: OpenStreetMap tiles seen once stay for the tour map offline (swisstopo: Paket J's «swisstopo-tiles»).
            urlPattern: /^https:\/\/tile\.openstreetmap\.org\/.*/,
            handler: 'CacheFirst',
            options: { cacheName: 'osm-tiles', expiration: { maxEntries: 600, maxAgeSeconds: 60 * 60 * 24 * 30 }, cacheableResponse: { statuses: [200] }, plugins: [noOpaqueForCors] },
          },
          {
            // Paket L2 «Bilderkennung»: the recognition (MediaPipe script, WebAssembly, models; about 30 MB) is
            // NOT in the install-time cache; it is kept here after its first use, so it works offline after.
            urlPattern: /^https:\/\/(cdn\.jsdelivr\.net\/npm\/@mediapipe\/|storage\.googleapis\.com\/mediapipe-models\/)/,
            handler: 'CacheFirst',
            options: { cacheName: 'vision-models', expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 }, cacheableResponse: { statuses: [0, 200] } },
          },
        ],
      },
    }),
    // Termine buchen (BU2 + BU3): the booking page is a plain web page for the people who book: no
    // manifest and no service worker (they should not install the app or get its offline files).
    {
      name: 'booking-page-plain',
      enforce: 'post',
      transformIndexHtml: {
        order: 'post',
        handler: (html) => (html.includes('<title>Termin buchen</title>') ? html.replace(/<link rel="manifest"[^>]*>/g, '').replace(/<script id="vite-plugin-pwa:register-sw"[^>]*><\/script>/g, '') : html),
      },
    },
    // Kleine Apps: a small app's page keeps only its own manifest (the PWA plugin adds the big app's one too).
    {
      name: 'mini-app-manifest',
      enforce: 'post',
      transformIndexHtml: {
        order: 'post',
        handler: (html) => (/apps\/[a-z]+\/manifest\.webmanifest/.test(html) ? html.replace(/<link rel="manifest" href="[^"]*\/manifest\.webmanifest">/g, (m) => (/apps\//.test(m) ? m : '')) : html),
      },
    },
  ],
});
