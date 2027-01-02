/*
 * OSSim redesign: layout shell helpers & UX enhancements.
 * - Home links (data-go / data-open) reuse the app's own navigation buttons.
 * - Native Dark / Light theme toggle (disables css/redesign.css & restores original dark inline styles).
 * - Font-size reading density toggle (A- / Normal / A+).
 * - Hamburger icon toggles for left sidebar, Classroom topic list, and Test Centre question filters (default visible).
 * - Dynamic Home "Continue ..." button pulled from localStorage progress.
 * - Workshop step-by-step plot controls for CPU timing diagram, Page Replacement trace, and Disk chart.
 * - Keyboard shortcuts (Ctrl/Cmd+B sidebar, Left/Right Test Centre, Space Workshop step auto-play).
 * - Inline completion checkmarks in Classroom & Test Centre, breadcrumb strip in Classroom & Capstone.
 */
(function () {
    'use strict';

    var THEME_KEY = 'ossim-theme';
    var FONT_KEY = 'ossim-font-scale';
    var SIDE_KEY = 'ossim-side-hidden';
    var CLS_KEY = 'ossim-cls-hidden';
    var TCF_KEY = 'ossim-tc-filter-hidden';

    function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage disabled */ } }

    function getRedesignLink() {
        return document.querySelector('link[href*="redesign.css"]');
    }

    function applyTheme(t) {
        var theme = t === 'dark' ? 'dark' : 'light';
        document.documentElement.dataset.theme = theme;
        var link = getRedesignLink();
        if (link) link.disabled = (theme === 'dark');

        if (theme === 'dark') {
            document.documentElement.classList.remove('ossim-redesign');
            if (typeof window.__OSSIM_RESKIN_RESTORE__ === 'function') {
                window.__OSSIM_RESKIN_RESTORE__();
            }
        } else {
            document.documentElement.classList.add('ossim-redesign');
            if (typeof window.__OSSIM_RESKIN_RUN__ === 'function') {
                window.__OSSIM_RESKIN_RUN__();
            }
        }

        var btn = document.getElementById('ossim-theme-toggle-btn');
        if (btn) {
            btn.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
            btn.title = theme === 'dark' ? 'Switch to Light theme' : 'Switch to Dark theme';
            btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
        }
    }

    function applyFontScale(scale) {
        var valid = (scale === 'sm' || scale === 'lg' || scale === 'xl') ? scale : 'md';
        document.documentElement.dataset.fontScale = valid;
        lsSet(FONT_KEY, valid);
        document.querySelectorAll('.ossim-font-group button[data-scale]').forEach(function (b) {
            b.setAttribute('aria-pressed', b.dataset.scale === valid ? 'true' : 'false');
        });
    }

    function applySidebar(hidden) {
        document.documentElement.classList.toggle('ossim-side-hidden', !!hidden);
        var hideBtn = document.getElementById('ossim-side-hide-btn');
        if (hideBtn) hideBtn.setAttribute('aria-expanded', hidden ? 'false' : 'true');
        var restoreBtn = document.getElementById('ossim-side-restore-btn');
        if (restoreBtn) restoreBtn.setAttribute('aria-expanded', hidden ? 'false' : 'true');
    }

    function applyClassroomSidebar(hidden) {
        document.documentElement.classList.toggle('ossim-cls-hidden', !!hidden);
        var btn = document.getElementById('ossim-cls-toggle-btn');
        if (btn) {
            btn.title = hidden ? 'Show Classroom topic list' : 'Hide Classroom topic list';
            btn.setAttribute('aria-label', btn.title);
            btn.setAttribute('aria-expanded', hidden ? 'false' : 'true');
        }
    }

    function applyTestCentreFilter(hidden) {
        document.documentElement.classList.toggle('ossim-tc-filter-hidden', !!hidden);
        var btn = document.getElementById('ossim-tc-filter-toggle-btn');
        if (btn) {
            btn.title = hidden ? 'Show question filters' : 'Hide question filters';
            btn.setAttribute('aria-label', btn.title);
            btn.setAttribute('aria-expanded', hidden ? 'false' : 'true');
        }
    }

    function go(tab) {
        var b = document.querySelector('.nav-tab-btn[data-tab="' + tab + '"]') ||
                document.querySelector('.drawer-nav-item[data-tab="' + tab + '"]');
        if (b) b.click();
        var v = document.getElementById('app-viewport');
        if (v) v.scrollTop = 0;
    }

    document.addEventListener('click', function (e) {
        var itmBtn = e.target.closest && e.target.closest('#ossim-itm-home-btn');
        if (itmBtn) {
            go('workbench');
            setTimeout(function () {
                var nav = document.getElementById('concept-nav-inside-the-machine');
                if (nav) nav.click();
            }, 60);
            return;
        }
        var t = e.target.closest && e.target.closest('.ossim-home [data-go], .ossim-home [data-open], .ossim-breadcrumb [data-go]');
        if (!t) return;
        if (t.dataset.go) go(t.dataset.go);
        else { var o = document.getElementById(t.dataset.open); if (o) o.click(); }
    });

    function label(btn) {
        var txt = '';
        for (var n = btn.firstChild; n; n = n.nextSibling) if (n.nodeType === 3) txt += n.nodeValue;
        return txt.replace(/\s+/g, ' ').trim();
    }

    function sync() {
        var active = document.querySelector('.nav-tab-btn.active');
        var title = document.querySelector('.tool-title');
        document.querySelectorAll('.nav-tab-btn').forEach(function (b) {
            if (b === active) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
        });
        if (!active) return;
        var room = active.dataset.tab;
        var changedRoom = document.documentElement.dataset.room !== room;
        if (changedRoom) {
            document.documentElement.dataset.room = room;
            var vp = document.getElementById('app-viewport');
            if (vp) vp.scrollTop = 0;
            var activeView = document.getElementById('tab-view-' + room);
            if (activeView) activeView.scrollTop = 0;
            if (room === 'capstone' || room === 'capstone-playground') {
                setTimeout(function () {
                    if (vp) vp.scrollTop = 0;
                    if (activeView) activeView.scrollTop = 0;
                }, 40);
            }
        }
        var name = label(active);
        if (title && title.dataset.room !== name) title.dataset.room = name;
        if (room === 'home') updateContinueButton();
        if (room === 'workbench') { ensureClassroomBar(); decorateCompletionTicks(); }
        if (room === 'challenge') { ensureTestCentreBar(); decorateCompletionTicks(); }
        if (room === 'capstone') ensureCapstoneBreadcrumb();
        if (room === 'algorithms') scanWorkshopStepPlots();
    }

    // Dynamic "Continue <Current Status>" button from stored localStorage progress
    function updateContinueButton() {
        var btn = document.getElementById('ossim-continue-btn');
        if (!btn) return;
        var text = 'Start OS Builder Quest';
        var target = 'quest';
        try {
            var qRaw = lsGet('ossim_v2_osb_progress');
            if (qRaw) {
                var q = JSON.parse(qRaw);
                var lvl = typeof q.currentLevel === 'number' ? q.currentLevel : 0;
                var completed = q.completedQuests || {};
                var count = 0;
                Object.keys(completed).forEach(function (qid) {
                    var row = completed[qid];
                    if (row && (row['lvl_' + lvl] || row[lvl])) count++;
                });
                if (count > 0 || lvl > 0) {
                    text = 'Continue Quest (Level ' + lvl + ', ' + count + '/10 linked)';
                    target = 'quest';
                }
            }
            if (text === 'Start OS Builder Quest') {
                var cRaw = lsGet('ossim_challenge_state');
                if (cRaw) {
                    var c = JSON.parse(cRaw);
                    var ans = c && c.answers ? Object.keys(c.answers).length : 0;
                    if (ans > 0) {
                        text = 'Continue Test Centre (' + ans + '/100 answered)';
                        target = 'challenge';
                    }
                }
            }
            if (text === 'Start OS Builder Quest') {
                var uRaw = lsGet('ossim_user_state');
                if (uRaw) {
                    var u = JSON.parse(uRaw);
                    var done = (u && u.classroomConcepts) ? Object.keys(u.classroomConcepts).length : 0;
                    if (done > 0) {
                        text = 'Continue Classroom (' + done + '/18 concepts)';
                        target = 'workbench';
                    }
                }
            }
        } catch (e) { /* keep fallback */ }
        btn.textContent = text;
        btn.dataset.go = target;
    }

    var HAMBURGER_SVG = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><line x1="2.5" y1="4" x2="13.5" y2="4"/><line x1="2.5" y1="8" x2="13.5" y2="8"/><line x1="2.5" y1="12" x2="13.5" y2="12"/></svg>';

    function makeIconBtn(id, titleText, glyph, onClick) {
        var b = document.createElement('button');
        b.type = 'button';
        b.id = id;
        b.className = 'ossim-icon-toggle';
        b.innerHTML = HAMBURGER_SVG;
        b.title = titleText;
        b.setAttribute('aria-label', titleText);
        b.addEventListener('click', onClick);
        return b;
    }

    function injectSidebarControls() {
        var header = document.querySelector('header.app-header');
        if (!header || document.getElementById('ossim-side-controls')) return;

        var box = document.createElement('div');
        box.id = 'ossim-side-controls';
        box.className = 'ossim-side-controls';

        // Row 1: Theme toggle + Hamburger hide-menu icon
        var row1 = document.createElement('div');
        row1.className = 'ossim-side-util-row';

        var themeBtn = document.createElement('button');
        themeBtn.type = 'button';
        themeBtn.id = 'ossim-theme-toggle-btn';
        themeBtn.className = 'ossim-util-btn';
        themeBtn.addEventListener('click', function () {
            var next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
            lsSet(THEME_KEY, next);
            applyTheme(next);
        });

        var hideBtn = makeIconBtn('ossim-side-hide-btn', 'Hide navigation menu (Ctrl+B)', '☰', function () {
            lsSet(SIDE_KEY, '1');
            applySidebar(true);
        });

        row1.appendChild(themeBtn);
        row1.appendChild(hideBtn);

        // Row 2: Font-size reading density controls (A- / A / A+)
        var row2 = document.createElement('div');
        row2.className = 'ossim-side-util-row';
        var fLabel = document.createElement('span');
        fLabel.textContent = 'Text:';
        fLabel.style.cssText = 'font-size:12px;color:var(--sh-sub);margin-right:auto;';
        var fGroup = document.createElement('div');
        fGroup.className = 'ossim-font-group';

        [['A−', 'sm', 'Smaller text'], ['A', 'md', 'Default text size'], ['A+', 'lg', 'Larger text']].forEach(function (item) {
            var fb = document.createElement('button');
            fb.type = 'button';
            fb.textContent = item[0];
            fb.dataset.scale = item[1];
            fb.title = item[2];
            fb.setAttribute('aria-label', item[2]);
            fb.addEventListener('click', function () { applyFontScale(item[1]); });
            fGroup.appendChild(fb);
        });

        row2.appendChild(fLabel);
        row2.appendChild(fGroup);

        box.appendChild(row1);
        box.appendChild(row2);
        header.appendChild(box);

        if (!document.getElementById('ossim-side-restore-btn')) {
            var restore = makeIconBtn('ossim-side-restore-btn', 'Show navigation menu (Ctrl+B)', '☰', function () {
                lsSet(SIDE_KEY, '0');
                applySidebar(false);
            });
            restore.classList.add('ossim-side-restore-btn');
            document.body.appendChild(restore);
        }

        applyTheme(lsGet(THEME_KEY) || 'light');
        applyFontScale(lsGet(FONT_KEY) || 'md');
        applySidebar(lsGet(SIDE_KEY) === '1');
    }

    function ensureClassroomBar() {
        var wb = document.getElementById('tab-view-workbench');
        if (!wb || document.getElementById('ossim-cls-subbar')) return;
        var bar = document.createElement('div');
        bar.id = 'ossim-cls-subbar';
        bar.className = 'ossim-subbar';

        var toggle = makeIconBtn('ossim-cls-toggle-btn', 'Hide Classroom topic list', '☰', function () {
            var hidden = !document.documentElement.classList.contains('ossim-cls-hidden');
            lsSet(CLS_KEY, hidden ? '1' : '0');
            applyClassroomSidebar(hidden);
        });

        var crumb = document.createElement('div');
        crumb.className = 'ossim-breadcrumb';
        crumb.innerHTML = '<span>Classroom</span><span class="sep">›</span><button type="button" data-go="algorithms">Try in Workshop</button><span class="sep">·</span><button type="button" data-go="challenge">Practise in Test Centre</button>';

        bar.appendChild(toggle);
        bar.appendChild(crumb);
        wb.insertBefore(bar, wb.firstChild);
        applyClassroomSidebar(lsGet(CLS_KEY) === '1');
    }

    function ensureCapstoneBreadcrumb() {
        var cap = document.getElementById('tab-view-capstone');
        if (!cap || document.getElementById('ossim-cap-subbar')) return;
        var bar = document.createElement('div');
        bar.id = 'ossim-cap-subbar';
        bar.className = 'ossim-subbar';
        var crumb = document.createElement('div');
        crumb.className = 'ossim-breadcrumb';
        crumb.innerHTML = '<span>Capstone Studio</span><span class="sep">›</span><button type="button" data-go="quest">OS Builder Quest</button><span class="sep">·</span><button type="button" data-go="capstone-playground">Capstone Playground</button>';
        bar.appendChild(crumb);
        cap.insertBefore(bar, cap.firstChild);
    }

    // Place toggle button BEFORE div.ossim-tc (sibling!) so zero :nth-child overlap inside div.ossim-tc
    function ensureTestCentreBar() {
        var view = document.getElementById('tab-view-challenge');
        if (!view || document.getElementById('ossim-tc-subbar')) return;
        var bar = document.createElement('div');
        bar.id = 'ossim-tc-subbar';
        bar.className = 'ossim-subbar';

        var toggle = makeIconBtn('ossim-tc-filter-toggle-btn', 'Hide question filters', '☰', function () {
            var hidden = !document.documentElement.classList.contains('ossim-tc-filter-hidden');
            lsSet(TCF_KEY, hidden ? '1' : '0');
            applyTestCentreFilter(hidden);
        });

        var crumb = document.createElement('div');
        crumb.className = 'ossim-breadcrumb';
        crumb.innerHTML = '<span>Test Centre</span><span class="sep">›</span><span style="color:var(--sh-sub);">Use ← / → keys for Prev / Next</span>';

        bar.appendChild(toggle);
        bar.appendChild(crumb);
        view.insertBefore(bar, view.firstChild);
        applyTestCentreFilter(lsGet(TCF_KEY) === '1');
    }

    // Inline completion checkmarks in Classroom & Test Centre
    function decorateCompletionTicks() {
        try {
            var uRaw = lsGet('ossim_user_state');
            if (uRaw) {
                var u = JSON.parse(uRaw);
                var done = (u && u.classroomConcepts) || {};
                document.querySelectorAll('#tab-view-workbench .concept-item, #tab-view-workbench .wb-concept-btn, #tab-view-workbench [data-concept]').forEach(function (el) {
                    var cid = el.getAttribute('data-concept') || el.getAttribute('data-concept-id');
                    if (cid && done[cid] && !el.querySelector('.ossim-done-tick')) {
                        var tick = document.createElement('span');
                        tick.className = 'ossim-done-tick';
                        tick.textContent = '✓';
                        tick.title = 'Completed';
                        el.appendChild(tick);
                    }
                });
            }
        } catch (e) { /* ignore parse errors */ }
    }

    // Workshop Step-by-Step Plot Controls (preserves full 1-click plot)
    var activePlayBtn = null;
    var stepTimer = null;

    function stopStepTimer() {
        if (stepTimer) { clearInterval(stepTimer); stepTimer = null; }
        if (activePlayBtn) { activePlayBtn.textContent = 'Auto-Play'; activePlayBtn = null; }
    }

    function attachStepPlot(targetEl, itemsFn, labelWord) {
        if (!targetEl || targetEl.dataset.ossimStepReady === '1') return;
        if (targetEl.parentNode && targetEl.parentNode.querySelector('.ossim-step-plot-bar')) return;
        var items = itemsFn();
        if (!items || items.length < 2) return;
        targetEl.dataset.ossimStepReady = '1';

        var bar = document.createElement('div');
        bar.className = 'ossim-step-plot-bar';

        var current = items.length; // default: full plot visible
        function render() {
            items = itemsFn();
            if (current > items.length) current = items.length;
            if (current < 0) current = 0;
            items.forEach(function (el, idx) {
                if (el && el.style) {
                    el.style.opacity = idx < current ? '1' : '0.12';
                    el.style.transition = 'opacity 0.2s ease';
                }
            });
            status.textContent = 'Step ' + current + ' / ' + items.length + ' ' + labelWord;
            backBtn.disabled = current <= 0;
            nextBtn.disabled = current >= items.length;
        }

        var title = document.createElement('strong');
        title.textContent = 'Step-by-step plot:';

        var resetBtn = document.createElement('button');
        resetBtn.type = 'button';
        resetBtn.textContent = 'Reset';
        resetBtn.addEventListener('click', function () { stopStepTimer(); current = 0; render(); });

        var backBtn = document.createElement('button');
        backBtn.type = 'button';
        backBtn.textContent = '◀ Prev';
        backBtn.addEventListener('click', function () { stopStepTimer(); current = Math.max(0, current - 1); render(); });

        var nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.textContent = 'Next ▶';
        nextBtn.addEventListener('click', function () { stopStepTimer(); current = Math.min(items.length, current + 1); render(); });

        var playBtn = document.createElement('button');
        playBtn.type = 'button';
        playBtn.textContent = 'Auto-Play';
        playBtn.addEventListener('click', function () {
            if (stepTimer && activePlayBtn === playBtn) { stopStepTimer(); return; }
            stopStepTimer();
            if (current >= items.length) current = 0;
            activePlayBtn = playBtn;
            playBtn.textContent = 'Pause';
            stepTimer = setInterval(function () {
                if (current >= items.length) { stopStepTimer(); return; }
                current++;
                render();
            }, 550);
        });

        var fullBtn = document.createElement('button');
        fullBtn.type = 'button';
        fullBtn.textContent = 'Full Plot';
        fullBtn.addEventListener('click', function () { stopStepTimer(); current = items.length; render(); });

        var status = document.createElement('span');
        status.className = 'ossim-step-status';

        bar.appendChild(title);
        bar.appendChild(resetBtn);
        bar.appendChild(backBtn);
        bar.appendChild(nextBtn);
        bar.appendChild(playBtn);
        bar.appendChild(fullBtn);
        bar.appendChild(status);

        targetEl.parentNode.insertBefore(bar, targetEl);
        render();
    }

    function scanWorkshopStepPlots() {
        var pane = document.getElementById('algo-pane-content');
        if (!pane) return;

        // 1. CPU Scheduling Timing Diagram (<section class="ossim-timing"> <figure>)
        var cpuFig = pane.querySelector('.ossim-timing figure');
        if (cpuFig) {
            attachStepPlot(cpuFig, function () {
                var spans = Array.prototype.slice.call(cpuFig.querySelectorAll('.ossim-lane > span.ossim-run'));
                spans.sort(function (a, b) {
                    return parseFloat(a.style.left || '0') - parseFloat(b.style.left || '0');
                });
                return spans;
            }, 'bursts');
        }

        // Fallback: native CPU Gantt bar (#gantt-chart-cpu .gantt-block)
        var nativeGantt = pane.querySelector('#gantt-chart-cpu');
        if (nativeGantt && !cpuFig) {
            attachStepPlot(nativeGantt, function () {
                return Array.prototype.slice.call(nativeGantt.querySelectorAll('.gantt-block'));
            }, 'blocks');
        }

        // 3. Disk Scheduling chart (.ossim-disk-chart figure / svg)
        var diskFig = pane.querySelector('.ossim-disk-chart figure');
        if (diskFig) {
            attachStepPlot(diskFig, function () {
                return Array.prototype.slice.call(diskFig.querySelectorAll('svg circle, svg line.disk-step, svg polyline'));
            }, 'seeks');
        }

        // 4. Page Replacement trace table columns
        var prTable = pane.querySelector('#pr-trace-container table, #pr-results-container table');
        if (prTable && prTable.rows.length > 0 && prTable.rows[0].cells.length > 2) {
            attachStepPlot(prTable, function () {
                var cols = [];
                var hdr = prTable.rows[0];
                for (var c = 1; c < hdr.cells.length; c++) {
                    (function (colIdx) {
                        var group = [];
                        for (var r = 0; r < prTable.rows.length; r++) {
                            if (prTable.rows[r].cells[colIdx]) group.push(prTable.rows[r].cells[colIdx]);
                        }
                        cols.push({
                            style: {
                                set opacity(v) { group.forEach(function (td) { td.style.opacity = v; }); },
                                set transition(v) { group.forEach(function (td) { td.style.transition = v; }); }
                            }
                        });
                    })(c);
                }
                return cols;
            }, 'steps');
        }
    }

    // Keyboard shortcuts: Ctrl/Cmd+B (sidebar), Left/Right (Test Centre), Space (Workshop step play/pause)
    document.addEventListener('keydown', function (e) {
        var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
        var typing = tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable);

        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
            e.preventDefault();
            var hidden = !document.documentElement.classList.contains('ossim-side-hidden');
            lsSet(SIDE_KEY, hidden ? '1' : '0');
            applySidebar(hidden);
            return;
        }
        if (typing) return;

        var room = document.documentElement.dataset.room;
        if (room === 'challenge' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
            var sel = e.key === 'ArrowLeft' ? '.ossim-qnav button[data-tc="prev"]' : '.ossim-qnav button[data-tc="next"]';
            var btn = document.querySelector(sel);
            if (btn && !btn.disabled) { e.preventDefault(); btn.click(); }
        } else if (room === 'algorithms' && e.key === ' ') {
            var play = document.querySelector('.ossim-step-plot-bar button:nth-child(5)');
            if (play) { e.preventDefault(); play.click(); }
        }
    });

    function start() {
        injectSidebarControls();
        sync();
        updateContinueButton();
        ensureClassroomBar();
        ensureTestCentreBar();
        ensureCapstoneBreadcrumb();
        scanWorkshopStepPlots();

        var nav = document.querySelector('.nav-tabs');
        if (nav) new MutationObserver(sync).observe(nav, { subtree: true, attributes: true, attributeFilter: ['class'] });

        var vp = document.getElementById('app-viewport');
        if (vp) {
            var pending = false;
            new MutationObserver(function () {
                if (pending) return;
                pending = true;
                setTimeout(function () {
                    pending = false;
                    ensureClassroomBar();
                    ensureTestCentreBar();
                    ensureCapstoneBreadcrumb();
                    decorateCompletionTicks();
                    scanWorkshopStepPlots();
                }, 150);
            }).observe(vp, { childList: true, subtree: true });
        }
    }

    window.__OSSIM_SCAN_STEP_PLOTS__ = scanWorkshopStepPlots;

    // Also re-scan Workshop step plots whenever Run / Compare / tab buttons are clicked
    document.addEventListener('click', function (e) {
        if (!e.target || !e.target.closest) return;
        if (e.target.closest('#btn-run-cpu-sim, #btn-compare-cpu-algos, #btn-run-pr-sim, #btn-run-disk-sim, .algo-tab-btn, .ossim-rowbtn')) {
            setTimeout(scanWorkshopStepPlots, 80);
            setTimeout(scanWorkshopStepPlots, 250);
            setTimeout(scanWorkshopStepPlots, 600);
        }
    });

    // Apply saved theme & font scale immediately before DOMContentLoaded to avoid flash
    var savedTheme = lsGet(THEME_KEY) || 'light';
    document.documentElement.dataset.theme = savedTheme;
    if (savedTheme === 'dark') {
        var rLink = getRedesignLink();
        if (rLink) rLink.disabled = true;
    }
    var savedFont = lsGet(FONT_KEY) || 'md';
    document.documentElement.dataset.fontScale = savedFont;

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
