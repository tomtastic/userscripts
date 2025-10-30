// ==UserScript==
// @name         lse.co.uk - Unlimited recommends
// @namespace    http://tampermonkey.net/
// @version      0.1
// @description  Subvert the unrecommendPost function
// @author       Tom Matthews
// @include      https://www.lse.co.uk/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=lse.co.uk
// @grant        none
// @run-at       document-start
// ==/UserScript==

(function() {
    'use strict';

    function replaceFunction() {
        if (window.unrecommendPost && window.recommendPost) {
            window.unrecommendPost = function() {
                return window.recommendPost.apply(this, arguments);
            };
            console.log('unrecommendPost function replaced successfully');
        } else {
            setTimeout(replaceFunction, 500);
        }
    }

    replaceFunction();
})();
