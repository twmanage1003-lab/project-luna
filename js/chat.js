/**
 * Project Luna - Chat Room Controller
 */

document.addEventListener('DOMContentLoaded', async () => {
    // 1. 初始化佈景主題
    const savedTheme = window.Database.getTheme();
    if (savedTheme === 'pure-black') {
        document.body.classList.add('pure-black');
    }

    // 2. 獲取角色 ID 參數
    const urlParams = new URLSearchParams(window.location.search);
    const charId = urlParams.get('id');
    if (!charId) {
        window.location.href = 'index.html';
        return;
    }

    // 載入角色設定
    const character = await window.CharacterAPI.getCharacter(charId);
    if (!character) {
        alert('找不到該角色的設定，將返回首頁。');
        window.location.href = 'index.html';
        return;
    }

    // 3. DOM 元素綁定
    const btnBack = document.getElementById('btn-back');
    const btnClearChat = document.getElementById('btn-clear-chat');
    const chatCharName = document.getElementById('chat-char-name');
    const chatCharTitle = document.getElementById('chat-char-title');
    const charAvatarContainer = document.getElementById('char-avatar-container');
    
    const btnToggleFixedStory = document.getElementById('btn-toggle-fixed-story');
    const fixedStoryPanel = document.getElementById('fixed-story-panel');
    const fixedStoryText = document.getElementById('fixed-story-text');
    
    const messagesBox = document.getElementById('messages-box');
    const aiTypingIndicator = document.getElementById('ai-typing-indicator');
    
    const inputBar = document.getElementById('input-bar');
    const btnToggleAction = document.getElementById('btn-toggle-action-mode');
    const messageInput = document.getElementById('message-input');
    const btnSend = document.getElementById('btn-send-message');

    // Modal
    const clearConfirmModal = document.getElementById('clear-confirm-modal');
    const clearModalBtnCancel = document.getElementById('clear-modal-btn-cancel');
    const clearModalBtnConfirm = document.getElementById('clear-modal-btn-confirm');

    let isActionMode = false;
    let isGenerating = false;

    // 4. 渲染角色基本資訊
    chatCharName.innerText = character.name;
    chatCharTitle.innerText = character.occupation || 'AI 伴侶';
    
    // 頭像渲染
    if (character.id === 'char_xiaojingchen') {
        charAvatarContainer.innerHTML = `<div class="avatar avatar-xjc" style="width: 40px; height: 40px; font-size: 15px;">蕭</div>`;
    } else {
        charAvatarContainer.innerHTML = `<div class="avatar avatar-gen" style="width: 40px; height: 40px; font-size: 15px;">${character.name.charAt(0)}</div>`;
    }

    // 固定劇情渲染
    fixedStoryText.innerHTML = `
        <p style="margin-bottom: 8px;"><strong>世界觀設定：</strong>${character.worldView || '未特別設定世界觀。'}</p>
        <p><strong>固定劇情 (Fixed Header)：</strong>${character.fixedHeader || '未特別設定場景。'}</p>
    `;

    // 5. 監聽 AppBar 控制
    btnBack.addEventListener('click', () => {
        window.location.href = 'index.html';
    });

    // 固定劇情展開與收合
    btnToggleFixedStory.addEventListener('click', () => {
        fixedStoryPanel.classList.toggle('expanded');
    });

    // 6. 訊息渲染輔助函式
    function appendMessageToScreen(sender, content, isAction = false) {
        const wrapper = document.createElement('div');
        
        if (isAction) {
            wrapper.className = 'msg-wrapper action-msg';
            wrapper.innerHTML = `
                <div class="msg-bubble">${content}</div>
            `;
        } else {
            wrapper.className = `msg-wrapper ${sender}`;
            const avatarHtml = sender === 'assistant' 
                ? (character.id === 'char_xiaojingchen' ? `<div class="avatar avatar-xjc" style="width: 32px; height: 32px; font-size: 13px;">蕭</div>` : `<div class="avatar avatar-gen" style="width: 32px; height: 32px; font-size: 13px;">${character.name.charAt(0)}</div>`)
                : '';
            
            wrapper.innerHTML = `
                ${avatarHtml}
                <div class="msg-bubble">${content}</div>
            `;
        }
        
        messagesBox.appendChild(wrapper);
        scrollToBottom();
        return wrapper;
    }

    function scrollToBottom() {
        messagesBox.scrollTop = messagesBox.scrollHeight;
    }

    // 7. 載入歷史訊息
    async function loadHistory() {
        messagesBox.innerHTML = '';
        const history = await window.ChatAPI.getMessages(charId);
        
        if (history.length === 0) {
            // 若無歷史訊息，可插入一條以行動模式呈現的開場白
            const initialAction = character.id === 'char_xiaojingchen' 
                ? `*蕭景琛正靠在辦公椅背上，微合著雙眼，指尖輕輕敲擊著辦公桌。當聽到你進來的腳步聲，他緩緩睜開眼，目光冷冽而深邃。*「說吧，什麼事。」`
                : `*${character.name} 看著你，等待著你的話語。*`;
            
            appendMessageToScreen('assistant', initialAction, true);
        } else {
            history.forEach(msg => {
                appendMessageToScreen(msg.sender, msg.content, msg.isAction);
            });
        }
        scrollToBottom();
    }

    // 8. 輸入框自適應高度
    messageInput.addEventListener('input', () => {
        messageInput.style.height = 'auto';
        messageInput.style.height = (messageInput.scrollHeight) + 'px';
    });

    // 9. 行動模式切換
    btnToggleAction.addEventListener('click', () => {
        if (isGenerating) return;
        isActionMode = !isActionMode;
        if (isActionMode) {
            btnToggleAction.classList.add('active');
            inputBar.classList.add('action-active');
            messageInput.placeholder = '輸入行動與台詞...（系統會自動加上星號）';
        } else {
            btnToggleAction.classList.remove('active');
            inputBar.classList.remove('action-active');
            messageInput.placeholder = '說點什麼...';
        }
    });

    // 10. 記憶更新 Toast 效果
    function showMemoryToast() {
        const toast = document.createElement('div');
        toast.className = 'memory-updated-toast';
        toast.innerHTML = `
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            <span>長期記憶與喜好已同步更新</span>
        `;
        document.body.appendChild(toast);
        // 動態動畫完成後移除
        setTimeout(() => {
            toast.remove();
        }, 4000);
    }

    // 11. 發送訊息
    async function handleSend() {
        if (isGenerating) return;
        let text = messageInput.value.trim();
        if (!text) return;

        // 如果是行動模式，將文字前後包裹星號，且將標記設為 isAction = true
        let actualContent = text;
        let sendIsAction = false;
        
        if (isActionMode) {
            // 如果使用者自己手動打星號，不再重複包裹
            if (!text.startsWith('*') || !text.endsWith('*')) {
                actualContent = `*${text}*`;
            }
            sendIsAction = true;
        } else {
            // 偵測是否整句都是星號包裹，若是，亦可自動辨識為 action
            if (text.startsWith('*') && text.endsWith('*')) {
                sendIsAction = true;
            }
        }

        // 清空輸入並還原高度
        messageInput.value = '';
        messageInput.style.height = '44px';

        // 渲染使用者訊息
        appendMessageToScreen('user', actualContent, sendIsAction);
        
        // 進入生成狀態
        isGenerating = true;
        messageInput.disabled = true;
        btnSend.disabled = true;
        aiTypingIndicator.style.display = 'block';
        scrollToBottom();

        // 建立 AI 回覆的容器，準備串流渲染
        let aiWrapper = null;
        let aiBubble = null;

        await window.ChatAPI.sendMessageStream(
            charId,
            actualContent,
            sendIsAction,
            // onChunk
            (chunk) => {
                // 收到第一個 chunk 時，初始化 AI 訊息 DOM
                if (!aiWrapper) {
                    aiTypingIndicator.style.display = 'none';
                    
                    aiWrapper = document.createElement('div');
                    // 預設先給普通的 assistant class，完成後若有星號再轉換為 action-msg
                    aiWrapper.className = 'msg-wrapper assistant';
                    
                    const avatarHtml = character.id === 'char_xiaojingchen' 
                        ? `<div class="avatar avatar-xjc" style="width: 32px; height: 32px; font-size: 13px;">蕭</div>`
                        : `<div class="avatar avatar-gen" style="width: 32px; height: 32px; font-size: 13px;">${character.name.charAt(0)}</div>`;
                    
                    aiWrapper.innerHTML = `
                        ${avatarHtml}
                        <div class="msg-bubble"></div>
                    `;
                    messagesBox.appendChild(aiWrapper);
                    aiBubble = aiWrapper.querySelector('.msg-bubble');
                }
                
                aiBubble.innerText += chunk;
                scrollToBottom();
            },
            // onDone
            (aiMsg) => {
                isGenerating = false;
                messageInput.disabled = false;
                btnSend.disabled = false;
                aiTypingIndicator.style.display = 'none';
                messageInput.focus();

                // 檢查 AI 最終回覆是否符合行動模式（若以星號包裹）
                if (aiMsg && aiMsg.isAction) {
                    if (aiWrapper) {
                        aiWrapper.className = 'msg-wrapper action-msg';
                        // 移除頭像
                        const avatar = aiWrapper.querySelector('.avatar');
                        if (avatar) avatar.remove();
                    }
                }
                
                showMemoryToast();
            },
            // onError
            (err) => {
                isGenerating = false;
                messageInput.disabled = false;
                btnSend.disabled = false;
                aiTypingIndicator.style.display = 'none';
                alert(err.message || '呼叫 AI 發生錯誤。');
            }
        );
    }

    // 監聽發送按鈕
    btnSend.addEventListener('click', handleSend);

    // 監聽 Enter 鍵發送（Shift+Enter 則換行）
    messageInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    });

    // 12. 清除歷史紀錄 Modal 控制
    btnClearChat.addEventListener('click', () => {
        clearConfirmModal.classList.add('active');
    });

    clearModalBtnCancel.addEventListener('click', () => {
        clearConfirmModal.classList.remove('active');
    });

    clearModalBtnConfirm.addEventListener('click', async () => {
        await window.ChatAPI.clearMessages(charId);
        clearConfirmModal.classList.remove('active');
        await loadHistory();
    });

    // 首次初始化載入歷史紀錄
    await loadHistory();
});
