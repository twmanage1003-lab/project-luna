/**
 * Project Luna - Register PWA Service Worker
 */

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // 在本地 file:// 協議下，Service Worker 無法註冊工作
        if (window.location.protocol === 'file:') {
            console.log('PWA Service Worker - 當前為本地 file:// 開啟模式，不註冊離線快取（託管至 HTTPS 網站或 localhost 後即可支援離線安裝與使用）');
            return;
        }

        navigator.serviceWorker.register('sw.js')
            .then((registration) => {
                console.log('PWA Service Worker - 註冊成功，範圍為:', registration.scope);
            })
            .catch((error) => {
                console.error('PWA Service Worker - 註冊失敗:', error);
            });
    });
}
