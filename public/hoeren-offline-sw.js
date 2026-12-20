/*
 * «Offline hören» (Noah 20.12.2026 «1a … 2a»): the service worker part that plays the episodes and audiobook chapters kept on this phone.
 * Loaded into the generated worker with importScripts (vite.config.js workbox.importScripts), so this listener runs before Workbox's routes.
 *
 * - Only GET requests whose address is in the kept list (an in-memory set of the cache's keys, reloaded when the app says it changed).
 *   Every other request goes on untouched.
 * - The player asks for pieces (Range: bytes=…) when it starts or you jump: the piece is cut from the kept file (206); without a range
 *   the whole file (200).
 *
 * Mirror of src/lib/hoeren/offline.js (OFFLINE_CACHE, SW_MESSAGE, rangeOf): tests/hoeren-offline.test.js checks that both say the same.
 */
(function () {
  var CACHE = 'pg-hoeren-offline';
  var MESSAGE = 'pg-hoeren-offline-changed';

  var keys = null; // Set of the kept addresses, or null while loading
  var loading = null;

  function load() {
    loading = caches
      .open(CACHE)
      .then(function (c) {
        return c.keys();
      })
      .then(function (rs) {
        keys = new Set(
          rs.map(function (r) {
            return r.url;
          }),
        );
        return keys;
      })
      .catch(function () {
        keys = new Set();
        return keys;
      });
    return loading;
  }

  function rangeOf(header, size) {
    var m = /^bytes=(\d*)-(\d*)$/.exec(String(header || '').trim());
    if (!m || (!m[1] && !m[2]) || !size) return null;
    var start;
    var end;
    if (!m[1]) {
      start = Math.max(0, size - Number(m[2]));
      end = size - 1;
    } else {
      start = Number(m[1]);
      end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
    }
    return start <= end && start < size ? { start: start, end: end } : null;
  }

  function answer(req) {
    return caches
      .open(CACHE)
      .then(function (c) {
        return c.match(req.url, { ignoreVary: true });
      })
      .then(function (hit) {
        if (!hit) return fetch(req);
        var range = req.headers.get('range');
        if (!range) return hit;
        return hit.blob().then(function (blob) {
          var r = rangeOf(range, blob.size);
          if (!r) return new Response(null, { status: 416, headers: { 'content-range': 'bytes */' + blob.size } });
          return new Response(blob.slice(r.start, r.end + 1), {
            status: 206,
            headers: {
              'content-type': hit.headers.get('content-type') || 'audio/mpeg',
              'content-range': 'bytes ' + r.start + '-' + r.end + '/' + blob.size,
              'content-length': String(r.end - r.start + 1),
              'accept-ranges': 'bytes',
            },
          });
        });
      });
  }

  self.addEventListener('message', function (e) {
    if (e && e.data && e.data.type === MESSAGE) load();
  });

  self.addEventListener('fetch', function (event) {
    var req = event.request;
    if (req.method !== 'GET' || !/^https:\/\//.test(req.url)) return;
    if (keys && !keys.has(req.url)) return;
    if (!keys) {
      // still loading: only audio and media requests wait for the list (everything else goes on at once)
      if (req.destination !== 'audio' && req.destination !== 'video' && !req.headers.get('range')) return;
      event.respondWith(
        (loading || load()).then(function (set) {
          return set.has(req.url) ? answer(req) : fetch(req);
        }),
      );
      return;
    }
    event.respondWith(answer(req));
  });

  load();
})();
