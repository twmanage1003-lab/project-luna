/**
 * Project Luna - PWA Service Worker (Offline Cache Support)
 */

const CACHE_NAME = 'luna-cache-v1';
const ASSETS_TO_CACHE = [
    'index.html',
    'chat.html',
    'character.html',
    'settings.html',
    'manifest.json',
    'css/style.css',
    'js/database.js',
    'js/engines.js',
    'js/backend.js',
    'js/home.js',
    'js/chat.js',
    'js/character.js',
    'js/settings.js',
    'js/pwa-register.js',
    'icons/icon-192.png',
    'icons/icon-512.png'
];

// 安裝 Service Worker 並快取資源
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            console.log('Service Worker - 快取靜態資源檔案');
            return cache.addAll(ASSETS_TO_CACHE);
        }).then(() => {
            return self.skipWaiting();
        })
    );
});

// 啟用並清除舊快取
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cache) => {
                    if (cache !== CACHE_NAME) {
                        console.log('Service Worker - 清除過期快取:', cache);
                        return caches.delete(cache);
                    }
                })
            );
        }).then(() => {
            return self.clients.claim();
        })
    );
});

// 攔截網路請求，實現離線使用
self.addEventListener('fetch', (event) => {
    // 僅攔截同源的 GET 請求
    if (event.request.method !== 'GET') return;
    
    const requestUrl = new URL(event.request.url);
    if (requestUrl.origin !== self.location.origin) {
        // 如果是外部請求 (例如 OpenAI API)，不實施快取，直接向網路請求
        return;
    }

    event.respondWith(
        caches.open(CACHE_NAME).then((cache) => {
            // 對於 HTML 頁面（例如 chat.html?id=char_xiaojingchen），在比對時忽略 Query 參數
            return cache.match(event.request, { ignoreSearch: true }).then((cachedResponse) => {
                // 若快取命中了，直接回傳
                if (cachedResponse) {
                    return cachedResponse;
                }

                // 快取未命中，發送網路請求並動態加入快取
                return fetch(event.request).then((networkResponse) => {
                    if (networkResponse && networkResponse.status === 200) {
                        cache.put(event.request, networkResponse.clone());
                    }
                    return networkResponse;
                }).catch(() => {
                    // 網路請求失敗（離線）
                    console.log('Service Worker - 網路請求失敗，且無快取可用');
                });
            });
        })
    );
});
