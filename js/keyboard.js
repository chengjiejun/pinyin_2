// =====================================================================
//  熟悉键盘弹窗（指法练习）
// =====================================================================

// DOM 引用
const keyboardPracticeBtn = document.getElementById('keyboardPracticeBtn');
const keyboardPracticeOverlay = document.getElementById('keyboardPracticeOverlay');
const closePracticeBtn = document.getElementById('closePracticeBtn');
const currentKeyDisplay = document.getElementById('currentKeyDisplay');
const fingerHint = document.getElementById('fingerHint');
const keyElements = document.querySelectorAll('.key');

// 打开弹窗
keyboardPracticeBtn.addEventListener('click', function(e) {
    e.stopPropagation();
    keyboardPracticeOverlay.classList.add('active');
    // 重置高亮和提示
    keyElements.forEach(el => el.classList.remove('highlight'));
    currentKeyDisplay.innerHTML = '按下按键试试<span class="finger-hint" id="fingerHint"></span>';
    fingerHint.textContent = '';
});

// 关闭弹窗
closePracticeBtn.addEventListener('click', function() {
    keyboardPracticeOverlay.classList.remove('active');
    document.removeEventListener('keydown', handleKeyPractice);
});

keyboardPracticeOverlay.addEventListener('click', function(e) {
    if (e.target === this) {
        keyboardPracticeOverlay.classList.remove('active');
        document.removeEventListener('keydown', handleKeyPractice);
    }
});

// 键盘练习的按键处理
function handleKeyPractice(e) {
    const key = e.key.toLowerCase();
    // 只处理字母和空格
    if ((key >= 'a' && key <= 'z') || key === ' ') {
        // 查找对应的键
        let targetKey = null;
        if (key === ' ') {
            targetKey = document.querySelector('.key.space-key');
        } else {
            targetKey = document.querySelector(`.key[data-key="${key}"]`);
        }
        // 清除所有高亮
        keyElements.forEach(el => el.classList.remove('highlight'));
        // 高亮当前按键
        if (targetKey) {
            targetKey.classList.add('highlight');
            targetKey.scrollIntoView({ block: 'center', behavior: 'smooth' });
            // 获取手指信息
            const finger = targetKey.dataset.finger || '';
            const displayKey = key === ' ' ? '空格键' : key.toUpperCase();
            // 更新显示
            currentKeyDisplay.innerHTML = `
                你按下了：<strong>${displayKey}</strong>
                <span class="finger-hint">应该用 <strong>${finger}</strong> 按这个键</span>
            `;
        } else {
            // 如果按键不在键盘布局中（但理论上不会）
            currentKeyDisplay.innerHTML = `
                你按下了：<strong>${key.toUpperCase()}</strong>
                <span class="finger-hint">（此键不在练习范围内）</span>
            `;
        }
        e.preventDefault();
    }
}

// 打开弹窗时绑定键盘事件
keyboardPracticeBtn.addEventListener('click', function() {
    document.removeEventListener('keydown', handleKeyPractice);
    document.addEventListener('keydown', handleKeyPractice);
});
