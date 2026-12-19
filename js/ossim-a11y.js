/**
 * OSSim accessibility shim (proposal, independent audit Dec 2026). Works on the rendered DOM only;
 * it does not touch the protected runtime bundle and changes no application behaviour.
 *
 *  1. OS Builder Quest level cards are <div>s that a keyboard user cannot reach. They get
 *     role="button", tabindex="0", aria-pressed, and Enter/Space activation (which performs the
 *     same click a mouse user makes).
 *  2. Every room renders its own <h1>, so pages expose several level-1 headings. All but the
 *     suite title in the header are exposed to assistive technology as level-2 headings.
 */
(function () {
    'use strict';

    var CARD = '.quest-level-card';

    function enhanceCard(card) {
        if (!card.hasAttribute('data-a11y')) {
            card.setAttribute('data-a11y', '1');
            card.setAttribute('role', 'button');
            card.setAttribute('tabindex', '0');
            card.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
                    e.preventDefault();
                    card.click();
                }
            });
        }
        var pressed = card.classList.contains('active') ? 'true' : 'false';
        if (card.getAttribute('aria-pressed') !== pressed) card.setAttribute('aria-pressed', pressed);
    }

    function demoteHeadings(root) {
        var list = root.querySelectorAll('h1:not(.tool-title)');
        for (var i = 0; i < list.length; i++) {
            if (list[i].getAttribute('aria-level') !== '2') {
                list[i].setAttribute('role', 'heading');
                list[i].setAttribute('aria-level', '2');
            }
        }
    }

    function sweep() {
        var cards = document.querySelectorAll(CARD);
        for (var i = 0; i < cards.length; i++) enhanceCard(cards[i]);
        demoteHeadings(document);
    }

    var scheduled = false;
    function schedule() {
        if (scheduled) return;
        scheduled = true;
        (window.requestAnimationFrame || setTimeout)(function () { scheduled = false; sweep(); });
    }

    function start() {
        sweep();
        new MutationObserver(schedule).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
