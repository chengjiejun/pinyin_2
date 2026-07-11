// =====================================================================
//  游戏核心逻辑：状态管理、题目生成、计分
// =====================================================================

// 全局设置
let keyboardEnabled = true;
let isMusicPlaying = false;

// 游戏状态
let currentMode = 'words';
let batchItems = [];
let batchIndex = 0;
let batchAnswers = [];
let currentWrongList = [];
const BATCH_SIZE = { words: 5, sentences: 3, articles: 1, letters: 3 };

// ============================================================
//  工具函数
// ============================================================
function isPunct(ch) {
    return /[，。！？、；：……—·《》''""（）\.,;:!?'"()\s]/.test(ch);
}

function getValidChars(text) {
    return [...text].filter(ch => PINYIN_DICT[ch] !== undefined && !isPunct(ch));
}

function splitPinyinInput(str) {
    return str.trim().split(/\s+/).filter(s => s !== '');
}

// ============================================================
//  题目生成
// ============================================================
function getPool() {
    if (currentMode === 'words') return WORDS_POOL;
    if (currentMode === 'sentences') return SENTENCES_POOL;
    if (currentMode === 'articles') return ARTICLES_POOL;
    return null;
}

function generateBatch() {
    if (currentMode === 'letters') {
        const letters = 'abcdefghijklmnopqrstuvwxyz';
        batchItems = [];
        for (let group = 0; group < 3; group++) {
            let str = '';
            for (let i = 0; i < 10; i++) {
                str += letters[Math.floor(Math.random() * 26)];
            }
            batchItems.push(str);
        }
        batchIndex = 0;
        batchAnswers = new Array(batchItems.length).fill('');
        return;
    }

    const pool = getPool().filter(item => item.trim() !== '');
    if (pool.length === 0) { batchItems = []; batchIndex = 0; batchAnswers = []; return; }
    const size = BATCH_SIZE[currentMode] || 3;
    const shuffled = pool.slice().sort(() => Math.random() - 0.5);
    batchItems = shuffled.slice(0, Math.min(size, shuffled.length));
    batchIndex = 0;
    batchAnswers = new Array(batchItems.length).fill('');
}

function getCurrentItem() { return batchItems[batchIndex] || ''; }

function getCurrentChars() {
    const item = getCurrentItem();
    if (currentMode === 'letters') {
        return item.split('');
    }
    return getValidChars(item);
}

function saveCurrentAnswer(str) {
    if (batchIndex < batchAnswers.length) batchAnswers[batchIndex] = str;
}

function nextItem() {
    if (batchIndex < batchItems.length - 1) { batchIndex++; return true; }
    return false;
}

function prevItem() {
    if (batchIndex > 0) { batchIndex--; return true; }
    return false;
}

// ============================================================
//  计分
// ============================================================
function calculateScore(items, answers) {
    let correct = 0, errors = [], total = 0;
    for (let i = 0; i < items.length; i++) {
        let chars = [];
        if (currentMode === 'letters') {
            chars = items[i].split('');
        } else {
            chars = getValidChars(items[i]);
        }
        if (chars.length === 0) continue;
        total += chars.length;
        const parts = splitPinyinInput(answers[i] || '');
        for (let j = 0; j < chars.length; j++) {
            const ch = chars[j];
            let correctChar = ch;
            let userChar = (j < parts.length) ? parts[j].toLowerCase() : '';
            if (currentMode === 'letters') {
                if (userChar === correctChar) correct++;
                else errors.push({ char: correctChar, correct: correctChar, user: userChar });
            } else {
                const correctPinyin = PINYIN_DICT[ch] || '';
                if (userChar === correctPinyin) correct++;
                else errors.push({ char: ch, correct: correctPinyin, user: userChar });
            }
        }
    }
    return { correct, errors, total };
}

// ============================================================
//  页面导航
// ============================================================
function goHome() {
    gamePage.style.display = 'none';
    startPage.style.display = 'flex';
    batchItems = [];
    batchIndex = 0;
    batchAnswers = [];
}

function startGame(mode) {
    currentMode = mode;
    startPage.style.display = 'none';
    gamePage.style.display = 'flex';
    generateBatch();
    render();
}
