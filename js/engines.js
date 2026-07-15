/**
 * Project Luna - AI Engines (Character, Story, Memory, Prompt, AI Engine)
 */

const AIEngine = {
    /**
     * 發送請求至 OpenAI Chat Completion API (不使用 Stream)
     */
    async callOpenAI(messages, model = 'gpt-4o-mini') {
        const apiKey = window.Database.getApiKey();
        if (!apiKey) {
            throw new Error('未設定 API Key，請先至設定頁面設定。');
        }

        try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: model,
                    messages: messages,
                    temperature: 0.8
                })
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error?.message || 'OpenAI API 呼叫失敗。');
            }

            const data = await response.json();
            return data.choices[0].message.content;
        } catch (e) {
            console.error('AI Engine Error:', e);
            throw e;
        }
    },

    /**
     * 發送請求至 OpenAI Chat Completion API (支援 Stream 串流)
     */
    async callOpenAIStream(messages, onChunk, onDone, onError, model = 'gpt-4o-mini') {
        const apiKey = window.Database.getApiKey();
        if (!apiKey) {
            if (onError) onError(new Error('未設定 API Key，請先至設定頁面設定。'));
            return;
        }

        try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: model,
                    messages: messages,
                    temperature: 0.8,
                    stream: true
                })
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error?.message || 'OpenAI API 串流呼叫失敗。');
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder('utf-8');
            let buffer = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                
                // 保留最後一個可能不完整的行
                buffer = lines.pop();

                for (const line of lines) {
                    const cleanLine = line.trim();
                    if (!cleanLine) continue;
                    if (cleanLine === 'data: [DONE]') continue;

                    if (cleanLine.startsWith('data: ')) {
                        try {
                            const parsed = JSON.parse(cleanLine.slice(6));
                            const content = parsed.choices[0]?.delta?.content || '';
                            if (content) {
                                onChunk(content);
                            }
                        } catch (err) {
                            // 忽略部分解析錯誤
                        }
                    }
                }
            }

            // 處理最後殘留的 buffer
            if (buffer && buffer.startsWith('data: ') && buffer.trim() !== 'data: [DONE]') {
                try {
                    const parsed = JSON.parse(buffer.slice(6));
                    const content = parsed.choices[0]?.delta?.content || '';
                    if (content) onChunk(content);
                } catch (e) {}
            }

            if (onDone) onDone();
        } catch (e) {
            console.error('AI Engine Stream Error:', e);
            if (onError) onError(e);
        }
    }
};

const CharacterEngine = {
    buildSystemPrompt(character) {
        return `## 角色基本資料
姓名：${character.name}
年齡：${character.age}
性別：${character.gender}
職業：${character.occupation}

## 角色背景
${character.background}

## 性格特質
${character.personality}

## 說話風格與溝通習慣
${character.speechStyle}

${character.systemPrompt || ''}`;
    }
};

const StoryEngine = {
    buildStoryPrompt(character) {
        return `## 劇情與世界觀
世界觀設定：${character.worldView || '現代都市背景。'}
當前場景與固定劇情 (Fixed Header)：${character.fixedHeader || '無特定場景描述。'}

## 行為與扮演規範
1. 嚴格禁止脫離上述角色設定，禁止以任何 AI 助理的形式進行答覆。
2. 保持角色該有的語調、語速與說話風格。
3. 如果使用者在聊天中描述了行為（例如寫在星號中，如 *拉開椅子坐下*），你也必須在回覆中融入對應的角色動作描述，並用星號（*）包覆動作。例如：*蕭景琛抬起頭，淡淡地看了你一眼，合上文件*「坐吧。」`;
    }
};

const MemoryEngine = {
    buildMemoryPrompt(characterId) {
        const memories = window.Database.getMemories(characterId);
        let prompt = `## 角色記憶庫\n`;
        if (memories.longTerm) prompt += `[長期記憶]\n${memories.longTerm}\n`;
        if (memories.importantEvents) prompt += `[重要事件]\n${memories.importantEvents}\n`;
        if (memories.userPreferences) prompt += `[使用者喜好]\n${memories.userPreferences}\n`;
        if (memories.charInfo) prompt += `[人物關係資訊]\n${memories.charInfo}\n`;
        if (memories.storyEvents) prompt += `[剧情事件發展]\n${memories.storyEvents}\n`;
        
        return prompt;
    },

    /**
     * 非同步背景更新記憶任務
     * 讀取最新對話並請求 AI 提取並更新記憶
     */
    async updateMemoriesAsync(characterId, recentMessages) {
        const apiKey = window.Database.getApiKey();
        if (!apiKey) return; // 無 API Key 則不進行更新

        const currentMemories = window.Database.getMemories(characterId);
        const chatSnippet = recentMessages.slice(-6).map(m => `${m.sender === 'user' ? '使用者' : '角色'}: ${m.content}`).join('\n');

        const systemPrompt = `你是一個高階 AI 角色扮演系統中的「記憶管理器 (Memory Engine)」。你的任務是閱讀角色與使用者最近的對話內容，並結合當前已有的記憶，分析並更新記憶庫。

【目前記憶內容】
長期記憶：${currentMemories.longTerm || '無'}
重要事件：${currentMemories.importantEvents || '無'}
使用者喜好：${currentMemories.userPreferences || '無'}
人物資訊：${currentMemories.charInfo || '無'}
劇情事件：${currentMemories.storyEvents || '無'}

【最新對話歷史】
${chatSnippet}

【更新指導方針】
1. 分析對話中是否有任何使用者透露的個人愛好、習慣、生日或特定背景（記錄至「使用者喜好」）。
2. 分析是否有發生值得被記錄的關鍵轉折點或事件（記錄至「重要事件」與「劇情事件」）。
3. 提取使用者與角色的關係變化、角色自己新增的資訊（記錄至「人物資訊」）。
4. 「長期記憶」用於記錄角色與使用者之間達成的深刻共識或根深蒂固的記憶。
5. 必須保留原本已有的記憶資訊，僅對新增、修改或過時資訊進行補充與調整。請以簡短條列式整理。
6. 請嚴格以下列 JSON 格式回傳，不可包含 Markdown 的 \`\`\` 語法或任何額外文字。

【回傳格式範例】
{
  "longTerm": "條列式長期記憶...",
  "importantEvents": "條列式重要事件...",
  "userPreferences": "條列式使用者喜好...",
  "charInfo": "條列式人物關係資訊...",
  "storyEvents": "條列式劇情事件..."
}`;

        try {
            const aiResponse = await AIEngine.callOpenAI([
                { role: 'system', content: systemPrompt },
                { role: 'user', content: '請根據最新對話更新記憶並輸出 JSON。' }
            ]);

            // 解析 JSON
            let cleanResponse = aiResponse.trim();
            if (cleanResponse.startsWith('```json')) {
                cleanResponse = cleanResponse.substring(7);
            }
            if (cleanResponse.endsWith('```')) {
                cleanResponse = cleanResponse.substring(0, cleanResponse.length - 3);
            }
            cleanResponse = cleanResponse.trim();

            const parsedMemories = JSON.parse(cleanResponse);
            window.Database.saveMemory(characterId, {
                longTerm: parsedMemories.longTerm || '',
                importantEvents: parsedMemories.importantEvents || '',
                userPreferences: parsedMemories.userPreferences || '',
                charInfo: parsedMemories.charInfo || '',
                storyEvents: parsedMemories.storyEvents || ''
            });
            console.log('Memory Engine - 記憶已成功在背景更新。');
        } catch (e) {
            console.error('Memory Engine - 更新記憶失敗:', e);
        }
    }
};

const PromptEngine = {
    /**
     * 組合五大模組的 Prompt 成為發送給 OpenAI 的 Messages Array
     */
    buildPayload(character, recentMessages, newContent, isAction = false) {
        // 1. Character Prompt
        const characterPrompt = CharacterEngine.buildSystemPrompt(character);
        
        // 2. Story Prompt
        const storyPrompt = StoryEngine.buildStoryPrompt(character);
        
        // 3. Memory Prompt
        const memoryPrompt = MemoryEngine.buildMemoryPrompt(character.id);

        // 合併為完整的 System Message
        const systemMessageContent = `${characterPrompt}\n\n${storyPrompt}\n\n${memoryPrompt}`;

        const messages = [
            { role: 'system', content: systemMessageContent }
        ];

        // 4. Recent Chat (只取最近 15 筆訊息作為上下文)
        const recentHistory = recentMessages.slice(-15);
        recentHistory.forEach(msg => {
            const formattedContent = msg.isAction ? `*${msg.content}*` : msg.content;
            messages.push({
                role: msg.sender === 'user' ? 'user' : 'assistant',
                content: formattedContent
            });
        });

        // 5. User Input
        const formattedInput = isAction ? `*${newContent}*` : newContent;
        messages.push({
            role: 'user',
            content: formattedInput
        });

        return messages;
    }
};

// 匯出至 window 全域變數
window.AIEngine = AIEngine;
window.CharacterEngine = CharacterEngine;
window.StoryEngine = StoryEngine;
window.MemoryEngine = MemoryEngine;
window.PromptEngine = PromptEngine;
