/**
 * Project Luna - Backend Simulation API
 */

const CharacterAPI = {
    async getCharacters() {
        // 模擬網路延遲
        await new Promise(resolve => setTimeout(resolve, 100));
        return window.Database.getCharacters();
    },

    async getCharacter(id) {
        await new Promise(resolve => setTimeout(resolve, 50));
        return window.Database.getCharacter(id);
    },

    async saveCharacter(character) {
        await new Promise(resolve => setTimeout(resolve, 150));
        return window.Database.saveCharacter(character);
    },

    async deleteCharacter(id) {
        await new Promise(resolve => setTimeout(resolve, 150));
        window.Database.deleteCharacter(id);
        return { success: true };
    }
};

const ChatAPI = {
    async getMessages(characterId) {
        await new Promise(resolve => setTimeout(resolve, 100));
        return window.Database.getMessages(characterId);
    },

    /**
     * 發送對話訊息並以串流回傳 AI 的回覆
     */
    async sendMessageStream(characterId, content, isAction, onChunk, onDone, onError) {
        try {
            // 1. 取得角色資料
            const character = window.Database.getCharacter(characterId);
            if (!character) {
                throw new Error('找不到該角色設定。');
            }

            // 2. 將使用者的輸入寫入資料庫
            const userMsg = window.Database.addMessage(characterId, 'user', content, isAction);

            // 3. 取得包含新輸入的聊天歷史紀錄（除最新剛發出的之外）
            const messages = window.Database.getMessages(characterId);
            const historyExcludingLast = messages.filter(m => m.id !== userMsg.id);

            // 4. 透過 PromptEngine 組裝 OpenAI 的 payload
            const openaiMessages = window.PromptEngine.buildPayload(character, historyExcludingLast, content, isAction);

            // 5. 串流接收變數
            let fullAiContent = '';

            // 6. 呼叫 AI Engine 的串流 API
            await window.AIEngine.callOpenAIStream(
                openaiMessages,
                (chunk) => {
                    fullAiContent += chunk;
                    if (onChunk) onChunk(chunk);
                },
                async () => {
                    try {
                        // 串流完成，將 AI 回覆寫入資料庫
                        // 偵測回覆中是否主要為行動（例如若全部用星號包裹，可設為 isAction = true）
                        const isAiAction = fullAiContent.trim().startsWith('*') && fullAiContent.trim().endsWith('*');
                        // 若是行動包裹，則將星號去掉儲存，以保持資料乾淨，在渲染時再決定如何顯示；
                        // 或直接儲存，在此我們選擇直接儲存，渲染時若有星號再以行動樣式渲染。
                        const aiMsg = window.Database.addMessage(characterId, 'assistant', fullAiContent, isAiAction);

                        // 7. 背景非同步更新記憶 (不阻塞使用者，因此不用 await)
                        const updatedMessages = window.Database.getMessages(characterId);
                        window.MemoryEngine.updateMemoriesAsync(characterId, updatedMessages);

                        if (onDone) onDone(aiMsg);
                    } catch (e) {
                        if (onError) onError(e);
                    }
                },
                (err) => {
                    if (onError) onError(err);
                }
            );

        } catch (e) {
            console.error('ChatAPI Error:', e);
            if (onError) onError(e);
        }
    },

    async clearMessages(characterId) {
        window.Database.clearMessages(characterId);
        return { success: true };
    }
};

const MemoryAPI = {
    async getMemories(characterId) {
        await new Promise(resolve => setTimeout(resolve, 50));
        return window.Database.getMemories(characterId);
    },

    async saveMemory(characterId, memories) {
        await new Promise(resolve => setTimeout(resolve, 100));
        window.Database.saveMemory(characterId, memories);
        return { success: true };
    }
};

// 匯出至 window 全域變數
window.CharacterAPI = CharacterAPI;
window.ChatAPI = ChatAPI;
window.MemoryAPI = MemoryAPI;
