// 遊戲圖示對照表
const GAME_EMOJIS = {
  'balloon-popper': '🎈',
  'spot-the-difference': '🔍',
  'kids-keyboard-fun': '🎹',
  'color-shape-helper': '🎨',
  'tidy-up-game': '🧹',
  'memory-card-game-for-kids': '🃏',
  'kids-animal-adventure': '🐻',
  'matrix-claude': '🔢',
  'matrix-codex': '🔢',
  'breakout-claude': '🧱',
  'breakout-codex': '🧱',
  'ball': '⚽',
};

// 分類名稱對照
const CATEGORY_NAMES = {
  'casual': '休閒',
  'puzzle': '益智',
  'education': '教育',
  'action': '動作',
  'adventure': '冒險',
};

// 狀態
let allGames = [];
let currentFilters = {
  category: 'all',
  age: 'all',
};

// DOM 元素
const gamesGrid = document.getElementById('games-grid');
const categoryFilter = document.getElementById('category-filter');
const ageFilter = document.getElementById('age-filter');

// 初始化
async function init() {
  try {
    await loadGames();
    setupEventListeners();
    loadFiltersFromStorage();
    renderGames();
  } catch (error) {
    console.error('初始化失敗:', error);
    showError('載入遊戲失敗，請重新整理頁面');
  }
}

// 載入遊戲清單
async function loadGames() {
  const response = await fetch('/api/games');
  if (!response.ok) {
    throw new Error('API 請求失敗');
  }
  const data = await response.json();
  if (data.success) {
    allGames = data.games;
  } else {
    throw new Error(data.error || '載入失敗');
  }
}

// 設定事件監聽器
function setupEventListeners() {
  categoryFilter.addEventListener('change', (e) => {
    currentFilters.category = e.target.value;
    saveFiltersToStorage();
    renderGames();
  });

  ageFilter.addEventListener('change', (e) => {
    currentFilters.age = e.target.value;
    saveFiltersToStorage();
    renderGames();
  });
}

// 篩選遊戲
function filterGames(games) {
  return games.filter((game) => {
    // 分類篩選
    if (currentFilters.category !== 'all' && game.category !== currentFilters.category) {
      return false;
    }

    // 年齡篩選
    if (currentFilters.age !== 'all') {
      const filterAge = parseInt(currentFilters.age, 10);
      const ageGroup = game.ageGroup || '';

      // 解析年齡範圍 (如 "3-5", "4+", "6+")
      if (ageGroup.includes('-')) {
        const [minAge] = ageGroup.split('-').map(Number);
        if (minAge > filterAge) return false;
      } else if (ageGroup.includes('+')) {
        const minAge = parseInt(ageGroup, 10);
        if (minAge > filterAge) return false;
      }
    }

    return true;
  });
}

// 渲染遊戲卡片
function renderGames() {
  const filteredGames = filterGames(allGames);

  if (filteredGames.length === 0) {
    gamesGrid.innerHTML = `
      <div class="empty-state">
        <div class="emoji">🎮</div>
        <p>沒有符合條件的遊戲</p>
      </div>
    `;
    return;
  }

  gamesGrid.innerHTML = filteredGames.map(createGameCard).join('');

  // 添加卡片事件
  gamesGrid.querySelectorAll('.game-card').forEach((card) => {
    card.addEventListener('click', () => {
      const url = card.dataset.url;
      if (url) {
        saveRecentGame(card.dataset.id);
        window.location.href = url;
      }
    });

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.click();
      }
    });
  });
}

// 建立遊戲卡片 HTML
function createGameCard(game) {
  const emoji = GAME_EMOJIS[game.id] || '🎮';
  const categoryName = CATEGORY_NAMES[game.category] || game.category || '';
  const thumbnailHtml = game.thumbnail
    ? `<img src="${game.thumbnail}" alt="${game.name}" onerror="this.parentElement.innerHTML='<span class=\\'emoji\\'>${emoji}</span>'">`
    : `<span class="emoji">${emoji}</span>`;

  return `
    <article
      class="game-card category-${game.category || 'casual'}"
      data-id="${game.id}"
      data-url="${game.url}"
      tabindex="0"
      role="button"
      aria-label="開始遊玩 ${game.name}"
    >
      <div class="game-thumbnail">
        ${thumbnailHtml}
      </div>
      <div class="game-info">
        <h2 class="game-name">${game.name}</h2>
        <p class="game-description">${game.description}</p>
        <div class="game-meta">
          ${categoryName ? `<span class="game-tag tag-category">${categoryName}</span>` : ''}
          ${game.ageGroup ? `<span class="game-tag tag-age">${game.ageGroup}歲</span>` : ''}
        </div>
        <span class="play-button">開始遊玩</span>
      </div>
    </article>
  `;
}

// 顯示錯誤訊息
function showError(message) {
  gamesGrid.innerHTML = `
    <div class="empty-state">
      <div class="emoji">😢</div>
      <p>${message}</p>
    </div>
  `;
}

// 儲存篩選條件到本地儲存
function saveFiltersToStorage() {
  try {
    localStorage.setItem('gameFilters', JSON.stringify(currentFilters));
  } catch (e) {
    // 忽略儲存錯誤
  }
}

// 從本地儲存載入篩選條件
function loadFiltersFromStorage() {
  try {
    const saved = localStorage.getItem('gameFilters');
    if (saved) {
      const filters = JSON.parse(saved);
      currentFilters = { ...currentFilters, ...filters };
      categoryFilter.value = currentFilters.category;
      ageFilter.value = currentFilters.age;
    }
  } catch (e) {
    // 忽略讀取錯誤
  }
}

// 儲存最近遊玩的遊戲
function saveRecentGame(gameId) {
  try {
    let recent = JSON.parse(localStorage.getItem('recentGames') || '[]');
    recent = recent.filter((id) => id !== gameId);
    recent.unshift(gameId);
    recent = recent.slice(0, 5); // 只保留最近 5 個
    localStorage.setItem('recentGames', JSON.stringify(recent));
  } catch (e) {
    // 忽略儲存錯誤
  }
}

// 頁面載入完成後初始化
document.addEventListener('DOMContentLoaded', init);
