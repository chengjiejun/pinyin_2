// =====================================================================
//  UI 渲染：游戏界面、按钮、弹窗（得分/错题）
// =====================================================================

// DOM 引用
const startPage = document.getElementById('startPage');
const gamePage = document.getElementById('gamePage');
const modeTitle = document.getElementById('modeTitle');
const gridEl = document.getElementById('charGrid');
const btnGroup = document.getElementById('btnGroup');
const scoreOverlay = document.getElementById('scoreOverlay');
const scoreNum = document.getElementById('scoreNum');
const scoreDetail = document.getElementById('scoreDetail');
const viewWrongBtn = document.getElementById('viewWrongBtn');
const perfectMsg = document.getElementById('perfectMsg');
const nextRoundBtn = document.getElementById('nextRoundBtn');
const closeScoreBtn = document.getElementById('closeScoreBtn');
const wrongOverlay = document.getElementById('wrongOverlay');
const wrongList = document.getElementById('wrongList');
const closeWrongBtn = document.getElementById('closeWrongBtn');

// ============================================================
//  渲染游戏界面
// ============================================================
function render() {
    const fullText = getCurrentItem();
    const chars = getCurrentChars();
    const modeNames = {
        words: '词语练习 (5个一组)',
        sentences: '句子练习 (3句一组)',
        articles: '文章练习',
        letters: '字母练习 (10个一组，共3组)'
    };
    modeTitle.textContent = modeNames[currentMode] || '练习';

    gridEl.innerHTML = '';

    if (currentMode === 'letters') {
        // 字母练习：每个字母显示手指提示
        for (let i = 0; i < chars.length; i++) {
            const ch = chars[i];
            const div = document.createElement('div');
            div.className = 'char-item';

            // 字母标签
            const label = document.createElement('div');
            label.className = 'char-label';
            label.textContent = ch;

            // 手指提示（使用 FINGER_MAP）
            const fingerTip = document.createElement('div');
            fingerTip.className = 'finger-tip';
            const fingerName = FINGER_MAP[ch] || '';
            fingerTip.textContent = fingerName;

            // 输入框
            const input = document.createElement('input');
            input.className = 'char-input';
            input.type = 'text';
            input.maxLength = 1;
            input.inputMode = keyboardEnabled ? 'text' : 'none';
            input.dataset.idx = i;
            const saved = batchAnswers[batchIndex] || '';
            const parts = splitPinyinInput(saved);
            if (i < parts.length) input.value = parts[i];

            // 输入事件：自动跳转
            input.addEventListener('input', function(e) {
                const val = this.value.trim();
                if (val.length >= 1) {
                    this.value = val.slice(-1);
                    const inputs = gridEl.querySelectorAll('.char-input');
                    const idx = parseInt(this.dataset.idx);
                    if (idx + 1 < inputs.length) {
                        inputs[idx + 1].focus();
                    }
                }
                const correct = ch;
                const user = this.value.trim().toLowerCase();
                this.classList.remove('correct', 'wrong');
                if (user === correct && user !== '') {
                    this.classList.add('correct');
                } else if (user !== '' && user !== correct) {
                    this.classList.add('wrong');
                }
            });

            input.addEventListener('keydown', function(e) {
                const inputs = gridEl.querySelectorAll('.char-input');
                const idx = parseInt(this.dataset.idx);
                if (e.key === 'ArrowLeft' && idx > 0) {
                    inputs[idx - 1].focus();
                    e.preventDefault();
                } else if (e.key === 'ArrowRight' && idx < inputs.length - 1) {
                    inputs[idx + 1].focus();
                    e.preventDefault();
                } else if (e.key === 'Enter') {
                    e.preventDefault();
                    saveCurrentInputs();
                    handleNextOrSubmit();
                }
            });

            div.appendChild(label);
            div.appendChild(fingerTip);
            div.appendChild(input);
            gridEl.appendChild(div);
        }
    } else {
        // 非字母模式：原有逻辑（含标点、空格等）
        const fullText = getCurrentItem();
        for (let i = 0; i < fullText.length; i++) {
            const ch = fullText[i];
            const div = document.createElement('div');
            div.className = 'char-item';

            if (isPunct(ch)) {
                div.classList.add('punct');
                const label = document.createElement('div');
                label.className = 'char-label';
                label.textContent = ch;
                div.appendChild(label);
                gridEl.appendChild(div);
                continue;
            }

            if (ch === ' ') {
                div.classList.add('space');
                gridEl.appendChild(div);
                continue;
            }

            if (!PINYIN_DICT[ch]) {
                const label = document.createElement('div');
                label.className = 'char-label';
                label.textContent = ch;
                div.appendChild(label);
                gridEl.appendChild(div);
                continue;
            }

            const label = document.createElement('div');
            label.className = 'char-label';
            label.textContent = ch;

            const input = document.createElement('input');
            input.className = 'char-input';
            input.type = 'text';
            input.maxLength = 10;
            input.inputMode = keyboardEnabled ? 'text' : 'none';
            input.dataset.char = ch;
            input.dataset.idx = i;

            const charIndex = chars.indexOf(ch);
            if (charIndex !== -1) {
                const saved = batchAnswers[batchIndex] || '';
                const parts = splitPinyinInput(saved);
                if (charIndex < parts.length) input.value = parts[charIndex];
            }

            input.addEventListener('input', function() {
                const ch = this.dataset.char;
                const correct = PINYIN_DICT[ch] || '';
                const user = this.value.trim().toLowerCase();
                this.classList.remove('correct', 'wrong');
                if (user === correct && user !== '') {
                    this.classList.add('correct');
                } else if (user !== '' && user !== correct) {
                    this.classList.add('wrong');
                }
            });

            input.addEventListener('keydown', function(e) {
                const inputs = gridEl.querySelectorAll('.char-input');
                const idx = parseInt(this.dataset.idx);
                if (e.key === ' ' || e.key === 'Space' || e.key === 'ArrowDown') {
                    e.preventDefault();
                    for (let el of inputs) {
                        if (parseInt(el.dataset.idx) > idx) { el.focus(); return; }
                    }
                } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    for (let el of inputs) {
                        if (parseInt(el.dataset.idx) < idx) { el.focus(); return; }
                    }
                } else if (e.key === 'Enter') {
                    e.preventDefault();
                    saveCurrentInputs();
                    handleNextOrSubmit();
                }
            });

            div.appendChild(label);
            div.appendChild(input);
            gridEl.appendChild(div);
        }
    }

    const firstInput = gridEl.querySelector('.char-input');
    if (firstInput) setTimeout(() => firstInput.focus(), 100);

    renderButtons();
}

// ============================================================
//  保存输入、按钮渲染、提交
// ============================================================
function saveCurrentInputs() {
    const inputs = gridEl.querySelectorAll('.char-input');
    const parts = [];
    inputs.forEach(inp => parts.push(inp.value.trim().toLowerCase()));
    saveCurrentAnswer(parts.join(' '));
}

function renderButtons() {
    btnGroup.innerHTML = '';
    const homeBtn = document.createElement('button');
    homeBtn.className = 'btn btn-home';
    homeBtn.textContent = '🏠 返回主页';
    homeBtn.addEventListener('click', goHome);
    btnGroup.appendChild(homeBtn);

    if (currentMode === 'letters') {
        const isLast = (batchIndex === batchItems.length - 1);
        if (isLast) {
            const submitBtn = document.createElement('button');
            submitBtn.className = 'btn btn-success';
            submitBtn.textContent = '✅ 提交答案';
            submitBtn.addEventListener('click', handleSubmit);
            btnGroup.appendChild(submitBtn);
        } else {
            const nextBtn = document.createElement('button');
            nextBtn.className = 'btn btn-warning';
            nextBtn.textContent = '➡️ 下一个';
            nextBtn.addEventListener('click', () => {
                saveCurrentInputs();
                if (nextItem()) render();
            });
            btnGroup.appendChild(nextBtn);
        }
        return;
    }

    if (currentMode === 'articles') {
        const submitBtn = document.createElement('button');
        submitBtn.className = 'btn btn-success';
        submitBtn.textContent = '✅ 提交答案';
        submitBtn.addEventListener('click', handleSubmit);
        btnGroup.appendChild(submitBtn);
        return;
    }

    const isLast = (batchIndex === batchItems.length - 1);
    const isFirst = (batchIndex === 0);

    if (!isFirst) {
        const prevBtn = document.createElement('button');
        prevBtn.className = 'btn btn-primary';
        prevBtn.textContent = '⬅️ 上一个';
        prevBtn.addEventListener('click', () => {
            saveCurrentInputs();
            if (prevItem()) render();
        });
        btnGroup.appendChild(prevBtn);
    } else {
        const placeholder = document.createElement('span');
        placeholder.style.width = '80px';
        btnGroup.appendChild(placeholder);
    }

    if (isLast) {
        const submitBtn = document.createElement('button');
        submitBtn.className = 'btn btn-success';
        submitBtn.textContent = '✅ 提交答案';
        submitBtn.addEventListener('click', handleSubmit);
        btnGroup.appendChild(submitBtn);
    } else {
        const nextBtn = document.createElement('button');
        nextBtn.className = 'btn btn-warning';
        nextBtn.textContent = '➡️ 下一个';
        nextBtn.addEventListener('click', () => {
            saveCurrentInputs();
            if (nextItem()) render();
        });
        btnGroup.appendChild(nextBtn);
    }
}

function handleNextOrSubmit() {
    const isLast = (batchIndex === batchItems.length - 1);
    if (isLast) handleSubmit();
    else {
        saveCurrentInputs();
        if (nextItem()) render();
    }
}

function handleSubmit() {
    saveCurrentInputs();
    const result = calculateScore(batchItems, batchAnswers);
    currentWrongList = result.errors;
    showScore(result.correct, result.total, result.errors);
}

// ============================================================
//  弹窗：得分
// ============================================================
function showScore(correct, total, errors) {
    const percent = total > 0 ? Math.round((correct / total) * 100) : 0;
    scoreNum.textContent = percent + ' 分';
    scoreNum.className = 'score-number' + (percent < 100 ? ' low' : '');
    scoreDetail.textContent = `正确 ${correct} 字 / 共 ${total} 字`;

    if (errors.length > 0) {
        viewWrongBtn.style.display = 'inline-block';
        viewWrongBtn.textContent = `📖 查看错题（${errors.length} 个）`;
        perfectMsg.style.display = 'none';
    } else {
        viewWrongBtn.style.display = 'none';
        perfectMsg.style.display = 'block';
    }
    scoreOverlay.classList.add('active');
}

function closeScore() { scoreOverlay.classList.remove('active'); }

function nextRound() {
    closeScore();
    generateBatch();
    render();
}

// ============================================================
//  弹窗：错题本
// ============================================================
function showWrongList() {
    if (currentWrongList.length === 0) return;
    wrongList.innerHTML = '';
    currentWrongList.forEach(item => {
        const div = document.createElement('div');
        div.className = 'wrong-item';
        div.innerHTML = `
            <span class="ch">${item.char}</span>
            <span class="correct">正确：${item.correct}</span>
            <span class="user">你的输入：${item.user}</span>
        `;
        wrongList.appendChild(div);
    });
    wrongOverlay.classList.add('active');
}

function closeWrong() { wrongOverlay.classList.remove('active'); }
