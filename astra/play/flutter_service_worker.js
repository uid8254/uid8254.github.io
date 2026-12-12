'use strict';
const MANIFEST = 'flutter-app-manifest';
const TEMP = 'flutter-temp-cache';
const CACHE_NAME = 'flutter-app-cache';

const RESOURCES = {"flutter_bootstrap.js": "335501cfb67723c258a97333ecec1a1c",
"version.json": "1313fdae85da64a79392f3f638210f6b",
"index.html": "aa9f5dfd6605e6bd23cbbc7c9e132b95",
"/": "aa9f5dfd6605e6bd23cbbc7c9e132b95",
"main.dart.js": "a100358bbeb50b6f5343f31c2ffd728a",
"flutter.js": "24bc71911b75b5f8135c949e27a2984e",
"favicon.png": "b67fe7d54c7292c7f6ceeb21c135a596",
"icons/Icon-192.png": "e5bd28d98433d74de460bfb2389f6c11",
"icons/Icon-maskable-192.png": "e5bd28d98433d74de460bfb2389f6c11",
"icons/Icon-maskable-512.png": "4445853b348a55eb7864249ad6e3c104",
"icons/Icon-512.png": "4445853b348a55eb7864249ad6e3c104",
"manifest.json": "6230a4266da2425a4d73bd8f4b572045",
"assets/NOTICES": "988764ad56631edfb7292a056893c633",
"assets/FontManifest.json": "dc3d03800ccca4601324923c0b1d6d57",
"assets/AssetManifest.bin.json": "533c7021fd4f55ceeb7e02360b87f07b",
"assets/packages/cupertino_icons/assets/CupertinoIcons.ttf": "33b7d9392238c04c131b6ce224e13711",
"assets/shaders/ink_sparkle.frag": "ecc85a2e95f5e9f53123dcaf8cb9b6ce",
"assets/shaders/stretch_effect.frag": "40d68efbbf360632f614c731219e95f0",
"assets/AssetManifest.bin": "050954fd0979243dd2c7c8e1dd003661",
"assets/fonts/MaterialIcons-Regular.otf": "61dcf7e98d5d79eb4f67d48074e35310",
"assets/assets/images/menu_hero.webp": "d6e2014491d8508edd84d354f09976be",
"assets/assets/sprites/player_ship.webp": "1c488d2d3b44311bc9308a353ed62387",
"assets/assets/sprites/hud_top_frame.webp": "19a2c991f8d287b2aed7c925f9e509ad",
"assets/assets/sprites/asteroid_1.webp": "c6ce133a0144e7403f9364a5c2a22a8e",
"assets/assets/sprites/bolt_player.webp": "828835df20a64f680e7b7bf081bbbf23",
"assets/assets/sprites/nebula_bg.webp": "c021f74f3af7750c5934aa22903f2520",
"assets/assets/sprites/pickup_multi.webp": "fbb4be2e4fc0f0e56b8a5427d25a54bd",
"assets/assets/sprites/shield_sphere.webp": "be94c78fe253ab614807d0a16c8d612e",
"assets/assets/sprites/bolt_enemy.webp": "fd9fd6a1a9e945400d8080b31b8630a4",
"assets/assets/sprites/muzzle_flash.webp": "0142061ee4675fa5dceeb59ed914ea2b",
"assets/assets/sprites/pickup_shield.webp": "c684b50b9048566f4610c29fc5441513",
"assets/assets/sprites/enemy_scout.webp": "b2ccfdbfb939bc033b4e8a97d9a09675",
"assets/assets/sprites/thruster_glow.webp": "715eb093de8e172102cb785a96bffd18",
"assets/assets/sprites/planet_bg.webp": "909c5c7d0b71a3e8b25e087f5de1cd48",
"assets/assets/sprites/hex_pause_btn.webp": "56b2af08dd566ae894c474c416e7b8b7",
"assets/assets/sprites/asteroid_2.webp": "1a898dba53be6384034ba195077ef000",
"assets/assets/sprites/enemy_boss.webp": "3ff7fa8870e5f9a8884268272fe305e5",
"assets/assets/sprites/enemy_cruiser.webp": "b59158e8bb33b9202a000f74a6ba3556",
"assets/assets/sprites/pickup_speed.webp": "72044164733da79791a7317825c84e82",
"canvaskit/skwasm.js": "8060d46e9a4901ca9991edd3a26be4f0",
"canvaskit/skwasm_heavy.js": "740d43a6b8240ef9e23eed8c48840da4",
"canvaskit/skwasm.js.symbols": "3a4aadf4e8141f284bd524976b1d6bdc",
"canvaskit/canvaskit.js.symbols": "a3c9f77715b642d0437d9c275caba91e",
"canvaskit/skwasm_heavy.js.symbols": "0755b4fb399918388d71b59ad390b055",
"canvaskit/skwasm.wasm": "7e5f3afdd3b0747a1fd4517cea239898",
"canvaskit/chromium/canvaskit.js.symbols": "e2d09f0e434bc118bf67dae526737d07",
"canvaskit/chromium/canvaskit.js": "a80c765aaa8af8645c9fb1aae53f9abf",
"canvaskit/chromium/canvaskit.wasm": "a726e3f75a84fcdf495a15817c63a35d",
"canvaskit/canvaskit.js": "8331fe38e66b3a898c4f37648aaf7ee2",
"canvaskit/canvaskit.wasm": "9b6a7830bf26959b200594729d73538e",
"canvaskit/skwasm_heavy.wasm": "b0be7910760d205ea4e011458df6ee01"};
// The application shell files that are downloaded before a service worker can
// start.
const CORE = ["main.dart.js",
"index.html",
"flutter_bootstrap.js",
"assets/AssetManifest.bin.json",
"assets/FontManifest.json"];

// During install, the TEMP cache is populated with the application shell files.
self.addEventListener("install", (event) => {
  self.skipWaiting();
  return event.waitUntil(
    caches.open(TEMP).then((cache) => {
      return cache.addAll(
        CORE.map((value) => new Request(value, {'cache': 'reload'})));
    })
  );
});
// During activate, the cache is populated with the temp files downloaded in
// install. If this service worker is upgrading from one with a saved
// MANIFEST, then use this to retain unchanged resource files.
self.addEventListener("activate", function(event) {
  return event.waitUntil(async function() {
    try {
      var contentCache = await caches.open(CACHE_NAME);
      var tempCache = await caches.open(TEMP);
      var manifestCache = await caches.open(MANIFEST);
      var manifest = await manifestCache.match('manifest');
      // When there is no prior manifest, clear the entire cache.
      if (!manifest) {
        await caches.delete(CACHE_NAME);
        contentCache = await caches.open(CACHE_NAME);
        for (var request of await tempCache.keys()) {
          var response = await tempCache.match(request);
          await contentCache.put(request, response);
        }
        await caches.delete(TEMP);
        // Save the manifest to make future upgrades efficient.
        await manifestCache.put('manifest', new Response(JSON.stringify(RESOURCES)));
        // Claim client to enable caching on first launch
        self.clients.claim();
        return;
      }
      var oldManifest = await manifest.json();
      var origin = self.location.origin;
      for (var request of await contentCache.keys()) {
        var key = request.url.substring(origin.length + 1);
        if (key == "") {
          key = "/";
        }
        // If a resource from the old manifest is not in the new cache, or if
        // the MD5 sum has changed, delete it. Otherwise the resource is left
        // in the cache and can be reused by the new service worker.
        if (!RESOURCES[key] || RESOURCES[key] != oldManifest[key]) {
          await contentCache.delete(request);
        }
      }
      // Populate the cache with the app shell TEMP files, potentially overwriting
      // cache files preserved above.
      for (var request of await tempCache.keys()) {
        var response = await tempCache.match(request);
        await contentCache.put(request, response);
      }
      await caches.delete(TEMP);
      // Save the manifest to make future upgrades efficient.
      await manifestCache.put('manifest', new Response(JSON.stringify(RESOURCES)));
      // Claim client to enable caching on first launch
      self.clients.claim();
      return;
    } catch (err) {
      // On an unhandled exception the state of the cache cannot be guaranteed.
      console.error('Failed to upgrade service worker: ' + err);
      await caches.delete(CACHE_NAME);
      await caches.delete(TEMP);
      await caches.delete(MANIFEST);
    }
  }());
});
// The fetch handler redirects requests for RESOURCE files to the service
// worker cache.
self.addEventListener("fetch", (event) => {
  if (event.request.method !== 'GET') {
    return;
  }
  var origin = self.location.origin;
  var key = event.request.url.substring(origin.length + 1);
  // Redirect URLs to the index.html
  if (key.indexOf('?v=') != -1) {
    key = key.split('?v=')[0];
  }
  if (event.request.url == origin || event.request.url.startsWith(origin + '/#') || key == '') {
    key = '/';
  }
  // If the URL is not the RESOURCE list then return to signal that the
  // browser should take over.
  if (!RESOURCES[key]) {
    return;
  }
  // If the URL is the index.html, perform an online-first request.
  if (key == '/') {
    return onlineFirst(event);
  }
  event.respondWith(caches.open(CACHE_NAME)
    .then((cache) =>  {
      return cache.match(event.request).then((response) => {
        // Either respond with the cached resource, or perform a fetch and
        // lazily populate the cache only if the resource was successfully fetched.
        return response || fetch(event.request).then((response) => {
          if (response && Boolean(response.ok)) {
            cache.put(event.request, response.clone());
          }
          return response;
        });
      })
    })
  );
});
self.addEventListener('message', (event) => {
  // SkipWaiting can be used to immediately activate a waiting service worker.
  // This will also require a page refresh triggered by the main worker.
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
    return;
  }
  if (event.data === 'downloadOffline') {
    downloadOffline();
    return;
  }
});
// Download offline will check the RESOURCES for all files not in the cache
// and populate them.
async function downloadOffline() {
  var resources = [];
  var contentCache = await caches.open(CACHE_NAME);
  var currentContent = {};
  for (var request of await contentCache.keys()) {
    var key = request.url.substring(origin.length + 1);
    if (key == "") {
      key = "/";
    }
    currentContent[key] = true;
  }
  for (var resourceKey of Object.keys(RESOURCES)) {
    if (!currentContent[resourceKey]) {
      resources.push(resourceKey);
    }
  }
  return contentCache.addAll(resources);
}
// Attempt to download the resource online before falling back to
// the offline cache.
function onlineFirst(event) {
  return event.respondWith(
    fetch(event.request).then((response) => {
      return caches.open(CACHE_NAME).then((cache) => {
        cache.put(event.request, response.clone());
        return response;
      });
    }).catch((error) => {
      return caches.open(CACHE_NAME).then((cache) => {
        return cache.match(event.request).then((response) => {
          if (response != null) {
            return response;
          }
          throw error;
        });
      });
    })
  );
}
