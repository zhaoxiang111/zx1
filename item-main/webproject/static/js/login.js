/**
 * 登录页面验证脚本
 * 实现表单验证、错误提示和交互功能
 */

// 等待DOM加载完成
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('login-form');
    
    // 获取表单元素
    const studentIdInput = document.getElementById('student-id');
    const phoneInput = document.getElementById('phone');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirm-password');
    const verifyCodeInput = document.getElementById('verify-code');
    const codeBtn = document.querySelector('.code-btn');
    
    // 获取错误提示元素
    const studentIdError = document.getElementById('student-id-error');
    const phoneError = document.getElementById('phone-error');
    const passwordError = document.getElementById('password-error');
    const confirmPasswordError = document.getElementById('confirm-password-error');
    const verifyCodeError = document.getElementById('verify-code-error');
    
    /**
     * 清除错误提示函数
     * @param {HTMLElement} element 错误提示元素
     */
    function clearError(element) {
        element.textContent = '';
        element.classList.remove('active');
        // 移除输入框的错误类
        const inputId = element.id.replace('-error', '');
        const inputElement = document.getElementById(inputId);
        if (inputElement) {
            inputElement.classList.remove('error');
        }
    }
    
    /**
     * 显示错误提示函数
     * @param {HTMLElement} element 错误提示元素
     * @param {string} message 错误信息
     */
    function showError(element, message) {
        element.textContent = message;
        element.classList.add('active');
        // 为输入框添加错误类
        const inputId = element.id.replace('-error', '');
        const inputElement = document.getElementById(inputId);
        if (inputElement) {
            inputElement.classList.add('error');
        }
    }
    
    // 初始化所有验证事件
    initStudentIdValidation();
    initPhoneValidation();
    initPasswordValidation();
    initConfirmPasswordValidation();
    initVerifyCodeValidation();
    initCodeButton();
    initFormSubmission();
    
    /**
     * 初始化学工号验证
     */
    function initStudentIdValidation() {
        studentIdInput.addEventListener('blur', function() {
            clearError(studentIdError);
            const value = this.value.trim();
            
            if (!value) {
                showError(studentIdError, '学工号不能为空');
            } else if (!/^\d{8,12}$/.test(value)) {
                showError(studentIdError, '学工号应为8-12位数字');
            }
        });
        
        studentIdInput.addEventListener('input', function() {
            clearError(studentIdError);
        });
    }
    
    /**
     * 初始化手机号验证
     */
    function initPhoneValidation() {
        phoneInput.addEventListener('blur', function() {
            clearError(phoneError);
            const value = this.value.trim();
            
            if (!value) {
                showError(phoneError, '手机号不能为空');
            } else if (!/^1[3-9]\d{9}$/.test(value)) {
                showError(phoneError, '请输入正确的手机号格式');
            }
        });
        
        phoneInput.addEventListener('input', function() {
            clearError(phoneError);
        });
    }
    
    /**
     * 初始化密码验证
     */
    function initPasswordValidation() {
        passwordInput.addEventListener('blur', function() {
            clearError(passwordError);
            const value = this.value;
            
            if (!value) {
                showError(passwordError, '密码不能为空');
            } else if (value.length < 6) {
                showError(passwordError, '密码长度不能少于6位');
            }
        });
        
        passwordInput.addEventListener('input', function() {
            clearError(passwordError);
            // 如果确认密码已填写，需要重新验证
            if (confirmPasswordInput.value) {
                confirmPasswordInput.dispatchEvent(new Event('blur'));
            }
        });
    }
    
    /**
     * 初始化确认密码验证
     */
    function initConfirmPasswordValidation() {
        confirmPasswordInput.addEventListener('blur', function() {
            clearError(confirmPasswordError);
            const value = this.value;
            
            if (!value) {
                showError(confirmPasswordError, '请确认密码');
            } else if (value !== passwordInput.value) {
                showError(confirmPasswordError, '两次输入的密码不一致');
            }
        });
        
        confirmPasswordInput.addEventListener('input', function() {
            clearError(confirmPasswordError);
        });
    }
    
    /**
     * 初始化验证码验证
     */
    function initVerifyCodeValidation() {
        verifyCodeInput.addEventListener('blur', function() {
            clearError(verifyCodeError);
            const value = this.value.trim();
            
            if (!value) {
                showError(verifyCodeError, '验证码不能为空');
            } else if (!/^\d{6}$/.test(value)) {
                showError(verifyCodeError, '验证码应为6位数字');
            }
        });
        
        verifyCodeInput.addEventListener('input', function() {
            clearError(verifyCodeError);
        });
    }
    
    /**
     * 初始化验证码按钮功能
     */
    function initCodeButton() {
        codeBtn.addEventListener('click', function() {
            // 先验证手机号
            phoneInput.dispatchEvent(new Event('blur'));
            
            if (!phoneError.classList.contains('active') && phoneInput.value.trim()) {
                // 倒计时功能
                let countdown = 60;
                codeBtn.disabled = true;
                codeBtn.textContent = `${countdown}秒后重发`;
                
                const timer = setInterval(() => {
                    countdown--;
                    codeBtn.textContent = `${countdown}秒后重发`;
                    
                    if (countdown <= 0) {
                        clearInterval(timer);
                        codeBtn.disabled = false;
                        codeBtn.textContent = '获取验证码';
                    }
                }, 1000);
                
                console.log('发送验证码到:', phoneInput.value.trim());
            }
        });
    }
    
    /**
     * 初始化表单提交功能
     */
    function initFormSubmission() {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // 触发所有输入框的验证
            studentIdInput.dispatchEvent(new Event('blur'));
            phoneInput.dispatchEvent(new Event('blur'));
            passwordInput.dispatchEvent(new Event('blur'));
            confirmPasswordInput.dispatchEvent(new Event('blur'));
            verifyCodeInput.dispatchEvent(new Event('blur'));
            
            // 检查是否有错误
            const hasError = Array.from(document.querySelectorAll('.error-message')).some(el => el.classList.contains('active'));
            
            if (!hasError) {
                // 验证通过，提交表单
                console.log('表单验证通过，准备提交');
                alert('登录成功！');
                // 实际应用中可以取消注释下面的代码来提交表单
                // this.submit();
            }
        });
    }
});