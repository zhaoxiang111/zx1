/**
 * 搜索功能实现（用于 search.html 页面）
 * 这是一个通用的搜索触发函数，可以在任何页面调用
 * 根据当前页面位置决定是执行搜索还是跳转到搜索页面
 */
function upSearch() {
    // 获取搜索输入框元素，支持两种ID：'search-input' 或 'headerKeyword'
    const searchInput = document.getElementById('search-input') || document.getElementById('headerKeyword');
    // 获取输入框的值并去除首尾空格
    const keyword = searchInput ? searchInput.value.trim() : '';
    
    // 验证搜索关键词长度，不能超过20个字符
    if (keyword && keyword.length > 20) {
        alert('搜索关键词不能超过20个字符');
        return; // 如果超过长度限制，直接返回，不执行搜索
    }
    
    // 判断当前是否在搜索页面
    if (window.location.pathname.includes('search.html')) {
        // 如果在搜索页面，直接执行搜索
        if (keyword) {
            // 执行搜索：调用 performSearch 函数（如果存在）
            if (typeof performSearch === 'function') {
                performSearch(keyword);
            }
            
            // 滚动到搜索内容区，提供更好的用户体验
            // 按优先级查找不同的元素：搜索结果区 > 搜索面板 > 搜索头部
            const searchResults = document.getElementById('search-results');
            const searchPanel = document.querySelector('.search-panel');
            const searchHeader = document.querySelector('.search-header');
            
            // 如果找到搜索结果区，滚动到该区域
            if (searchResults) {
                searchResults.scrollIntoView({ 
                    behavior: 'smooth',  // 平滑滚动
                    block: 'start',      // 元素顶部对齐视口顶部
                    inline: 'nearest'    // 水平方向最近对齐
                });
            } else if (searchPanel) {
                // 如果没有搜索结果区，尝试滚动到搜索面板
                searchPanel.scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'start',
                    inline: 'nearest'
                });
            } else if (searchHeader) {
                // 最后尝试滚动到搜索头部
                searchHeader.scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'start',
                    inline: 'nearest'
                });
            }
        } else {
            // 没有关键词时，只滚动到搜索面板，让用户输入关键词
            const searchPanel = document.querySelector('.search-panel');
            const searchHeader = document.querySelector('.search-header');
            if (searchPanel) {
                searchPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
            } else if (searchHeader) {
                searchHeader.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    } else {
        // 不在搜索页面，跳转到搜索页面
        // 如果有关键词，通过URL参数传递（使用 'q' 参数）
        window.location.href = `search.html${keyword ? '?q=' + encodeURIComponent(keyword) : ''}`;
    }
}

/**
 * 回车键搜索支持
 * 当页面加载完成后，为搜索输入框添加键盘事件监听
 * 用户按下回车键时触发搜索功能
 */
document.addEventListener('DOMContentLoaded', function() {
    // 获取搜索输入框元素
    const searchInput = document.getElementById('search-input') || document.getElementById('headerKeyword');
    // 如果找到输入框，添加键盘事件监听
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            // 检测是否按下回车键
            if (e.key === 'Enter') {
                upSearch(); // 触发搜索
            }
        });
    }
});

/**
 * 搜索功能核心代码
 * 页面加载完成后初始化搜索功能的所有组件和事件监听
 */
document.addEventListener('DOMContentLoaded', function() {
    // ========== DOM 元素获取 ==========
    // 搜索按钮
    const searchBtn = document.getElementById('search-btn');
    // 搜索输入框
    const searchInput = document.getElementById('search-input');
    // 搜索结果容器
    const searchResults = document.getElementById('search-results');
    // "加载更多"按钮
    const loadMoreBtn = document.getElementById('load-more-btn');
    // 结果显示总数元素
    const resultTotalEl = document.getElementById('result-total');
    // 结果提示信息元素
    const resultHintEl = document.getElementById('result-hint');
    // 关键词标签芯片元素
    const keywordChip = document.getElementById('result-keyword-chip');
    // 时间筛选按钮组
    const timeFilterGroup = document.getElementById('time-filter-group');
    // 排序按钮组
    const sortGroup = document.getElementById('sort-group');

    // ========== 常量定义 ==========
    // 每页显示的结果数量（分页大小）
    const PAGE_SIZE = 5;
    
    // ========== 状态变量 ==========
    // 基础匹配结果（应用筛选和排序前的原始结果）
    let baseMatches = [];
    // 当前匹配结果（应用筛选和排序后的结果）
    let currentMatches = [];
    // 已渲染的结果数量（用于分页加载）
    let renderedCount = 0;
    // 当前搜索关键词
    let currentKeyword = '';
    // 当前激活的时间筛选范围：'all'（全部）、'day'（一天）、'week'（一周）、'month'（一月）、'year'（一年）
    let activeRange = 'all';
    // 当前激活的排序方式：'time'（按时间）、'relevance'（按相关性）
    let activeSort = 'time';

    // ========== 文章数据 ==========
    // 存储所有可搜索的文章数据
    // 每个文章对象包含：标题、摘要、发布日期、链接、标签
    const articleData = [
        { title: '共话高质量发展——华中科技大学刘献君教授一行来校考察调研', summary: '11月17日，学校邀请高校治理专家共谋高质量发展路径，聚焦产教融合与人才培养。', date: '2025-11-17 18:18:24', link: '#', tags: ['发展','调研'] },
        { title: '新湖南｜2025年长沙企业（高校、园区）科协协同创新发展大会召开', summary: '长沙市科协联合多所高校举办创新发展大会，我校师生参与并分享协同成果。', date: '2025-11-11 16:32:38', link: '#', tags: ['科协','创新'] },
        { title: '湖南信息学院2024-2025学年度信息公开工作报告', summary: '学校发布年度信息公开报告，围绕教学、科研、财务管理等方面回应社会关切。', date: '2025-11-10 16:10:22', link: '#', tags: ['信息公开'] },
        { title: '2025届毕业生就业促进周正式启动', summary: '就业促进周提供8000余个优质岗位，助力毕业生精准择业。', date: '2025-10-28 09:30:00', link: '#', tags: ['就业'] },
        { title: '"智汇星沙"创新创业大赛总决赛在我校举行', summary: '来自全国的60支团队带来智能制造、AI教育等方向的创新方案。', date: '2025-10-12 14:15:00', link: '#', tags: ['创新创业'] },
        { title: '第二十届校园科技文化节开幕', summary: '科技文化节以"创新引领未来"为主题，设置科技展、社团秀等多元活动。', date: '2025-10-05 10:18:00', link: '#', tags: ['科技文化节'] },
        { title: '华为卓越工程师班开班典礼举行', summary: '我校与华为共建卓越工程师班，打造精英培养新模式。', date: '2025-09-28 15:48:00', link: '#', tags: ['华为','工程师班'] },
        { title: '湖南省高校心理健康教育联盟年会在我校召开', summary: '专家围绕大学生心理危机干预与数字化赋能展开交流。', date: '2025-09-20 11:06:00', link: '#', tags: ['心理健康'] },
        { title: '我校新增三个国家级一流本科专业建设点', summary: '软件工程、数字媒体技术、智能制造工程成功入选国家级一流专业。', date: '2025-08-30 08:00:00', link: '#', tags: ['一流专业'] },
        { title: '我校举行2025级新生开学典礼', summary: '全校师生齐聚南苑广场，共迎7000余名新同学。', date: '2025-08-20 09:00:00', link: '#', tags: ['开学典礼'] },
        { title: '科研处举办国家自然科学基金项目辅导会', summary: '邀请评审专家解读基金申报要点，服务青年教师科研发展。', date: '2025-08-12 16:40:00', link: '#', tags: ['科研'] },
        { title: '我校图书馆新增AR导览系统', summary: '智能导览系统实现"扫一扫即导览"，提升读者服务体验。', date: '2025-08-01 13:20:00', link: '#', tags: ['图书馆','数字化'] }
    ].map((item) => ({
        ...item,
        // 将日期字符串转换为 Date 对象，便于后续的日期比较和格式化
        // 将日期格式从 'YYYY-MM-DD HH:mm:ss' 转换为 'YYYY/MM/DD HH:mm:ss'（兼容性更好）
        dateObj: new Date(item.date.replace(/-/g, '/'))
    }));

    // ========== 搜索评分算法 ==========
    /**
     * 计算搜索关键词与文章的相关性得分
     * @param {string} keyword - 搜索关键词
     * @param {Object} item - 文章对象
     * @returns {number} 相关性得分，分数越高表示相关性越高
     * 
     * 评分规则：
     * - 标题匹配：2分（标题匹配权重最高）
     * - 摘要匹配：1分
     * - 标签匹配：1分
     * - 总分 = 标题得分 + 摘要得分 + 标签得分
     */
    function calcScore(keyword, item) {
        // 如果没有关键词，返回默认得分1
        if (!keyword) return 1;
        // 将关键词转换为小写，实现不区分大小写的搜索
        const normalized = keyword.toLowerCase();
        // 检查标题是否包含关键词，匹配则得2分
        const titleHit = item.title.toLowerCase().includes(normalized) ? 2 : 0;
        // 检查摘要是否包含关键词，匹配则得1分
        const summaryHit = item.summary.toLowerCase().includes(normalized) ? 1 : 0;
        // 检查标签数组中是否有标签包含关键词，匹配则得1分
        const tagHit = item.tags.some(tag => tag.toLowerCase().includes(normalized)) ? 1 : 0;
        // 返回总分
        return titleHit + summaryHit + tagHit;
    }

    /**
     * 执行搜索功能
     * @param {string} keyword - 搜索关键词
     * 
     * 功能：
     * 1. 验证关键词是否有效
     * 2. 在搜索框中显示关键词
     * 3. 遍历所有文章，计算相关性得分
     * 4. 过滤掉得分为0的文章（不匹配的文章）
     * 5. 显示搜索结果
     */
    function performSearch(keyword) {
        // 检查关键词是否有效（去除空格后不为空）
        if (keyword.trim()) {
            // 在搜索框中保留搜索内容，提供更好的用户体验
            if (searchInput) {
                searchInput.value = keyword;
            }
            // 遍历所有文章，为每个文章计算相关性得分
            const list = articleData
                .map(item => ({
                    ...item,
                    score: calcScore(keyword, item) // 添加得分属性
                }))
                // 过滤掉得分为0的文章（即不包含关键词的文章）
                .filter(item => item.score > 0);
            // 显示搜索结果
            displaySearchResults(keyword, list);
        } else {
            // 如果关键词为空，提示用户输入
            alert('请输入搜索关键词');
        }
    }

    /**
     * 控制"加载更多"按钮的显示状态
     * @param {string} state - 按钮状态：'hide'（隐藏）、'disabled'（禁用）、其他（显示可用）
     * 
     * 状态说明：
     * - 'hide': 隐藏按钮（没有更多数据或数据不足一页）
     * - 'disabled': 显示按钮但禁用，文本改为"没有更多数据"（已加载完所有数据）
     * - 其他: 显示可用按钮，文本为"加载更多"（还有更多数据可加载）
     */
    function toggleLoadMore(state) {
        // 如果按钮元素不存在，直接返回
        if (!loadMoreBtn) return;
        switch (state) {
            case 'hide':
                // 隐藏按钮
                loadMoreBtn.style.display = 'none';
                break;
            case 'disabled':
                // 显示按钮但禁用，提示没有更多数据
                loadMoreBtn.style.display = 'inline-flex';
                loadMoreBtn.disabled = true;
                loadMoreBtn.textContent = '没有更多数据';
                break;
            default:
                // 显示可用按钮
                loadMoreBtn.style.display = 'inline-flex';
                loadMoreBtn.disabled = false;
                loadMoreBtn.textContent = '加载更多';
        }
    }

    /**
     * 创建单个搜索结果项的 DOM 元素
     * @param {Object} match - 匹配的文章对象
     * @returns {HTMLElement} 创建好的列表项元素
     * 
     * 创建的结构：
     * <li class="result-item">
     *   <div class="result-title">
     *     <a class="result-link" href="..." target="_blank">标题</a>
     *   </div>
     *   <div class="result-description">摘要</div>
     *   <div class="result-meta">日期</div>
     * </li>
     */
    function createResultElement(match) {
        // 创建列表项容器
        const li = document.createElement('li');
        li.className = 'result-item';

        // 创建标题区域
        const title = document.createElement('div');
        title.className = 'result-title';
        // 创建标题链接
        const link = document.createElement('a');
        link.href = match.link || '#'; // 如果没有链接，使用 '#'
        link.className = 'result-link';
        link.textContent = match.title; // 设置链接文本为文章标题
        link.target = '_blank'; // 在新标签页打开链接
        title.appendChild(link);

        // 创建描述区域（显示文章摘要）
        const description = document.createElement('div');
        description.className = 'result-description';
        description.textContent = match.summary;

        // 创建元信息区域（显示发布日期）
        const meta = document.createElement('div');
        meta.className = 'result-meta';
        meta.textContent = formatDate(match.dateObj); // 格式化日期显示

        // 将所有元素添加到列表项中
        li.appendChild(title);
        li.appendChild(description);
        li.appendChild(meta);
        return li; // 返回创建好的元素
    }

    /**
     * 追加下一批搜索结果到页面（分页加载）
     * 
     * 功能：
     * 1. 检查是否还有未显示的结果
     * 2. 创建文档片段（提高性能，减少DOM操作）
     * 3. 渲染下一批结果（最多 PAGE_SIZE 条）
     * 4. 更新已渲染数量
     * 5. 根据剩余结果数量更新"加载更多"按钮状态
     */
    function appendNextResults() {
        // 如果没有匹配结果，隐藏"加载更多"按钮并返回
        if (!currentMatches.length) {
            toggleLoadMore('hide');
            return;
        }

        // 创建文档片段，用于批量添加DOM元素（性能优化）
        const fragment = document.createDocumentFragment();
        // 计算本次要渲染的结果数量上限（已渲染数量 + 每页大小，但不能超过总数量）
        const nextLimit = Math.min(renderedCount + PAGE_SIZE, currentMatches.length);
        // 遍历当前批次的结果，创建DOM元素并添加到片段中
        for (let i = renderedCount; i < nextLimit; i++) {
            fragment.appendChild(createResultElement(currentMatches[i]));
        }
        // 一次性将片段添加到搜索结果容器中（只触发一次DOM重排）
        searchResults.appendChild(fragment);
        // 更新已渲染数量
        renderedCount = nextLimit;

        // 根据渲染情况更新"加载更多"按钮状态
        if (renderedCount >= currentMatches.length) {
            // 已渲染完所有结果
            if (currentMatches.length > PAGE_SIZE) {
                // 如果总结果数超过一页，显示禁用状态的按钮（提示"没有更多数据"）
                toggleLoadMore('disabled');
            } else {
                // 如果总结果数不超过一页，直接隐藏按钮
                toggleLoadMore('hide');
            }
        } else {
            // 还有未显示的结果，显示可用状态的按钮
            toggleLoadMore('show');
        }
    }

    /**
     * 更新搜索结果摘要信息
     * @param {string} keyword - 搜索关键词
     * @param {number} total - 搜索结果总数
     * 
     * 功能：
     * 1. 更新结果显示总数
     * 2. 根据是否有结果显示相应的提示信息
     * 3. 显示或隐藏关键词标签芯片
     */
    function updateSummary(keyword, total) {
        // 更新结果显示总数
        resultTotalEl.textContent = total;
        // 根据是否有结果显示不同的提示信息
        resultHintEl.textContent = total
            ? `正在展示"${keyword}"的最新搜索结果`  // 有结果时的提示
            : `未找到与"${keyword}"相关的内容，可尝试其他关键字`; // 无结果时的提示
        // 如果有结果且有关键词，显示关键词标签芯片
        if (total && keyword) {
            keywordChip.textContent = keyword;
            keywordChip.classList.add('show'); // 添加显示样式类
        } else {
            // 否则隐藏关键词标签芯片
            keywordChip.classList.remove('show');
        }
    }

    /**
     * 格式化日期对象为字符串
     * @param {Date} dateObj - 日期对象
     * @returns {string} 格式化后的日期字符串，格式：'YYYY-MM-DD HH:mm'
     * 
     * 如果日期无效，返回空字符串
     */
    function formatDate(dateObj) {
        // 验证日期对象是否有效
        if (!(dateObj instanceof Date) || Number.isNaN(dateObj.getTime())) return '';
        // 获取年份（4位数）
        const y = dateObj.getFullYear();
        // 获取月份（1-12），转换为字符串并补零到2位
        const m = String(dateObj.getMonth() + 1).padStart(2, '0');
        // 获取日期（1-31），转换为字符串并补零到2位
        const d = String(dateObj.getDate()).padStart(2, '0');
        // 获取小时（0-23），转换为字符串并补零到2位
        const hh = String(dateObj.getHours()).padStart(2, '0');
        // 获取分钟（0-59），转换为字符串并补零到2位
        const mm = String(dateObj.getMinutes()).padStart(2, '0');
        // 返回格式化后的日期字符串
        return `${y}-${m}-${d} ${hh}:${mm}`;
    }

    /**
     * 根据时间范围筛选结果
     * @param {Array} data - 要筛选的数据数组
     * @returns {Array} 筛选后的数据数组
     * 
     * 筛选规则：
     * - 'all': 返回所有数据
     * - 'day': 返回最近1天的数据
     * - 'week': 返回最近7天的数据
     * - 'month': 返回最近30天的数据
     * - 'year': 返回最近365天的数据
     */
    function filterByTime(data) {
        // 如果选择"全部"，直接返回所有数据的副本
        if (activeRange === 'all') return [...data];
        // 获取当前时间
        const now = new Date();
        // 定义各时间范围对应的天数
        const rangeDays = {
            day: 1,      // 1天
            week: 7,     // 7天
            month: 30,   // 30天
            year: 365    // 365天
        };
        // 获取当前选择的时间范围对应的天数
        const days = rangeDays[activeRange] || 0;
        // 计算时间阈值（当前时间减去天数对应的毫秒数）
        const threshold = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
        // 筛选出日期大于等于阈值的数据（即最近N天的数据）
        return data.filter(item => item.dateObj >= threshold);
    }

    /**
     * 对搜索结果进行排序
     * @param {Array} data - 要排序的数据数组
     * @returns {Array} 排序后的数据数组
     * 
     * 排序方式：
     * - 'relevance': 按相关性得分降序，得分相同时按时间降序
     * - 'time': 按时间降序（最新的在前）
     */
    function sortResults(data) {
        // 创建数据副本，避免修改原数组
        const sorted = [...data];
        if (activeSort === 'relevance') {
            // 按相关性排序：先按得分降序，得分相同时按时间降序
            sorted.sort((a, b) => b.score - a.score || b.dateObj - a.dateObj);
        } else {
            // 按时间排序：最新的在前（时间降序）
            sorted.sort((a, b) => b.dateObj - a.dateObj);
        }
        return sorted;
    }

    /**
     * 应用筛选和排序，并更新显示结果
     * 
     * 功能：
     * 1. 根据时间范围筛选结果
     * 2. 对筛选后的结果进行排序
     * 3. 清空之前显示的结果
     * 4. 如果没有匹配结果，显示提示信息
     * 5. 如果有结果，显示第一批结果
     */
    function applyFilters() {
        // 先按时间范围筛选
        const filtered = filterByTime(baseMatches);
        // 再对筛选后的结果进行排序
        currentMatches = sortResults(filtered);
        // 重置已渲染数量（因为要重新显示）
        renderedCount = 0;
        // 清空搜索结果容器
        searchResults.innerHTML = '';

        // 如果筛选后没有结果，显示提示信息
        if (currentMatches.length === 0) {
            const noResults = document.createElement('li');
            noResults.className = 'result-item';
            noResults.innerHTML = `
                <div class="result-title">暂无符合当前筛选条件的结果</div>
                <div class="result-description">试着放宽时间范围或更换关键词。</div>
            `;
            searchResults.appendChild(noResults);
            // 隐藏"加载更多"按钮
            toggleLoadMore('hide');
            return;
        }

        // 如果有结果，显示第一批结果
        appendNextResults();
    }

    /**
     * 显示搜索结果
     * @param {string} searchKeyword - 搜索关键词
     * @param {Array} matches - 匹配的文章数组
     * 
     * 功能：
     * 1. 保存当前搜索关键词和匹配结果
     * 2. 更新搜索结果摘要信息
     * 3. 应用筛选和排序并显示结果
     */
    function displaySearchResults(searchKeyword, matches) {
        // 保存当前搜索关键词
        currentKeyword = searchKeyword;
        // 保存基础匹配结果（应用筛选前的原始结果）
        baseMatches = matches;
        // 更新搜索结果摘要信息（总数、提示信息、关键词标签）
        updateSummary(searchKeyword, matches.length);
        // 应用筛选和排序，并显示结果
        applyFilters();
    }

    // ========== 事件绑定 ==========
    // 为搜索输入框绑定事件
    if (searchInput) {
        // 搜索按钮点击事件：点击搜索按钮时执行搜索
        if (searchBtn) {
            searchBtn.addEventListener('click', () => {
                // 获取输入框中的关键词
                const keyword = searchInput.value.trim();
                // 如果关键词不为空，执行搜索
                if (keyword) {
                    performSearch(keyword);
                }
            });
        }

        // 回车键搜索：在搜索输入框中按下回车键时执行搜索
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                // 获取输入框中的关键词
                const keyword = searchInput.value.trim();
                // 如果关键词不为空，执行搜索
                if (keyword) {
                    performSearch(keyword);
                }
            }
        });
    }

    // 时间筛选按钮组事件：点击时间筛选按钮时更新筛选条件
    if (timeFilterGroup) {
        timeFilterGroup.addEventListener('click', (event) => {
            // 查找被点击的筛选按钮（使用 closest 方法向上查找）
            const btn = event.target.closest('.filter-btn');
            // 如果点击的不是筛选按钮，直接返回
            if (!btn) return;
            // 移除所有筛选按钮的 active 类
            timeFilterGroup.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            // 为当前点击的按钮添加 active 类
            btn.classList.add('active');
            // 更新当前激活的时间范围（从按钮的 data-range 属性获取）
            activeRange = btn.dataset.range;
            // 重新应用筛选并更新显示
            applyFilters();
        });
    }

    // 排序按钮组事件：点击排序按钮时更新排序方式
    if (sortGroup) {
        sortGroup.addEventListener('click', (event) => {
            // 查找被点击的排序按钮（使用 closest 方法向上查找）
            const btn = event.target.closest('.sort-btn');
            // 如果点击的不是排序按钮，直接返回
            if (!btn) return;
            // 移除所有排序按钮的 active 类
            sortGroup.querySelectorAll('.sort-btn').forEach(b => b.classList.remove('active'));
            // 为当前点击的按钮添加 active 类
            btn.classList.add('active');
            // 更新当前激活的排序方式（从按钮的 data-sort 属性获取）
            activeSort = btn.dataset.sort;
            // 重新应用排序并更新显示
            applyFilters();
        });
    }

    // "加载更多"按钮事件：点击时加载下一批结果
    if (loadMoreBtn) {
        // 初始状态隐藏按钮
        loadMoreBtn.style.display = 'none';
        loadMoreBtn.addEventListener('click', () => {
            // 如果按钮被禁用，直接返回（防止重复点击）
            if (loadMoreBtn.disabled) return;
            // 追加下一批搜索结果
            appendNextResults();
        });
    }

    // ========== 页面加载时的初始化 ==========
    // 页面加载时检查URL参数，如果有搜索关键词则自动执行搜索
    // 这允许用户通过URL直接跳转到搜索结果页面，例如：search.html?q=关键词
    const urlParams = new URLSearchParams(window.location.search);
    // 获取URL中的搜索关键词（支持 'q' 或 'keyword' 参数）
    const searchQuery = urlParams.get('q') || urlParams.get('keyword');
    if (searchQuery) {
        // 如果找到搜索关键词，将其填入搜索输入框
        if (searchInput) {
            searchInput.value = searchQuery;
        }
        // 自动执行搜索
        performSearch(searchQuery);
    }
});

