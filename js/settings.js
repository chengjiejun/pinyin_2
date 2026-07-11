// =====================================================================
//  设置面板 & 音乐控制
// =====================================================================

// DOM 引用
const bgmAudio = document.getElementById('bgm');
const settingsToggleBtn = document.getElementById('settingsToggleBtn');
const settingsToggleBtnGame = document.getElementById('settingsToggleBtnGame');
const settingsOverlay = document.getElementById('settingsOverlay');
const enableKeyboardBtn = document.getElementById('enableKeyboardBtn');
const disableKeyboardBtn = document.getElementById('disableKeyboardBtn');
const enableMusicBtn = document.getElementById('enableMusicBtn');
const disableMusicBtn = document.getElementById('disableMusicBtn');
const closeSettingsBtn = document.getElementById('closeSettingsBtn');

// ============================================================
//  音乐控制
// ============================================================
function playMusic() {
    if (isMusicPlaying) return;
    bgmAudio.play().then(() => {
        isMusicPlaying = true;
        console.log('🎵 音乐已开启');
    }).catch((error) => {
        console.log('播放失败:', error);
    });
}

function pauseMusic() {
    if (!isMusicPlaying) return;
    bgmAudio.pause();
    isMusicPlaying = false;
    console.log('🔇 音乐已关闭');
}

enableMusicBtn.addEventListener('click', function(e) {
    e.stopPropagation();
    playMusic();
    closeSettings();
});

disableMusicBtn.addEventListener('click', function(e) {
    e.stopPropagation();
    pauseMusic();
    closeSettings();
});

// 首次点击页面尝试播放
document.addEventListener('click', function firstClick() {
    if (!isMusicPlaying) {
        playMusic();
    }
    document.removeEventListener('click', firstClick);
}, { once: true });

// ============================================================
//  设置面板
// ============================================================
function openSettings(e) {
    if (e) e.stopPropagation();
    settingsOverlay.classList.add('active');
}

settingsToggleBtn.addEventListener('click', openSettings);
settingsToggleBtnGame.addEventListener('click', openSettings);

function closeSettings() {
    settingsOverlay.classList.remove('active');
}

closeSettingsBtn.addEventListener('click', closeSettings);
settingsOverlay.addEventListener('click', function(e) {
    if (e.target === this) closeSettings();
});

enableKeyboardBtn.addEventListener('click', function() {
    keyboardEnabled = true;
    alert('✅ 已开启手机键盘（虚拟键盘将正常弹出）');
    closeSettings();
    if (gamePage.style.display !== 'none') render();
});

disableKeyboardBtn.addEventListener('click', function() {
    keyboardEnabled = false;
    alert('✅ 已关闭手机键盘（虚拟键盘将不再弹出，请使用外接键盘）');
    closeSettings();
    if (gamePage.style.display !== 'none') render();
});

// ============================================================
//  教程弹窗
// ============================================================
const tutorialBtn = document.getElementById('tutorialBtn');
const tutorialOverlay = document.getElementById('tutorialOverlay');
const closeTutorialBtn = document.getElementById('closeTutorialBtn');

tutorialBtn.addEventListener('click', function(e) {
    e.stopPropagation();
    tutorialOverlay.classList.add('active');
});

closeTutorialBtn.addEventListener('click', function() {
    tutorialOverlay.classList.remove('active');
});

tutorialOverlay.addEventListener('click', function(e) {
    if (e.target === this) tutorialOverlay.classList.remove('active');
});
