// 搜索功能实现
function upSearch() {
    // 支持多种搜索输入框选择器
    const searchInput = document.getElementById('headerKeyword') || 
                       document.getElementById('search-input') || 
                       document.querySelector('.form input[type="text"]');
    const keyword = searchInput ? searchInput.value.trim() : '';
    
    // 直接跳转到搜索页面，不再弹出提示
    // 如果有关键词则传递，否则跳转到搜索页面的默认状态
    
    if (keyword && keyword.length > 20) {
        alert('搜索关键词不能超过20个字符');
        return;
    }
    
    // 保存搜索历史（如果有关键词）
    if (keyword) {
        // 如果 saveSearchHistory 函数已定义，调用它
        if (typeof saveSearchHistory === 'function') {
            saveSearchHistory(keyword);
        } else {
            // 否则直接保存到 localStorage
            const history = JSON.parse(localStorage.getItem('searchHistory') || '[]');
            const filteredHistory = history.filter(item => item !== keyword);
            filteredHistory.unshift(keyword);
            const limitedHistory = filteredHistory.slice(0, 10);
            localStorage.setItem('searchHistory', JSON.stringify(limitedHistory));
        }
    }
    
    // 跳转到搜索页面，使用 q 参数（与 search.js 保持一致）
    window.location.href = `search.html${keyword ? '?q=' + encodeURIComponent(keyword) : ''}`;
}



// 回车键搜索支持
document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('headerKeyword');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                upSearch();
            }
        });
    }
});

// 在当前页面执行搜索的功能
function performSearch(keyword) {
    // 显示搜索结果区域
    const searchResultsSection = document.getElementById('search-results');
    const searchResultsContent = document.getElementById('search-results-content');
    const resultCount = document.getElementById('result-count');
    
    if (!searchResultsSection || !searchResultsContent || !resultCount) {
        // 如果页面没有搜索结果区域，跳转到搜索页面
        window.location.href = `search.html?keyword=${encodeURIComponent(keyword)}`;
        return;
    }
    
    // 模拟搜索功能 - 在实际应用中，这里应该调用真实的搜索API
    const mockResults = [
        {
            title: `关于"${keyword}"的相关新闻`,
            summary: `找到了与"${keyword}"相关的最新新闻动态和校园资讯。`,
            date: '2025-01-15',
            link: '#',
            tags: ['新闻', '校园']
        },
        {
            title: `"${keyword}"相关活动预告`,
            summary: `即将举行的与"${keyword}"相关的校园活动和学术讲座。`,
            date: '2025-01-20',
            link: '#',
            tags: ['活动', '预告']
        },
        {
            title: `"${keyword}"科研成果展示`,
            summary: `我校在"${keyword}"领域的最新科研成果和学术成就。`,
            date: '2025-01-10',
            link: '#',
            tags: ['科研', '成果']
        }
    ];
    
    // 显示搜索结果区域
    searchResultsSection.style.display = 'block';
    
    // 清空之前的结果
    searchResultsContent.innerHTML = '';
    
    // 更新结果数量
    resultCount.textContent = mockResults.length;
    
    // 渲染搜索结果
    mockResults.forEach(result => {
        const resultItem = document.createElement('div');
        resultItem.className = 'search-result-item';
        resultItem.innerHTML = `
            <h4 class="search-result-title">
                <a href="${result.link}">${result.title}</a>
            </h4>
            <p class="search-result-summary">${result.summary}</p>
            <div class="search-result-meta">
                <span class="search-result-date">${result.date}</span>
                <div class="search-result-tags">
                    ${result.tags.map(tag => `<span class="search-result-tag">${tag}</span>`).join('')}
                </div>
            </div>
        `;
        searchResultsContent.appendChild(resultItem);
    });
    
    // 滚动到搜索结果区域
    searchResultsSection.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start',
        inline: 'nearest'
    });
    
    // 添加高亮效果
    searchResultsSection.classList.add('highlight');
    
    // 3秒后移除高亮效果
    setTimeout(() => {
        searchResultsSection.classList.remove('highlight');
    }, 3000);
}document.addEventListener('DOMContentLoaded', function() {
    // 1. 顶部英雄轮播图逻辑
    const heroSlides = document.querySelectorAll('.hero-slide');
    const heroTitle = document.getElementById('heroTitle');
    const heroDesc = document.getElementById('heroDesc');
    const heroPrev = document.getElementById('heroPrev');
    const heroNext = document.getElementById('heroNext');
    const heroDotsContainer = document.getElementById('heroDots');
    const heroBanner = document.querySelector('.hero-banner');
    let heroIndex = 0;
    let heroTimer = null;

    if (heroSlides.length > 0 && heroDotsContainer) {
        heroDotsContainer.innerHTML = '';

        heroSlides.forEach((slide, index) => {
            const dot = document.createElement('button');
            dot.className = 'hero-dot';
            dot.type = 'button';
            dot.setAttribute('aria-label', `跳转到第${index + 1}张`);
            dot.addEventListener('click', () => {
                heroIndex = index;
                updateHeroSlide();
                restartHeroTimer();
            });
            heroDotsContainer.appendChild(dot);
        });

        function updateHeroSlide() {
            heroSlides.forEach((slide, index) => {
                slide.classList.toggle('active', index === heroIndex);
            });

            const heroDots = heroDotsContainer.querySelectorAll('.hero-dot');
            heroDots.forEach((dot, index) => {
                dot.classList.toggle('active', index === heroIndex);
            });

            const activeSlide = heroSlides[heroIndex];
            if (activeSlide) {
                const title = activeSlide.getAttribute('data-title') || '';
                const desc = activeSlide.getAttribute('data-desc') || '';
                if (heroTitle) heroTitle.textContent = title;
                if (heroDesc) heroDesc.textContent = desc;
            }
        }

        function showNextSlide() {
            heroIndex = (heroIndex + 1) % heroSlides.length;
            updateHeroSlide();
        }

        function showPrevSlide() {
            heroIndex = (heroIndex - 1 + heroSlides.length) % heroSlides.length;
            updateHeroSlide();
        }

        function startHeroTimer() {
            heroTimer = setInterval(showNextSlide, 6000);
        }

        function restartHeroTimer() {
            clearInterval(heroTimer);
            startHeroTimer();
        }

        if (heroPrev) {
            heroPrev.addEventListener('click', () => {
                showPrevSlide();
                restartHeroTimer();
            });
        }
        if (heroNext) {
            heroNext.addEventListener('click', () => {
                showNextSlide();
                restartHeroTimer();
            });
        }
        if (heroBanner) {
            heroBanner.addEventListener('mouseenter', () => clearInterval(heroTimer));
            heroBanner.addEventListener('mouseleave', restartHeroTimer);
        }

        updateHeroSlide();
        startHeroTimer();
    }

    // 2. 导航下拉菜单交互
    const dropdownItems = document.querySelectorAll('.nav-item.dropdown');
    dropdownItems.forEach(item => {
        const trigger = item.querySelector('a');
        const menu = item.querySelector('.sub-menu');
        if (!trigger || !menu) return;

        const showMenu = () => {
            menu.classList.add('show');
            trigger.setAttribute('aria-expanded', 'true');
        };
        const hideMenu = () => {
            menu.classList.remove('show');
            trigger.setAttribute('aria-expanded', 'false');
        };

        item.addEventListener('mouseenter', showMenu);
        item.addEventListener('mouseleave', hideMenu);
        trigger.addEventListener('focus', showMenu);
        trigger.addEventListener('blur', hideMenu);
        menu.addEventListener('mouseenter', showMenu);
        menu.addEventListener('mouseleave', hideMenu);
    });

    document.addEventListener('click', (event) => {
        dropdownItems.forEach(item => {
            if (!item.contains(event.target)) {
                const trigger = item.querySelector('a[aria-expanded]');
                const menu = item.querySelector('.sub-menu');
                if (menu && trigger) {
                    menu.classList.remove('show');
                    trigger.setAttribute('aria-expanded', 'false');
                }
            }
        });
    });

    // 3. 搜索功能（带历史记录）
    // 3. 搜索功能（带历史记录）
    const searchBtn = document.getElementById('search-btn');
    // 支持多种搜索输入框选择器
    const searchInput = document.getElementById('headerKeyword') || 
                       document.getElementById('search-input') || 
                       document.querySelector('.search-container input') ||
                       document.querySelector('.form input[type="text"]');
    const heroSearchBtn = document.getElementById('heroSearchBtn');
    let historyDropdown = null;
    let hideDropdownTimer = null;

    if (heroSearchBtn && searchInput) {
        heroSearchBtn.addEventListener('click', upSearch);
    }
    
    // 获取搜索历史
    function getSearchHistory() {
        const history = localStorage.getItem('searchHistory');
        return history ? JSON.parse(history) : [];
    }
    
    // 保存搜索历史
    function saveSearchHistory(keyword) {
        const history = getSearchHistory();
        const filteredHistory = history.filter(item => item !== keyword);
        filteredHistory.unshift(keyword);
        const limitedHistory = filteredHistory.slice(0, 10);
        localStorage.setItem('searchHistory', JSON.stringify(limitedHistory));
        if (historyDropdown && historyDropdown.classList.contains('show')) {
            renderSearchHistory();
        }
    }

    function removeHistoryItem(keyword) {
        const updatedHistory = getSearchHistory().filter(item => item !== keyword);
        localStorage.setItem('searchHistory', JSON.stringify(updatedHistory));
        renderSearchHistory();
    }

    function ensureHistoryDropdown() {
        if (!historyDropdown && searchInput) {
            historyDropdown = document.createElement('div');
            historyDropdown.id = 'search-history-dropdown';
            historyDropdown.className = 'search-history-dropdown';
            searchInput.parentNode.appendChild(historyDropdown);
            historyDropdown.addEventListener('mousedown', () => {
                clearTimeout(hideDropdownTimer);
            });
        }
        return historyDropdown;
    }

    function renderSearchHistory() {
        const dropdown = ensureHistoryDropdown();
        if (!dropdown) return;

        dropdown.innerHTML = '';
        const history = getSearchHistory();

        if (history.length === 0) {
            const emptyMessage = document.createElement('div');
            emptyMessage.className = 'search-history-empty';
            emptyMessage.textContent = '暂无搜索历史';
            dropdown.appendChild(emptyMessage);
            return;
        }

        const title = document.createElement('div');
        title.className = 'search-history-title';
        title.textContent = '搜索历史';
        dropdown.appendChild(title);

        history.forEach(item => {
            const historyItem = document.createElement('div');
            historyItem.className = 'search-history-item';

            const keywordText = document.createElement('span');
            keywordText.className = 'search-history-text';
            keywordText.textContent = item;

            const deleteBtn = document.createElement('button');
            deleteBtn.type = 'button';
            deleteBtn.className = 'search-history-delete';
            deleteBtn.textContent = '×';

            historyItem.addEventListener('click', (e) => {
                // 如果点击的是删除按钮，不执行此操作
                if (e.target.classList.contains('search-history-delete')) {
                    return;
                }
                searchInput.value = item;
                searchInput.focus();
                hideHistoryDropdown();
            });

            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                removeHistoryItem(item);
            });

            historyItem.appendChild(keywordText);
            historyItem.appendChild(deleteBtn);
            dropdown.appendChild(historyItem);
        });

        const clearBtn = document.createElement('div');
        clearBtn.className = 'search-history-clear';
        clearBtn.textContent = '清空历史记录';
        clearBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            localStorage.removeItem('searchHistory');
            renderSearchHistory();
        });

        dropdown.appendChild(clearBtn);
    }

    function showHistoryDropdown() {
        const dropdown = ensureHistoryDropdown();
        if (!dropdown) return;
        renderSearchHistory();
        dropdown.style.display = 'block';
        dropdown.classList.add('show');
    }

    function hideHistoryDropdown() {
        if (historyDropdown) {
            historyDropdown.style.display = 'none';
            historyDropdown.classList.remove('show');
        }
    }
    
    // 搜索索引 - 关键词到页面的映射
    const searchIndex = {
        // 页面标题和关键词映射
        '首页': { page: 'eve.html', priority: 1 },
        '湖南信息学院': { page: 'eve.html', priority: 1 },
        '学校概况': { page: 'https://www.hnuit.edu.cn/p1/xxjj.html', priority: 2 },
        '职能机构': { page: 'https://www.hnuit.edu.cn/p1/znjg.html', priority: 2 },
        '院系设置': { page: 'https://www.hnuit.edu.cn/p1/yxsz.html', priority: 2 },
        '教学科研': { page: 'https://www.hnuit.edu.cn/p1/jxky.html', priority: 2 },
        '招生就业': { page: 'https://www.hnuit.edu.cn/p1/zsjycy.html', priority: 2 },
        '党建群团': { page: 'https://www.hnuit.edu.cn/p1/djqt.html', priority: 2 },
        '专栏专项': { page: 'https://www.hnuit.edu.cn/p1/zlzx.html', priority: 2 },
        '办事指南': { page: 'https://www.hnuit.edu.cn/p1/bszn.html', priority: 2 },
        '用户中心': { page: 'ps center.html', priority: 1 },
        '个人主页': { page: 'ps center.html', priority: 1 },
        '新闻': { page: 'news.html', priority: 1 },
        '校园新闻': { page: 'news.html', priority: 1 },
        '课表': { page: 'lecture.html', priority: 1 },
        '我的课表': { page: 'lecture.html', priority: 1 },
        '视频': { page: 'video.html', priority: 1 },
        '校园视频': { page: 'video.html', priority: 1 },
        '时间线': { page: 'time line.html', priority: 1 },
        '大事记': { page: 'time line.html', priority: 1 },
        '登录': { page: 'login.html', priority: 1 },
        '找回密码': { page: 'login.html', priority: 1 },
        
        // 具体内容关键词映射
        '社团活动': { page: 'eve.html#activities', priority: 3 },
        '文体活动': { page: 'eve.html#activities', priority: 3 },
        '学术讲座': { page: 'eve.html#activities', priority: 3 },
        '志愿者': { page: 'eve.html#activities', priority: 3 },
        '心理健康': { page: 'eve.html#activities', priority: 3 },
        '校友返校': { page: 'news.html', priority: 3 },
        '文化艺术节': { page: 'news.html', priority: 3 },
        '团队建设': { page: 'ps center.html', priority: 3 }
    };
    
    // 执行搜索
    function performSearch(keyword) {
        if (keyword.trim()) {
            saveSearchHistory(keyword);
            hideHistoryDropdown();
            
            // 在搜索框中保留搜索内容
            if (searchInput) {
                searchInput.value = keyword;
            }
            
            // 搜索匹配
            const normalizedKeyword = keyword.toLowerCase().trim();
            let bestMatch = null;
            let highestPriority = 0;
            
            // 精确匹配
            for (const [key, value] of Object.entries(searchIndex)) {
                if (normalizedKeyword === key.toLowerCase()) {
                    if (value.priority > highestPriority) {
                        bestMatch = value;
                        highestPriority = value.priority;
                    }
                }
            }
            
            // 模糊匹配（如果精确匹配没找到）
            if (!bestMatch) {
                for (const [key, value] of Object.entries(searchIndex)) {
                    if (key.toLowerCase().includes(normalizedKeyword) || 
                        normalizedKeyword.includes(key.toLowerCase())) {
                        if (value.priority > highestPriority) {
                            bestMatch = value;
                            highestPriority = value.priority;
                        }
                    }
                }
            }
            
            // 处理搜索结果
            if (bestMatch) {
                // 显示搜索结果提示
                const matchedKeyword = Object.keys(searchIndex).find(key => 
                    searchIndex[key].page === bestMatch.page && 
                    searchIndex[key].priority === bestMatch.priority
                );
                const resultMessage = `找到与"${keyword}"相关的内容：${matchedKeyword || '相关内容'}`;
                
                // 显示确认对话框，让用户选择是否跳转
                const userConfirmed = confirm(`${resultMessage}\n\n是否跳转到该页面？`);
                
                if (userConfirmed) {
                    // 跳转到对应页面
                    if (bestMatch.page.includes('://')) {
                        // 外部链接
                        window.open(bestMatch.page, '_blank');
                    } else if (bestMatch.page.includes('#')) {
                        // 页面内锚点跳转
                        const [page, anchor] = bestMatch.page.split('#');
                        if (page === window.location.pathname.split('/').pop()) {
                            // 当前页面，直接滚动到锚点
                            const targetElement = document.getElementById(anchor);
                            if (targetElement) {
                                targetElement.scrollIntoView({ behavior: 'smooth' });
                            }
                        } else {
                            // 跳转到其他页面的锚点
                            window.location.href = bestMatch.page;
                        }
                    } else {
                        // 内部页面跳转
                        window.location.href = bestMatch.page;
                    }
                } else {
                    // 用户取消跳转，保留搜索内容
                    if (searchInput) {
                        searchInput.value = keyword;
                        searchInput.focus();
                    }
                }
            } else {
                // 没有找到匹配内容
                alert(`未找到与"${keyword}"相关的内容`);
                // 保留搜索内容
                if (searchInput) {
                    searchInput.value = keyword;
                    searchInput.focus();
                }
            }
        } else {
            alert('请输入搜索关键词');
        }
    }
    
    if (searchInput) {
        // 搜索按钮点击事件
        if (searchBtn) {
            searchBtn.addEventListener('click', () => {
                const keyword = searchInput.value.trim();
                if (keyword) {
                    performSearch(keyword);
                }
            });
        }
        
        // 回车键搜索
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const keyword = searchInput.value.trim();
                if (keyword) {
                    performSearch(keyword);
                }
            }
        });
        
        // 输入框获得焦点时自动显示历史记录
        searchInput.addEventListener('focus', () => {
            clearTimeout(hideDropdownTimer);
            showHistoryDropdown();
        });

        // 使用 mousedown 事件来确保点击历史记录时不会先触发 blur
        let isClickingHistory = false;
        document.addEventListener('mousedown', (e) => {
            const dropdown = ensureHistoryDropdown();
            if (dropdown && dropdown.contains(e.target)) {
                // 点击的是历史记录下拉框内的元素
                isClickingHistory = true;
                clearTimeout(hideDropdownTimer);
                return;
            }
            // 点击的是输入框
            if (searchInput && searchInput.contains(e.target)) {
                isClickingHistory = false;
                return;
            }
            // 点击的是其他地方，隐藏历史记录
            if (dropdown && dropdown.style.display === 'block') {
                isClickingHistory = false;
                // 延迟隐藏，确保点击历史记录项的事件能正常触发
                setTimeout(() => {
                    if (!isClickingHistory) {
                        hideHistoryDropdown();
                    }
                }, 200);
            }
        });

        // 输入框失去焦点时隐藏历史记录（但点击历史记录时不会触发）
        searchInput.addEventListener('blur', (e) => {
            // 延迟执行，如果点击的是历史记录，会在 mousedown 中设置标志
            hideDropdownTimer = setTimeout(() => {
                if (!isClickingHistory) {
                    hideHistoryDropdown();
                }
                isClickingHistory = false;
            }, 200);
        });
    }

    // 3. 校园活动分页功能
    const pageSize = 2; // 每页显示2个活动
    let currentPage = 1; // 当前页码
    const activityItems = document.querySelectorAll('.activity-item');
    const totalActivities = activityItems.length;
    const totalPages = Math.ceil(totalActivities / pageSize); // 总页数

    const prevPageBtn = document.getElementById('prevPageBtn');
    const nextPageBtn = document.getElementById('nextPageBtn');
    const pageNumberBtns = document.querySelectorAll('.pagination-btn[data-page]');

    // 活动点击跳转功能
    activityItems.forEach(item => {
        item.addEventListener('click', function() {
            const link = this.getAttribute('data-link');
            if (link) {
                window.open(link, '_blank');
            }
        });
    });

    function updateActivityDisplay() {
        const startIndex = (currentPage - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        activityItems.forEach((item, index) => {
            if (index >= startIndex && index < endIndex) {
                item.style.display = 'flex';
            } else {
                item.style.display = 'none';
            }
        });
        updatePaginationBtns();
    }

    function updatePaginationBtns() {
        if (prevPageBtn) {
            if (currentPage === 1) {
                prevPageBtn.classList.add('disabled');
            } else {
                prevPageBtn.classList.remove('disabled');
            }
        }
        if (nextPageBtn) {
            if (currentPage === totalPages) {
                nextPageBtn.classList.add('disabled');
            } else {
                nextPageBtn.classList.remove('disabled');
            }
        }
        pageNumberBtns.forEach(btn => {
            const page = parseInt(btn.getAttribute('data-page'));
            if (page === currentPage) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
            if (page > totalPages) {
                btn.style.display = 'none';
            } else {
                btn.style.display = 'flex';
            }
        });
    }

    if (prevPageBtn) {
        prevPageBtn.addEventListener('click', function() {
            if (currentPage > 1) {
                currentPage--;
                updateActivityDisplay();
            }
        });
    }
    if (nextPageBtn) {
        nextPageBtn.addEventListener('click', function() {
            if (currentPage < totalPages) {
                currentPage++;
                updateActivityDisplay();
            }
        });
    }
    pageNumberBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            currentPage = parseInt(this.getAttribute('data-page'));
            updateActivityDisplay();
        });
    });

    // 4. 活动类型筛选（仅绑定带 data-type 的标签，避免影响外链）
    const activityTags = document.querySelectorAll('.activity-tag[data-type]');
    activityTags.forEach(tag => {
        tag.addEventListener('click', function(e) {
            e.preventDefault();
            const type = this.getAttribute('data-type');
            activityTags.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            if (type === 'all') {
                activityItems.forEach(item => item.style.display = 'flex');
            } else {
                activityItems.forEach(item => {
                    if (item.getAttribute('data-type') === type) {
                        item.style.display = 'flex';
                    } else {
                        item.style.display = 'none';
                    }
                });
            }
            currentPage = 1;
            updateActivityDisplay();
        });
    });

    // 初始化
    updateActivityDisplay();
});