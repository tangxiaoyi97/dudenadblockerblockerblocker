// ==UserScript==
// @name         Duden Adblockerblockerblocker
// @namespace    http://tampermonkey.net/
// @version      2.0
// @description  blocks the adblocker blocker on duden.de
// @author       Tangxy97
// @match        *://*.duden.de/*
// @grant        none
// @run-at       document-start
// ==/UserScript==

(function() {
    'use strict';

    const injectCSS = () => {
        const style = document.createElement('style');
        style.textContent = `
            #aab-overlay,
            #aab-container,
            .ads-box,
            aside:has(#aab-overlay) {
                display: none !important;
                visibility: hidden !important;
                opacity: 0 !important;
                pointer-events: none !important;
                width: 0 !important;
                height: 0 !important;
                z-index: -2147483648 !important;
            }
            html, body {
                overflow: auto !important;
                overflow-y: auto !important;
                position: static !important;
            }
        `;
        const root = document.head || document.documentElement;
        if (root) root.appendChild(style);
    };

    const removeOverlay = () => {
        const overlay = document.getElementById('aab-overlay');

        if (overlay) {
            const aside = overlay.closest('aside[data-nosnippet="true"]') || overlay.closest('aside');
            if (aside && aside.contains(overlay)) {
                aside.remove();
            } else {
                overlay.remove();
            }
        }

        [document.body, document.documentElement].forEach(el => {
            if (el && (el.style.overflow === 'hidden' || el.style.position === 'fixed')) {
                el.style.overflow = '';
                el.style.position = '';
            }
        });
    };

    injectCSS();

    let isScheduled = false;

    const observer = new MutationObserver((mutations) => {
        const hasNewNodes = mutations.some(mutation => mutation.addedNodes.length > 0);

        if (hasNewNodes && !isScheduled) {
            isScheduled = true;
            requestAnimationFrame(() => {
                removeOverlay();
                isScheduled = false;
            });
        }
    });

    observer.observe(document.documentElement, {
        childList: true,
        subtree: true
    });

    window.addEventListener('DOMContentLoaded', removeOverlay);
    window.addEventListener('load', removeOverlay);

})();
