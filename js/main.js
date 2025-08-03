/**
 * メインJavaScript
 * スムーススクロール、アニメーション、ヘッダー効果などを管理
 */

document.addEventListener('DOMContentLoaded', function() {
    // ===================
    // スムーススクロール
    // ===================
    const smoothScrollLinks = document.querySelectorAll('a[href^="#"]');
    
    smoothScrollLinks.forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                const headerHeight = document.querySelector('header').offsetHeight;
                const targetPosition = targetElement.offsetTop - headerHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
                
                // フォーカス管理
                targetElement.focus({ preventScroll: true });
            }
        });
    });

    // ===================
    // ヘッダーのスクロール効果
    // ===================
    const header = document.querySelector('header');
    let lastScrollY = window.scrollY;
    let ticking = false;
    
    function updateHeaderOnScroll() {
        const scrollY = window.scrollY;
        
        // ヘッダーの背景変更
        if (scrollY > 100) {
            header.style.background = 'rgba(30, 60, 114, 0.95)';
            header.style.backdropFilter = 'blur(10px)';
            header.style.borderBottom = '1px solid rgba(255, 255, 255, 0.1)';
        } else {
            header.style.background = 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)';
            header.style.backdropFilter = 'none';
            header.style.borderBottom = 'none';
        }
        
        // ヘッダーの表示/非表示（スマホ時）
        if (window.innerWidth <= 768) {
            if (scrollY > lastScrollY && scrollY > 200) {
                // 下にスクロール時は非表示
                header.style.transform = 'translateY(-100%)';
            } else {
                // 上にスクロール時は表示
                header.style.transform = 'translateY(0)';
            }
        } else {
            header.style.transform = 'translateY(0)';
        }
        
        lastScrollY = scrollY;
        ticking = false;
    }
    
    function requestTick() {
        if (!ticking) {
            requestAnimationFrame(updateHeaderOnScroll);
            ticking = true;
        }
    }
    
    window.addEventListener('scroll', requestTick);

    // ===================
    // スクロールアニメーション（Intersection Observer）
    // ===================
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in-up');
                
                // 数字のカウントアニメーション
                if (entry.target.classList.contains('stat-item')) {
                    animateNumber(entry.target);
                }
                
                // 一度表示されたら監視を停止（パフォーマンス向上）
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // アニメーション対象要素の監視
    const animationTargets = document.querySelectorAll(
        '.feature-card, .service-item, .stat-item, .contact-form'
    );
    
    animationTargets.forEach(el => {
        observer.observe(el);
    });

    // ===================
    // 数字カウントアニメーション
    // ===================
    function animateNumber(element) {
        const numberElement = element.querySelector('.stat-number');
        if (!numberElement) return;
        
        const targetText = numberElement.textContent;
        const isPercentage = targetText.includes('%');
        const hasPlus = targetText.includes('+');
        
        // 数字のみを抽出
        const targetNumber = parseFloat(targetText.replace(/[^\d.]/g, ''));
        
        if (isNaN(targetNumber)) return;
        
        const duration = 2000; // 2秒
        const steps = 60;
        const increment = targetNumber / steps;
        let current = 0;
        let step = 0;
        
        const timer = setInterval(() => {
            current += increment;
            step++;
            
            if (step >= steps) {
                current = targetNumber;
                clearInterval(timer);
            }
            
            let displayValue = Math.floor(current);
            
            // 小数点がある場合の処理
            if (targetText.includes('.')) {
                displayValue = current.toFixed(2);
            }
            
            // 表示形式の調整
            let displayText = displayValue.toString();
            if (hasPlus) displayText += '+';
            if (isPercentage) displayText += '%';
            
            numberElement.textContent = displayText;
        }, duration / steps);
    }

    // ===================
    // パララックス効果（デスクトップのみ）
    // ===================
    function initParallax() {
        if (window.innerWidth > 768) {
            const hero = document.querySelector('.hero');
            
            window.addEventListener('scroll', () => {
                const scrolled = window.pageYOffset;
                const rate = scrolled * -0.5;
                
                if (hero) {
                    hero.style.transform = `translateY(${rate}px)`;
                }
            });
        }
    }
    
    // 初期化とリサイズ時の再初期化
    initParallax();
    window.addEventListener('resize', debounce(initParallax, 250));

    // ===================
    // モバイルメニュー（必要に応じて追加）
    // ===================
    function initMobileMenu() {
        const nav = document.querySelector('nav');
        const navUl = nav.querySelector('ul');
        
        // モバイルメニューボタンを動的に追加
        if (window.innerWidth <= 768 && !nav.querySelector('.mobile-menu-btn')) {
            const mobileMenuBtn = document.createElement('button');
            mobileMenuBtn.className = 'mobile-menu-btn';
            mobileMenuBtn.innerHTML = '☰';
            mobileMenuBtn.setAttribute('aria-label', 'メニューを開く');
            
            nav.insertBefore(mobileMenuBtn, navUl);
            
            // メニューの表示/非表示
            mobileMenuBtn.addEventListener('click', () => {
                navUl.classList.toggle('mobile-menu-open');
                mobileMenuBtn.innerHTML = navUl.classList.contains('mobile-menu-open') ? '✕' : '☰';
                mobileMenuBtn.setAttribute('aria-label', 
                    navUl.classList.contains('mobile-menu-open') ? 'メニューを閉じる' : 'メニューを開く'
                );
            });
            
            // メニュー項目クリック時にメニューを閉じる
            navUl.querySelectorAll('a').forEach(link => {
                link.addEventListener('click', () => {
                    navUl.classList.remove('mobile-menu-open');
                    mobileMenuBtn.innerHTML = '☰';
                    mobileMenuBtn.setAttribute('aria-label', 'メニューを開く');
                });
            });
        }
    }
    
    initMobileMenu();
    window.addEventListener('resize', debounce(initMobileMenu, 250));

    // ===================
    // スクロール位置の記憶
    // ===================
    window.addEventListener('beforeunload', () => {
        sessionStorage.setItem('scrollPosition', window.scrollY.toString());
    });
    
    // ページ読み込み時にスクロール位置を復元
    const savedScrollPosition = sessionStorage.getItem('scrollPosition');
    if (savedScrollPosition) {
        window.scrollTo(0, parseInt(savedScrollPosition));
        sessionStorage.removeItem('scrollPosition');
    }

    // ===================
    // パフォーマンス最適化
    // ===================
    
    // 画像の遅延読み込み
    function initLazyLoading() {
        const images = document.querySelectorAll('img[data-src]');
        
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        images.forEach(img => {
            imageObserver.observe(img);
        });
    }
    
    initLazyLoading();

    // ===================
    // キーボードナビゲーション改善
    // ===================
    function initKeyboardNavigation() {
        // Tab キーでのフォーカス表示改善
        let usingKeyboard = false;
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                usingKeyboard = true;
                document.body.classList.add('using-keyboard');
            }
        });
        
        document.addEventListener('mousedown', () => {
            usingKeyboard = false;
            document.body.classList.remove('using-keyboard');
        });
        
        // スキップリンクの追加
        const skipLink = document.createElement('a');
        skipLink.href = '#main-content';
        skipLink.textContent = 'メインコンテンツにスキップ';
        skipLink.className = 'skip-link';
        skipLink.style.cssText = `
            position: absolute;
            top: -40px;
            left: 6px;
            background: #000;
            color: #fff;
            padding: 8px;
            text-decoration: none;
            z-index: 1001;
            border-radius: 4px;
            transition: top 0.3s;
        `;
        
        skipLink.addEventListener('focus', () => {
            skipLink.style.top = '6px';
        });
        
        skipLink.addEventListener('blur', () => {
            skipLink.style.top = '-40px';
        });
        
        document.body.insertBefore(skipLink, document.body.firstChild);
        
        // メインコンテンツにIDを追加
        const mainContent = document.querySelector('.hero') || document.querySelector('main');
        if (mainContent && !mainContent.id) {
            mainContent.id = 'main-content';
        }
    }
    
    initKeyboardNavigation();

    // ===================
    // エラーハンドリング
    // ===================
    window.addEventListener('error', (e) => {
        console.error('JavaScript Error:', e.error);
        // 本番環境では適切なエラー報告サービスに送信
    });
    
    // Promise のエラーハンドリング
    window.addEventListener('unhandledrejection', (e) => {
        console.error('Unhandled Promise Rejection:', e.reason);
        e.preventDefault();
    });

    // ===================
    // パフォーマンス監視
    // ===================
    function monitorPerformance() {
        if ('performance' in window) {
            window.addEventListener('load', () => {
                setTimeout(() => {
                    const perfData = performance.getEntriesByType('navigation')[0];
                    console.log('Page Load Time:', perfData.loadEventEnd - perfData.loadEventStart, 'ms');
                    
                    // Web Vitals の監視（実際の実装では専用ライブラリを使用推奨）
                    if ('PerformanceObserver' in window) {
                        const observer = new PerformanceObserver((list) => {
                            list.getEntries().forEach((entry) => {
                                if (entry.entryType === 'largest-contentful-paint') {
                                    console.log('LCP:', entry.startTime);
                                }
                            });
                        });
                        
                        observer.observe({ type: 'largest-contentful-paint', buffered: true });
                    }
                }, 0);
            });
        }
    }
    
    monitorPerformance();
});

// ===================
// ユーティリティ関数
// ===================

/**
 * デバウンス関数
 * @param {Function} func - 実行する関数
 * @param {number} wait - 待機時間（ミリ秒）
 * @param {boolean} immediate - 即座に実行するか
 * @returns {Function} デバウンスされた関数
 */
function debounce(func, wait, immediate) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            timeout = null;
            if (!immediate) func.apply(this, args);
        };
        const callNow = immediate && !timeout;
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
        if (callNow) func.apply(this, args);
    };
}

/**
 * スロットル関数
 * @param {Function} func - 実行する関数
 * @param {number} limit - 制限時間（ミリ秒）
 * @returns {Function} スロットルされた関数
 */
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

/**
 * 要素が画面内に表示されているかチェック
 * @param {Element} element - チェックする要素
 * @returns {boolean} 表示されているかどうか
 */
function isElementInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}

/**
 * CSS変数の値を取得
 * @param {string} variable - CSS変数名（--を含む）
 * @returns {string} CSS変数の値
 */
function getCSSVariable(variable) {
    return getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
}

/**
 * CSS変数の値を設定
 * @param {string} variable - CSS変数名（--を含む）
 * @param {string} value - 設定する値
 */
function setCSSVariable(variable, value) {
    document.documentElement.style.setProperty(variable, value);
}

/**
 * デバイス情報の取得
 * @returns {Object} デバイス情報
 */
function getDeviceInfo() {
    return {
        isMobile: window.innerWidth <= 768,
        isTablet: window.innerWidth > 768 && window.innerWidth <= 1024,
        isDesktop: window.innerWidth > 1024,
        hasTouch: 'ontouchstart' in window,
        userAgent: navigator.userAgent,
        viewport: {
            width: window.innerWidth,
            height: window.innerHeight
        }
    };
}

// グローバルに公開（必要に応じて）
window.utils = {
    debounce,
    throttle,
    isElementInViewport,
    getCSSVariable,
    setCSSVariable,
    getDeviceInfo
};