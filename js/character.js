/**
 * Project Luna - Character Form Controller (Create & Edit)
 */

document.addEventListener('DOMContentLoaded', async () => {
    // 1. 初始化佈景主題
    const savedTheme = window.Database.getTheme();
    if (savedTheme === 'pure-black') {
        document.body.classList.add('pure-black');
    }

    const btnBack = document.getElementById('btn-back');
    const btnSave = document.getElementById('btn-save-character');
    const pageTitle = document.getElementById('page-title');

    // DOM inputs
    const charName = document.getElementById('char-name');
    const charAge = document.getElementById('char-age');
    const charGender = document.getElementById('char-gender');
    const charOccupation = document.getElementById('char-occupation');
    const charPersonality = document.getElementById('char-personality');
    const charSpeech = document.getElementById('char-speech');
    const charBackground = document.getElementById('char-background');
    const charWorldview = document.getElementById('char-worldview');
    const charFixedHeader = document.getElementById('char-fixedheader');
    const charPrompt = document.getElementById('char-prompt');

    // 2. 取得 URL 參數判斷是否為編輯模式
    const urlParams = new URLSearchParams(window.location.search);
    const charId = urlParams.get('id');
    let isEditMode = false;
    let existingCharacter = null;

    if (charId) {
        existingCharacter = await window.CharacterAPI.getCharacter(charId);
        if (existingCharacter) {
            isEditMode = true;
            pageTitle.innerText = '編輯角色';
            
            // 帶入預設值
            charName.value = existingCharacter.name || '';
            charAge.value = existingCharacter.age || '';
            charGender.value = existingCharacter.gender || '';
            charOccupation.value = existingCharacter.occupation || '';
            charPersonality.value = existingCharacter.personality || '';
            charSpeech.value = existingCharacter.speechStyle || '';
            charBackground.value = existingCharacter.background || '';
            charWorldview.value = existingCharacter.worldView || '';
            charFixedHeader.value = existingCharacter.fixedHeader || '';
            charPrompt.value = existingCharacter.systemPrompt || '';
        }
    }

    // 3. 監聽返回按鈕
    btnBack.addEventListener('click', () => {
        window.location.href = 'index.html';
    });

    // 4. 儲存角色設定
    btnSave.addEventListener('click', async () => {
        const nameVal = charName.value.trim();
        if (!nameVal) {
            alert('請輸入角色姓名！');
            charName.focus();
            return;
        }

        const characterData = {
            name: nameVal,
            age: charAge.value.trim(),
            gender: charGender.value.trim(),
            occupation: charOccupation.value.trim(),
            personality: charPersonality.value.trim(),
            speechStyle: charSpeech.value.trim(),
            background: charBackground.value.trim(),
            worldView: charWorldview.value.trim(),
            fixedHeader: charFixedHeader.value.trim(),
            systemPrompt: charPrompt.value.trim()
        };

        if (isEditMode && existingCharacter) {
            characterData.id = existingCharacter.id;
            characterData.avatar = existingCharacter.avatar;
        } else {
            // 新增時自動產生的屬性會在 API 層處理
            characterData.id = 'char_' + Date.now();
            characterData.avatar = 'avatar_default_gen';
        }

        await window.CharacterAPI.saveCharacter(characterData);
        alert(isEditMode ? '角色設定已成功更新！' : '新角色已成功建立！');
        window.location.href = 'index.html';
    });
});
