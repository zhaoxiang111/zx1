// 设备检测与自动跳转系统 - 优化版本（快速检测）
class DeviceDetector {
    constructor() {
        this.mobileURL = 'https://m.hnuit.edu.cn'; // 移动端目标地址
        this.pcURL = window.location.href; // PC端保持当前页面
        this.countdownTime = 2; // 减少倒计时时间（秒）
        this.isMobile = false;
        this.countdownInterval = null;
        
        this.init();
    }

    // 初始化检测 - 优化为立即执行
    init() {
        // 立即开始检测，无需延迟
        this.detectDevice();
        this.updateDeviceInfo();
        this.setupEventListeners();
        
        // 立即显示跳转信息，实现快速响应
        this.showRedirectInfo();
        
        // 如果是移动设备，立即开始倒计时
        if (this.isMobile) {
            this.startCountdown();
        }
    }

    // 优化设备检测算法 - 更快速
    detectDevice() {
        const userAgent = navigator.userAgent.toLowerCase();
        const viewportWidth = window.innerWidth;
        
        // 快速检测规则 - 优先检测移动设备特征
        const mobileKeywords = [
            'android', 'iphone', 'ipod', 'ipad', 'mobile', 
            'blackberry', 'webos', 'opera mini', 'iemobile', 'windows phone'
        ];
        
        // 方法1：基于 User-Agent 快速检测
        const isMobileByUA = mobileKeywords.some(keyword => userAgent.includes(keyword));
        
        // 方法2：基于屏幕尺寸检测（快速）
        const isMobileByScreen = viewportWidth <= 768;
        
        // 方法3：触摸设备检测
        const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        
        // 综合判断：满足任一条件即认为是移动设备
        this.isMobile = isMobileByUA || isMobileByScreen || (hasTouch && viewportWidth < 1024);
        
        return this.isMobile;
    }

    // 快速获取操作系统信息
    getOSInfo() {
        const userAgent = navigator.userAgent.toLowerCase();
        
        if (userAgent.includes('android')) {
            return 'Android';
        } else if (userAgent.includes('iphone') || userAgent.includes('ipad')) {
            return 'iOS';
        } else if (userAgent.includes('windows')) {
            return 'Windows';
        } else if (userAgent.includes('mac')) {
            return 'macOS';
        } else if (userAgent.includes('linux')) {
            return 'Linux';
        } else {
            return '未知操作系统';
        }
    }

    // 快速获取浏览器信息
    getBrowserInfo() {
        const userAgent = navigator.userAgent.toLowerCase();
        
        if (userAgent.includes('edg/')) {
            return 'Microsoft Edge';
        } else if (userAgent.includes('chrome/') && !userAgent.includes('edg/')) {
            return 'Google Chrome';
        } else if (userAgent.includes('firefox/')) {
            return 'Mozilla Firefox';
        } else if (userAgent.includes('safari/') && !userAgent.includes('chrome/')) {
            return 'Safari';
        } else {
            return navigator.userAgent.split(' ').slice(-2).join(' ');
        }
    }

    // 立即更新设备信息显示
    updateDeviceInfo() {
        const deviceType = this.isMobile ? '移动设备' : 'PC设备';
        const osInfo = this.getOSInfo();
        const browserInfo = this.getBrowserInfo();
        
        document.getElementById('device-type').textContent = deviceType;
        document.getElementById('os-info').textContent = osInfo;
        document.getElementById('browser-info').textContent = browserInfo;
        
        // 立即隐藏加载动画，显示检测结果
        const loadingContent = document.querySelector('.loading-content');
        const redirectInfo = document.getElementById('redirect-info');
        
        loadingContent.style.display = 'none';
        redirectInfo.style.display = 'block';
        redirectInfo.classList.add('fade-in');
    }

    // 显示跳转信息 - 优化为立即显示
    showRedirectInfo() {
        if (this.isMobile) {
            this.showMobileRedirectInfo();
        } else {
            this.showPCStayInfo();
        }
    }

    // 显示移动端跳转信息
    showMobileRedirectInfo() {
        const redirectCard = document.querySelector('.redirect-card');
        redirectCard.innerHTML = `
            <div class="redirect-icon">📱</div>
            <h2>检测到移动设备</h2>
            <p>正在为您跳转到移动端优化页面...</p>
            <div class="countdown-container">
                <div class="progress-bar">
                    <div id="progress-fill" class="progress-fill"></div>
                </div>
                <p id="countdown-text" class="countdown-text">${this.countdownTime}秒后自动跳转</p>
            </div>
            <div class="action-buttons">
                <button id="redirect-now" class="btn btn-primary">立即跳转</button>
                <button id="stay-here" class="btn btn-secondary">停留在此</button>
            </div>
        `;
    }

    // 显示PC端停留信息
    showPCStayInfo() {
        const redirectCard = document.querySelector('.redirect-card');
        redirectCard.innerHTML = `
            <div class="redirect-icon">💻</div>
            <h2>检测到PC设备</h2>
            <p>您正在使用PC端访问，将保持当前页面以获得最佳浏览体验</p>
            <div class="action-buttons">
                <button id="refresh-page" class="btn btn-primary">刷新页面</button>
                <button id="go-mobile" class="btn btn-secondary">访问移动端</button>
            </div>
        `;
        
        this.setupPCEventListeners();
    }

    // 开始倒计时 - 优化为立即开始
    startCountdown() {
        let timeLeft = this.countdownTime;
        const countdownText = document.getElementById('countdown-text');
        const progressFill = document.getElementById('progress-fill');
        
        // 立即开始倒计时
        this.countdownInterval = setInterval(() => {
            timeLeft--;
            countdownText.textContent = `${timeLeft}秒后自动跳转`;
            progressFill.style.width = `${((this.countdownTime - timeLeft) / this.countdownTime) * 100}%`;
            
            if (timeLeft <= 0) {
                this.redirectToMobile();
            }
        }, 1000);
    }

    // 跳转到移动端
    redirectToMobile() {
        if (this.isMobile) {
            window.location.href = this.mobileURL;
        }
    }

    // 设置事件监听器
    setupEventListeners() {
        // 移动端立即跳转按钮
        document.addEventListener('click', (e) => {
            if (e.target.id === 'redirect-now') {
                this.redirectToMobile();
            }
            
            // 移动端停留按钮
            if (e.target.id === 'stay-here') {
                this.cancelRedirect();
            }
        });
    }

    // PC端事件监听器
    setupPCEventListeners() {
        document.addEventListener('click', (e) => {
            if (e.target.id === 'refresh-page') {
                window.location.reload();
            }
            
            if (e.target.id === 'go-mobile') {
                window.location.href = this.mobileURL;
            }
        });
    }

    // 取消跳转
    cancelRedirect() {
        if (this.countdownInterval) {
            clearInterval(this.countdownInterval);
        }
        
        const redirectInfo = document.getElementById('redirect-info');
        redirectInfo.innerHTML = `
            <div class="redirect-card">
                <div class="redirect-icon">✅</div>
                <h2>已取消跳转</h2>
                <p>您选择停留在当前页面，如需跳转到移动端，请刷新页面</p>
                <div class="action-buttons">
                    <button onclick="window.location.reload()" class="btn btn-primary">重新检测</button>
                    <button onclick="window.location.href='${this.mobileURL}'" class="btn btn-secondary">访问移动端</button>
                </div>
            </div>
        `;
    }
}

// 页面加载完成后立即初始化检测器
document.addEventListener('DOMContentLoaded', function() {
    new DeviceDetector();
});

// 导出供其他页面使用
window.DeviceDetector = DeviceDetector;