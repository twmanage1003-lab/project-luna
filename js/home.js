/**
 * Project Luna - Home Controller
 */

document.addEventListener('DOMContentLoaded', async () => {
    // 1. 初始化佈景主題
    const savedTheme = window.Database.getTheme();
    if (savedTheme === 'pure-black') {
        document.body.classList.add('pure-black');
    }

    const btnSettings = document.getElementById('btn-settings');
    const btnCreate = document.getElementById('btn-create-character');
    const recentChatsSection = document.getElementById('section-recent-chats');
    const recentChatsList = document.getElementById('recent-chats-list');
    const charactersList = document.getElementById('characters-list');
    
    // Modal 相關
    const confirmModal = document.getElementById('confirm-modal');
    const modalBtnCancel = document.getElementById('modal-btn-cancel');
    const modalBtnConfirm = document.getElementById('modal-btn-confirm');
    let characterIdToDelete = null;

    // 2. 路由導向監聽
    btnSettings.addEventListener('click', () => {
        window.location.href = 'settings.html';
    });

    btnCreate.addEventListener('click', () => {
        window.location.href = 'character.html';
    });

    // 3. 渲染頭像輔助函式
    function getAvatarHtml(character) {
        if (character.id === 'char_xiaojingchen') {
            return `<div class="avatar avatar-xjc">${character.name.charAt(0)}</div>`;
        } else {
            return `<div class="avatar avatar-gen">${character.name.charAt(0)}</div>`;
        }
    }

    // 4. 載入並渲染資料
    async function loadDashboard() {
        // 清空列表
        recentChatsList.innerHTML = '';
        charactersList.innerHTML = '';

        // 取得所有角色
        const characters = await window.CharacterAPI.getCharacters();
        let hasRecentChats = false;

        for (const char of characters) {
            // 取得此角色的聊天紀錄
            const messages = await window.ChatAPI.getMessages(char.id);
            
            // 渲染「我的角色」列表
            const charCard = document.createElement('div');
            charCard.className = 'character-card';
            
            // 預設角色蕭景琛不提供刪除按鈕，保護資料完整性
            const deleteButtonHtml = char.id === 'char_xiaojingchen' ? '' : `
                <button class="btn-icon btn-delete" data-id="${char.id}" title="刪除角色" style="border-color: rgba(239, 68, 68, 0.2); color: var(--danger); width: 34px; height: 34px;">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            `;

            charCard.innerHTML = `
                <div class="info-group" data-id="${char.id}">
                    ${getAvatarHtml(char)}
                    <div class="meta">
                        <div class="name">${char.name}</div>
                        <div class="description">${char.occupation}</div>
                    </div>
                </div>
                <div class="action-group">
                    <button class="btn-icon btn-edit" data-id="${char.id}" title="編輯角色" style="width: 34px; height: 34px;">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                    </button>
                    ${deleteButtonHtml}
                </div>
            `;
            
            // 點擊角色卡片資訊區進入聊天室
            charCard.querySelector('.info-group').addEventListener('click', () => {
                window.location.href = `chat.html?id=${char.id}`;
            });

            // 點擊編輯按鈕
            charCard.querySelector('.btn-edit').addEventListener('click', (e) => {
                e.stopPropagation();
                window.location.href = `character.html?id=${char.id}`;
            });

            // 點擊刪除按鈕
            if (char.id !== 'char_xiaojingchen') {
                charCard.querySelector('.btn-delete').addEventListener('click', (e) => {
                    e.stopPropagation();
                    characterIdToDelete = char.id;
                    confirmModal.classList.add('active');
                });
            }

            charactersList.appendChild(charCard);

            // 處理「最近聊天」資料
            if (messages.length > 0) {
                hasRecentChats = true;
                const lastMsg = messages[messages.length - 1];
                let displayMsg = lastMsg.content;
                if (lastMsg.isAction) {
                    displayMsg = `*${lastMsg.content}*`;
                }

                const recentCard = document.createElement('div');
                recentCard.className = 'recent-card';
                recentCard.innerHTML = `
                    ${getAvatarHtml(char)}
                    <div class="name">${char.name}</div>
                    <div class="last-msg">${displayMsg}</div>
                `;

                recentCard.addEventListener('click', () => {
                    window.location.href = `chat.html?id=${char.id}`;
                });

                recentChatsList.appendChild(recentCard);
            }
        }

        // 決定是否顯示最近聊天區塊
        if (hasRecentChats) {
            recentChatsSection.style.display = 'block';
        } else {
            recentChatsSection.style.display = 'none';
        }
    }

    // Modal 取消
    modalBtnCancel.addEventListener('click', () => {
        confirmModal.classList.remove('active');
        characterIdToDelete = null;
    });

    // Modal 確認刪除
    modalBtnConfirm.addEventListener('click', async () => {
        if (characterIdToDelete) {
            await window.CharacterAPI.deleteCharacter(characterIdToDelete);
            confirmModal.classList.remove('active');
            characterIdToDelete = null;
            await loadDashboard(); // 重新整理畫面
        }
    });

    // 首次載入
    await loadDashboard();
});
