// WordDrop - 动态起始位置补丁
// 功能：答错时下次从更靠地面阶段下落，答对逐步回升

(function() {
  'use strict';

  // ===== 配置 =====
  const STAGES = 5;           // 阶段数（从顶到底）
  const START_STAGE_TOP = 12; // 阶段 0 的 top 百分比
  const START_STAGE_BOTTOM = 70; // 阶段 4 的 top 百分比
  
  // 计算每个阶段对应的 top 值
  function stageToTop(stage) {
    const pct = Math.max(0, Math.min(STAGES - 1, stage)) / (STAGES - 1);
    return START_STAGE_TOP + (START_STAGE_BOTTOM - START_STAGE_TOP) * pct;
  }

  // ===== 游戏状态 =====
  let currentStage = 0;       // 0=最顶, 4=最接近失败线
  let lastAnswerCorrect = null;
  let wordCount = 0;
  let gameActive = false;
  let gameContainer = null;
  let currentWordEl = null;

  // ===== 检测答案正确/错误 =====
  // 通过监听 DOM 变化来判断
  function observeAnswer() {
    const observer = new MutationObserver((mutations) => {
      if (!gameActive) return;
      
      for (const m of mutations) {
        // 检测正确/错误的视觉反馈 class
        const nodes = m.addedNodes;
        for (const node of nodes) {
          if (node.nodeType !== 1) continue;
          const text = node.textContent || '';
          
          // 正确答案通常会显示 "✓" "正确" 或 "Good" "Nice" 等
          if (text.includes('✓') || text.includes('正确') || text.includes('Good') || text.includes('Nice') || text.includes('+')) {
            lastAnswerCorrect = true;
            adjustStage(true);
            break;
          }
          // 错误答案通常会显示 "✗" "错误" 或 "Wrong" 等
          else if (text.includes('✗') || text.includes('错误') || text.includes('Wrong')) {
            lastAnswerCorrect = false;
            adjustStage(false);
            break;
          }
        }
      }
    });
    
    document.addEventListener('DOMContentLoaded', () => {
      observer.observe(document.body, { childList: true, subtree: true });
    });
  }

  function adjustStage(correct) {
    if (correct) {
      // 答对：逐步回到上一个阶段（向上升）
      currentStage = Math.max(0, currentStage - 1);
    } else {
      // 答错：下降一个阶段
      currentStage = Math.min(STAGES - 1, currentStage + 1);
    }
    console.log('[WordDrop Patch]', correct ? '✅ 答对' : '❌ 答错', '→ 当前阶段:', currentStage, 'top:', stageToTop(currentStage) + '%');
  }

  // ===== 拦截新单词出现 =====
  // 当游戏创建新单词元素时，修改其初始 top 值
  function observeNewWord() {
    const observer = new MutationObserver((mutations) => {
      if (!gameActive) return;
      
      for (const m of mutations) {
        for (const node of m.addedNodes) {
          if (node.nodeType !== 1) continue;
          
          // 尝试找到正在下落的单词元素
          // 游戏里有 class="word" 或包含 worddrop-word
          const wordEl = node.classList && (
            node.classList.contains('word') || 
            node.classList.contains('falling') ||
            (node.style && node.style.top !== '' && node.style.transform)
          ) ? node : node.querySelector && node.querySelector('[style*="top"]');
          
          if (wordEl && wordEl !== currentWordEl) {
            currentWordEl = wordEl;
            wordCount++;
            applyNewStage(wordEl);
          }
        }
      }
    });
    
    document.addEventListener('DOMContentLoaded', () => {
      observer.observe(document.body, { childList: true, subtree: true });
    });
  }

  function applyNewStage(el) {
    // 应用起始位置（用 CSS 变量或直接 style）
    const newTop = stageToTop(currentStage);
    // 如果元素是绝对定位的，直接改 top
    if (el.style) {
      // 保存原始 transform（JS 动画会不断更新 translateY）
      // 我们只改 top，不改 translateY
      const originalTop = el.style.top;
      if (originalTop && originalTop.includes('%')) {
        el.style.top = newTop + '%';
        console.log('[WordDrop Patch] 🆕 新单词 top →', newTop + '%', '(阶段', currentStage + ')');
      }
    }
  }

  // ===== 检测游戏开始/结束 =====
  function observeGameState() {
    const observer = new MutationObserver(() => {
      // 检测 "正在加载" → 游戏开始
      const body = document.body.innerText;
      const wasActive = gameActive;
      
      // 游戏页面有特定元素
      gameActive = body.includes('剩余时间') || body.includes('COMBO');
      
      if (gameActive && !wasActive) {
        // 游戏开始：重置阶段
        currentStage = 0;
        wordCount = 0;
        lastAnswerCorrect = null;
        console.log('[WordDrop Patch] 🎮 游戏开始，初始阶段: 0');
      }
      
      if (!gameActive && wasActive) {
        // 游戏结束
        console.log('[WordDrop Patch] 🏁 游戏结束');
      }
    });
    
    document.addEventListener('DOMContentLoaded', () => {
      observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    });
  }

  // ===== 启动 =====
  document.addEventListener('DOMContentLoaded', () => {
    console.log('[WordDrop Patch] 📦 动态起始位置补丁已加载');
    observeGameState();
    observeAnswer();
    observeNewWord();
  });

})();
