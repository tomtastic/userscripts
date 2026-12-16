// ==UserScript==
// @name         lse.co.uk - Remove Share Chat Filtered Messages
// @namespace    http://tampermonkey.net/
// @version      0.3.6
// @description  Removes unwanted elements and LSE floating video adverts, hides LSE cookie popups, and repairs consent scroll locks
// @author       Tom Matthews
// @include      https://www.lse.co.uk/*
// @include      https://www.theguardian.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=lse.co.uk
// @downloadURL  https://raw.githubusercontent.com/tomtastic/userscripts/refs/heads/main/lse-filter.user.js
// @updateURL    https://raw.githubusercontent.com/tomtastic/userscripts/refs/heads/main/lse-filter.user.js
// @grant        none
// @run-at       document-start
// ==/UserScript==

(function() {
    'use strict';

    const isLse = location.hostname === 'www.lse.co.uk';

    // List of classes to remove from divs
    // We ditch a bunch of advertising, because we can
    const classesToRemove = [
        // Add more classes here if needed
        'ad-slot-container',
        'banner-ads',
        'dianomi_context',
        'footer__column--offer',
        'footer__disclaimer',
        'header__ad-container',
        'header__logo',
        'js-ad-slot',
        'media__flex-container',
        'message-overlay',
        'notice-bar',
        'placement-col',
        'share-chat-filtered-message',
        'social-bar',
        'sp-incontent-ad',
        'sp-main-info__delayed-upsell',
        'sp-nav-mobile-leaderboard-ad',
        'sp-nav-sponsorship-ad',
        'top-banner-ad-container',
        'news__grid',
        'link_container',
        'premium-bar'
    ];
    const H3ToRemove = [
        // Add more h here if needed
        'sp-user-info-title',
        'share-chat__title'
    ];
    const UlToRemove = [
        // Add more ul here if needed
        'sp-action-nav'
    ];
    const premiumUpsellKeys = [
        'upsell_premium_load_count',
        'upsell_premium_pending_popups'
    ];
    const idsToRemove = [
        'upsell-premium-popup'
    ];
    const videoAdSelector = '.viously-container-mobile, .viously-ui-container.viously-sticked';
    const consentContainerSelector = '[id^="sp_message_container_"]';
    const videoStyleId = 'lse-filter-video-style';
    const consentStyleId = 'lse-filter-consent-style';

    const hideLseConsent = () => {
        if (!isLse) return;

        const styleParent = document.head || document.documentElement;
        if (!styleParent || document.getElementById(consentStyleId)) return;

        // Hide Sourcepoint's outer container, including its iframe and backdrop.
        // Persistent CSS also catches dialogs inserted later, without submitting consent.
        const style = document.createElement('style');
        style.id = consentStyleId;
        style.textContent = `${consentContainerSelector} { display: none !important; }`;
        styleParent.appendChild(style);
    };

    const removeVideoAds = () => {
        if (!isLse) return;

        // Hide the LSE video placement before it paints, including a detached sticky player.
        const styleParent = document.head || document.documentElement;
        if (styleParent && !document.getElementById(videoStyleId)) {
            const style = document.createElement('style');
            style.id = videoStyleId;
            style.textContent = `${videoAdSelector} { display: none !important; }`;
            styleParent.appendChild(style);
        }
        document.querySelectorAll(videoAdSelector).forEach((element) => {
            element.querySelectorAll('video, audio').forEach((media) => media.pause());
            // Removing the iframe also stops playback inside the player.
            element.remove();
        });
    };

    const restoreLseScrolling = () => {
        const root = document.documentElement;
        if (!isLse || !root?.classList.contains('sp-message-open')) return;

        // Hiding Sourcepoint's dialog can leave its viewport/fixed-body lock.
        // Keep the lock while a real consent dialog is visible.
        const visibleConsent = [...document.querySelectorAll(consentContainerSelector)].some((element) => {
            const style = getComputedStyle(element);
            return style.display !== 'none' && style.visibility !== 'hidden' &&
                style.visibility !== 'collapse' &&
                [...element.getClientRects()].some((rect) => rect.width > 0 && rect.height > 0);
        });
        if (visibleConsent) return;

        const bodyWasFixed = document.body && getComputedStyle(document.body).position === 'fixed';
        const previousScrollY = Number.parseFloat(root.getAttribute('data-previous-scroll-y'));
        root.classList.remove('sp-message-open');
        // Sourcepoint stores the negative body offset. Do not jump if another blocker
        // has already restored the body to normal flow.
        if (bodyWasFixed && getComputedStyle(document.body).position !== 'fixed' &&
            Number.isFinite(previousScrollY)) {
            window.scrollTo(window.scrollX, Math.max(0, -previousScrollY));
        }
    };
    // Stop the delayed premium upsell before LSE's inline popup script can use its counters.
    const suppressPremiumUpsell = () => {
        try {
            premiumUpsellKeys.forEach((key) => {
                if (localStorage.getItem(key) !== '0') localStorage.setItem(key, '0');
            });
        } catch (error) {
            console.log('Could not reset LSE premium upsell counters', error);
        }
    };
    // Function to remove all div elements with the specified classes
    const removeClassFilter = () => {
        classesToRemove.forEach(className => {
            const elements = document.querySelectorAll(`div.${className}`);
            elements.forEach((element) => {
                element.remove();
                console.log(`Removed a div with class: ${className}`);
            });
        });
    };
    const removeUlFilter = () => {
        UlToRemove.forEach(className => {
            const elements = document.querySelectorAll(`ul.${className}`);
            elements.forEach((element) => {
                element.remove();
                console.log(`Removed a ul with class: ${className}`);
            });
        });
    };
    const removeH3Filter = () => {
        H3ToRemove.forEach(className => {
            const elements = document.querySelectorAll(`h3.${className}`);
            elements.forEach((element) => {
                element.remove();
                console.log(`Removed an h3 with class: ${className}`);
            });
        });
    };
    const removeIdFilter = () => {
        idsToRemove.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.remove();
                console.log(`Removed an element with id: ${id}`);
            }
        });
    };
    const filterPage = () => {
        suppressPremiumUpsell();
        removeClassFilter();
        removeH3Filter();
        removeUlFilter();
        removeIdFilter();
        removeVideoAds();
        hideLseConsent();
        restoreLseScrolling();
    };

    const observer = new MutationObserver((mutations) => {
        if (mutations.some((mutation) => mutation.type === 'childList')) {
            filterPage();
            return;
        }
        // Ignore unrelated style/class churn from charts and dark-mode extensions.
        if (mutations.some(({ target }) => target.matches(videoAdSelector))) removeVideoAds();
        if (mutations.some(({ target }) => target === document.documentElement ||
            target.matches(consentContainerSelector))) restoreLseScrolling();
    });

    // Observe the document immediately: this also works if Tampermonkey starts after DOMContentLoaded.
    const observerOptions = { childList: true, subtree: true };
    if (isLse) {
        observerOptions.attributes = true;
        observerOptions.attributeFilter = ['class', 'style', 'hidden'];
    }
    observer.observe(document, observerOptions);
    filterPage();
    document.addEventListener('DOMContentLoaded', filterPage, { once: true });
    window.addEventListener('pageshow', filterPage);

    // Safari content-blocker styles can take effect without a page DOM mutation.
    // Check that specific lock periodically while the page is visible.
    if (isLse) {
        window.setInterval(() => {
            if (!document.hidden) restoreLseScrolling();
        }, 1000);
    }

})();
