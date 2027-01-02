/*
 * OSSim redesign: plain presentation layer. Works on the rendered page only; the runtime bundle is not touched.
 *
 *  1. Removes emoji and pictographs from everything on the page, including text the bundle draws later,
 *     and hides icon boxes left empty. Symbols that carry meaning become words or plain marks.
 *  2. Replaces jargon section names with plain ones (COPY below). Button names keep their words, because
 *     the guides refer to them.
 *  3. Shows formulas the bundle prints as raw LaTeX ($T_{total}$) as readable text.
 *  4. Playground: the hardware panels open one at a time (or all together).
 *  5. Workshop: the long benchmark report under each comparison table folds away behind a button.
 *
 * Never changed: what a person types (inputs, text areas, the OSSimDoc page), element ids, values and handlers.
 */
(function () {
    'use strict';

    /* ------------------------------------------------------------ text rules */
    var PIC = '[\\u{1F000}-\\u{1FAFF}\\u{2600}-\\u{2712}\\u{2716}\\u{2718}-\\u{2793}\\u{2795}-\\u{27BF}\\u{2B00}-\\u{2BFF}\\u{23E9}-\\u{23FA}\\u{231A}\\u{231B}\\u{2328}\\u{2139}\\u{25B6}\\u{25C0}\\u{2194}-\\u{2199}\\u{21A9}\\u{21AA}\\u{2122}]';
    var SEQ = PIC.replace('\\u{2122}', '') + '[\\u{FE0F}\\u{200D}\\u{20E3}\\u{1F3FB}-\\u{1F3FF}]*';
    var HAS = new RegExp('[\\u{FE0F}\\u{2794}\\u{279C}\\u{2705}\\u{274C}\\u{2714}]|' + PIC.replace('\\u{2122}', ''), 'u');
    var RUN = new RegExp('(^|[^\\s])?(?:' + SEQ + ')+(\\s*)', 'gu');

    // Controls that were only a symbol
    var ALONE = { '\u23EE': 'Back', '\u23ED': 'Next', '\u23F8': 'Pause', '\u25B6': 'Play', '\u23F9': 'Stop', '\u23EF': 'Play or pause', '\u21A9': 'Undo', '\u2194': '\u2194', '\u2195': '', '\u274C': '\u2717', '\u2705': '\u2713' };

    function plain(s, inButton) {
        var bare = s.replace(/[\uFE0F\s]/g, '');
        if (inButton && ALONE[bare] !== undefined) return ALONE[bare];
        s = s.replace(/[\u2705\u2714]\uFE0F?/g, '\u2713').replace(/\u274C\uFE0F?/g, '\u2717').replace(/[\u2794\u279C\u27A1]\uFE0F?/g, '\u2192').replace(/\u2194\uFE0F?/g, '\u0001');
        s = s.replace(RUN, function (m, before, after) {
            before = before || '';
            if (!before || /[\[("'\u201C\u2018]/.test(before)) return before;   // start of text, or just after a bracket or quote
            return before + (after ? ' ' : '');
        });
        return s.replace(/\u0001/g, '\u2194').replace(/\uFE0F/g, '');
    }

    var COPY = [
        [/^(\s*)Tiers? \d[\d\s+&\u2013-]*\u2022\s*/, '$1'], [/ MODE ACTIVE\b/, ' mode'], [/^\s*Silberschatz Mapped\s*$/, 'Follows Silberschatz'],
        [/^(\s*)Curricular Thread:/i, '$1Related rooms'],
        [/^\s*From Classroom Theory . Live Interactive Practice:?\s*$/, ''],
        [/University Syllabus Scope:/, 'Syllabus time:'], [/Target Workbench Study:/, 'Time in this room:'],
        [/Engagement Criteria:/, 'To complete this concept:'], [/Active Study:/, 'Study time:'], [/Content Exploration:/, 'Read the page:'],
        [/Live Pedagogical Invariant & Systems Feedback/i, 'What just happened'], [/^\s*Runtime State X-Ray\s*$/, ''],
        [/\[?Click to Expand Analogy\]?/i, 'Show analogy'], [/\[?Click to Collapse Analogy\]?/i, 'Hide analogy'],
        [/\[Click to Expand \/ Collapse Protocol\]/i, 'Show or hide'], [/\[Click to Expand Experiment Protocol\]/i, 'Show or hide'],
        [/Guided Laboratory Protocol & Learning Objectives?/i, 'Lab steps and learning goal'], [/Workshop Laboratory Protocol:/, 'Lab steps:'],
        [/Actionable Laboratory Procedure:|Actionable Procedure:/, 'Steps:'], [/Competency Objective/, 'Goal'], [/Core Technical Takeaway/, 'Key point'],
        [/Textbook Foundations/, 'Reading'], [/Expected Observation/, 'What you should see'],
        [/Workload (Efficiency|Allocation) Champion:/, 'Best result:'], [/Pedagogical Insight:/, 'Note:'],
        [/Pedagogical Assessment & Optimality/, 'Notes'], [/Pedagogical Metrics Table/, 'Results'], [/Step-by-Step Pedagogical Workout/, 'step-by-step exercise'],
        [/Pedagogical Scheduling Formulas & Schedulability Evaluation/, 'Formulas and schedulability'],
        [/Academic (Scheduling )?(Takeaways|Insights):/, 'Key points:'], [/Sample Workout Scenario:/, 'Worked example:'], [/Problem Formulation:/, 'Problem:'],
        [/Where the Analogy Breaks Down \(Critical Engineering Nuance[^)]*\)?/, 'Where the analogy breaks down'], [/1:1 Architectural Mapping Table:?/, 'How the parts match:'],
        [/Student Mastery & Academic Progress Dashboard/, 'Your progress'], [/^\s*Student Transcript\s*$/i, 'Transcript'], [/Curriculum Readiness/i, 'Course completed'],
        [/Five Core Learning Pillars/i, 'Progress by room'], [/Cognitive Diagnostic Analytics & Struggle Index/, 'Topics you find hard'],
        [/Engineering Badges & Milestone Proofs/, 'Badges'],
        [/Dynamic System I\/O & Hardware Pipeline Trace/, 'What the system is doing'], [/Multi-Process Concurrency & State Queues/, 'Scheduler'],
        [/CPU Architectural Registers/, 'CPU registers'], [/Secondary Storage Controller/, 'Storage'], [/Physical RAM Frames/, 'Physical memory'],
        [/The Capstone Studio \u2014 App Foundry/, 'Capstone Studio'], [/^(\s*)The Capstone Playground(\s*)$/, '$1Capstone Playground$2'],
        [/User-Space Application Engineering & Full-Stack Systems Synthesis Laboratory/, 'Build four applications and run them on the OS you made.'],
        [/Interactive Hardware & User-Space Application Synthesis Execution Sandbox/, 'Run your applications on the OS you built.'],
        [/Active Application Focus:/i, 'Working on:'], [/Primary Builder Quests:/, 'Main quests:'], [/Curricular Foundation:/, 'Course:'],
        [/Big-Picture Discovery Mode:/, 'Tip:'], [/^\s*Target App Impact\s*$/i, 'What this adds to the app']
    ];
    // Wholly upper-case labels the bundle writes in capitals
    var CAPS = { 'SCHEDULABLE WORKLOAD': 'Schedulable', 'UNSCHEDULABLE WORKLOAD': 'Not schedulable', 'MODE ACTIVE': 'mode', 'READY QUEUE': 'Ready queue', 'CPU CORE 0 (RUNNING)': 'Running on CPU 0', 'WAITING / BLOCKED': 'Waiting', 'APPLICATION TASK': 'Application', 'OPERATING SYSTEM': 'Operating system',
        'DEVICE DRIVERS': 'Device drivers', 'HARDWARE': 'Hardware', 'POWERED OFF': 'Powered off', 'PENDING': 'Pending', 'STOPPED': 'Stopped', 'ACTIVE APP': 'Selected', 'SHARED TURN VARIABLE': 'Shared turn variable',
        'SILICON POWERED ON \u2022 KERNEL MEMORY EMPTY': 'Power is on, but memory holds no kernel', 'DEPLOYMENT GUARD ACTIVE': 'Build an OS first', 'CAPSTONE PLAYGROUND READY': 'Ready to run' };

    function rewrite(s, node) {
        var p = node.parentElement, btn = p.closest('button');
        if (HAS.test(s)) s = plain(s, !!btn && btn.textContent.trim() === s.trim());
        s = s.replace(/^(\s*)\u25CF\s+(?=\S)/, '$1').replace(/\u2605\s*LOWEST/, '(lowest)').replace(/\s*\u2605\s*/g, ' ');
        if (p.matches('.badge-dot')) s = s.replace(/\u25CF/g, '');
        if (btn) s = s.replace(/\s*\u2192\s*$/, '').replace(/^\s*\u2190\s*(?=\S)/, '').replace(/^\s*[\u25C0\u25B6\u25BA\u25C4]\s*(?=\S)/, '').replace(/(\S)\s*[\u25C0\u25B6\u25BA\u25C4]\s*$/, '$1');
        else if (p.matches('.step-card-link')) s = s.replace(/\s*\u2192\s*$/, '');
        var t = s.trim();
        if (CAPS[t]) return s.replace(t, CAPS[t]);
        if (/^Dynamic System I\/O/.test(t) && p.tagName === 'STRONG') return s.replace(t, 'trace panel');   // inside a sentence
        if (/^Tiers? \d[\d\s+&\u2013-]*$/.test(t)) return s.replace(t, '');
        if (/^LEVEL \d:/.test(t) && t === t.toUpperCase()) return s.replace(t, 'Level ' + t.slice(6, 8) + t.slice(8).toLowerCase()
            .replace(/^\s*[a-z]/, function (c) { return c.toUpperCase(); })
            .replace(/\b(c|api|abi|os|rpc|posix|hal|asm|cpu|risc-v)\b/g, function (c) { return c.toUpperCase(); }));
        if (/^STAGE \d+ OF \d+/.test(t)) return s.replace(/STAGE (\d+) OF (\d+)\s*\u2022\s*[\s\S]*/, 'Stage $1 of $2');
        if (/^STEP \d+$/.test(t)) return s.replace('STEP', 'Step');
        if (t.length > 7) for (var i = 0; i < COPY.length; i++) if (COPY[i][0].test(s)) s = s.replace(COPY[i][0], COPY[i][1]);
        return s;
    }

    /* ------------------------------------------------------------ formulas */
    var SYM = { times: '\u00D7', cdot: '\u00B7', le: '\u2264', leq: '\u2264', ge: '\u2265', geq: '\u2265', ne: '\u2260', neq: '\u2260', approx: '\u2248', sum: '\u03A3', max: 'max', min: 'min', log: 'log', implies: '\u21D2',
        rightarrow: '\u2192', to: '\u2192', leftarrow: '\u2190', leftrightarrow: '\u2194', Rightarrow: '\u21D2', dots: '\u2026', ldots: '\u2026', cdots: '\u2026', infty: '\u221E', alpha: '\u03B1', beta: '\u03B2', mu: '\u03BC', tau: '\u03C4',
        Delta: '\u0394', delta: '\u03B4', lambda: '\u03BB', pm: '\u00B1', rightleftharpoons: '\u21CC', div: '\u00F7', lceil: '\u2308', rceil: '\u2309', lfloor: '\u230A', rfloor: '\u230B', quad: ' ', qquad: ' ', in: '\u2208', cup: '\u222A', cap: '\u2229', subset: '\u2282', subseteq: '\u2286', emptyset: '\u2205', forall: '\u2200', exists: '\u2203', land: '\u2227', lor: '\u2228', neg: '\u00AC', left: '', right: '', displaystyle: '' };
    function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
    function tex(src) {
        // the bundle's own strings lost some backslashes (\bar, \text, \times, \frac became control characters)
        src = src.replace(/(?:[\u0008\uFFFD]|\s)ar\{/g, '\\bar{').replace(/^ar\{/, '\\bar{').replace(/[\t ]+ext\{/g, '\\text{').replace(/\t\s*imes/g, '\\times').replace(/\u000C\s*rac\{/g, '\\frac{');
        var i = 0;
        function group() {
            while (src[i] === ' ') i++;
            if (src[i] === '{') { i++; var r = run('}'); i++; return r; }
            if (src[i] === '\\') return command();
            return esc(src[i++] || '');
        }
        function command() {
            i++;
            var m = /^[A-Za-z]+/.exec(src.slice(i));
            if (!m) { var c = src[i++]; return c === ',' || c === ';' || c === ':' || c === '!' || c === ' ' ? ' ' : c === '\\' ? '<br>' : esc(c || ''); }
            i += m[0].length;
            switch (m[0]) {
                case 'frac': case 'dfrac': case 'tfrac': var a = group(), b = group(); return '(' + a + ') / (' + b + ')';
                case 'text': case 'mathrm': case 'texttt': case 'mathit': case 'operatorname': return group();
                case 'mathbf': case 'textbf': case 'boldsymbol': return '<b>' + group() + '</b>';
                case 'bar': case 'overline': return 'avg ' + group();
                case 'sqrt': return '\u221A(' + group() + ')';
            }
            return SYM[m[0]] !== undefined ? SYM[m[0]] : m[0];
        }
        function run(end) {
            var o = '';
            while (i < src.length && src[i] !== end) {
                var c = src[i];
                if (c === '\\') o += command();
                else if (c === '_') { i++; o += '<sub>' + group() + '</sub>'; }
                else if (c === '^') { i++; o += '<sup>' + group() + '</sup>'; }
                else if (c === '{') o += group();
                else if (c === '}') i++;
                else { o += esc(c); i++; }
            }
            return o;
        }
        return run(null).replace(/\s+/g, ' ').trim();
    }
    var MATH = /\$\$?([^$]{1,400}?)\$\$?/g;
    function looksLikeMath(m) { return /[\\_^{}=]|^\s*[A-Za-z]\s*$|[\u0008\t]/.test(m); }
    function formula(node) {
        var s = node.data; if (s.indexOf('$') < 0) return false;
        var hit = false, out = '', last = 0, m; MATH.lastIndex = 0;
        while ((m = MATH.exec(s))) {
            if (!looksLikeMath(m[1])) continue;
            hit = true; out += esc(s.slice(last, m.index)) + '<span class="ossim-math">' + tex(m[1]) + '</span>'; last = MATH.lastIndex;
        }
        if (!hit) return false;
        var w = document.createElement('span'); w.className = 'ossim-tex'; w.innerHTML = out + esc(s.slice(last));
        node.parentNode.replaceChild(w, node);
        return true;
    }

    /* ------------------------------------------------------------ applying them */
    var SKIP = 'script,style,textarea,input,[contenteditable=""],[contenteditable="true"],noscript';
    var SOLID = 'svg,img,canvas,input,select,textarea,button,video,progress,hr,iframe';

    function isEmptyBox(e) { return !e.textContent.trim() && !e.matches(SOLID) && !e.querySelector(SOLID) && !e.closest('svg') && !e.querySelector('[style*="width"],[class*="bar"],[class*="fill"],[class*="track"]'); }
    function hideIcon(e) {
        while (e && e !== document.body && !e.id.match(/^(tab-view|app-)/) && isEmptyBox(e)) { e.classList.add('ossim-noicon'); e = e.parentElement; }
    }
    function unhide(e) {
        for (var h = e && e.closest('.ossim-noicon'); h; h = h.parentElement && h.parentElement.closest('.ossim-noicon')) if (!isEmptyBox(h)) h.classList.remove('ossim-noicon');
    }

    function text(node) {
        var p = node.parentElement, s = node.data;
        if (!p || s.length === 0 || p.closest(SKIP)) return;
        if (!s.trim()) return;
        if (p.tagName === 'OPTION' && !p.hasAttribute('value')) p.setAttribute('value', p.value);   // the value must not follow the label
        var n = rewrite(s, node);
        if (n !== s) { node.data = n; if (!n.trim()) hideIcon(p); }
        if (n.trim()) { unhide(p); if (n.indexOf('$') >= 0 && !p.closest('pre,code')) formula(node); }
    }
    function attrs(e) {
        ['title', 'placeholder', 'aria-label', 'data-tooltip'].forEach(function (a) {
            var v = e.getAttribute && e.getAttribute(a);
            if (v && HAS.test(v)) {
                var nv = plain(v, false).trim();
                if (nv !== v) e.setAttribute(a, nv);
            }
        });
    }
    function sweep(root) {
        if (root.nodeType === 3) return text(root);
        if (root.nodeType !== 1 || root.matches('script,style')) return;
        attrs(root);
        root.querySelectorAll('[title],[placeholder],[aria-label],[data-tooltip]').forEach(attrs);
        var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
        while (w.nextNode()) list.push(w.currentNode);
        list.forEach(text);
        fixes(root);
    }

    // Small repairs to what the bundle prints
    function fixes(root) {
        var scope = root.parentElement || root;
        scope.querySelectorAll('td').forEach(function (td) {          // unit-test tables print "undefined" as the test name
            if (td.textContent.trim() === 'undefined' && td.cellIndex === 0) td.textContent = 'Case ' + (td.parentElement.sectionRowIndex + 1);
        });
    }

    /* ------------------------------------------------------------ Playground panels */
    var PANELS = [['scheduler', 'Scheduler'], ['cpu', 'CPU and storage'], ['memory', 'Memory'], ['all', 'Show all']];
    function playground() {
        var pane = document.querySelector('#tab-view-desktop .xray-pane'), sched = document.getElementById('process-scheduler-deck-container');
        if (!pane || !sched || pane.querySelector('.ossim-panels')) return;
        var mid = pane.querySelector('.xray-middle-row'), ram = document.getElementById('xray-ram-grid');
        if (!mid || !ram) return;
        sched.dataset.panel = 'scheduler'; mid.dataset.panel = 'cpu'; ram.closest('.xray-pane > .xray-card').dataset.panel = 'memory';
        var bar = document.createElement('div');
        bar.className = 'ossim-panels ossim-own'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Hardware panels');
        bar.innerHTML = PANELS.map(function (p) { return '<button type="button" data-show="' + p[0] + '">' + p[1] + '</button>'; }).join('');
        function show(k) {
            pane.dataset.show = k;
            bar.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.show === k ? 'true' : 'false'); });
            try { localStorage.setItem('ossim-pg-panel', k); } catch (e) { /* private mode */ }
        }
        bar.addEventListener('click', function (e) { var b = e.target.closest('[data-show]'); if (b) show(b.dataset.show); });
        sched.parentNode.insertBefore(bar, sched);
        var k = null; try { k = localStorage.getItem('ossim-pg-panel'); } catch (e) { /* private mode */ }
        show(PANELS.some(function (p) { return p[0] === k; }) ? k : 'scheduler');
    }

    /* ------------------------------------------------------------ Workshop full reports */
    var REPORTS = { 'cpu-comparison-container': 'timelines, table and notes', 'pr-comparison-container': 'table and notes', 'disk-comparison-container': 'table and notes' };
    var openReport = {};
    function reports() {
        Object.keys(REPORTS).forEach(function (id) {
            var box = document.getElementById(id); if (!box) return;
            var btn = document.getElementById('ossim-more-' + id);
            if (!btn) {
                btn = document.createElement('button'); btn.type = 'button'; btn.id = 'ossim-more-' + id; btn.className = 'ossim-more ossim-own';
                btn.setAttribute('aria-controls', id);
                btn.addEventListener('click', function () { openReport[id] = !openReport[id]; reports(); });
                box.parentNode.insertBefore(btn, box);
            }
            if (box.previousElementSibling !== btn) box.parentNode.insertBefore(btn, box);   // stay directly above the report
            var all = false; try { all = localStorage.getItem('ossim-reports') === 'open'; } catch (e) { /* private mode */ }
            var has = box.style.display !== 'none' && !!box.textContent.trim(), open = !!openReport[id] || all;
            if (btn.hidden !== !has) btn.hidden = !has;
            var label = (open ? 'Hide' : 'Show') + ' the full report: ' + REPORTS[id];
            if (btn.textContent !== label) btn.textContent = label;
            btn.setAttribute('aria-expanded', String(open));
            if (box.classList.contains('ossim-folded') !== !open) box.classList.toggle('ossim-folded', !open);
        });
    }

    /* ------------------------------------------------------------ run */
    function start() {
        sweep(document.body); playground(); reports();
        new MutationObserver(function (recs) {
            for (var i = 0; i < recs.length; i++) {
                var r = recs[i];
                if (r.type === 'characterData') text(r.target);
                else if (r.type === 'attributes') attrs(r.target);
                else {
                    for (var j = 0; j < r.addedNodes.length; j++) if (r.addedNodes[j].isConnected) sweep(r.addedNodes[j]);
                    if (r.addedNodes.length && r.target.closest && r.target.closest('.ossim-noicon')) unhide(r.target);
                }
            }
            playground(); reports();
        }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['title', 'placeholder'] });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
