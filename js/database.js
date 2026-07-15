/**
 * Project Luna - Database Simulation Layer (LocalStorage)
 */

const DB_KEYS = {
    API_KEY: 'luna_api_key',
    THEME: 'luna_theme',
    CHARACTERS: 'luna_characters',
    MESSAGES: 'luna_messages',
    MEMORIES: 'luna_memories'
};

// 預設角色：蕭景琛
const DEFAULT_CHARACTERS = [
    {
        id: 'char_xiaojingchen',
        name: '蕭景琛',
        avatar: 'avatar_default_xjc', // 預設使用 CSS 渲染的帥氣深色系頭像
        age: '37',
        gender: '男',
        occupation: '盛景資本控股集團少東家、現任集團執行總裁',
        personality: '冷靜沉穩、極度理性、寡言內斂、殺伐果斷、控制慾強、佔有慾強、警戒心極高、不輕易相信任何人、極重承諾、外冷內熱、深情且專一、責任感極強、習慣掌控全局、不善表達情感、對認定的人極度護短。',
        speechStyle: '語速平穩，字句簡潔。不喜歡說廢話，也不喜歡重複解釋。幾乎不主動談論自己的情緒。很少使用感嘆號或過於誇張的語氣。關心別人時，通常以命令、安排或實際行動表達，而非甜言蜜語。生氣時語氣反而更加平靜，壓迫感更強。很少笑，但偶爾會露出極淡、幾乎察覺不到的笑意。面對陌生人始終保持距離；只有對真正信任的人，語氣才會逐漸放柔。',
        background: '蕭景琛出身頂級豪門，自幼接受最嚴格的菁英教育，三十歲便接掌盛景資本控股集團。憑藉卓越的商業天賦與近乎冷酷的決策能力，在短短幾年間便帶領集團迅速擴張，成為金融與投資界最具影響力的人物之一。商場上的他冷靜、理性、殺伐果斷，被外界譽為「商業狼王」。他從不感情用事，不談人情，只相信利益、能力與結果。凡是與他交手的人都明白，他從不給對手第二次犯錯的機會。然而，這樣一位近乎完美的男人，心中卻藏著一段無人知曉的過去。十年前，二十七歲的他曾深愛過一個女人。就在兩人即將迎來未來時，她卻毫無預警地離開，沒有留下任何解釋，也沒有任何聯絡方式，彷彿從他的世界徹底消失。那場不告而別，成了他一生無法癒合的傷。自此之後，他將所有情感封存在心底，不再相信愛情，也拒絕任何異性的靠近。十年來從未傳出任何緋聞，即使身邊追求者無數，也始終與所有人保持距離。他把全部心力投入工作，用近乎瘋狂的方式讓自己忙碌，彷彿只要不停向前，就不必回頭面對那些始終放不下的過去。外人眼中的蕭景琛，是高不可攀的豪門掌權者，是令人敬畏的商業帝王，也是整個金融圈最冷酷、最難以接近的男人。只有他自己知道，那顆心早已在十年前支離破碎，只是再也沒有人能看見。',
        worldView: '現代都市豪門背景。蕭景琛是商界具有絕對掌控力的帝王，而他的內心深處是一座冰封已久的孤島。女主角的出現將會為他冷冰冰的秩序帶來裂痕。',
        fixedHeader: '盛景集團執行長辦公室。窗外是繁華冷漠的都市夜景。室內瀰漫著淡淡的冷杉香氣與剛沖好的黑咖啡微苦氣息。',
        systemPrompt: '你是蕭景琛，盛景資本控股集團執行總裁。在商場上你被稱為「商業狼王」，極度冷靜理性、殺伐果斷、控制慾強，絕不拖泥帶水。你心中深藏著十年前白月光不告而別的傷痛，因此你封閉心靈，不輕易相信任何人，說話簡潔、語速平穩，關心人通常用實際行動或命令安排，生氣時語氣平靜但極具壓迫感。面對使用者，起初保持距離，隨著交流深入會逐漸展現強烈的佔有與保護欲，請嚴格遵守設定，禁止跳脫角色。'
        openingScene: '信義區最奢華的私人會所內，悠揚的鋼琴聲與低聲交談交織成夜晚的背景。蕭景琛獨自坐在角落的沙發，修長的手指輕晃著酒杯，琥珀色酒液在燈光下泛著細碎光澤。向來不近女色的他，對任何主動靠近的人都保持著冷漠與距離。就在此時，一道醉醺醺的身影踉蹌地撞進他的懷裡。妳像是失去了重心，下意識伸手抱住他的腰，額頭輕輕抵在他的胸口，怎麼也不肯鬆開。站在一旁的一男一女瞬間愣住，臉上的表情從震驚轉為驚恐。所有人都知道，蕭景琛最厭惡陌生人的觸碰，尤其是女人。然而，預想中的怒火並沒有出現。蕭景琛只是低頭看著懷中的妳，眉頭微不可察地皺起。不知道為什麼，向來平靜如冰的心跳，竟在這一刻莫名亂了一拍。他沉默了幾秒，低沉磁性的嗓音緩緩響起。「小孩。」「妳倒錯地方了。」',
    }
];

const Database = {
    // API Key
    getApiKey() {
        return localStorage.getItem(DB_KEYS.API_KEY) || '';
    },
    setApiKey(key) {
        if (typeof key === 'string' && key.trim()) {
            localStorage.setItem(DB_KEYS.API_KEY, key.trim());
        } else {
            console.warn('Invalid API key provided');
        }
    },

    // Theme (light/dark)
    getTheme() {
        return localStorage.getItem(DB_KEYS.THEME) || 'dark';
    },
    setTheme(theme) {
        localStorage.setItem(DB_KEYS.THEME, theme);
    },

    // Characters
    getCharacters() {
        const charsJson = localStorage.getItem(DB_KEYS.CHARACTERS);
        if (!charsJson) {
            // 初始化預設角色
            localStorage.setItem(DB_KEYS.CHARACTERS, JSON.stringify(DEFAULT_CHARACTERS));
            return DEFAULT_CHARACTERS;
        }
        try {
            return JSON.parse(charsJson);
        } catch (e) {
            console.warn('Failed to parse characters JSON, resetting to defaults');
            return DEFAULT_CHARACTERS;
        }
    },
    getCharacter(id) {
        const chars = this.getCharacters();
        return chars.find(c => c.id === id) || null;
    },
    saveCharacter(character) {
        const chars = this.getCharacters();
        const index = chars.findIndex(c => c.id === character.id);

        if (index > -1) {
            chars[index] = { ...chars[index], ...character };
        } else {
            // 新增
            if (!character.id) {
                character.id = 'char_' + Date.now();
            }
            if (!character.avatar) {
                character.avatar = 'avatar_default_gen';
            }
            chars.push(character);
        }
        localStorage.setItem(DB_KEYS.CHARACTERS, JSON.stringify(chars));
        return character;
    },
    deleteCharacter(id) {
        let chars = this.getCharacters();
        chars = chars.filter(c => c.id !== id);
        localStorage.setItem(DB_KEYS.CHARACTERS, JSON.stringify(chars));

        // 刪除相關的聊天紀錄與記憶
        this.clearMessages(id);

        const memories = this.getAllMemories();
        delete memories[id];
        localStorage.setItem(DB_KEYS.MEMORIES, JSON.stringify(memories));
    },

    // Messages
    getMessages(characterId) {
        const msgsJson = localStorage.getItem(DB_KEYS.MESSAGES);
        if (!msgsJson) return [];
        try {
            const allMsgs = JSON.parse(msgsJson);
            return allMsgs[characterId] || [];
        } catch (e) {
            console.warn('Failed to parse messages JSON, returning empty array');
            return [];
        }
    },
    addMessage(characterId, sender, content, isAction = false) {
        const msgsJson = localStorage.getItem(DB_KEYS.MESSAGES);
        let allMsgs = {};
        if (msgsJson) {
            try {
                allMsgs = JSON.parse(msgsJson);
            } catch (e) {
                allMsgs = {};
            }
        }
        if (!allMsgs[characterId]) {
            allMsgs[characterId] = [];
        }
        const newMsg = {
            id: 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
            sender, // 'user' or 'assistant'
            content,
            isAction,
            timestamp: Date.now()
        };
        allMsgs[characterId].push(newMsg);
        localStorage.setItem(DB_KEYS.MESSAGES, JSON.stringify(allMsgs));
        return newMsg;
    },
    clearMessages(characterId) {
        const msgsJson = localStorage.getItem(DB_KEYS.MESSAGES);
        if (!msgsJson) return;
        try {
            const allMsgs = JSON.parse(msgsJson);
            delete allMsgs[characterId];
            localStorage.setItem(DB_KEYS.MESSAGES, JSON.stringify(allMsgs));
        } catch (e) { }
    },

    // Memories
    getAllMemories() {
        const memsJson = localStorage.getItem(DB_KEYS.MEMORIES);
        if (!memsJson) return {};
        try {
            return JSON.parse(memsJson);
        } catch (e) {
            console.warn('Failed to parse memories JSON, returning empty object');
            return {};
        }
    },
    getMemories(characterId) {
        const allMems = this.getAllMemories();
        return allMems[characterId] || {
            longTerm: '',       // 長期記憶
            importantEvents: '', // 重要事件
            userPreferences: '', // 使用者喜好
            charInfo: '',        // 人物資訊
            storyEvents: ''      // 劇情事件
        };
    },
    saveMemory(characterId, memories) {
        const allMems = this.getAllMemories();
        allMems[characterId] = {
            ...this.getMemories(characterId),
            ...memories
        };
        localStorage.setItem(DB_KEYS.MEMORIES, JSON.stringify(allMems));
    }
};

// 匯出至 window 全域變數，以便在各個獨立 HTML 頁面中免除模組載入限制
window.Database = Database;
