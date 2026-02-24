// 平台配置 - 移除游戏分类
const platformConfig = {
  '视频/社区': [
    { type: 'bilibili', name: '哔哩哔哩', icon: 'fa-play-circle' },
    { type: 'acfun', name: 'A站', icon: 'fa-play' },
    { type: 'weibo', name: '微博', icon: 'fa-weibo' },
    { type: 'zhihu', name: '知乎', icon: 'fa-question-circle' },
    { type: 'zhihu-daily', name: '知乎日报', icon: 'fa-newspaper-o' },
    { type: 'douyin', name: '抖音', icon: 'fa-music' },
    { type: 'kuaishou', name: '快手', icon: 'fa-video-camera' },
    { type: 'douban-movie', name: '豆瓣电影', icon: 'fa-film' },
    { type: 'douban-group', name: '豆瓣小组', icon: 'fa-users' },
    { type: 'tieba', name: '贴吧', icon: 'fa-comment' },
    { type: 'hupu', name: '虎扑', icon: 'fa-basketball-ball' },
    { type: 'ngabbs', name: 'NGA', icon: 'fa-comments' },
    { type: 'v2ex', name: 'V2EX', icon: 'fa-code' },
    { type: '52pojie', name: '吾爱破解', icon: 'fa-key' },
    { type: 'hostloc', name: '主机交流', icon: 'fa-server' },
    { type: 'coolapk', name: '酷安', icon: 'fa-android' }
  ],
  '新闻/资讯': [
    { type: 'baidu', name: '百度', icon: 'fa-paw' },
    { type: 'thepaper', name: '澎湃新闻', icon: 'fa-newspaper-o' },
    { type: 'toutiao', name: '今日头条', icon: 'fa-headlines' },
    { type: 'qq-news', name: '腾讯新闻', icon: 'fa-qq' },
    { type: 'sina', name: '新浪热搜', icon: 'fa-star' },
    { type: 'sina-news', name: '新浪新闻', icon: 'fa-newspaper-o' },
    { type: 'netease-news', name: '网易新闻', icon: 'fa-cloud' },
    { type: 'huxiu', name: '虎嗅', icon: 'fa-paper-plane' },
    { type: 'ifanr', name: '爱范儿', icon: 'fa-lightbulb-o' }
  ],
  '技术/IT': [
    { type: 'sspai', name: '少数派', icon: 'fa-pencil' },
    { type: 'ithome', name: 'IT之家', icon: 'fa-home' },
    { type: 'ithome-xijiayi', name: 'IT之家·喜加一', icon: 'fa-gift' },
    { type: 'juejin', name: '掘金', icon: 'fa-diamond' },
    { type: 'jianshu', name: '简书', icon: 'fa-book' },
    { type: 'guokr', name: '果壳', icon: 'fa-flask' },
    { type: '36kr', name: '36氪', icon: 'fa-line-chart' },
    { type: '51cto', name: '51CTO', icon: 'fa-graduation-cap' },
    { type: 'csdn', name: 'CSDN', icon: 'fa-code' },
    { type: 'nodeseek', name: 'NodeSeek', icon: 'fa-server' },
    { type: 'hellogithub', name: 'HelloGitHub', icon: 'fa-github' }
  ],
  '微信读书': [
    { type: 'weread', name: '微信读书', icon: 'fa-book' }
  ],
  '历史上的今天': [
    { type: 'history', name: '历史上的今天', icon: 'fa-history' }
  ]
};

// 全局变量
let currentPlatform = 'weibo';
let currentCategory = 'all';
let hotboardData = {};
let isLoading = false;
let lastUpdateTime = null;
const ITEMS_LIMIT = 10; // 默认显示的条目数量
const STORAGE_KEY = 'hotboard_cache';
const STORAGE_TIMESTAMP_KEY = 'hotboard_last_update';
const EXPANDED_STATE_KEY = 'hotboard_expanded_state';
let expandedState = {};
const CACHE_EXPIRY = 6 * 60 * 60 * 1000; // 6小时过期
const MAX_CACHE_SIZE = 40; // 增加到40个平台
const CACHE_VERSION = '1.0';
const VERSION_KEY = 'hotboard_cache_version';

// 从localStorage加载缓存
function loadCacheFromStorage() {
  try {
    const storedVersion = localStorage.getItem(VERSION_KEY);
    // 版本不匹配时清空缓存
    if (storedVersion !== CACHE_VERSION) {
      console.log('Cache version mismatch, clearing cache...');
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(STORAGE_TIMESTAMP_KEY);
      localStorage.removeItem(EXPANDED_STATE_KEY);
      localStorage.setItem(VERSION_KEY, CACHE_VERSION);
      return;
    }
    
    const cachedData = localStorage.getItem(STORAGE_KEY);
    const cachedTimestamp = localStorage.getItem(STORAGE_TIMESTAMP_KEY);
    const cachedExpandedState = localStorage.getItem(EXPANDED_STATE_KEY);
    
    if (cachedData) {
      hotboardData = JSON.parse(cachedData);
      console.log('Loaded cache from localStorage:', Object.keys(hotboardData).length, 'platforms');
    }
    
    if (cachedTimestamp) {
      lastUpdateTime = new Date(cachedTimestamp);
      console.log('Loaded last update time from localStorage:', lastUpdateTime);
    }
    
    if (cachedExpandedState) {
      expandedState = JSON.parse(cachedExpandedState);
      console.log('Loaded expanded state from localStorage:', Object.keys(expandedState).length, 'platforms expanded');
    }
  } catch (error) {
    console.error('Error loading cache from localStorage:', error);
    // 加载失败时重置缓存
    hotboardData = {};
    lastUpdateTime = null;
    expandedState = {};
  }
}

// 确保缓存大小控制
function ensureCacheSize() {
  const platformKeys = Object.keys(hotboardData);
  if (platformKeys.length > MAX_CACHE_SIZE) {
    // 按时间戳排序，保留最新的数据
    const sortedPlatforms = platformKeys.sort((a, b) => {
      const timeA = hotboardData[a].timestamp || 0;
      const timeB = hotboardData[b].timestamp || 0;
      return timeB - timeA; // 降序排列，最新的在前
    });
    
    // 保留最新的平台数据
    const platformsToKeep = sortedPlatforms.slice(0, MAX_CACHE_SIZE);
    const platformsToRemove = platformKeys.filter(platform => !platformsToKeep.includes(platform));
    
    // 删除超出限制的平台数据
    platformsToRemove.forEach(platform => {
      delete hotboardData[platform];
    });
    
    console.log(`Cache size controlled: removed ${platformsToRemove.length} platforms, kept ${platformsToKeep.length} platforms`);
  }
}

// 批量存储优化 - 延迟保存
let cacheSaveTimeout = null;

function scheduleCacheSave() {
  if (cacheSaveTimeout) {
    clearTimeout(cacheSaveTimeout);
  }
  cacheSaveTimeout = setTimeout(() => {
    saveCacheToStorage();
  }, 1000); // 延迟1秒保存，避免频繁操作
}

// 保存缓存到localStorage
function saveCacheToStorage() {
  try {
    ensureCacheSize(); // 确保缓存大小
    localStorage.setItem(STORAGE_KEY, JSON.stringify(hotboardData));
    if (lastUpdateTime) {
      localStorage.setItem(STORAGE_TIMESTAMP_KEY, lastUpdateTime.toISOString());
    }
    localStorage.setItem(EXPANDED_STATE_KEY, JSON.stringify(expandedState));
    localStorage.setItem(VERSION_KEY, CACHE_VERSION); // 确保版本号存在
    console.log('Cache saved to localStorage');
  } catch (error) {
    console.error('Error saving cache to localStorage:', error);
  }
}

// DOM 元素
let platformTabs;
let categoryGrid;
let loadingState;
let errorState;
let errorMessage;
let emptyState;
let refreshBtn;
let retryBtn;
let backToTopBtn;
let updateTimeEl;
let themeToggle;
let categoryBtns;

// 初始化
function initDOMElements() {
  platformTabs = document.getElementById('platform-tabs');
  categoryGrid = document.getElementById('category-grid');
  loadingState = document.getElementById('loading-state');
  errorState = document.getElementById('error-state');
  errorMessage = document.getElementById('error-message');
  emptyState = document.getElementById('empty-state');
  refreshBtn = document.getElementById('refresh-btn');
  retryBtn = document.getElementById('retry-btn');
  backToTopBtn = document.getElementById('back-to-top');
  updateTimeEl = document.getElementById('update-time');
  themeToggle = document.getElementById('theme-toggle');
  categoryBtns = document.querySelectorAll('.category-btn');
}

// 预加载策略
function preloadPlatforms() {
  // 预加载用户可能感兴趣的平台
  const priorityPlatforms = ['weibo', 'zhihu', 'toutiao', 'bilibili', 'baidu'];
  priorityPlatforms.forEach(platform => {
    if (!hotboardData[platform]) {
      // 使用较小的延迟，避免影响初始加载
      setTimeout(() => {
        loadHotboardData(platform, false);
      }, 1000);
    }
  });
}

// 初始化
document.addEventListener('DOMContentLoaded', () => {
  // 更新版权年份
  const currentYearEl = document.getElementById('current-year');
  if (currentYearEl) {
    currentYearEl.textContent = new Date().getFullYear();
  }
  
  // 从localStorage读取缓存
  loadCacheFromStorage();
  initDOMElements(); // 初始化DOM元素引用
  initEventListeners();
  loadAllCategoriesData();
  updateTimeDisplay();
  
  // 初始加载完成后预加载
  setTimeout(preloadPlatforms, 3000);
  
  // 每分钟检查一次是否需要更新
  setInterval(() => {
    checkForUpdates();
  }, 60000);
});

// 加载所有分类的数据
async function loadAllCategoriesData() {
  showLoadingState();
  isLoading = true;
  
  // 记录统一的更新时间
  const updateTime = new Date();
  
  try {
    // 根据当前选择的分类确定要加载的平台
    let platformsToLoad = [];
    
    if (currentCategory === 'all') {
      // 加载所有分类的所有平台
      Object.values(platformConfig).forEach(categoryPlatforms => {
        categoryPlatforms.forEach(platform => {
          platformsToLoad.push(platform.type);
        });
      });
    } else {
      // 加载当前分类的所有平台
      platformsToLoad = platformConfig[currentCategory]?.map(p => p.type) || [];
    }
    
    // 分布式加载所有平台的数据，避免同时发送过多请求
    for (let i = 0; i < platformsToLoad.length; i++) {
      const platform = platformsToLoad[i];
      console.log(`Starting to load data for ${platform} (${i+1}/${platformsToLoad.length})`);
      
      // 为每个平台的请求添加随机延迟，分散请求时间
      const delay = Math.random() * 300; // 0-300毫秒的随机延迟
      await new Promise(resolve => setTimeout(resolve, delay));
      
      // 加载当前平台的数据
      loadHotboardData(platform, true, updateTime).then(() => {
        // 数据加载完成后，更新UI
        renderCategoryGrid();
      }).catch(error => {
        console.error(`Error loading data for ${platform}:`, error);
        // 即使有错误，也更新UI以显示失败状态
        renderCategoryGrid();
      });
      
      // 在平台之间添加固定延迟，确保请求不会过于密集
      if (i < platformsToLoad.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 200)); // 200毫秒的固定延迟
      }
    }
    
    // 所有请求都已开始，设置一个最终的渲染时间
    setTimeout(() => {
      // 使用统一的更新时间
      lastUpdateTime = updateTime;
      // 保存缓存到localStorage
      saveCacheToStorage();
      // 更新时间显示
      updateTimeDisplay();
      renderCategoryGrid();
      isLoading = false;
    }, 1000); // 给最后一批请求一些时间
    
  } catch (error) {
    console.error('Error loading categories data:', error);
    // 即使有错误，也尝试渲染，让renderCategoryGrid处理部分失败的情况
    // 使用统一的更新时间
    lastUpdateTime = updateTime;
    // 保存缓存到localStorage
    saveCacheToStorage();
    // 更新时间显示
    updateTimeDisplay();
    renderCategoryGrid();
    isLoading = false;
  }
}

// 初始化事件监听器
function initEventListeners() {
  // 刷新按钮
  refreshBtn.addEventListener('click', () => {
    // 只刷新当前显示的平台数据
    let platformsToRefresh = [];
    
    if (currentCategory === 'all') {
      // 收集所有分类下的所有平台
      Object.values(platformConfig).forEach(categoryPlatforms => {
        categoryPlatforms.forEach(platform => {
          platformsToRefresh.push(platform.type);
        });
      });
    } else {
      // 收集当前分类下的所有平台
      platformsToRefresh = platformConfig[currentCategory]?.map(p => p.type) || [];
    }
    
    // 显示加载状态
    showLoadingState();
    isLoading = true;
    
    // 记录统一的更新时间
    const updateTime = new Date();
    
    // 分布式刷新所有平台的数据
    let loadedCount = 0;
    platformsToRefresh.forEach((platform, index) => {
      // 为每个平台的请求添加随机延迟
      const delay = Math.random() * 300;
      setTimeout(() => {
        loadHotboardData(platform, true, updateTime).then(() => {
          loadedCount++;
          // 所有平台都已刷新完成
          if (loadedCount === platformsToRefresh.length) {
            lastUpdateTime = updateTime;
            scheduleCacheSave();
            updateTimeDisplay();
            renderCategoryGrid();
            isLoading = false;
          }
        }).catch(error => {
          console.error(`Error refreshing data for ${platform}:`, error);
          loadedCount++;
          // 所有平台都已处理完成
          if (loadedCount === platformsToRefresh.length) {
            lastUpdateTime = updateTime;
            scheduleCacheSave();
            updateTimeDisplay();
            renderCategoryGrid();
            isLoading = false;
          }
        });
      }, delay);
    });
  });

  // 重试按钮
  retryBtn.addEventListener('click', () => {
    loadAllCategoriesData();
  });

  // 返回顶部按钮
  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // 监听滚动事件
  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
      backToTopBtn.classList.remove('opacity-0', 'invisible');
      backToTopBtn.classList.add('opacity-100', 'visible');
    } else {
      backToTopBtn.classList.remove('opacity-100', 'visible');
      backToTopBtn.classList.add('opacity-0', 'invisible');
    }
  });

  // 分类按钮
  categoryBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      currentCategory = btn.dataset.category;
      
      // 更新分类按钮状态
      categoryBtns.forEach(b => {
        b.classList.remove('active', 'text-white', 'bg-primary');
        b.classList.add('text-gray-600', 'bg-gray-100', 'dark:bg-gray-700', 'dark:text-gray-300');
      });
      btn.classList.add('active', 'text-white', 'bg-primary');
      btn.classList.remove('text-gray-600', 'bg-gray-100', 'dark:bg-gray-700', 'dark:text-gray-300');
      
      // 智能加载缺失数据
      let platformsToLoad = [];
      
      if (currentCategory === 'all') {
        // 收集所有分类下的所有平台
        Object.values(platformConfig).forEach(categoryPlatforms => {
          categoryPlatforms.forEach(platform => {
            if (!hotboardData[platform.type]) {
              platformsToLoad.push(platform.type);
            }
          });
        });
      } else {
        // 收集当前分类下的所有平台
        const platforms = platformConfig[currentCategory] || [];
        platforms.forEach(platform => {
          if (!hotboardData[platform.type]) {
            platformsToLoad.push(platform.type);
          }
        });
      }
      
      // 如果有缺失数据，加载它们
      if (platformsToLoad.length > 0) {
        showLoadingState();
        isLoading = true;
        
        // 记录统一的更新时间
        const updateTime = new Date();
        
        // 分布式加载缺失数据
        let loadedCount = 0;
        platformsToLoad.forEach((platform, index) => {
          // 为每个平台的请求添加随机延迟
          const delay = Math.random() * 300;
          setTimeout(() => {
            loadHotboardData(platform, false, updateTime).then(() => {
              loadedCount++;
              // 所有平台都已加载完成
              if (loadedCount === platformsToLoad.length) {
                lastUpdateTime = updateTime;
                scheduleCacheSave();
                updateTimeDisplay();
                renderCategoryGrid();
                isLoading = false;
              }
            }).catch(error => {
              console.error(`Error loading data for ${platform}:`, error);
              loadedCount++;
              // 所有平台都已处理完成
              if (loadedCount === platformsToLoad.length) {
                lastUpdateTime = updateTime;
                scheduleCacheSave();
                updateTimeDisplay();
                renderCategoryGrid();
                isLoading = false;
              }
            });
          }, delay);
        });
      } else {
        // 直接渲染现有数据
        renderCategoryGrid();
      }
    });
  });

  // 主题切换
  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    const icon = themeToggle.querySelector('i');
    if (document.body.classList.contains('dark')) {
      icon.classList.remove('fa-moon-o');
      icon.classList.add('fa-sun-o');
    } else {
      icon.classList.remove('fa-sun-o');
      icon.classList.add('fa-moon-o');
    }
  });
}

// 生成模拟数据
function generateMockData(platform) {
  const platformInfo = Object.values(platformConfig).flat().find(p => p.type === platform);
  const platformName = platformInfo ? platformInfo.name : platform;
  
  const mockList = [];
  const topics = [
    '今日热点话题讨论',
    '最新科技进展',
    '明星八卦新闻',
    '体育赛事结果',
    '美食推荐',
    '旅游攻略分享',
    '学习方法交流',
    '工作经验分享',
    '健康生活方式',
    '娱乐节目推荐',
    '电影观后感',
    '数码产品评测',
    '职场生存指南',
    '情感故事分享'
  ];
  
  // 生成20条模拟数据
  for (let i = 1; i <= 20; i++) {
    const randomTopic = topics[Math.floor(Math.random() * topics.length)];
    const randomHotValue = Math.floor(Math.random() * 1000000).toString();
    
    let extra = {};
    // 为微博等平台添加特殊标签
    if (platform === 'weibo') {
      const labels = ['', '新', '爆', '热'];
      const randomLabel = labels[Math.floor(Math.random() * labels.length)];
      if (randomLabel) {
        extra.label = randomLabel;
      }
    }
    
    mockList.push({
      index: i,
      title: `${platformName}热点 #${i}: ${randomTopic}`,
      hot_value: randomHotValue,
      url: `https://example.com/hot/${platform}/${i}`,
      extra: extra
    });
  }
  
  return {
    list: mockList,
    type: platform,
    update_time: new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })
  };
}

// 网络状态
let isOnline = navigator.onLine;

// 监听网络状态变化
window.addEventListener('online', () => {
  isOnline = true;
  console.log('Network is online, refreshing data...');
  loadAllCategoriesData();
});

window.addEventListener('offline', () => {
  isOnline = false;
  console.log('Network is offline, using cached data...');
});

// 加载热榜数据
async function loadHotboardData(platform, forceRefresh = false, updateTime = null) {
  // 检查网络状态和缓存
  if (!isOnline && hotboardData[platform]) {
    console.log('Offline, using cached data for', platform);
    return hotboardData[platform];
  }
  
  // 检查缓存是否存在且未过期
  if (hotboardData[platform] && !forceRefresh) {
    const platformData = hotboardData[platform];
    if (platformData.timestamp && (Date.now() - platformData.timestamp) < CACHE_EXPIRY) {
      console.log('Using cached data for', platform);
      return platformData;
    }
  }

  // 限制最多尝试5次
  const MAX_ATTEMPTS = 5;
  let attempt = 1;
  
  while (attempt <= MAX_ATTEMPTS) {
    try {
      console.log(`Attempt ${attempt} to load data for ${platform}`);
      const response = await fetch(`https://uapis.cn/api/v1/misc/hotboard?type=${platform}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // 检查是否有错误
      if (data.code) {
        throw new Error(data.message || '获取数据失败');
      }
      
      // 添加时间戳
      data.timestamp = Date.now();
      // 保存数据到缓存
      hotboardData[platform] = data;
      console.log(`Successfully loaded data for ${platform} from API on attempt ${attempt}`);
      
      // 只有当没有提供updateTime时，才更新lastUpdateTime
      if (!updateTime) {
        lastUpdateTime = new Date();
        // 计划保存缓存
        scheduleCacheSave();
        // 更新时间显示
        updateTimeDisplay();
      }
      
      return hotboardData[platform];
    } catch (apiError) {
      console.warn(`Attempt ${attempt} failed for ${platform}:`, apiError);
      
      // 如果不是最后一次尝试，等待一段时间后重试
      if (attempt < MAX_ATTEMPTS) {
        await new Promise(resolve => setTimeout(resolve, 500)); // 等待500毫秒
      }
      attempt++;
    }
  }
  
  // 所有尝试都失败，检查是否有缓存
  if (hotboardData[platform]) {
    console.log(`All attempts failed, using cached data for ${platform}`);
    return hotboardData[platform];
  }
  
  // 所有尝试都失败且无缓存，返回失败
  console.error(`Failed to load data for ${platform} after ${MAX_ATTEMPTS} attempts`);
  return null;
}

// 渲染分类方块
function renderCategoryGrid() {
  categoryGrid.innerHTML = '';
  
  let categoriesToShow = [];
  
  if (currentCategory === 'all') {
    categoriesToShow = Object.keys(platformConfig);
  } else {
    categoriesToShow = [currentCategory];
  }
  
  if (categoriesToShow.length === 0) {
    showEmptyState();
    return;
  }
  
  // 优化：在"全部"分类下，直接平铺各平台内容
  if (currentCategory === 'all') {
    // 收集所有分类下的所有平台
    const allPlatforms = [];
    Object.values(platformConfig).forEach(categoryPlatforms => {
      allPlatforms.push(...categoryPlatforms);
    });
    
    // 为每个平台创建方块
    allPlatforms.forEach(platform => {
      const platformData = hotboardData[platform.type];
      
      // 创建平台方块
      const platformBlock = document.createElement('div');
      platformBlock.className = 'bg-white rounded-lg shadow-md overflow-hidden card-hover h-full border border-gray-200';
      
      // 平台标题
      const platformHeader = document.createElement('div');
      platformHeader.className = 'bg-primary dark:bg-blue-800 text-white px-4 py-3 flex justify-between items-center';
      platformHeader.innerHTML = `
        <h2 class="text-lg font-bold flex items-center">
          <i class="fa ${platform.icon} mr-2"></i>
          ${platform.name}
        </h2>
      `;
      platformBlock.appendChild(platformHeader);
      
      // 热榜内容
      const platformContent = document.createElement('div');
      platformContent.className = 'p-4';
      
      if (platformData && platformData.list && platformData.list.length > 0) {
        // 有数据，正常显示
        // 热榜列表容器
        const hotListContainer = document.createElement('div');
        hotListContainer.className = 'mb-2';
        
        // 默认显示的条目
        const initialItems = platformData.list.slice(0, ITEMS_LIMIT);
        const remainingItems = platformData.list.slice(ITEMS_LIMIT);
        
        // 渲染初始条目
          initialItems.forEach(item => {
            const hotItem = createHotItem(item, platform.type);
            hotListContainer.appendChild(hotItem);
          });
          
          // 更多按钮和隐藏的条目
          if (remainingItems.length > 0) {
            const moreContainer = document.createElement('div');
            moreContainer.className = expandedState[platform.type] ? '' : 'hidden'
            moreContainer.id = `more-${platform.type}`;
            
            remainingItems.forEach(item => {
              const hotItem = createHotItem(item, platform.type);
              moreContainer.appendChild(hotItem);
            });
          
          hotListContainer.appendChild(moreContainer);
          
          // 更多按钮
          const moreButton = document.createElement('button');
          moreButton.className = 'w-full mt-2 py-1.5 text-sm text-primary dark:text-blue-300 hover:text-primary/80 dark:hover:text-blue-200 transition-colors flex items-center justify-center rounded-md hover:bg-primary/5 dark:hover:bg-blue-900/20 border border-primary/10 dark:border-blue-800/30';
          moreButton.innerHTML = `
            <span>${expandedState[platform.type] ? '收起' : `查看更多 (${remainingItems.length})`}</span>
            <i class="fa ${expandedState[platform.type] ? 'fa-angle-up' : 'fa-angle-down'} ml-1"></i>
          `;
          moreButton.dataset.platform = platform.type;
          moreButton.addEventListener('click', function() {
            const platformType = this.dataset.platform;
            const moreContent = document.getElementById(`more-${platformType}`);
            const icon = this.querySelector('i');
            const text = this.querySelector('span');
            
            if (moreContent.classList.contains('hidden')) {
              moreContent.classList.remove('hidden');
              icon.classList.remove('fa-angle-down');
              icon.classList.add('fa-angle-up');
              text.textContent = '收起';
              // 更新展开状态
              expandedState[platformType] = true;
            } else {
              moreContent.classList.add('hidden');
              icon.classList.remove('fa-angle-up');
              icon.classList.add('fa-angle-down');
              text.textContent = `查看更多 (${remainingItems.length})`;
              // 更新展开状态
              expandedState[platformType] = false;
            }
            // 保存展开状态到localStorage
            saveCacheToStorage();
          });
          
          hotListContainer.appendChild(moreButton);
        }
        
        platformContent.appendChild(hotListContainer);
      } else {
        // 没有数据，显示失败状态
        platformContent.innerHTML = `
          <div class="flex flex-col items-center justify-center py-8">
            <div class="w-12 h-12 bg-red-100 dark:bg-red-900/40 rounded-full flex items-center justify-center mb-3">
              <i class="fa fa-exclamation-circle text-red-500 dark:text-red-300 text-xl"></i>
            </div>
            <p class="text-gray-500 dark:text-gray-400 text-sm">加载失败，请稍后重试</p>
            <button class="mt-3 px-3 py-1 bg-primary dark:bg-blue-800 text-white text-xs rounded hover:bg-primary/90 dark:hover:bg-blue-700 transition-colors" onclick="loadHotboardData('${platform.type}', true).then(() => renderCategoryGrid())">
              重新加载
            </button>
          </div>
        `;
      }
      
      platformBlock.appendChild(platformContent);
      categoryGrid.appendChild(platformBlock);
    });
  } else {
    // 单个分类视图 - 每个平台作为单独的网格项
    const platforms = platformConfig[currentCategory] || [];
    
    platforms.forEach(platform => {
      const platformData = hotboardData[platform.type];
      
      // 创建平台方块
      const platformBlock = document.createElement('div');
      platformBlock.className = 'bg-white rounded-lg shadow-md overflow-hidden card-hover h-full border border-gray-200';
      
      // 平台标题
      const platformHeader = document.createElement('div');
      platformHeader.className = 'bg-primary dark:bg-blue-800 text-white px-4 py-3 flex justify-between items-center';
      platformHeader.innerHTML = `
        <h2 class="text-lg font-bold flex items-center">
          <i class="fa ${platform.icon} mr-2"></i>
          ${platform.name}
        </h2>
      `;
      platformBlock.appendChild(platformHeader);
      
      // 热榜内容
      const platformContent = document.createElement('div');
      platformContent.className = 'p-4';
      
      if (platformData && platformData.list && platformData.list.length > 0) {
        // 有数据，正常显示
        // 热榜列表容器
        const hotListContainer = document.createElement('div');
        hotListContainer.className = 'mb-2';
        
        // 默认显示的条目
        const initialItems = platformData.list.slice(0, ITEMS_LIMIT);
        const remainingItems = platformData.list.slice(ITEMS_LIMIT);
        
        // 渲染初始条目
          initialItems.forEach(item => {
            const hotItem = createHotItem(item, platform.type);
            hotListContainer.appendChild(hotItem);
          });
          
          // 更多按钮和隐藏的条目
          if (remainingItems.length > 0) {
            const moreContainer = document.createElement('div');
            moreContainer.className = expandedState[platform.type] ? '' : 'hidden'
            moreContainer.id = `more-${platform.type}`;
            
            remainingItems.forEach(item => {
              const hotItem = createHotItem(item, platform.type);
              moreContainer.appendChild(hotItem);
            });
          
          hotListContainer.appendChild(moreContainer);
          
          // 更多按钮
          const moreButton = document.createElement('button');
          moreButton.className = 'w-full mt-2 py-1 text-sm text-primary hover:text-primary/80 transition-colors flex items-center justify-center';
          moreButton.innerHTML = `
            <span>${expandedState[platform.type] ? '收起' : `查看更多 (${remainingItems.length})`}</span>
            <i class="fa ${expandedState[platform.type] ? 'fa-angle-up' : 'fa-angle-down'} ml-1"></i>
          `;
          moreButton.dataset.platform = platform.type;
          moreButton.addEventListener('click', function() {
            const platformType = this.dataset.platform;
            const moreContent = document.getElementById(`more-${platformType}`);
            const icon = this.querySelector('i');
            const text = this.querySelector('span');
            
            if (moreContent.classList.contains('hidden')) {
              moreContent.classList.remove('hidden');
              icon.classList.remove('fa-angle-down');
              icon.classList.add('fa-angle-up');
              text.textContent = '收起';
              // 更新展开状态
              expandedState[platformType] = true;
            } else {
              moreContent.classList.add('hidden');
              icon.classList.remove('fa-angle-up');
              icon.classList.add('fa-angle-down');
              text.textContent = `查看更多 (${remainingItems.length})`;
              // 更新展开状态
              expandedState[platformType] = false;
            }
            // 保存展开状态到localStorage
            saveCacheToStorage();
          });
          
          hotListContainer.appendChild(moreButton);
        }
        
        platformContent.appendChild(hotListContainer);
      } else {
        // 没有数据，显示失败状态
        platformContent.innerHTML = `
          <div class="flex flex-col items-center justify-center py-8">
            <div class="w-12 h-12 bg-red-100 dark:bg-red-900/40 rounded-full flex items-center justify-center mb-3">
              <i class="fa fa-exclamation-circle text-red-500 dark:text-red-300 text-xl"></i>
            </div>
            <p class="text-gray-500 dark:text-gray-400 text-sm">加载失败，请稍后重试</p>
            <button class="mt-3 px-3 py-1 bg-primary dark:bg-blue-800 text-white text-xs rounded hover:bg-primary/90 dark:hover:bg-blue-700 transition-colors" onclick="loadHotboardData('${platform.type}', true).then(() => renderCategoryGrid())">
              重新加载
            </button>
          </div>
        `;
      }
      
      platformBlock.appendChild(platformContent);
      categoryGrid.appendChild(platformBlock);
    });
  }
  
  // 显示内容
  categoryGrid.classList.remove('hidden');
  loadingState.classList.add('hidden');
  errorState.classList.add('hidden');
  emptyState.classList.add('hidden');
}

// 创建热榜条目
function createHotItem(item, platformType = '') {
  const hotItem = document.createElement('div');
  hotItem.className = 'flex items-start py-1.5 hover:bg-gray-50 dark:hover:bg-gray-700/70 px-2 rounded transition-colors border border-transparent dark:border-gray-700/30 hover:border-gray-200 dark:hover:border-gray-600/50';
  
  // 处理热度值显示
  let hotValueDisplay = item.hot_value;
  let hasHotValue = !!hotValueDisplay && hotValueDisplay !== '' && hotValueDisplay !== '0';
  
  if (hasHotValue) {
    if (hotValueDisplay.length > 6) {
      hotValueDisplay = (parseInt(hotValueDisplay) / 10000).toFixed(1) + 'w';
    } else if (hotValueDisplay.length > 4) {
      hotValueDisplay = (parseInt(hotValueDisplay) / 1000).toFixed(1) + 'k';
    }
  }
  
  // 处理额外信息
  let extraInfo = '';
  if (item.extra && typeof item.extra === 'object') {
    // 根据不同平台处理不同的额外信息
    if (item.extra.label) {
      let badgeClass = 'hot-badge ';
      if (item.extra.label === '新') {
        badgeClass += 'hot-badge-new';
      } else if (item.extra.label === '爆') {
        badgeClass += 'hot-badge-hot';
      } else {
        badgeClass += 'hot-badge-topic';
      }
      extraInfo = `<span class="${badgeClass}">${item.extra.label}</span>`;
    }
  }
  
  // 处理标题链接
  let titleHtml = '';
  if (item.url) {
        titleHtml = `<a href="${item.url}" target="_blank" rel="nofollow" class="text-blue-600 dark:text-blue-300 hover:text-primary transition-colors">${item.title}</a>`;
      } else {
        titleHtml = `<span class="text-gray-800 dark:text-gray-300">${item.title}</span>`;
      }
  
  // 微信读书特殊处理
  if (platformType === 'weread' && item.extra) {
    const { author, cover } = item.extra;
    
    hotItem.innerHTML = `
      <div class="flex-shrink-0 w-5 h-5 rounded-full bg-primary/10 dark:bg-blue-800/40 flex items-center justify-center text-primary dark:text-blue-400 font-bold text-xs mr-2 mt-1">
        ${item.index}
      </div>
      <div class="flex-grow min-w-0 mr-2">
        <h4 class="hot-item-title font-medium">
          ${titleHtml}
        </h4>
        ${author ? `<p class="text-xs text-gray-400 dark:text-gray-400 mt-0.5">${author}</p>` : ''}
        ${hasHotValue ? `<div class="flex items-center text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          <span class="flex items-center">
            <i class="fa fa-fire text-danger mr-1 text-xs"></i>
            ${hotValueDisplay}
          </span>
        </div>` : ''}
      </div>
      ${cover ? `<div class="flex-shrink-0 w-10 h-14 bg-gray-100 dark:bg-gray-700 rounded overflow-hidden">
        <img src="${cover.trim()}" alt="${item.title}" class="w-full h-full object-cover">
      </div>` : ''}
    `;
  } else if (platformType === 'history') {
    // 历史上的今天特殊处理
    // 尝试从标题中提取年份
    let year = '';
    let eventTitle = item.title;
    
    // 匹配标题中的年份格式，支持多种格式
    const yearMatch = item.title.match(/^(?:\[?)(\d{4})(?:年|\])\s*(.+)$/) || 
                     item.title.match(/^(\d{4})[年\s]+(.+)$/) ||
                     item.title.match(/^(\d{4})[\s-]+(.+)$/);
    if (yearMatch) {
      year = yearMatch[1];
      eventTitle = yearMatch[2];
    }
    
    hotItem.innerHTML = `
      <div class="flex-shrink-0 w-5 h-5 rounded-full bg-primary/10 dark:bg-blue-800/40 flex items-center justify-center text-primary dark:text-blue-400 font-bold text-xs mr-2">
        ${item.index}
      </div>
      <div class="flex-grow min-w-0">
        <div class="flex items-start">
          <h4 class="hot-item-title font-medium flex-grow pr-2">
            ${item.url ? `<a href="${item.url}" target="_blank" rel="nofollow" class="text-blue-600 dark:text-blue-400 hover:text-primary transition-colors">${eventTitle}</a>` : `<span class="text-gray-800 dark:text-gray-200">${eventTitle}</span>`}
          </h4>
          ${year ? `<span class="flex-shrink-0 bg-primary/10 dark:bg-blue-800/40 text-primary dark:text-blue-400 font-medium text-xs px-2 py-0.5 rounded whitespace-nowrap">${year}</span>` : ''}
        </div>
        ${hasHotValue ? `<div class="flex items-center text-xs text-gray-500 dark:text-gray-400 mt-1">
          <span class="flex items-center">
            <i class="fa fa-history text-primary dark:text-blue-400 mr-1 text-xs"></i>
            ${hotValueDisplay}
          </span>
        </div>` : ''}
      </div>
    `;
  } else {
    // 其他平台的默认处理
    hotItem.innerHTML = `
      <div class="flex-shrink-0 w-5 h-5 rounded-full bg-primary/10 dark:bg-blue-800/40 flex items-center justify-center text-primary dark:text-blue-400 font-bold text-xs mr-2">
        ${item.index}
      </div>
      <div class="flex-grow min-w-0">
        <h4 class="hot-item-title font-medium">
          ${titleHtml}
        </h4>
        <div class="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          ${hasHotValue ? `<span class="flex items-center">
            <i class="fa fa-fire text-danger mr-1 text-xs"></i>
            ${hotValueDisplay}
          </span>` : ''}
          ${extraInfo}
        </div>
      </div>
    `;
  }
  
  return hotItem;
}

// 显示加载状态
function showLoadingState() {
  categoryGrid.classList.add('hidden');
  loadingState.classList.remove('hidden');
  errorState.classList.add('hidden');
  emptyState.classList.add('hidden');
}

// 显示错误状态
function showErrorState(message) {
  errorMessage.textContent = message || '加载失败，请稍后重试';
  categoryGrid.classList.add('hidden');
  loadingState.classList.add('hidden');
  errorState.classList.remove('hidden');
  emptyState.classList.add('hidden');
}

// 显示空状态
function showEmptyState() {
  categoryGrid.classList.add('hidden');
  loadingState.classList.add('hidden');
  errorState.classList.add('hidden');
  emptyState.classList.remove('hidden');
}

// 更新时间显示
function updateTimeDisplay() {
  if (lastUpdateTime) {
    const updateTimeStr = lastUpdateTime.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZone: 'Asia/Shanghai'
    });
    updateTimeEl.textContent = `最后更新: ${updateTimeStr}`;
  } else {
    updateTimeEl.textContent = '';
  }
}

// 检查是否需要更新
function checkForUpdates() {
  const now = new Date();
  const beijingTime = new Date(now.getTime() + 8 * 60 * 60 * 1000);
  
  // 如果是新的一天，自动刷新数据
  if (lastUpdateTime) {
    const lastBeijingTime = new Date(lastUpdateTime.getTime() + 8 * 60 * 60 * 1000);
    if (
      beijingTime.getFullYear() !== lastBeijingTime.getFullYear() ||
      beijingTime.getMonth() !== lastBeijingTime.getMonth() ||
      beijingTime.getDate() !== lastBeijingTime.getDate()
    ) {
      console.log('New day detected, clearing cache...');
      // 清除内存缓存
      hotboardData = {};
      expandedState = {};
      // 清除localStorage缓存
      try {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(STORAGE_TIMESTAMP_KEY);
        localStorage.removeItem(EXPANDED_STATE_KEY);
        console.log('Cache cleared from localStorage');
      } catch (error) {
        console.error('Error clearing cache from localStorage:', error);
      }
      // 重新加载当前平台数据
      loadHotboardData(currentPlatform, true);
    }
  }
}
