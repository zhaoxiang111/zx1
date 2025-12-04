
// 搜索功能实现
function upSearch() {
    const searchInput = document.getElementById('search-input') || document.getElementById('headerKeyword');
    const keyword = searchInput ? searchInput.value.trim() : '';
    
    if (keyword && keyword.length > 20) {
        alert('搜索关键词不能超过20个字符');
        return;
    }
    
    // 保存搜索历史
    if (keyword) {
        if (typeof saveSearchHistory === 'function') {
            saveSearchHistory(keyword);
        }
    }
    
    // 这里只是演示，不执行实际搜索
    if (keyword) {
        alert(`搜索关键词："${keyword}"\n（此页面仅演示搜索历史功能）`);
    }
}

// 回车键搜索支持
document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('search-input') || document.getElementById('headerKeyword');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                upSearch();
            }
        });
    }
});

document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('search-input') || document.getElementById('headerKeyword');
    
    if (!searchInput) return;

    // 获取搜索历史
    function getSearchHistory() {
        const history = localStorage.getItem('searchHistory');
        return history ? JSON.parse(history) : [];
    }

    // 保存搜索历史
    function saveSearchHistory(keyword) {
        const history = getSearchHistory();
        // 移除重复的关键词
        const filteredHistory = history.filter(item => item !== keyword);
        // 添加到开头
        filteredHistory.unshift(keyword);
        // 限制最多保存10条记录
        const limitedHistory = filteredHistory.slice(0, 10);
        localStorage.setItem('searchHistory', JSON.stringify(limitedHistory));
        // 立即更新显示的历史记录
        showSearchHistory();
    }

    // 显示搜索历史
    function showSearchHistory() {
        if (!searchInput) return;
        
        const history = getSearchHistory();

        // 创建或获取历史记录下拉框
        let historyDropdown = document.getElementById('search-history-dropdown');
        if (!historyDropdown) {
            historyDropdown = document.createElement('div');
            historyDropdown.id = 'search-history-dropdown';
            historyDropdown.className = 'search-history-dropdown';
            // 确保下拉框添加到正确的父容器
            const parentContainer = searchInput.parentElement;
            if (parentContainer) {
                parentContainer.style.position = 'relative';
                parentContainer.appendChild(historyDropdown);
            }
        }

        // 清空现有内容
        historyDropdown.innerHTML = '';

        // 如果没有搜索历史，显示提示信息
        if (history.length === 0) {
            const emptyMessage = document.createElement('div');
            emptyMessage.className = 'search-history-empty';
            emptyMessage.textContent = '暂无搜索历史';
            historyDropdown.appendChild(emptyMessage);
            historyDropdown.style.display = 'block';
            return;
        }

        // 添加历史记录标题
        const title = document.createElement('div');
        title.className = 'search-history-title';
        title.textContent = '搜索历史';
        historyDropdown.appendChild(title);

        // 添加历史记录项
        history.forEach(item => {
            const historyItem = document.createElement('div');
            historyItem.className = 'search-history-item';

            // 搜索关键词文本
            const keywordText = document.createElement('span');
            keywordText.className = 'search-history-text';
            keywordText.textContent = item;
            
            // 点击历史记录项，填充到输入框
            historyItem.addEventListener('click', (e) => {
                // 如果点击的是删除按钮，不执行此操作
                if (e.target.classList.contains('search-history-delete')) {
                    return;
                }
                searchInput.value = item;
                searchInput.focus();
                historyDropdown.style.display = 'none';
            });

            // 删除按钮
            const deleteBtn = document.createElement('span');
            deleteBtn.textContent = '×';
            deleteBtn.className = 'search-history-delete';
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation(); // 阻止事件冒泡
                const currentHistory = getSearchHistory();
                const updatedHistory = currentHistory.filter(historyItem => historyItem !== item);
                localStorage.setItem('searchHistory', JSON.stringify(updatedHistory));
                showSearchHistory(); // 重新显示更新后的历史记录
            });

            historyItem.appendChild(keywordText);
            historyItem.appendChild(deleteBtn);
            historyDropdown.appendChild(historyItem);
        });

        // 添加清空历史按钮
        const clearBtn = document.createElement('div');
        clearBtn.textContent = '清空历史记录';
        clearBtn.className = 'search-history-clear';
        clearBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            localStorage.removeItem('searchHistory');
            // 重新显示历史记录（会显示"暂无搜索历史"）
            showSearchHistory();
        });
        historyDropdown.appendChild(clearBtn);
        
        // 显示下拉框
        historyDropdown.style.display = 'block';
    }

    // 隐藏搜索历史
    function hideSearchHistory() {
        const historyDropdown = document.getElementById('search-history-dropdown');
        if (historyDropdown) {
            historyDropdown.style.display = 'none';
        }
    }

    // 事件绑定
    // 输入框获得焦点时自动显示历史记录
    searchInput.addEventListener('focus', () => {
        showSearchHistory();
    });

    // 使用 mousedown 事件来确保点击历史记录时不会先触发 blur
    let isClickingHistory = false;
    document.addEventListener('mousedown', (e) => {
        const historyDropdown = document.getElementById('search-history-dropdown');
        if (historyDropdown && historyDropdown.contains(e.target)) {
            // 点击的是历史记录下拉框内的元素
            isClickingHistory = true;
            return;
        }
        // 点击的是输入框
        if (searchInput && searchInput.contains(e.target)) {
            isClickingHistory = false;
            return;
        }
        // 点击的是其他地方，隐藏历史记录
        if (historyDropdown && historyDropdown.style.display === 'block') {
            isClickingHistory = false;
            // 延迟隐藏，确保点击历史记录项的事件能正常触发
            setTimeout(() => {
                if (!isClickingHistory) {
                    hideSearchHistory();
                }
            }, 200);
        }
    });

    // 输入框失去焦点时隐藏历史记录（但点击历史记录时不会触发）
    searchInput.addEventListener('blur', (e) => {
        // 延迟执行，如果点击的是历史记录，会在 mousedown 中设置标志
        setTimeout(() => {
            if (!isClickingHistory) {
                hideSearchHistory();
            }
            isClickingHistory = false;
        }, 200);
    });

    // 输入时如果下拉框已显示，更新历史记录显示
    searchInput.addEventListener('input', () => {
        const historyDropdown = document.getElementById('search-history-dropdown');
        if (historyDropdown && historyDropdown.style.display === 'block') {
            showSearchHistory();
        }
    });
});
