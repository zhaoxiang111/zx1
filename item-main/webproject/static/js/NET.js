(function () {
    const slider = document.querySelector('.biz-system');
    if (slider) {
        const track = slider.querySelector('.biz-track');
        const prevBtn = slider.querySelector('[data-direction="prev"]');
        const nextBtn = slider.querySelector('[data-direction="next"]');
        const viewport = slider.querySelector('.biz-window');
        let current = 0;

        function applyTransform() {
            track.style.transform = `translateX(-${current}px)`;
        }

        function updateButtons(maxScroll) {
            prevBtn.disabled = current <= 0;
            nextBtn.disabled = current >= maxScroll - 1;
        }

        function getMaxScroll() {
            return Math.max(track.scrollWidth - viewport.clientWidth, 0);
        }

        function getStep() {
            return Math.max(viewport.clientWidth * 0.8, 120);
        }

        function slide(direction) {
            const maxScroll = getMaxScroll();
            if (direction === 'next') {
                current = Math.min(current + getStep(), maxScroll);
            } else {
                current = Math.max(current - getStep(), 0);
            }
            applyTransform();
            updateButtons(maxScroll);
        }

        prevBtn.addEventListener('click', () => slide('prev'));
        nextBtn.addEventListener('click', () => slide('next'));
        window.addEventListener('resize', () => {
            const maxScroll = getMaxScroll();
            current = Math.min(current, maxScroll);
            applyTransform();
            updateButtons(maxScroll);
        });

        updateButtons(getMaxScroll());
    }

    const loginForm = document.getElementById('net-login-form');
    if (!loginForm) {
        return;
    }

    const studentIdInput = document.getElementById('studentId');
    const passwordInput = document.getElementById('password');
    const rememberCheckbox = document.getElementById('rememberId');
    const statusEl = document.getElementById('form-status');
    const STORAGE_KEY = 'netRememberStudentId';

    function showMessage(text, isError) {
        statusEl.textContent = text;
        statusEl.classList.toggle('error', Boolean(isError));
        statusEl.classList.toggle('success', !isError);
    }

    function toggleError(input, message) {
        const container = input.closest('.form-control');
        const errorEl = container?.querySelector('.error-message');
        container?.classList.toggle('invalid', Boolean(message));
        if (errorEl) {
            errorEl.textContent = message || '';
        }
    }

    function restoreStudentId() {
        const savedId = localStorage.getItem(STORAGE_KEY);
        if (savedId && studentIdInput) {
            studentIdInput.value = savedId;
            rememberCheckbox.checked = true;
        }
    }

    function saveStudentId() {
        if (!studentIdInput) return;
        if (rememberCheckbox.checked) {
            localStorage.setItem(STORAGE_KEY, studentIdInput.value.trim());
        } else {
            localStorage.removeItem(STORAGE_KEY);
        }
    }

    restoreStudentId();

    loginForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const studentId = studentIdInput.value.trim();
        const password = passwordInput.value.trim();
        let valid = true;

        if (!studentId) {
            toggleError(studentIdInput, '请输入学号');
            valid = false;
        } else {
            toggleError(studentIdInput, '');
        }

        if (!password) {
            toggleError(passwordInput, '请输入密码');
            valid = false;
        } else {
            toggleError(passwordInput, '');
        }

        if (!valid) {
            showMessage('请完善登录信息后再次尝试', true);
            return;
        }

        if (rememberCheckbox.checked) {
            localStorage.setItem(STORAGE_KEY, studentId);
        } else {
            localStorage.removeItem(STORAGE_KEY);
        }

        showMessage('登录信息已提交，正在为您跳转...', false);
        // 模拟登录成功后重置密码框
        passwordInput.value = '';
    });

    rememberCheckbox.addEventListener('change', () => {
        if (!rememberCheckbox.checked) {
            localStorage.removeItem(STORAGE_KEY);
        } else if (studentIdInput.value.trim()) {
            localStorage.setItem(STORAGE_KEY, studentIdInput.value.trim());
        }
    });
})();
