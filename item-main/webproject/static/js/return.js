/**
 * 返回顶部按钮模块化功能
 * 可在任意页面调用 initBackToTop() 初始化
 */

(function(window) {
    'use strict';

    // 私有变量
    let backToTopBtn;
    let isScrolling = false;
    let scrollTimer = null;

    // 默认配置
    const defaultConfig = {
        scrollThreshold: 200,      // 滚动阈值
        animationDuration: 600,    // 动画持续时间
        buttonId: 'back-to-top',   // 按钮ID
        buttonText: '返回顶部',    // 按钮文本
        showIcon: true,            // 是否显示图标
        position: 'bottom-right'   // 位置：bottom-right, bottom-left
    };

    /**
     * 缓动函数 - easeOutCubic
     */
    function easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }

    /**
     * 更新按钮显示状态
     */
    function updateButtonState(config) {
        if (!backToTopBtn) return;

        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const shouldShow = scrollTop > config.scrollThreshold;

        if (shouldShow && !isElementVisible(backToTopBtn)) {
            showButton(config);
        } else if (!shouldShow && isElementVisible(backToTopBtn)) {
            hideButton(config);
        }
    }

    /**
     * 检查元素是否可见
     */
    function isElementVisible(element) {
        return element.classList.contains('show') || element.style.display !== 'none';
    }

    /**
     * 显示按钮
     */
    function showButton(config) {
        if (!backToTopBtn) return;

        backToTopBtn.classList.add('show', 'animate');
        backToTopBtn.style.display = 'block';
        
        setTimeout(() => {
            backToTopBtn.classList.remove('animate');
        }, 300);
    }

    /**
     * 隐藏按钮
     */
    function hideButton(config) {
        if (!backToTopBtn) return;

        backToTopBtn.classList.add('animate-out');
        
        setTimeout(() => {
            backToTopBtn.classList.remove('show', 'animate-out');
            backToTopBtn.style.display = 'none';
        }, 300);
    }

    /**
     * 平滑滚动到顶部
     */
    function smoothScrollToTop(config) {
        if (isScrolling) return;
        
        isScrolling = true;
        
        // 添加视觉反馈
        backToTopBtn.style.transform = 'scale(0.95)';
        
        setTimeout(() => {
            const startPosition = window.pageYOffset;
            const startTime = performance.now();
            const duration = config.animationDuration;

            function animateScroll(currentTime) {
                const timeElapsed = currentTime - startTime;
                const progress = Math.min(timeElapsed / duration, 1);
                const easedProgress = easeOutCubic(progress);
                
                const currentPosition = startPosition * (1 - easedProgress);
                window.scrollTo(0, currentPosition);
                
                if (progress < 1) {
                    requestAnimationFrame(animateScroll);
                } else {
                    // 滚动完成
                    window.scrollTo(0, 0);
                    isScrolling = false;
                    backToTopBtn.style.transform = '';
                    hideButton(config);
                }
            }

            requestAnimationFrame(animateScroll);
        }, 100);
    }

    /**
     * 创建按钮HTML
     */
    function createButtonHTML(config) {
        const positionClass = config.position === 'bottom-left' ? 'back-to-top-left' : 'back-to-top';
        const iconHTML = config.showIcon ? '<i class="fa fa-chevron-up"></i>' : '';
        
        return `
            <button id="${config.buttonId}" class="${positionClass}" 
                    title="${config.buttonText}" 
                    aria-label="${config.buttonText}">
                ${iconHTML}
            </button>
        `;
    }

    /**
     * 绑定事件监听器
     */
    function bindEvents(config) {
        // 滚动事件监听（使用节流优化性能）
        let scrollTimeout;
        window.addEventListener('scroll', function() {
            if (scrollTimeout) {
                clearTimeout(scrollTimeout);
            }
            scrollTimeout = setTimeout(() => updateButtonState(config), 10);
        }, { passive: true });

        // 点击事件监听
        backToTopBtn.addEventListener('click', () => smoothScrollToTop(config));
        
        // 键盘事件监听（支持Enter和Space键）
        backToTopBtn.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                smoothScrollToTop(config);
            }
        });

        // 窗口大小改变时更新按钮状态
        window.addEventListener('resize', function() {
            setTimeout(() => updateButtonState(config), 100);
        });
    }

    /**
     * 主要初始化函数
     * @param {Object} userConfig - 用户自定义配置
     */
    function initBackToTop(userConfig = {}) {
        // 合并配置
        const config = Object.assign({}, defaultConfig, userConfig);
        
        // 检查按钮是否存在
        backToTopBtn = document.getElementById(config.buttonId);
        
        if (!backToTopBtn) {
            console.warn(`返回顶部按钮元素 (ID: ${config.buttonId}) 未找到`);
            
            // 可选：自动创建按钮
            if (config.autoCreate !== false) {
                const buttonHTML = createButtonHTML(config);
                document.body.insertAdjacentHTML('beforeend', buttonHTML);
                backToTopBtn = document.getElementById(config.buttonId);
                console.log('自动创建了返回顶部按钮');
            } else {
                return false;
            }
        }

        // 绑定事件监听器
        bindEvents(config);
        
        // 初始化按钮状态
        updateButtonState(config);
        
        console.log('返回顶部按钮功能初始化完成');
        return true;
    }

    /**
     * 手动显示按钮
     */
    function showButton() {
        if (backToTopBtn) {
            backToTopBtn.classList.add('show');
            backToTopBtn.style.display = 'block';
        }
    }

    /**
     * 手动隐藏按钮
     */
    function hideButton() {
        if (backToTopBtn) {
            backToTopBtn.classList.remove('show');
            backToTopBtn.style.display = 'none';
        }
    }

    /**
     * 手动滚动到顶部
     */
    function scrollToTop() {
        if (backToTopBtn) {
            smoothScrollToTop(defaultConfig);
        }
    }

    /**
     * 设置配置参数
     */
    function setConfig(newConfig) {
        Object.assign(defaultConfig, newConfig);
    }

    // 暴露全局接口
    window.BackToTop = {
        init: initBackToTop,
        show: showButton,
        hide: hideButton,
        scrollToTop: scrollToTop,
        setConfig: setConfig
    };

    // 自动初始化（如果配置了autoInit）
    if (defaultConfig.autoInit && document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => initBackToTop());
    } else if (defaultConfig.autoInit) {
        initBackToTop();
    }

})(window);