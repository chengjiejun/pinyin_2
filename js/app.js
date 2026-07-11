// =====================================================================
//  入口文件：事件绑定、初始化
// =====================================================================

// 模式选择按钮
document.querySelectorAll('.start-btn:not(#tutorialBtn)').forEach(btn => {
    btn.addEventListener('click', function(e) {
        if (!isMusicPlaying) {
            playMusic();
        }
        startGame(this.dataset.mode);
    });
});

// 得分弹窗按钮
viewWrongBtn.addEventListener('click', showWrongList);
closeWrongBtn.addEventListener('click', closeWrong);
closeScoreBtn.addEventListener('click', closeScore);
nextRoundBtn.addEventListener('click', nextRound);
scoreOverlay.addEventListener('click', function(e) {
    if (e.target === this) closeScore();
});
wrongOverlay.addEventListener('click', function(e) {
    if (e.target === this) closeWrong();
});

// ============================================================
//  注册 Service Worker（PWA 离线缓存）
// ============================================================
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js')
        .then(() => console.log('✅ Service Worker 注册成功'))
        .catch(err => console.log('⚠️ Service Worker 注册失败:', err));
}

// 初始显示主页
startPage.style.display = 'flex';
gamePage.style.display = 'none';
