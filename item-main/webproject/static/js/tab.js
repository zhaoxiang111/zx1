/**
 * 政务办事系统交互功能
 * 实现分类切换、搜索、分页等功能
 */

// 等待DOM加载完成
document.addEventListener('DOMContentLoaded', function() {
    // 初始化分类导航功能
    initCategoryNavigation();
    
    // 初始化搜索功能
    initSearchFunction();
    
    // 初始化分页功能
    initPagination();
    
    // 初始化办理按钮功能
    initHandleButtons();
    
    // 初始化办事指南链接功能
    initGuideLinks();
});

/**
 * 初始化分类导航功能
 */
function initCategoryNavigation() {
    const tabItems = document.querySelectorAll('.tab-item');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabItems.forEach(tab => {
        tab.addEventListener('click', function() {
            // 移除所有分类的选中状态
            tabItems.forEach(item => item.classList.remove('active'));
            
            // 添加当前分类的选中状态
            this.classList.add('active');
            
            // 获取目标内容ID
            const targetId = this.getAttribute('data-tab');
            
            // 隐藏所有内容
            tabContents.forEach(content => content.classList.remove('active'));
            
            // 显示选中的内容
            const targetContent = document.getElementById(targetId);
            if (targetContent) {
                targetContent.classList.add('active');
                
                // 如果是其他分类且内容为空，则模拟加载数据
                if (targetId !== 'all' && !targetContent.querySelector('tbody tr')) {
                    simulateLoadingData(targetId, targetContent);
                }
            }
        });
    });
}

/**
 * 初始化搜索功能
 */
function initSearchFunction() {
    const searchBtn = document.querySelector('.search-btn');
    const searchInput = document.querySelector('.search-input');
    const departmentSelect = document.querySelector('.department-select');
    
    // 搜索按钮点击事件
    searchBtn.addEventListener('click', performSearch);
    
    // 回车键搜索
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            performSearch();
        }
    });
    
    function performSearch() {
        const keyword = searchInput.value.trim();
        const department = departmentSelect.value;
        
        console.log('搜索关键词:', keyword);
        console.log('选择部门:', department);
        
        // 模拟搜索结果（实际应用中应发送请求到服务器）
        alert(`搜索完成：关键词「${keyword}」，部门「${departmentSelect.options[departmentSelect.selectedIndex].text}」`);
    }
}

/**
 * 初始化分页功能
 */
function initPagination() {
    const pageBtns = document.querySelectorAll('.page-btn');
    const pageInput = document.querySelector('.page-input');
    const goBtn = document.querySelector('.go-btn');
    
    // 页码按钮点击事件
    pageBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // 处理特殊按钮
            if (this.textContent.trim() === '<<') {
                console.log('跳转到第一页');
                pageInput.value = 1;
                updateActivePage(1);
            } else if (this.textContent.trim() === '<') {
                console.log('上一页');
                const currentPage = parseInt(pageInput.value);
                if (currentPage > 1) {
                    pageInput.value = currentPage - 1;
                    updateActivePage(currentPage - 1);
                }
            } else if (this.textContent.trim() === '>>') {
                console.log('跳转到最后一页');
                pageInput.value = 11;
                updateActivePage(11);
            } else if (this.textContent.trim() === '>') {
                console.log('下一页');
                const currentPage = parseInt(pageInput.value);
                if (currentPage < 11) {
                    pageInput.value = currentPage + 1;
                    updateActivePage(currentPage + 1);
                }
            } else if (!isNaN(this.textContent.trim())) {
                // 普通页码
                const pageNum = parseInt(this.textContent.trim());
                pageInput.value = pageNum;
                updateActivePage(pageNum);
            }
        });
    });
    
    // GO按钮点击事件
    goBtn.addEventListener('click', function() {
        let pageNum = parseInt(pageInput.value);
        if (isNaN(pageNum)) {
            pageNum = 1;
        }
        pageNum = Math.max(1, Math.min(11, pageNum));
        pageInput.value = pageNum;
        updateActivePage(pageNum);
    });
    
    // 输入框回车事件
    pageInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            goBtn.click();
        }
    });
    
    // 更新活动页码
    function updateActivePage(pageNum) {
        console.log('切换到页码:', pageNum);
        // 更新按钮状态
        pageBtns.forEach(btn => {
            if (!isNaN(btn.textContent.trim()) && parseInt(btn.textContent.trim()) === pageNum) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }
}

/**
 * 初始化办理按钮功能
 */
function initHandleButtons() {
    const handleBtns = document.querySelectorAll('.handle-btn');
    
    handleBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const serviceName = this.closest('tr').querySelector('td:first-child').textContent.trim();
            console.log('点击办理:', serviceName);
            alert(`正在办理：${serviceName}`);
        });
    });
}

/**
 * 初始化办事指南链接功能
 */
function initGuideLinks() {
    const guideLinks = document.querySelectorAll('.guide-link');
    
    guideLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const serviceName = this.closest('tr').querySelector('td:first-child').textContent.trim();
            console.log('查看办事指南:', serviceName);
            alert(`正在打开「${serviceName}」的办事指南`);
        });
    });
}

/**
 * 模拟加载数据（实际应用中应从服务器获取）
 */
function simulateLoadingData(categoryId, contentElement) {
    const tbody = contentElement.querySelector('tbody');
    tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 20px;">正在加载数据...</td></tr>';
    
    // 模拟网络延迟
    setTimeout(() => {
        let data = [];
        
        // 根据分类生成不同的模拟数据
        switch(categoryId) {
            case 'public-service':
                data = [
                    {name: '公共设施报修', department: '后勤处', rating: 4},
                    {name: '校园安全投诉', department: '保卫处', rating: 3},
                    {name: '校园卡办理', department: '信息中心', rating: 5}
                ];
                break;
            case 'campus-life':
                data = [
                    {name: '宿舍申请', department: '学生处', rating: 4},
                    {name: '食堂就餐指南', department: '后勤处', rating: 5},
                    {name: '图书馆借阅', department: '图书馆', rating: 5}
                ];
                break;
            default:
                data = [
                    {name: '服务项目', department: '相关部门', rating: 3}
                ];
        }
        
        // 生成HTML
        let html = '';
        data.forEach(item => {
            html += `
                <tr>
                    <td><i class="fas fa-circle-info"></i> ${item.name}</td>
                    <td>${item.department}</td>
                    <td><div class="star-rating">
                        ${'<i class="fas fa-star"></i>'.repeat(item.rating)}
                        ${'<i class="far fa-star"></i>'.repeat(5 - item.rating)}
                    </div></td>
                    <td class="actions">
                        <a href="#" class="guide-link">办事指南</a>
                        <button class="handle-btn">点击办理</button>
                    </td>
                </tr>
            `;
        });
        
        tbody.innerHTML = html;
        
        // 重新绑定事件
        initHandleButtons();
        initGuideLinks();
    }, 800);
}