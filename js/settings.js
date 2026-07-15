/**
 * Project Luna - Settings Controller
 */

document.addEventListener('DOMContentLoaded', () => {
    const apiKeyInput = document.getElementById('api-key-input');
    const btnToggleApiKey = document.getElementById('btn-toggle-api-key');
    const themeCheckbox = document.getElementById('theme-checkbox');
    const themeToggle = document.getElementById('theme-toggle');
    const btnSave = document.getElementById('btn-save-settings');
    const btnBack = document.getElementById('btn-back');

    // 1. 初始化資料載入
    const savedApiKey = window.Database.getApiKey();
    apiKeyInput.value = savedApiKey;

    const savedTheme = window.Database.getTheme();
    if (savedTheme === 'pure-black') {
        document.body.classList.add('pure-black');
        themeCheckbox.checked = true;
        themeToggle.classList.add('active');
    }

    // 2. 監聽返回按鈕
    btnBack.addEventListener('click', () => {
        window.location.href = 'index.html';
    });

    // 3. 切換 API Key 顯示與隱藏
    btnToggleApiKey.addEventListener('click', () => {
        if (apiKeyInput.type === 'password') {
            apiKeyInput.type = 'text';
            btnToggleApiKey.innerHTML = `
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                    <line x1="1" y1="1" x2="23" y2="23"></line>
                </svg>
            `;
        } else {
            apiKeyInput.type = 'password';
            btnToggleApiKey.innerHTML = `
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                </svg>
            `;
        }
    });

    // 4. 深色模式開關視覺效果
    themeCheckbox.addEventListener('change', () => {
        if (themeCheckbox.checked) {
            document.body.classList.add('pure-black');
            themeToggle.classList.add('active');
        } else {
            document.body.classList.remove('pure-black');
            themeToggle.classList.remove('active');
        }
    });

    // 5. 儲存設定
    btnSave.addEventListener('click', () => {
        const apiKey = apiKeyInput.value.trim();
        const theme = themeCheckbox.checked ? 'pure-black' : 'dark';

        window.Database.setApiKey(apiKey);
        window.Database.setTheme(theme);

        // 顯示儲存成功效果（這裡使用一個簡單的提示）
        alert('設定已儲存！');
        window.location.href = 'index.html';
    });
});
