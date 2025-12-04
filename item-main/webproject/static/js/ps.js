document.addEventListener('DOMContentLoaded', () => {
    // 信息修改弹窗
    const editButtons = document.querySelectorAll('.info-edit-btn');
    const infoModal = document.getElementById('infoModal');
    const modalTitle = document.getElementById('infoModalTitle');
    const modalHint = document.getElementById('infoModalHint');
    const modalLabel = document.getElementById('infoModalLabel');
    const modalInput = document.getElementById('infoModalInput');
    const modalError = document.getElementById('infoModalError');
    const modalForm = document.getElementById('infoModalForm');
    const modalCancel = document.getElementById('infoModalCancel');
    let activeRow = null;
    let activeType = 'text';
    let activeLabel = '';

    function showToast(message) {
        const toast = document.createElement('div');
        toast.className = 'fixed top-4 left-1/2 transform -translate-x-1/2 bg-primary text-white px-4 py-2 rounded-lg shadow-lg z-50 text-sm';
        toast.style.opacity = '0';
        toast.textContent = message;
        document.body.appendChild(toast);
        requestAnimationFrame(() => {
            toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
            toast.style.opacity = '1';
            toast.style.transform = 'translate(-50%, 0)';
        });
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translate(-50%, -10px)';
            setTimeout(() => toast.remove(), 200);
        }, 1800);
    }

    function validateValue(value, type) {
        if (!value) return '请输入内容';
        if (type === 'phone' && !/^1\d{10}$/.test(value)) return '请输入有效的11位手机号';
        if (type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return '请输入正确的邮箱地址';
        if (type === 'password' && value.length < 6) return '密码长度需不少于6位';
        return '';
    }

    function openModal(row, config) {
        activeRow = row;
        activeType = config.type || 'text';
        activeLabel = config.label || '信息';
        if (modalTitle) modalTitle.textContent = `修改${activeLabel}`;
        if (modalHint) modalHint.textContent = `当前正在修改「${activeLabel}」，提交后将立即生效。`;
        if (modalLabel) modalLabel.textContent = `新的${activeLabel}`;
        if (modalInput) {
            modalInput.type = activeType === 'password' ? 'password' : (activeType === 'email' ? 'email' : 'text');
            modalInput.placeholder = config.placeholder || `请输入新的${activeLabel}`;
            modalInput.value = activeType === 'password' ? '' : (row?.querySelector('[data-value]')?.textContent.trim() || '');
            modalInput.focus();
        }
        if (modalError) modalError.textContent = '';
        infoModal?.classList.add('show');
        infoModal?.setAttribute('aria-hidden', 'false');
    }

    function closeModal() {
        infoModal?.classList.remove('show');
        infoModal?.setAttribute('aria-hidden', 'true');
        activeRow = null;
        activeLabel = '';
    }

    if (infoModal && editButtons.length) {
        editButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const row = btn.closest('.info-row');
                if (!row) return;
                openModal(row, {
                    label: btn.dataset.label,
                    type: btn.dataset.type,
                    placeholder: btn.dataset.placeholder
                });
            });
        });

        infoModal.querySelectorAll('[data-close-modal]').forEach(el => {
            el.addEventListener('click', closeModal);
        });

        modalCancel?.addEventListener('click', closeModal);

        modalForm?.addEventListener('submit', (event) => {
            event.preventDefault();
            if (!activeRow) return;
            const value = modalInput.value.trim();
            const errorMessage = validateValue(value, activeType);
            if (errorMessage) {
                modalError.textContent = errorMessage;
                return;
            }
            const valueTarget = activeRow.querySelector('[data-value]');
            if (valueTarget) {
                valueTarget.textContent = activeType === 'password' ? '********' : value;
            }
            showToast(`「${activeLabel}」已更新`);
            closeModal();
        });

        infoModal.addEventListener('keyup', (event) => {
            if (event.key === 'Escape') {
                closeModal();
            }
        });
    }

    // 1. 强制确认DOM元素（避免ID拼写错误）
    const calendarGrid = document.getElementById('calendarGrid');
    const currentMonthEl = document.getElementById('currentMonth');
    const prevMonthBtn = document.getElementById('prevMonth');
    const nextMonthBtn = document.getElementById('nextMonth');
    const todayBtn = document.getElementById('todayBtn');

    // 2. 初始化日期（增加容错：确保月份在0-11范围内）
    let currentDate = new Date();
    let currentYear = currentDate.getFullYear();
    let currentMonth = currentDate.getMonth(); // 月份0=1月，11=12月
    const today = new Date(); // 定义今天日期，用于后续比较和跳转

    // 3. 模拟事件数据
    const eventsData = {
        '2025-11-15': { title: '项目进度评审', type: 'meeting' },
        '2025-11-20': { title: '团队建设活动', type: 'event' },
        '2025-11-25': { title: '月度报告提交', type: 'deadline' },
        '2025-12-5': { title: '部门会议', type: 'meeting' },
        '2025-12-15': { title: '年终总结', type: 'event' }
    };

    // 4. 核心：生成日历（增强功能）
    function renderCalendar(year, month) {
        // 清空原有内容（防止重复生成）
        calendarGrid.innerHTML = '';

        // 更新月份标题（确保显示正确）
        const monthNames = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
        currentMonthEl.textContent = `${year}年${monthNames[month]}`;

        // 关键计算：当月第一天是星期几（0=周日，6=周六）
        const firstDayOfMonth = new Date(year, month, 1).getDay();
        // 关键计算：当月总天数（避免平年闰年错误）
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        // 关键计算：上月最后一天
        const daysInPrevMonth = new Date(year, month, 0).getDate();

        // 步骤1：添加上月剩余天数的空白格子（显示上月日期）
        for (let i = firstDayOfMonth - 1; i >= 0; i--) {
            const prevMonthDay = daysInPrevMonth - i;
            const dayCell = document.createElement('div');
            dayCell.className = 'h-12 flex items-center justify-center rounded-full text-gray-400 text-sm';
            dayCell.textContent = prevMonthDay;
            calendarGrid.appendChild(dayCell);
        }

        // 步骤2：添加当月日期格子（核心）
        const today = new Date(); // 实时获取今天日期，避免缓存
        for (let day = 1; day <= daysInMonth; day++) {
            const dayCell = document.createElement('div');
            dayCell.className = 'h-12 flex flex-col items-center justify-center rounded-full cursor-pointer hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-200';
            
            // 日期数字
            const dayNumber = document.createElement('div');
            dayNumber.className = 'text-sm font-medium';
            dayNumber.textContent = day;
            dayCell.appendChild(dayNumber);

            // 事件标记
            const eventDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            if (eventsData[eventDate]) {
                const eventDot = document.createElement('div');
                eventDot.className = 'w-1.5 h-1.5 rounded-full mt-1';
                
                switch(eventsData[eventDate].type) {
                    case 'meeting':
                        eventDot.classList.add('bg-primary');
                        break;
                    case 'event':
                        eventDot.classList.add('bg-accent');
                        break;
                    case 'deadline':
                        eventDot.classList.add('bg-warning');
                        break;
                    default:
                        eventDot.classList.add('bg-secondary');
                }
                dayCell.appendChild(eventDot);
            }

            // 标记今天（修复判断条件：确保年/月/日完全匹配）
            if (
                year === today.getFullYear() &&
                month === today.getMonth() &&
                day === today.getDate()
            ) {
                dayCell.classList.add('calendar-day-active'); // 加高亮样式
                dayNumber.classList.add('text-white');
            }

            // 日期点击事件（显示事件详情）
            dayCell.addEventListener('click', () => {
                if (eventsData[eventDate]) {
                    showEventDetails(eventDate, eventsData[eventDate]);
                } else {
                    showEventDetails(eventDate, null);
                }
            });

            calendarGrid.appendChild(dayCell);
        }

        // 步骤3：添加下月开始的空白格子（显示下月日期）
        const totalCells = 42; // 6行×7列
        const remainingCells = totalCells - (firstDayOfMonth + daysInMonth);
        for (let i = 1; i <= remainingCells; i++) {
            const nextMonthDay = i;
            const dayCell = document.createElement('div');
            dayCell.className = 'h-12 flex items-center justify-center rounded-full text-gray-400 text-sm';
            dayCell.textContent = nextMonthDay;
            calendarGrid.appendChild(dayCell);
        }
    }

    // 5. 显示事件详情
    function showEventDetails(date, event) {
        const dateObj = new Date(date);
        const dateStr = `${dateObj.getFullYear()}年${dateObj.getMonth() + 1}月${dateObj.getDate()}日`;
        
        if (event) {
            alert(`📅 ${dateStr}\n📝 ${event.title}\n📌 类型：${getEventTypeText(event.type)}`);
        } else {
            alert(`📅 ${dateStr}\n📝 暂无安排`);
        }
    }

    // 6. 获取事件类型文本
    function getEventTypeText(type) {
        switch(type) {
            case 'meeting': return '会议';
            case 'event': return '活动';
            case 'deadline': return '截止日期';
            default: return '其他';
        }
    }

    // 4. 初始化：首次加载日历
    renderCalendar(currentYear, currentMonth);

    // 5. 绑定翻页按钮事件（修复边界判断）
    // 上一个月
    prevMonthBtn.addEventListener('click', () => {
        currentMonth--;
        if (currentMonth < 0) { // 1月→12月
            currentMonth = 11;
            currentYear--;
        }
        renderCalendar(currentYear, currentMonth);
    });

    // 下一个月
    nextMonthBtn.addEventListener('click', () => {
        currentMonth++;
        if (currentMonth > 11) { // 12月→1月
            currentMonth = 0;
            currentYear++;
        }
        renderCalendar(currentYear, currentMonth);
    });

    // 回到今天 - 增强功能：跳转到当前日期并高亮显示
    todayBtn.addEventListener('click', () => {
        // 更新当前年月到今天
        currentYear = today.getFullYear();
        currentMonth = today.getMonth();
        
        // 重新渲染日历
        renderCalendar(currentYear, currentMonth);
        
        // 延迟执行，等待DOM更新完成
        setTimeout(() => {
            // 查找今天的日期元素
            const todayDate = today.getDate();
            const todayCell = Array.from(calendarGrid.children).find(cell => {
                return cell.textContent == todayDate && 
                       !cell.classList.contains('text-gray-400') && // 确保是当前月的日期
                       cell.classList.contains('calendar-day-active');
            });
            
            // 如果找到今天的日期元素，添加额外的高亮效果并滚动到可视区域
            if (todayCell) {
                // 添加脉冲动画效果
                todayCell.style.animation = 'pulse 1s ease-in-out 3';
                
                // 滚动到日历区域（如果不在可视范围内）
                const calendarSection = document.getElementById('calendarSection');
                if (calendarSection) {
                    calendarSection.scrollIntoView({ 
                        behavior: 'smooth', 
                        block: 'center' 
                    });
                }
                
                // 创建并显示临时提示消息
                const toast = document.createElement('div');
                toast.className = 'fixed top-4 left-1/2 transform -translate-x-1/2 bg-primary text-white px-6 py-3 rounded-lg shadow-lg z-50 transition-all duration-300 font-medium';
                toast.innerHTML = `📅 已跳转到今天 - ${currentYear}年${currentMonth + 1}月${todayDate}日`;
                toast.style.opacity = '0';
                toast.style.transform = 'translate(-50%, -20px)';
                document.body.appendChild(toast);
                
                // 显示动画
                setTimeout(() => {
                    toast.style.opacity = '1';
                    toast.style.transform = 'translate(-50%, 0)';
                }, 50);
                
                // 2秒后移除提示消息
                setTimeout(() => {
                    toast.style.opacity = '0';
                    toast.style.transform = 'translate(-50%, -20px)';
                    setTimeout(() => {
                        if (toast.parentNode) {
                            toast.parentNode.removeChild(toast);
                        }
                    }, 300);
                }, 2000);
                
                // 1秒后移除动画效果
                setTimeout(() => {
                    todayCell.style.animation = '';
                }, 3000);
            }
        }, 100);
    });

    // 测试：确认JS已加载（打开浏览器Console可看到）
    console.log('日历JS已加载，当前年月：', currentYear, '年', currentMonth+1, '月');
});