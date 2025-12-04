// ===== 新闻页面功能模块 =====

/**
 * 新闻分页管理器
 */
class NewsPagination {
    constructor() {
        this.currentPage = 1;
        this.totalPages = 5;
        this.itemsPerPage = 5;
        
        this.initializeElements();
        this.bindEvents();
        this.showPage(1);
    }
    
    /**
     * 初始化DOM元素
     */
    initializeElements() {
        this.newsList = document.getElementById('newsList');
        this.newsItems = this.newsList ? this.newsList.querySelectorAll('li') : [];
        this.mainNewsItems = document.querySelectorAll('.main-news-item');
        this.pageLinks = document.querySelectorAll('.page-link');
        this.prevPageBtn = document.getElementById('prevPage');
        this.nextPageBtn = document.getElementById('nextPage');
    }
    
    /**
     * 绑定事件监听器
     */
    bindEvents() {
        // 页码按钮点击事件
        this.pageLinks.forEach(link => {
            if (link && link.dataset && link.dataset.page) {
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    const page = parseInt(link.dataset.page);
                    if (!isNaN(page) && page !== this.currentPage) {
                        this.showPage(page);
                    }
                });
            }
        });
        
        // 上一页按钮
        if (this.prevPageBtn) {
            this.prevPageBtn.addEventListener('click', (e) => {
                e.preventDefault();
                if (this.currentPage > 1) {
                    this.showPage(this.currentPage - 1);
                }
            });
        }
        
        // 下一页按钮
        if (this.nextPageBtn) {
            this.nextPageBtn.addEventListener('click', (e) => {
                e.preventDefault();
                if (this.currentPage < this.totalPages) {
                    this.showPage(this.currentPage + 1);
                }
            });
        }
    }
    
    /**
     * 显示指定页码的新闻
     * @param {number} page - 页码
     */
    showPage(page) {
        page = parseInt(page);
        
        // 验证页码有效性
        if (isNaN(page) || page < 1 || page > this.totalPages) {
            console.warn('无效的页码:', page);
            return;
        }
        
        // 隐藏所有新闻项
        this.newsItems.forEach(item => {
            item.classList.add('page-item-hidden');
        });
        
        // 隐藏所有主新闻项
        this.mainNewsItems.forEach(item => {
            item.classList.add('page-item-hidden');
        });
        
        // 显示当前页新闻项
        const currentPageItems = document.querySelectorAll(`.news-list-item[data-page="${page}"]`);
        currentPageItems.forEach(item => {
            item.classList.remove('page-item-hidden');
        });
        
        // 显示当前页主新闻项
        const currentMainNewsItems = document.querySelectorAll(`.main-news-item[data-page="${page}"]`);
        currentMainNewsItems.forEach(item => {
            item.classList.remove('page-item-hidden');
        });
        
        // 更新分页按钮状态
        this.updatePaginationButtons(page);
        this.currentPage = page;
    }
    
    /**
     * 更新分页按钮状态
     * @param {number} page - 当前页码
     */
    updatePaginationButtons(page) {
        this.updatePageNumberButtons(page);
        this.updateNavigationButtons(page);
    }
    
    /**
     * 更新页码按钮状态
     * @param {number} page - 当前页码
     */
    updatePageNumberButtons(page) {
        this.pageLinks.forEach(link => {
            const linkPage = parseInt(link.getAttribute('data-page'));
            if (linkPage === page) {
                link.classList.add('bg-primary', 'text-white');
                link.classList.remove('bg-white', 'text-neutral-700');
            } else {
                link.classList.remove('bg-primary', 'text-white');
                link.classList.add('bg-white', 'text-neutral-700');
            }
        });
    }
    
    /**
     * 更新导航按钮状态
     * @param {number} page - 当前页码
     */
    updateNavigationButtons(page) {
        // 上一页按钮
        if (this.prevPageBtn) {
            if (page === 1) {
                this.prevPageBtn.classList.add('opacity-50', 'cursor-not-allowed');
                this.prevPageBtn.disabled = true;
            } else {
                this.prevPageBtn.classList.remove('opacity-50', 'cursor-not-allowed');
                this.prevPageBtn.disabled = false;
            }
        }
        
        // 下一页按钮
        if (this.nextPageBtn) {
            if (page === this.totalPages) {
                this.nextPageBtn.classList.add('opacity-50', 'cursor-not-allowed');
                this.nextPageBtn.disabled = true;
            } else {
                this.nextPageBtn.classList.remove('opacity-50', 'cursor-not-allowed');
                this.nextPageBtn.disabled = false;
            }
        }
    }
    
    /**
     * 跳转到下一页
     */
    nextPage() {
        if (this.currentPage < this.totalPages) {
            this.showPage(this.currentPage + 1);
        }
    }
    
    /**
     * 跳转到上一页
     */
    prevPage() {
        if (this.currentPage > 1) {
            this.showPage(this.currentPage - 1);
        }
    }
    
    /**
     * 获取当前页码
     * @returns {number} 当前页码
     */
    getCurrentPage() {
        return this.currentPage;
    }
    
    /**
     * 获取总页数
     * @returns {number} 总页数
     */
    getTotalPages() {
        return this.totalPages;
    }
}

/**
 * 新闻页面初始化函数
 */
function initializeNewsPage() {
    // 检查是否在新闻页面
    if (!document.getElementById('newsList')) {
        return;
    }
    
    try {
        // 初始化分页功能
        const newsPagination = new NewsPagination();
        
        // 添加键盘导航支持
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                newsPagination.prevPage();
            } else if (e.key === 'ArrowRight') {
                newsPagination.nextPage();
            }
        });
        
        console.log('新闻页面初始化完成');
    } catch (error) {
        console.error('新闻页面初始化失败:', error);
    }
}

// 页面加载完成后初始化
window.addEventListener('DOMContentLoaded', initializeNewsPage);