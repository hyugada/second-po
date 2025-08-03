/**
 * フォーム処理用JavaScript
 * バリデーション、送信処理、ユーザビリティ改善
 */

document.addEventListener('DOMContentLoaded', function() {
    const contactForm = document.getElementById('contactForm');
    if (!contactForm) return;

    // ===================
    // フォーム要素の取得
    // ===================
    const formElements = {
        company: contactForm.querySelector('#company'),
        name: contactForm.querySelector('#name'),
        email: contactForm.querySelector('#email'),
        phone: contactForm.querySelector('#phone'),
        service: contactForm.querySelector('#service'),
        message: contactForm.querySelector('#message'),
        submitBtn: contactForm.querySelector('button[type="submit"]')
    };

    // ===================
    // バリデーションルール
    // ===================
    const validationRules = {
        company: {
            required: true,
            minLength: 2,
            maxLength: 100,
            message: '会社名は2文字以上100文字以下で入力してください'
        },
        name: {
            required: true,
            minLength: 2,
            maxLength: 50,
            pattern: /^[ぁ-んァ-ヶー一-龠a-zA-Z\s]+$/,
            message: 'お名前は2文字以上50文字以下で入力してください'
        },
        email: {
            required: true,
            pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            message: '正しいメールアドレスを入力してください'
        },
        phone: {
            required: false,
            pattern: /^[\d\-\(\)\s]+$/,
            message: '正しい電話番号を入力してください'
        },
        message: {
            required: true,
            minLength: 10,
            maxLength: 1000,
            message: 'お問い合わせ内容は10文字以上1000文字以下で入力してください'
        }
    };

    // ===================
    // リアルタイムバリデーション
    // ===================
    function validateField(field, value, rules) {
        const errors = [];

        if (rules.required && (!value || value.trim() === '')) {
            errors.push('この項目は必須です');
        }

        if (value && rules.minLength && value.length < rules.minLength) {
            errors.push(`${rules.minLength}文字以上で入力してください`);
        }

        if (value && rules.maxLength && value.length > rules.maxLength) {
            errors.push(`${rules.maxLength}文字以下で入力してください`);
        }

        if (value && rules.pattern && !rules.pattern.test(value)) {
            errors.push(rules.message || '入力形式が正しくありません');
        }

        return errors;
    }

    function showFieldError(field, errors) {
        // 既存のエラーメッセージを削除
        const existingError = field.parentNode.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }

        // フィールドのスタイルを更新
        if (errors.length > 0) {
            field.classList.add('error');
            
            // エラーメッセージを追加
            const errorDiv = document.createElement('div');
            errorDiv.className = 'error-message';
            errorDiv.textContent = errors[0]; // 最初のエラーのみ表示
            errorDiv.style.cssText = `
                color: #e74c3c;
                font-size: 0.9rem;
                margin-top: 5px;
                display: block;
            `;
            field.parentNode.appendChild(errorDiv);
        } else {
            field.classList.remove('error');
        }
    }

    // 各フィールドにリアルタイムバリデーションを設定
    Object.keys(validationRules).forEach(fieldName => {
        const field = formElements[fieldName];
        const rules = validationRules[fieldName];

        if (field) {
            // フォーカスアウト時のバリデーション
            field.addEventListener('blur', () => {
                const errors = validateField(field, field.value, rules);
                showFieldError(field, errors);
                updateSubmitButton();
            });

            // 入力時のバリデーション（デバウンス）
            field.addEventListener('input', debounce(() => {
                const errors = validateField(field, field.value, rules);
                showFieldError(field, errors);
                updateSubmitButton();
            }, 300));
        }
    });

    // ===================
    // 送信ボタンの状態管理
    // ===================
    function updateSubmitButton() {
        const isValid = validateForm();
        const submitBtn = formElements.submitBtn;
        
        if (isValid) {
            submitBtn.disabled = false;
            submitBtn.classList.remove('disabled');
            submitBtn.textContent = '送信する';
        } else {
            submitBtn.disabled = true;
            submitBtn.classList.add('disabled');
            submitBtn.textContent = '送信する';
        }
    }

    function validateForm() {
        let isValid = true;

        Object.keys(validationRules).forEach(fieldName => {
            const field = formElements[fieldName];
            const rules = validationRules[fieldName];

            if (field) {
                const errors = validateField(field, field.value, rules);
                if (errors.length > 0) {
                    isValid = false;
                }
            }
        });

        return isValid;
    }

    // ===================
    // フォーム送信処理
    // ===================
    contactForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        // 最終バリデーション
        if (!validateForm()) {
            showNotification('入力内容を確認してください', 'error');
            return;
        }

        const submitBtn = formElements.submitBtn;
        const originalText = submitBtn.textContent;

        try {
            // 送信中の状態
            submitBtn.disabled = true;
            submitBtn.textContent = '送信中...';
            submitBtn.classList.add('loading');

            // フォームデータの収集
            const formData = new FormData(contactForm);
            const data = Object.fromEntries(formData);

            // ここで実際の送信処理を行う
            // 例: await sendFormData(data);
            
            // デモ用の遅延
            await new Promise(resolve => setTimeout(resolve, 2000));

            // 成功時の処理
            showNotification('お問い合わせありがとうございます。2営業日以内にご連絡いたします。', 'success');
            contactForm.reset();
            
            // Google Analytics イベント送信（設定されている場合）
            if (typeof gtag !== 'undefined') {
                gtag('event', 'form_submit', {
                    event_category: 'contact',
                    event_label: 'contact_form'
                });
            }

        } catch (error) {
            console.error('Form submission error:', error);
            showNotification('送信に失敗しました。しばらくしてから再度お試しください。', 'error');
        } finally {
            // 送信完了後の状態復元
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
            submitBtn.classList.remove('loading');
            updateSubmitButton();
        }
    });

    // ===================
    // 通知システム
    // ===================
    function showNotification(message, type = 'info') {
        // 既存の通知を削除
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => notification.remove());

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // スタイル設定
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 10000;
            max-width: 400px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            transform: translateX(100%);
            transition: transform 0.3s ease-in-out;
        `;

        // タイプ別の色設定
        const colors = {
            success: '#27ae60',
            error: '#e74c3c',
            warning: '#f39c12',
            info: '#3498db'
        };
        notification.style.backgroundColor = colors[type] || colors.info;

        document.body.appendChild(notification);

        // アニメーション
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        // 自動削除
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => notification.remove(), 300);
        }, 5000);

        // クリックで削除
        notification.addEventListener('click', () => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => notification.remove(), 300);
        });
    }

    // ===================
    // フォーム機能強化
    // ===================

    // 自動保存機能（セッションストレージ）
    function saveFormData() {
        const formData = {};
        Object.keys(formElements).forEach(key => {
            const element = formElements[key];
            if (element && element.type !== 'submit') {
                formData[key] = element.value;
            }
        });
        sessionStorage.setItem('contactFormData', JSON.stringify(formData));
    }

    function loadFormData() {
        const savedData = sessionStorage.getItem('contactFormData');
        if (savedData) {
            try {
                const formData = JSON.parse(savedData);
                Object.keys(formData).forEach(key => {
                    const element = formElements[key];
                    if (element && formData[key]) {
                        element.value = formData[key];
                    }
                });
            } catch (error) {
                console.error('Failed to load form data:', error);
            }
        }
    }

    // フォーム送信成功時にセッションストレージをクリア
    function clearFormData() {
        sessionStorage.removeItem('contactFormData');
    }

    // 自動保存の設定
    Object.keys(formElements).forEach(key => {
        const element = formElements[key];
        if (element && element.type !== 'submit') {
            element.addEventListener('input', debounce(saveFormData, 1000));
        }
    });

    // ページ読み込み時にデータを復元
    loadFormData();

    // 文字数カウンター
    const messageField = formElements.message;
    if (messageField) {
        const maxLength = validationRules.message.maxLength;
        const counter = document.createElement('div');
        counter.className = 'char-counter';
        counter.style.cssText = `
            text-align: right;
            font-size: 0.9rem;
            color: #666;
            margin-top: 5px;
        `;
        messageField.parentNode.appendChild(counter);

        function updateCounter() {
            const currentLength = messageField.value.length;
            counter.textContent = `${currentLength}/${maxLength}`;
            
            if (currentLength > maxLength * 0.9) {
                counter.style.color = '#e74c3c';
            } else if (currentLength > maxLength * 0.7) {
                counter.style.color = '#f39c12';
            } else {
                counter.style.color = '#666';
            }
        }

        messageField.addEventListener('input', updateCounter);
        updateCounter();
    }

    // プレースホルダーの改善
    Object.keys(formElements).forEach(key => {
        const element = formElements[key];
        if (element && element.type !== 'submit') {
            const originalPlaceholder = element.placeholder;
            
            element.addEventListener('focus', () => {
                element.classList.add('focused');
            });
            
            element.addEventListener('blur', () => {
                if (!element.value) {
                    element.classList.remove('focused');
                }
            });
        }
    });

    // 初期化時のボタン状態更新
    updateSubmitButton();
});

// ===================
// 外部連携用の関数（FormspreeやNetlifyなど）
// ===================

/**
 * Formspreeへの送信
 * @param {Object} data - フォームデータ
 * @param {string} formspreeId - FormspreeのフォームID
 */
async function sendToFormspree(data, formspreeId) {
    const response = await fetch(`https://formspree.io/f/${formspreeId}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
    });
    
    if (!response.ok) {
        throw new Error('送信に失敗しました');
    }
    
    return response.json();
}

/**
 * Netlify Formsへの送信
 * @param {Object} data - フォームデータ
 */
async function sendToNetlify(data) {
    const formData = new FormData();
    formData.append('form-name', 'contact');
    
    Object.keys(data).forEach(key => {
        formData.append(key, data[key]);
    });
    
    const response = await fetch('/', {
        method: 'POST',
        body: formData
    });
    
    if (!response.ok) {
        throw new Error('送信に失敗しました');
    }
    
    return response;
}

// デバウンス関数（main.jsと重複する場合は削除）
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}