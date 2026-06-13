(function() {
        'use strict';

        var isTouch = 'ontouchstart' in window;

        // Header scroll
        var header = document.getElementById('site-header');
        var isScrolled = false;
        var ticking = false;

        function onScroll() {
            if (!ticking) {
                window.requestAnimationFrame(function() {
                    var y = window.scrollY;
                    if (!isScrolled && y > 60) {
                        isScrolled = true;
                        header.classList.add('scrolled');
                    } else if (isScrolled && y < 5) {
                        isScrolled = false;
                        header.classList.remove('scrolled');
                    }
                    ticking = false;
                });
                ticking = true;
            }
        }
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();

        // Hamburger toggle
        var toggle = document.getElementById('nav-toggle');
        var menu = document.getElementById('mobile-menu');
        function closeMenu() {
            menu.classList.remove('open');
            toggle.classList.remove('active');
            header.classList.remove('menu-open');
            document.body.style.overflow = '';
        }
        if (toggle && menu) {
            toggle.addEventListener('click', function() {
                if (menu.classList.contains('open')) {
                    closeMenu();
                } else {
                    menu.classList.add('open');
                    toggle.classList.add('active');
                    header.classList.add('menu-open');
                    document.body.style.overflow = 'hidden';
                }
            });
            menu.querySelectorAll('a').forEach(function(link) {
                link.addEventListener('click', closeMenu);
            });
            menu.addEventListener('click', function(e) {
                if (e.target === menu) closeMenu();
            });
            window.addEventListener('resize', function() {
                if (menu.classList.contains('open')) closeMenu();
            });
        }
    })();

(function() {
    'use strict';

    // ── Fiat currencies ──
    var FIATS = [
        { symbol: 'USD', name: 'US Dollar',       sign: '$', color: '#2e7d32' },
        { symbol: 'JPY', name: 'Japanese Yen',     sign: '¥', color: '#c62828' },
        { symbol: 'PHP', name: 'Philippine Peso',  sign: '₱', color: '#1565c0' }
    ];

    // ── Crypto assets ──
    var CRYPTOS = [
        { symbol: 'BTC',  name: 'Bitcoin',   color: '#f7931a', icon: 'https://assets.coingecko.com/coins/images/1/small/bitcoin.png' },
        { symbol: 'ETH',  name: 'Ethereum',  color: '#627eea', icon: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png' },
        { symbol: 'USDT', name: 'Tether',    color: '#26a17b', icon: 'https://assets.coingecko.com/coins/images/325/small/Tether.png' },
        { symbol: 'BNB',  name: 'BNB',       color: '#f0b90b', icon: 'https://assets.coingecko.com/coins/images/825/small/bnb-icon2_2x.png' }
    ];

    // ── Placeholder prices (1 unit in USD) ──
    var CRYPTO_USD = { BTC: 84500, ETH: 1880, USDT: 1, BNB: 610 };

    // ── Fiat to USD rates ──
    var FIAT_TO_USD = { USD: 1, JPY: 0.00667, PHP: 0.0176 };

    // ── State ──
    var currentFiat = FIATS[0];
    var currentCrypto = CRYPTOS[0];

    // ── DOM refs ──
    var fiatSelectBtn   = document.getElementById('fiatSelectBtn');
    var fiatIcon        = document.getElementById('fiatIcon');
    var fiatNameEl      = document.getElementById('fiatName');
    var fiatAmountInput = document.getElementById('fiatAmount');
    var fiatSub         = document.getElementById('fiatSub');
    var fiatDropdown    = document.getElementById('fiatDropdown');

    var cryptoSelectBtn = document.getElementById('cryptoSelectBtn');
    var cryptoIcon      = document.getElementById('cryptoIcon');
    var cryptoNameEl    = document.getElementById('cryptoName');
    var cryptoAmountEl  = document.getElementById('cryptoAmount');
    var cryptoSub       = document.getElementById('cryptoSub');
    var cryptoDropdown  = document.getElementById('cryptoDropdown');

    var convRateEl      = document.getElementById('convRate');

    // ── Helpers ──
    function fmtNum(n, dec) {
        var num = parseFloat(n);
        if (isNaN(num)) return '0';
        if (dec !== undefined) return num.toFixed(dec);
        if (num >= 1000) return num.toLocaleString('en-US', { maximumFractionDigits: 2 });
        if (num >= 1) return num.toFixed(4);
        return num.toFixed(8);
    }

    // ── Update UI ──
    function updateFiatUI() {
        fiatIcon.style.background = currentFiat.color;
        fiatIcon.textContent = currentFiat.sign;
        fiatNameEl.textContent = currentFiat.symbol;
    }

    function updateCryptoUI() {
        cryptoIcon.style.background = currentCrypto.color;
        cryptoIcon.innerHTML = '<img src="' + currentCrypto.icon + '" alt="' + currentCrypto.symbol + '">';
        cryptoNameEl.textContent = currentCrypto.symbol;
    }

    function recalculate() {
        var val = parseFloat(fiatAmountInput.value);
        var cryptoPrice = CRYPTO_USD[currentCrypto.symbol] || 1;
        var fiatRate = FIAT_TO_USD[currentFiat.symbol] || 1;

        // Rate: 1 fiat unit → crypto
        var oneUnitInUsd = fiatRate;
        var ratePerUnit = oneUnitInUsd / cryptoPrice;

        // Show rate
        convRateEl.innerHTML = '1 ' + currentFiat.symbol + ' = <strong>' + fmtNum(ratePerUnit) + ' ' + currentCrypto.symbol + '</strong>';

        if (isNaN(val) || val <= 0) {
            cryptoAmountEl.value = '';
            fiatSub.textContent = '';
            cryptoSub.textContent = '';
            return;
        }

        var usdValue = val * fiatRate;
        var cryptoValue = usdValue / cryptoPrice;

        cryptoAmountEl.value = fmtNum(cryptoValue);
        fiatSub.textContent = '≈ $' + fmtNum(usdValue, 2) + ' USD';
        cryptoSub.textContent = '≈ $' + fmtNum(cryptoValue * cryptoPrice, 2) + ' USD';
    }

    // ── Dropdown rendering ──
    function renderFiatDropdown() {
        var html = '';
        FIATS.forEach(function(f) {
            var cls = f.symbol === currentFiat.symbol ? ' active' : '';
            html += '<div class="conv-dropdown-item' + cls + '" data-symbol="' + f.symbol + '">'
                  + '<span class="conv-dropdown-item-icon" style="background:' + f.color + '">' + f.sign + '</span>'
                  + '<span class="conv-dropdown-item-name">' + f.symbol + '</span>'
                  + '<span class="conv-dropdown-item-sub">' + f.name + '</span>'
                  + '</div>';
        });
        fiatDropdown.innerHTML = html;
    }

    function renderCryptoDropdown() {
        var html = '';
        CRYPTOS.forEach(function(c) {
            var cls = c.symbol === currentCrypto.symbol ? ' active' : '';
            html += '<div class="conv-dropdown-item' + cls + '" data-symbol="' + c.symbol + '">'
                  + '<span class="conv-dropdown-item-icon" style="background:' + c.color + '"><img src="' + c.icon + '" alt="' + c.symbol + '"></span>'
                  + '<span class="conv-dropdown-item-name">' + c.symbol + '</span>'
                  + '<span class="conv-dropdown-item-sub">' + c.name + '</span>'
                  + '</div>';
        });
        cryptoDropdown.innerHTML = html;
    }

    function closeAllDropdowns() {
        fiatDropdown.classList.remove('open');
        cryptoDropdown.classList.remove('open');
    }

    // ── Fiat dropdown ──
    fiatSelectBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        var isOpen = fiatDropdown.classList.contains('open');
        closeAllDropdowns();
        if (!isOpen) {
            renderFiatDropdown();
            fiatDropdown.classList.add('open');
        }
    });

    fiatDropdown.addEventListener('click', function(e) {
        e.stopPropagation();
        var item = e.target.closest('.conv-dropdown-item');
        if (!item) return;
        var sym = item.getAttribute('data-symbol');
        var fiat = FIATS.find(function(f) { return f.symbol === sym; });
        if (fiat) {
            currentFiat = fiat;
            updateFiatUI();
            recalculate();
        }
        closeAllDropdowns();
    });

    // ── Crypto dropdown ──
    cryptoSelectBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        var isOpen = cryptoDropdown.classList.contains('open');
        closeAllDropdowns();
        if (!isOpen) {
            renderCryptoDropdown();
            cryptoDropdown.classList.add('open');
        }
    });

    cryptoDropdown.addEventListener('click', function(e) {
        e.stopPropagation();
        var item = e.target.closest('.conv-dropdown-item');
        if (!item) return;
        var sym = item.getAttribute('data-symbol');
        var crypto = CRYPTOS.find(function(c) { return c.symbol === sym; });
        if (crypto) {
            currentCrypto = crypto;
            updateCryptoUI();
            recalculate();
        }
        closeAllDropdowns();
    });

    // ── Close dropdowns on outside click ──
    document.addEventListener('click', function() { closeAllDropdowns(); });

    // ── Amount input ──
    var timer = null;
    fiatAmountInput.addEventListener('input', function() {
        var v = fiatAmountInput.value.replace(/[^0-9.]/g, '');
        var parts = v.split('.');
        if (parts.length > 2) v = parts[0] + '.' + parts.slice(1).join('');
        fiatAmountInput.value = v;
        if (timer) cancelAnimationFrame(timer);
        timer = requestAnimationFrame(recalculate);
    });

    // ── Click field to focus input ──
    document.getElementById('fiatField').addEventListener('click', function(e) {
        if (!e.target.closest('.conv-select-wrap')) fiatAmountInput.focus();
    });

    // ── Initialize ──
    updateFiatUI();
    updateCryptoUI();
    recalculate();

})();

(function() {
    'use strict';
    var cards = document.querySelectorAll('#featuresTrack .feature-card');
    var dots = document.querySelectorAll('#featuresDots .features-dot');
    var n = cards.length;
    var current = 1;
    var autoInterval = null;
    var DELAY = 2100;

    function setPositions() {
        for (var i = 0; i < n; i++) {
            var diff = i - current;
            if (diff > n / 2) diff -= n;
            if (diff < -n / 2) diff += n;
            var pos;
            if (diff === 0) pos = 'center';
            else if (diff === -1) pos = 'left';
            else if (diff === 1) pos = 'right';
            else if (diff === -2) pos = 'far-left';
            else if (diff === 2) pos = 'far-right';
            else pos = 'hidden';
            cards[i].setAttribute('data-pos', pos);
        }
        for (var d = 0; d < dots.length; d++) {
            dots[d].classList.toggle('active', d === current);
        }
    }

    function goTo(index) {
        current = ((index % n) + n) % n;
        setPositions();
    }

    function next() { goTo(current + 1); }
    function startAuto() { stopAuto(); autoInterval = setInterval(next, DELAY); }
    function stopAuto() { if (autoInterval) { clearInterval(autoInterval); autoInterval = null; } }

    for (var i = 0; i < dots.length; i++) {
        (function(idx) {
            dots[idx].addEventListener('click', function() { goTo(idx); startAuto(); });
        })(i);
    }

    var arrowLeft = document.getElementById('featuresArrowLeft');
    var arrowRight = document.getElementById('featuresArrowRight');

    for (var c = 0; c < cards.length; c++) {
        (function(idx) {
            cards[idx].addEventListener('click', function(e) {
                var pos = cards[idx].getAttribute('data-pos');
                if (pos === 'left') { e.preventDefault(); goTo(current - 1); startAuto(); }
                else if (pos === 'right') { e.preventDefault(); goTo(current + 1); startAuto(); }
            });
            cards[idx].addEventListener('mouseenter', function() {
                var pos = cards[idx].getAttribute('data-pos');
                if (pos === 'left') arrowLeft.classList.add('glow');
                else if (pos === 'right') arrowRight.classList.add('glow');
            });
            cards[idx].addEventListener('mouseleave', function() {
                arrowLeft.classList.remove('glow');
                arrowRight.classList.remove('glow');
            });
        })(c);
    }

    arrowLeft.addEventListener('click', function() { goTo(current - 1); startAuto(); });
    arrowRight.addEventListener('click', function() { goTo(current + 1); startAuto(); });

    var section = document.getElementById('featuresTrack');
    section.addEventListener('mouseenter', stopAuto);
    section.addEventListener('mouseleave', startAuto);

    var touchStartX = 0;
    section.addEventListener('touchstart', function(e) { touchStartX = e.touches[0].clientX; stopAuto(); }, { passive: true });
    section.addEventListener('touchend', function(e) {
        var dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 50) { if (dx < 0) next(); else goTo(current - 1); }
        startAuto();
    }, { passive: true });

    setPositions();
    startAuto();
})();

(function() {
    'use strict';
    var tabs = document.querySelectorAll('.faq-tab');
    var panels = document.querySelectorAll('.faq-panel');
    for (var i = 0; i < tabs.length; i++) {
        (function(idx) {
            tabs[idx].addEventListener('click', function() {
                var target = tabs[idx].getAttribute('data-tab');
                for (var t = 0; t < tabs.length; t++) tabs[t].classList.remove('active');
                for (var p = 0; p < panels.length; p++) panels[p].classList.remove('active');
                tabs[idx].classList.add('active');
                var panel = document.querySelector('.faq-panel[data-panel="' + target + '"]');
                if (panel) panel.classList.add('active');
            });
        })(i);
    }
    var triggers = document.querySelectorAll('.faq-trigger');
    for (var j = 0; j < triggers.length; j++) {
        triggers[j].addEventListener('click', function() {
            var item = this.closest('.faq-item');
            var isOpen = item.classList.contains('open');
            var siblings = item.parentElement.querySelectorAll('.faq-item');
            for (var s = 0; s < siblings.length; s++) {
                siblings[s].classList.remove('open');
                siblings[s].querySelector('.faq-trigger').setAttribute('aria-expanded', 'false');
            }
            if (!isOpen) {
                item.classList.add('open');
                this.setAttribute('aria-expanded', 'true');
            }
        });
    }
})();

