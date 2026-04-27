// ==UserScript==
// @name         lse.co.uk - Remove Share Chat Filtered Messages
// @namespace    http://tampermonkey.net/
// @version      0.3.0
// @description  Removes every annoying div/ul class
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
        'top-banner-ad-container'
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
    // Stop the delayed premium upsell before LSE's inline popup script can use its counters.
    const suppressPremiumUpsell = () => {
        try {
            premiumUpsellKeys.forEach((key) => {
                localStorage.setItem(key, '0');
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
    const removeIdFilter = () => {
        idsToRemove.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.remove();
                console.log(`Removed an element with id: ${id}`);
            }
        });
    };
    // Run immediately and also when DOM changes
    const observer = new MutationObserver(() => {
        suppressPremiumUpsell();
        removeClassFilter();
        removeUlFilter();
        removeIdFilter();
    });

    suppressPremiumUpsell();

    // Start observing when DOM is ready
    document.addEventListener('DOMContentLoaded', () => {
        suppressPremiumUpsell();
        removeClassFilter();
        removeUlFilter();
        removeIdFilter();
        observer.observe(document.body, { childList: true, subtree: true });
    });

    // Try to run early in case the element is already present
    if (document.readyState !== 'loading') {
        suppressPremiumUpsell();
        removeClassFilter();
        removeUlFilter();
        removeIdFilter();
    }

})();
