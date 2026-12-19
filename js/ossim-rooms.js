/*
 * OSSim redesign: Workshop and Test Centre views from the design canvas.
 *
 * The runtime bundle still does every calculation, grading and render. This file only reads what
 * the bundle puts on the page (inputs, Gantt blocks, comparison table, question cards, scorecard)
 * and lays it out the way the design boards show. Controls proxy to the bundle's own buttons.
 *
 * Workshop, CPU scheduling:
 *   - page title and context links (to the bundle's curricular-thread buttons)
 *   - one "Workload and results" table: the bundle's input table plus finish, turnaround and
 *     waiting columns derived from the bundle's own Gantt output
 *   - a timing diagram with one lane per process (running, ready and waiting, arrival)
 *   - "Same workload, all six algorithms", read from the bundle's comparison table
 *   - input checks: Run and Compare are held back while a workload value is invalid
 * Workshop, page replacement: the frames value is checked the same way.
 * Test Centre: topic list, progress, and one question at a time with Previous and Next.
 *   "Show all questions" returns to the original single list.
 */
(function () {
    'use strict';

    var COLORS = ['#2356C2', '#0E7C66', '#A8690A', '#7B3FA0', '#BE3427', '#0F6E8C', '#8A4B2A', '#4C5BA8'];
    var TOPICS = [
        [/CPU Scheduling/i, 'CPU scheduling'],
        [/Synchron/i, 'Synchronisation'],
        [/Deadlock/i, "Deadlocks and Banker's"],
        [/Contiguous|Paging \(/i, 'Memory and paging'],
        [/Replacement/i, 'Page replacement'],
        [/Disk/i, 'Disk scheduling']
    ];

    function el(tag, attrs, html) {
        var e = document.createElement(tag);
        if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
        if (html != null) e.innerHTML = html;
        return e;
    }
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function num(s) { var m = String(s || '').replace(/,/g, '').match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : NaN; }
    function fmt(n) { return (Math.round(n * 10) / 10).toString(); }
    function plainLabel(t) { return t.replace(/[^\w\s&'(),.\-\/]/g, '').replace(/\s+/g, ' ').trim(); }

    // Run fn now and again whenever the subtree changes (coalesced to one call per microtask burst).
    function watch(root, fn) {
        var pending = false;
        fn();
        new MutationObserver(function (recs) {
            for (var i = 0; i < recs.length; i++) {
                var t = recs[i].target;
                if (t.closest && t.closest('.ossim-own')) continue;          // our own rendering
                if (!pending) { pending = true; Promise.resolve().then(function () { pending = false; fn(); }); }
                return;
            }
        }).observe(root, { childList: true, subtree: true, characterData: true });
    }

    /* ================================================================ */
    /* Workshop                                                          */
    /* ================================================================ */
    function workshop() {
        var view = document.getElementById('tab-view-algorithms');
        if (!view) return;
        watch(view, function () {
            var nav = view.querySelector('.algo-subnav');
            if (!nav) return;
            // Topic tabs: plain names as in the design; the original label stays in title.
            var active = null;
            nav.querySelectorAll('.algo-tab-btn').forEach(function (b) {
                if (!b.dataset.ossimLabel) {
                    var raw = b.textContent.trim(), name = null;
                    TOPICS.forEach(function (t) { if (!name && t[0].test(raw)) name = t[1]; });
                    if (name) { b.dataset.ossimLabel = name; b.title = plainLabel(raw); b.textContent = name; }
                }
                b.setAttribute('role', 'tab');
                b.setAttribute('aria-selected', b.classList.contains('active') ? 'true' : 'false');
                if (b.classList.contains('active')) active = b;
            });
            nav.setAttribute('role', 'tablist');
            nav.setAttribute('aria-label', 'Workshop topics');
            var pane = document.getElementById('algo-pane-content');
            if (!pane) return;
            pageHead(view, nav, pane, active ? active.dataset.ossimLabel || active.textContent.trim() : 'Workshop');
            shared(pane);
            if (document.getElementById('table-cpu-procs')) cpu(pane);
            if (document.getElementById('pr-comparison-container')) pageReplacement(pane);
            if (document.getElementById('disk-trajectory-output')) diskView(pane);
            if (document.getElementById('bankers-result-area')) bankers(pane);
        });
    }

    function pageHead(view, nav, pane, title) {
        var head = view.querySelector('.ossim-page-head');
        if (!head) {
            head = el('header', { class: 'ossim-page-head ossim-own' });
            nav.parentNode.insertBefore(head, nav);
        }
        var strip = pane.querySelector('.curricular-thread-strip');
        var links = strip ? [].slice.call(strip.querySelectorAll('button')) : [];
        var key = title + '|' + links.length;
        if (head.dataset.key === key) return;
        head.dataset.key = key;
        var parts = links.map(function (b, i) {
            var t = b.textContent.replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^The /, '');
            var verb = /Classroom/i.test(t) ? 'Theory in' : /Test/i.test(t) ? 'Practise in' : /Quest/i.test(t) ? 'Build it in' : 'See';
            return verb + ' <button type="button" class="ossim-link" data-strip="' + i + '">' + esc(t) + '</button>.';
        });
        head.innerHTML = '<h1>' + esc(title) + '</h1>' + (parts.length ? '<p>' + parts.join(' ') + '</p>' : '');
        head.onclick = function (e) {
            var b = e.target.closest('[data-strip]'); if (!b) return;
            var s = pane.querySelector('.curricular-thread-strip');
            var target = s && s.querySelectorAll('button')[+b.dataset.strip];
            if (target) target.click();
        };
    }

    /* ---------- CPU scheduling ---------- */
    function readProcs() {
        var rows = [];
        document.querySelectorAll('#table-cpu-procs tbody tr').forEach(function (tr, i) {
            var at = tr.querySelector('.proc-at'), bt = tr.querySelector('.proc-bt'), pr = tr.querySelector('.proc-prio');
            if (!at || !bt) return;
            rows.push({ tr: tr, i: i, pid: 'P' + (i + 1), at: at, bt: bt, pr: pr });
        });
        return rows;
    }

    function cpuProblems(rows) {
        var probs = [];
        rows.forEach(function (r) {
            [[r.at, 'arrival', 0], [r.bt, 'burst', 1], [r.pr, 'priority', 0]].forEach(function (f) {
                var inp = f[0]; if (!inp) return;
                var v = inp.value.trim(), ok = /^\d+$/.test(v) && +v >= f[2] && +v <= 100000;
                if (f[1] === 'burst' && ok && +v > 1000) ok = false;
                inp.setAttribute('aria-invalid', ok ? 'false' : 'true');
                if (!ok) probs.push({ inp: inp, text: r.pid + ' ' + f[1] + ': ' + (v === '' ? 'empty' : '"' + esc(v) + '"') });
            });
        });
        return probs;
    }

    function cpu(pane) {
        pane.classList.add('ossim-cpu');
        var table = document.getElementById('table-cpu-procs');
        var tableCard = table.closest('.xray-card');
        var ganttCard = document.getElementById('gantt-chart-area').closest('.xray-card');
        var metrics = document.getElementById('cpu-metrics-container');
        var cmpBox = document.getElementById('cpu-comparison-container');
        var runBtn = document.getElementById('btn-run-cpu-sim');
        if (runBtn) {
            var row = runBtn.closest('div[style*="justify-content"]') || runBtn.parentNode.parentNode;
            row.classList.add('ossim-run-row');
            var sel = document.getElementById('sel-cpu-algo');
            if (sel && !sel.closest('label') && !row.querySelector('.ossim-field-label')) {
                var lab = row.querySelector('label[for="sel-cpu-algo"]') || [].slice.call(row.querySelectorAll('span,b,label')).filter(function (n) { return /Algorithm/.test(n.textContent) && n.children.length === 0; })[0];
                if (lab) lab.classList.add('ossim-field-label');
            }
        }
        if (tableCard) tableCard.classList.add('ossim-table-card');
        if (ganttCard) ganttCard.classList.add('ossim-src-hidden');
        if (metrics) metrics.classList.add('ossim-src-hidden');

        // Section heading for the table
        if (tableCard && !tableCard.querySelector('.ossim-sec-head')) {
            tableCard.insertBefore(el('div', { class: 'ossim-sec-head ossim-own' },
                '<h2 id="ossim-wl">Workload and results</h2><p>Edit the white cells. Arrival 0 or later, burst 1 ms or more, whole numbers.</p>'), tableCard.firstChild);
        }
        if (tableCard && !tableCard.querySelector('.ossim-problems')) {
            tableCard.appendChild(el('div', { class: 'ossim-problems ossim-own', role: 'alert', hidden: '' }));
        }

        // Extra header cells and per-row result cells
        var thr = table.querySelector('thead tr');
        if (thr && !thr.dataset.ossimLabels) {
            thr.dataset.ossimLabels = '1';
            var names = ['Process', 'Arrival, ms', 'Burst, ms', 'Priority (lower runs first)'];
            [].slice.call(thr.children, 0, 4).forEach(function (th, k) { if (!th.title) th.title = th.textContent.trim(); th.textContent = names[k]; th.setAttribute('scope', 'col'); });
        }
        if (thr && !thr.querySelector('.ossim-res')) {
            ['Finishes at', 'Turnaround', 'Waiting'].forEach(function (h) { thr.appendChild(el('th', { class: 'ossim-res ossim-own', scope: 'col' }, h)); });
        }
        var rows = readProcs();
        rows.forEach(function (r) {
            if (!r.tr.querySelector('.ossim-res')) for (var k = 0; k < 3; k++) r.tr.appendChild(el('td', { class: 'ossim-res ossim-own mono' }, '&ndash;'));
            var first = r.tr.firstElementChild;
            if (first && !first.querySelector('.ossim-swatch')) first.insertBefore(el('span', { class: 'ossim-swatch ossim-own', style: 'background:' + COLORS[r.i % COLORS.length] }), first.firstChild);
            ['at', 'bt', 'pr'].forEach(function (k) { if (r[k]) r[k].setAttribute('aria-label', r.pid + ' ' + { at: 'arrival', bt: 'burst', pr: 'priority' }[k]); });
        });
        var tf = table.querySelector('tfoot.ossim-own');
        if (!tf) { tf = el('tfoot', { class: 'ossim-own' }); table.appendChild(tf); }

        // Timing diagram and comparison sections (ours)
        var fig = pane.querySelector('.ossim-timing');
        if (!fig) {
            fig = el('section', { class: 'ossim-timing ossim-own', 'aria-labelledby': 'ossim-td' });
            (ganttCard || tableCard).parentNode.insertBefore(fig, metrics ? metrics.nextSibling : (ganttCard || tableCard).nextSibling);
        }
        var cmp = pane.querySelector('.ossim-compare');
        if (!cmp) {
            cmp = el('section', { class: 'ossim-compare ossim-own', 'aria-labelledby': 'ossim-cmp' });
            fig.parentNode.insertBefore(cmp, fig.nextSibling);
        }
        if (cmpBox && !cmpBox.classList.contains('ossim-cmp-src')) cmpBox.classList.add('ossim-cmp-src');

        if (!pane.dataset.ossimBound) {
            pane.dataset.ossimBound = '1';
            pane.addEventListener('input', function (e) { if (e.target.matches('.proc-at, .proc-bt, .proc-prio')) checkCpu(false); });
        }
        checkCpu(false);
        renderCpu(fig, tf, rows);
        renderCompare(cmp);
        checkCpu(false);
    }

    function checkCpu(announce) {
        var rows = readProcs(), probs = cpuProblems(rows);
        var box = document.querySelector('#algo-pane-content .ossim-problems');
        if (box) {
            if (probs.length) {
                box.hidden = false;
                box.innerHTML = '<p><b>Fix ' + (probs.length === 1 ? 'this value' : 'these ' + probs.length + ' values') + ' to run.</b> Arrival and priority are whole numbers from 0; burst is a whole number from 1 to 1000 ms.</p><ul>' +
                    probs.map(function (p) { return '<li>' + p.text + '</li>'; }).join('') + '</ul>';
            } else { box.hidden = true; box.innerHTML = ''; }
        }
        ['btn-run-cpu-sim', 'btn-compare-cpu-algos'].forEach(function (id) {
            var b = document.getElementById(id); if (b) b.setAttribute('aria-disabled', probs.length ? 'true' : 'false');
        });
        var stale = document.querySelector('#algo-pane-content .ossim-stale');
        if (stale) stale.hidden = !probs.length;
        if (announce && probs.length) probs[0].inp.focus();
        return probs.length === 0;
    }

    function readSchedule() {
        var blocks = document.querySelectorAll('#gantt-chart-area .gantt-timeline-bar .gantt-block');
        if (!blocks.length) return null;
        var segs = [], t = 0;
        var total = num((document.getElementById('metric-total-duration') || {}).textContent);
        blocks.forEach(function (b) {
            var spans = b.querySelectorAll('span');
            var pid = spans[0] ? spans[0].textContent.trim() : '';
            var d = spans[1] ? num(spans[1].textContent) : NaN;
            if (isNaN(d) && total) d = parseFloat(b.style.width) / 100 * total;
            if (isNaN(d)) d = 0;
            segs.push({ pid: /^P\d+$/.test(pid) ? pid : null, start: t, end: t + d });
            t += d;
        });
        return { segs: segs, total: t };
    }

    function renderCpu(fig, tf, rows) {
        var sch = readSchedule();
        var algoSel = document.getElementById('sel-cpu-algo');
        var algoName = algoSel ? algoSel.options[algoSel.selectedIndex].text : '';
        if (!sch || !sch.total) {
            fig.innerHTML = '<div class="ossim-sec-head"><h2 id="ossim-td">Timing diagram</h2></div><p class="ossim-empty">Press Run Selected Algorithm to draw the Timing diagram and unlock the Step-by-Step Plot controls (Reset, Prev, Next, Auto-Play, Full Plot).</p>';
            tf.innerHTML = '';
            rows.forEach(function (r) { r.tr.querySelectorAll('td.ossim-res').forEach(function (c) { c.innerHTML = '&ndash;'; }); });
            return;
        }
        var procs = rows.map(function (r) {
            var mine = sch.segs.filter(function (s) { return s.pid === r.pid; });
            var fin = mine.length ? Math.max.apply(null, mine.map(function (s) { return s.end; })) : NaN;
            var at = num(r.at.value), bt = num(r.bt.value);
            return { r: r, segs: mine, at: at, bt: bt, fin: fin, tat: fin - at, wt: fin - at - bt };
        });
        // Results columns
        var maxWt = Math.max.apply(null, procs.map(function (p) { return isNaN(p.wt) ? -1 : p.wt; }));
        procs.forEach(function (p) {
            var c = p.r.tr.querySelectorAll('td.ossim-res');
            var v = [p.fin, p.tat, p.wt];
            for (var k = 0; k < 3; k++) c[k].textContent = isNaN(v[k]) ? '–' : fmt(v[k]);
            c[2].classList.toggle('ossim-strong', p.wt === maxWt && maxWt > 0);
        });
        var tat = (document.getElementById('metric-avg-tat') || {}).textContent || '';
        var wt = (document.getElementById('metric-avg-wt') || {}).textContent || '';
        var busy = sch.segs.filter(function (s) { return s.pid; }).reduce(function (a, s) { return a + (s.end - s.start); }, 0);
        var cols = (rows[0] && rows[0].tr.children.length) || 7;
        tf.innerHTML = '<tr><th scope="row">Average</th><td colspan="' + (cols - 4) + '" class="ossim-note">CPU busy ' + fmt(busy) + ' of ' + fmt(sch.total) + ' ms</td><td></td>' +
            '<td class="mono ossim-strong">' + esc(tat.trim()) + '</td><td class="mono ossim-strongest">' + esc(wt.trim()) + '</td></tr>';

        // Timing diagram
        var T = sch.total, pct = function (x) { return (x / T * 100) + '%'; };
        var step = [1, 2, 4, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000, 10000, 20000, 50000].filter(function (s) { return T / s <= 8; })[0] || Math.ceil(T / 8);
        var lanes = procs.map(function (p) {
            var color = COLORS[p.r.i % COLORS.length], html = '';
            if (!isNaN(p.at)) html += '<span class="ossim-arr" style="left:' + pct(Math.max(0, p.at)) + '"></span>';
            // ready and waiting: from arrival to finish, minus running time
            var cur = Math.max(0, p.at);
            p.segs.forEach(function (s) {
                if (s.start > cur) html += '<span class="ossim-ready" style="left:' + pct(cur) + ';width:' + pct(s.start - cur) + '"></span>';
                html += '<span class="ossim-run" style="left:' + pct(s.start) + ';width:' + pct(s.end - s.start) + ';background:' + color + '"></span>';
                cur = Math.max(cur, s.end);
            });
            return '<span class="ossim-lane-name">' + p.r.pid + '</span><div class="ossim-lane" style="color:' + color + ';background-size:' + pct(step) + ' 100%">' + html + '</div>';
        }).join('');
        var ticks = '';
        for (var x = 0; x < T - step / 2; x += step) ticks += '<span style="left:' + pct(x) + '">' + x + '</span>';
        ticks += '<span class="ossim-tick-end">' + fmt(T) + ' ms</span>';
        var desc = procs.map(function (p) {
            return p.r.pid + ' arrives at ' + p.at + ', runs ' + p.segs.map(function (s) { return fmt(s.start) + ' to ' + fmt(s.end); }).join(' and ') + (isNaN(p.fin) ? '' : ', finishes at ' + fmt(p.fin));
        }).join('. ') + '.';
        var longest = procs.filter(function (p) { return !isNaN(p.wt); }).sort(function (a, b) { return b.wt - a.wt; })[0];
        var fastest = procs.filter(function (p) { return !isNaN(p.tat); }).sort(function (a, b) { return a.tat - b.tat; })[0];
        var note = longest ? longest.r.pid + ' waits longest, ' + fmt(longest.wt) + ' ms (hatched on its lane). ' + (fastest ? fastest.r.pid + ' has the shortest turnaround, ' + fmt(fastest.tat) + ' ms.' : '') : '';
        var nextFigHtml =
            '<div class="ossim-sec-head"><h2 id="ossim-td">Timing diagram</h2>' +
            '<div class="ossim-legend"><span><i class="ossim-key-run"></i>Running</span><span><i class="ossim-key-ready ossim-ready"></i>Ready, waiting</span><span><i class="ossim-key-arr"></i>Arrives</span></div></div>' +
            '<figure role="img" aria-label="' + esc(algoName + ' timing diagram. ' + desc) + '"><div class="ossim-lanes">' + lanes +
            '<span class="ossim-lane-name ossim-axis-name">CPU</span><div class="ossim-axis mono">' + ticks + '</div></div></figure>' +
            (note ? '<p class="ossim-note">' + esc(note) + '</p>' : '') +
            '<p class="ossim-stale ossim-note" hidden>This result is from the last run. Fix the inputs above to run again.</p>';
        if (fig.dataset.ossimTdKey !== nextFigHtml) {
            fig.dataset.ossimTdKey = nextFigHtml;
            fig.innerHTML = nextFigHtml;
            if (window.__OSSIM_SCAN_STEP_PLOTS__) setTimeout(window.__OSSIM_SCAN_STEP_PLOTS__, 0);
        }
    }

    var ALGOS = [
        [/SRTF|Remaining/i, 'Shortest remaining time first', 'SRTF'],
        [/Priority/i, 'Priority, preemptive', 'Priority_Preemptive'],
        [/MLFQ|Multi-?Level/i, 'Multilevel feedback queue', 'MLFQ'],
        [/SJF|Shortest Job/i, 'Shortest job first', 'SJF'],
        [/FCFS|First.Come/i, 'First come, first served', 'FCFS'],
        [/RR|Round/i, 'Round robin', 'Round_Robin']
    ];

    function renderCompare(cmp) {
        var src = document.querySelector('#cpu-comparison-container table.algo-table');
        var box = document.getElementById('cpu-comparison-container');
        var shown = box && box.style.display !== 'none' && src;
        if (!shown) {
            cmp.innerHTML = '<div class="ossim-sec-head"><h2 id="ossim-cmp">Same workload, all algorithms</h2></div><p class="ossim-empty">Press Compare to run every selected algorithm on this workload.</p>';
            return;
        }
        var heads = [].map.call(src.querySelectorAll('thead th'), function (th) { return th.textContent; });
        var iT = heads.findIndex(function (h) { return /Turnaround/i.test(h); });
        var iW = heads.findIndex(function (h) { return /Waiting/i.test(h); });
        var list = [];
        src.querySelectorAll('tbody tr').forEach(function (tr) {
            var td = tr.children; var name = td[0] ? td[0].textContent.trim() : '';
            var a = ALGOS.filter(function (x) { return x[0].test(name); })[0];
            var q = name.match(/q\s*=\s*(\d+)/i) || [0, (document.getElementById('inp-rr-quantum') || {}).value];
            list.push({ name: a ? a[1] + (a[2] === 'Round_Robin' && q ? ', quantum ' + q[1] + ' ms' : '') : name, value: a ? a[2] : '', tat: num(td[iT] && td[iT].textContent), wt: num(td[iW] && td[iW].textContent) });
        });
        var fc = list.filter(function (x) { return x.value === 'FCFS'; })[0];
        var maxW = Math.max.apply(null, list.map(function (x) { return x.wt || 0; })) || 1;
        list.sort(function (a, b) { return a.wt - b.wt; });
        var cur = (document.getElementById('sel-cpu-algo') || {}).value;
        cmp.innerHTML = '<div class="ossim-sec-head"><h2 id="ossim-cmp">Same workload, ' + (list.length === 6 ? 'all six algorithms' : list.length + ' algorithms') + '</h2></div>' +
            '<div class="ossim-table-wrap"><table class="ossim-t"><thead><tr><th scope="col">Algorithm</th><th scope="col">Average waiting</th><th scope="col">Average turnaround</th><th scope="col">Waiting vs FCFS</th></tr></thead><tbody>' +
            list.map(function (x, k) {
                var d = fc && fc.wt ? (x.wt - fc.wt) / fc.wt * 100 : NaN;
                var dtxt = !fc ? '–' : x.value === 'FCFS' ? 'baseline' : (d > 0 ? '+' : d < 0 ? '−' : '') + Math.abs(d).toFixed(1) + '%';
                var dcls = x.value === 'FCFS' ? 'ossim-sub' : d < 0 ? 'ossim-good' : d > 0 ? 'ossim-bad' : '';
                return '<tr class="' + (k === 0 ? 'ossim-best' : '') + (x.value === cur ? ' ossim-cur' : '') + '"><th scope="row">' +
                    (x.value ? '<button type="button" class="ossim-rowbtn" data-algo="' + x.value + '">' + esc(x.name) + '</button>' : esc(x.name)) + '</th>' +
                    '<td><div class="ossim-bar"><span style="width:' + (x.wt / maxW * 80) + '%"></span><b class="mono">' + fmt(x.wt) + ' ms</b></div></td>' +
                    '<td class="mono">' + fmt(x.tat) + ' ms</td><td class="mono ' + dcls + '">' + dtxt + '</td></tr>';
            }).join('') + '</tbody></table></div>' +
            '<p class="ossim-note">Sorted by average waiting time. Select an algorithm to draw its timing diagram above. Open the full report for each timeline and notes.</p>';
        cmp.onclick = function (e) {
            var b = e.target.closest('[data-algo]'); if (!b) return;
            var sel = document.getElementById('sel-cpu-algo'), run = document.getElementById('btn-run-cpu-sim');
            if (!sel || !run) return;
            sel.value = b.dataset.algo; sel.dispatchEvent(new Event('change', { bubbles: true }));
            run.click();
            var t = document.querySelector('.ossim-timing'); if (t) t.scrollIntoView({ block: 'start', behavior: 'smooth' });
        };
    }

    /* ---------- Input checks for the Workshop topics ---------- */
    var GUARDS = {};   // button id -> inputs that must be valid before the bundle runs it

    function guardField(inp, validate, ids) {
        if (!inp || inp.dataset.ossimChecked) return;
        inp.dataset.ossimChecked = '1';
        var id = 'ossim-err-' + inp.id;
        var msg = el('p', { id: id, class: 'ossim-field-err ossim-own', hidden: '' });
        inp.insertAdjacentElement('afterend', msg);
        inp.setAttribute('aria-describedby', id);
        ids.forEach(function (b) { (GUARDS[b] = GUARDS[b] || []).push(inp); });
        inp._ossimCheck = function () {
            var m = validate(inp.value.trim(), inp);
            inp.setAttribute('aria-invalid', m ? 'true' : 'false');
            msg.hidden = !m; msg.textContent = m || '';
            ids.forEach(function (b) {
                var btn = document.getElementById(b); if (!btn) return;
                var bad = (GUARDS[b] || []).some(function (x) { return x.isConnected && x.getAttribute('aria-invalid') === 'true'; });
                btn.setAttribute('aria-disabled', bad ? 'true' : 'false');
            });
            return !m;
        };
        inp.addEventListener('input', inp._ossimCheck);
        inp._ossimCheck();
    }
    function intIn(v, lo, hi) { return /^\d+$/.test(v) && +v >= lo && +v <= hi; }
    function listOf(v, lo, hi) { var t = v.split(/[\s,]+/).filter(Boolean); return t.length > 0 && t.every(function (x) { return intIn(x, lo, hi); }); }

    function checks() {
        var f = document.getElementById('inp-pr-frames');
        if (f) guardField(f, function (v, i) {
            var lo = Math.max(1, +i.min || 1), hi = +i.max || 10;
            return intIn(v, lo, hi) ? null : 'Use ' + lo + ' to ' + hi + ' frames.' + (v === '' || +v === 0 ? ' With 0 frames no page can be loaded.' : '');
        }, ['btn-run-pr-sim', 'btn-compare-all-pr', 'btn-belady-demo']);
        var s = document.getElementById('inp-pr-stream');
        if (s) guardField(s, function (v) { return listOf(v, 0, 9999) ? null : 'Enter page numbers separated by commas or spaces, for example 7, 0, 1, 2.'; }, ['btn-run-pr-sim', 'btn-compare-all-pr']);
        var h = document.getElementById('inp-disk-head');
        var hiCyl = h && +h.max ? +h.max : 199;
        if (h) guardField(h, function (v) { return intIn(v, 0, hiCyl) ? null : 'The head position is a cylinder number from 0 to ' + hiCyl + '.'; }, ['btn-run-disk-sim', 'btn-compare-all-disk']);
        var r = document.getElementById('inp-disk-requests');
        if (r) guardField(r, function (v) { return listOf(v, 0, hiCyl) ? null : 'Enter cylinder numbers from 0 to ' + hiCyl + ', separated by commas or spaces.'; }, ['btn-run-disk-sim', 'btn-compare-all-disk']);
        ['req-a', 'req-b', 'req-c', 'req-d'].forEach(function (k) {
            var q = document.getElementById(k);
            if (q) guardField(q, function (v) { return intIn(v, 0, 999) ? null : 'Use a whole number from 0.'; }, ['btn-eval-request']);
        });
    }

    // Hold back Run and Compare while inputs are invalid (capture phase, before the bundle's handlers).
    document.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('button[id]');
        if (!b) return;
        var bad = false, first = null;
        if (b.id === 'btn-run-cpu-sim' || b.id === 'btn-compare-cpu-algos') bad = !checkCpu(true);
        else if (GUARDS[b.id]) {
            GUARDS[b.id].forEach(function (x) { if (x.isConnected && x._ossimCheck && !x._ossimCheck() && !first) first = x; });
            if (first) { bad = true; first.focus(); }
        }
        if (bad) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);

    /* ---------- Shared look for every topic ---------- */
    var PRIMARY = ['btn-run-cpu-sim', 'btn-run-pr-sim', 'btn-run-disk-sim', 'btn-run-bankers', 'btn-eval-request', 'btn-slice-address'];
    var KEEP = /^(CPU|FIFO|LRU|OPT|FCFS|SJF|SRTF|RR|MLFQ|THM|SSD|NVMe|FTL|RAG|PID|MMU|TLB|OS|SCAN|LOOK|C-SCAN|C-LOOK|SSTF|GC|P\d|R\d|N|CS)$/;
    var PROPER = /^(Belady|Peterson|Banker|Denning|Dijkstra|Coffman|Silberschatz)('s)?$/;

    function sentence(t) {
        return t.replace(/\s+/g, ' ').trim().split(' ').map(function (w, i, all) {
            var core = w.replace(/^[^\w]+|[^\w']+$/g, '');
            var first = i === 0 || (i === 1 && /^\d+\.$/.test(all[0]));   // "2. Bounded ..." keeps its capital
            if (/^[A-Z][a-z]+(-[A-Za-z][a-z]+)+$/.test(core)) return w.replace(core, first ? core.charAt(0) + core.slice(1).toLowerCase() : core.toLowerCase());
            if (!core || first || KEEP.test(core) || PROPER.test(core) || /[A-Z].*[A-Z]/.test(core) || /\d/.test(core)) return w;
            return w.replace(core, core.charAt(0).toLowerCase() + core.slice(1));
        }).join(' ');
    }

    function shared(pane) {
        pane.classList.add('ossim-ws');
        pane.querySelectorAll('.xray-title').forEach(function (t) {
            if (t.dataset.ossimTitle) return;
            var txt = t.textContent.replace(/[←-⯿\uD800-\uDFFF️]/g, '').replace(/\s+/g, ' ').trim();
            if (!txt) return;
            t.dataset.ossimTitle = '1';
            var span = el('span', { class: 'ossim-title-text ossim-own' }, esc(sentence(txt)));
            t.setAttribute('role', 'heading'); t.setAttribute('aria-level', '2');
            [].slice.call(t.childNodes).forEach(function (n) {
                if (n.nodeType === 3) { if (n.textContent.trim()) { var w = document.createElement('span'); w.className = 'ossim-src-text'; n.parentNode.replaceChild(w, n); w.appendChild(n); } }
                else n.classList.add('ossim-src-text');
            });
            t.appendChild(span);
        });
        PRIMARY.forEach(function (id) { var b = document.getElementById(id); if (b && pane.contains(b)) b.classList.add('ossim-primary'); });
        checks();
    }

    /* ---------- Comparison tables in the CPU style ---------- */
    function compareTable(o) {
        var src = o.src, host = o.host;
        if (!src) {
            var e = '<div class="ossim-sec-head"><h2>' + esc(o.title) + '</h2></div><p class="ossim-empty">' + esc(o.empty) + '</p>';
            if (host.dataset.key !== e) { host.dataset.key = e; host.innerHTML = e; }
            return;
        }
        var heads = [].map.call(src.querySelectorAll('thead th'), function (th) { return th.textContent; });
        var iM = heads.findIndex(function (h) { return o.metric.test(h); });
        if (iM < 0) iM = 1;
        var iX = o.extraCol ? heads.findIndex(function (h) { return o.extraCol.test(h); }) : -1;
        var sel = document.getElementById(o.select);
        var list = [];
        src.querySelectorAll('tbody tr').forEach(function (tr) {
            if (!tr.children[0]) return;
            var name = plainLabel(tr.children[0].textContent);
            var v = num(tr.children[iM] && tr.children[iM].textContent);
            if (isNaN(v)) return;
            var opt = sel ? [].filter.call(sel.options, function (op) { var k = o.key(op.text + ' ' + op.value); return k && k === o.key(name); })[0] : null;
            list.push({ name: name, v: v, value: opt ? opt.value : '', x: iX >= 0 && tr.children[iX] ? tr.children[iX].textContent.trim() : '' });
        });
        if (!list.length) { host.innerHTML = ''; host.dataset.key = ''; return; }
        var base = list.filter(function (x) { return o.key(x.name) === o.baseKey; })[0];
        var max = Math.max.apply(null, list.map(function (x) { return x.v; })) || 1;
        list.sort(function (a, b) { return a.v - b.v; });
        var cur = sel ? sel.value : '';
        var html = '<div class="ossim-sec-head"><h2>' + esc(o.title) + '</h2></div>' +
            '<div class="ossim-table-wrap"><table class="ossim-t"><thead><tr><th scope="col">' + esc(o.col0) + '</th><th scope="col">' + esc(o.metricName) + '</th>' +
            (iX >= 0 ? '<th scope="col">' + esc(o.extraName) + '</th>' : '') + '<th scope="col">' + esc(o.vsName) + '</th></tr></thead><tbody>' +
            list.map(function (x, k) {
                var d = base && base.v ? (x.v - base.v) / base.v * 100 : NaN;
                var dt = !base ? '–' : x === base ? 'baseline' : (d > 0 ? '+' : d < 0 ? '−' : '') + Math.abs(d).toFixed(1) + '%';
                var dc = x === base ? 'ossim-muted' : d < 0 ? 'ossim-good' : d > 0 ? 'ossim-bad' : '';
                return '<tr class="' + (k === 0 ? 'ossim-best' : '') + (x.value && x.value === cur ? ' ossim-cur' : '') + '"><th scope="row">' +
                    (x.value ? '<button type="button" class="ossim-rowbtn" data-val="' + esc(x.value) + '">' + esc(x.name) + '</button>' : esc(x.name)) + '</th>' +
                    '<td><div class="ossim-bar"><span style="width:' + (x.v / max * 70) + '%"></span><b class="mono">' + fmt(x.v) + (o.unit ? ' ' + o.unit : '') + '</b></div></td>' +
                    (iX >= 0 ? '<td class="mono">' + esc(x.x) + '</td>' : '') +
                    '<td class="mono ' + dc + '">' + dt + '</td></tr>';
            }).join('') + '</tbody></table></div><p class="ossim-note">' + esc(o.note) + '</p>';
        if (host.dataset.key !== html) { host.dataset.key = html; host.innerHTML = html; }
        host.onclick = function (ev) {
            var b = ev.target.closest('[data-val]'); if (!b || !sel) return;
            sel.value = b.dataset.val; sel.dispatchEvent(new Event('change', { bubbles: true }));
            var run = document.getElementById(o.run); if (run) run.click();
        };
    }

    function section(pane, cls, before) {
        var s = pane.querySelector('.' + cls);
        if (!s) {
            s = el('section', { class: cls + ' ossim-own ossim-sec' });
            if (before && before.parentNode) before.parentNode.insertBefore(s, before); else pane.appendChild(s);
        }
        return s;
    }
    function shown(box) { return box && box.style.display !== 'none' && getComputedStyle(box).display !== 'none'; }

    /* ---------- Page replacement ---------- */
    function prKey(t) { t = t.toUpperCase(); return /OPT|OPTIMAL/.test(t) ? 'OPT' : /LRU|LEAST/.test(t) ? 'LRU' : /CLOCK|SECOND/.test(t) ? 'CLOCK' : /FIFO|FIRST-IN|FIRST IN/.test(t) ? 'FIFO' : ''; }
    function pageReplacement(pane) {
        var box = document.getElementById('pr-comparison-container');
        if (!box) return;
        compareTable({
            src: shown(box) ? box.querySelector('table.algo-table') : null, host: section(pane, 'ossim-pr-compare', box),
            title: 'All four policies on this reference string', empty: 'Press Compare All 4 Replacement Policies to run every policy on the same reference string.',
            metric: /Faults/i, metricName: 'Page faults', extraCol: /Hit Rate/i, extraName: 'Hit rate', col0: 'Policy', vsName: 'Faults vs FIFO', unit: '',
            key: prKey, baseKey: 'FIFO', select: 'sel-pr-algo', run: 'btn-run-pr-sim',
            note: 'Fewest faults first. Select a policy to show its frame trace above. Open the full report for notes on each one.'
        });
    }

    /* ---------- Disk scheduling ---------- */
    function diskKey(t) {
        t = t.toUpperCase();
        return /C-LOOK|CLOOK|CIRCULAR LOOK/.test(t) ? 'CLOOK' : /C-SCAN|CSCAN|CIRCULAR SCAN/.test(t) ? 'CSCAN' : /SSTF|SHORTEST/.test(t) ? 'SSTF' :
            /FCFS|FIRST-COME|FIRST COME/.test(t) ? 'FCFS' : /LOOK/.test(t) ? 'LOOK' : /SCAN|ELEVATOR/.test(t) ? 'SCAN' : '';
    }
    function diskView(pane) {
        var out = document.getElementById('disk-trajectory-output');
        if (out) {
            var card = out.closest('.xray-card') || out;
            var host = section(pane, 'ossim-disk-chart', card.nextSibling);
            var txt = out.textContent || '';
            var m = txt.match(/(\d+(?:\s*[\u2192\u2794\u279C>-]+\s*\d+)+)/);
            var pts = m ? (m[1].match(/\d+/g) || []).map(Number) : [];
            var html;
            if (pts.length < 2) {
                html = '<div class="ossim-sec-head"><h2>Head movement</h2></div><p class="ossim-empty">Press Compute Seek Trajectory to draw the path of the disk arm.</p>';
            } else {
                var sel = document.getElementById('sel-disk-algo');
                var algo = sel && sel.selectedOptions[0] ? plainLabel(sel.selectedOptions[0].text) : '';
                var hInp = document.getElementById('inp-disk-head'), headZero = !!hInp && hInp.value.trim() !== '' && +hInp.value === 0;
                var hi = Math.max(199, Math.max.apply(null, pts));
                var W = 760, T = 26, step = 26, H = T + (pts.length - 1) * step + 14, L = 16, R = 40;
                var x = function (c) { return (L + c / hi * (W - L - R)).toFixed(1); };
                var y = function (i) { return T + i * step; };
                var total = 0; for (var i = 1; i < pts.length; i++) total += Math.abs(pts[i] - pts[i - 1]);
                var g = '';
                for (var c = 0; c <= hi; c += 50) g += '<line x1="' + x(c) + '" x2="' + x(c) + '" y1="' + (T - 8) + '" y2="' + (H - 4) + '" stroke="#E3E8E4"/><text x="' + x(c) + '" y="12" text-anchor="middle">' + c + '</text>';
                var path = pts.map(function (p, i) { return (i ? 'L' : 'M') + x(p) + ' ' + y(i); }).join(' ');
                var dots = pts.map(function (p, i) { return '<circle cx="' + x(p) + '" cy="' + y(i) + '" r="' + (i ? 3.5 : 5) + '" fill="' + (i ? '#2356C2' : '#17212B') + '"/>' +
                    // label on the side the arm is not about to move towards
                    (function () { var nx = i + 1 < pts.length ? pts[i + 1] : pts[i - 1], left = nx > p && +x(p) > 46;
                        return '<text x="' + (+x(p) + (left ? -8 : 8)) + '" y="' + (y(i) + 4) + '" text-anchor="' + (left ? 'end' : 'start') + '">' + p + '</text>'; })(); }).join('');
                html = '<div class="ossim-sec-head"><h2>Head movement</h2><p>' + esc(algo) + ': <b class="mono">' + total + ' cylinders</b> over ' + (pts.length - 1) + ' moves</p></div>' +
                    '<figure class="ossim-disk-fig"><svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" class="mono" role="img" aria-label="' + esc('Head path ' + pts.join(', ') + '. Total ' + total + ' cylinders.') + '">' + g +
                    '<path d="' + path + '" fill="none" stroke="#2356C2" stroke-width="2"/>' + dots + '</svg></figure>' +
                    '<p class="ossim-note">Cylinders run left to right. Each row down is one move of the arm, starting from the head at ' + pts[0] + '.</p>' +
                    (headZero && pts[0] !== 0 ? '<p class="ossim-field-err">You entered head position 0, but this simulator ignores 0 and used ' + pts[0] + '. Use 1 for a close result.</p>' : '');
            }
            if (host.dataset.key !== html) {
                host.dataset.key = html;
                host.innerHTML = html;
                if (window.__OSSIM_SCAN_STEP_PLOTS__) setTimeout(window.__OSSIM_SCAN_STEP_PLOTS__, 0);
            }
        }
        var box = document.getElementById('disk-comparison-container');
        if (box) compareTable({
            src: shown(box) ? box.querySelector('table.algo-table') : null, host: section(pane, 'ossim-disk-compare', box),
            title: 'All six schedulers on these requests', empty: 'Press Compare All 6 Disk Schedulers to run every scheduler on the same requests.',
            metric: /Total Head/i, metricName: 'Total head movement', col0: 'Scheduler', vsName: 'vs FCFS', unit: 'cyl',
            key: diskKey, baseKey: 'FCFS', select: 'sel-disk-algo', run: 'btn-run-disk-sim',
            note: 'Shortest total movement first. Select a scheduler to draw its path above. Open the full report for notes on each one.'
        });
    }

    /* ---------- Banker's algorithm ---------- */
    function bankers(pane) {
        var cards = [].slice.call(pane.querySelectorAll('.xray-card')).filter(function (c) {
            var t = c.querySelector('.xray-title'); return t && c.querySelector('table.algo-table') && /Allocation|Maximum|Need/i.test(t.textContent);
        });
        if (cards.length < 3) return;
        var grab = function (re) {
            var c = cards.filter(function (k) { return re.test(k.querySelector('.xray-title').textContent); })[0];
            return c ? [].map.call(c.querySelectorAll('tbody tr'), function (tr) { return [].map.call(tr.children, function (td) { return td.textContent.trim(); }); }) : [];
        };
        var A = grab(/Allocation/i), M = grab(/Maximum/i), N = grab(/Need/i);
        var heads = [].map.call(cards[0].querySelectorAll('thead th'), function (th) { return th.textContent.trim(); }).slice(1);
        var wrap = cards[0].parentNode;
        wrap.classList.add('ossim-src-hidden');
        var host = section(pane, 'ossim-bank-table', wrap);
        var am = pane.textContent.match(/Available\s*=\s*\[([^\]]+)\]/);
        var avail = am ? am[1].replace(/\s+/g, ' ') : '';
        var g = function (row, cls) { return row.slice(1).map(function (v) { return '<td class="mono' + (cls || '') + '">' + esc(v) + '</td>'; }).join(''); };
        var hs = function (cls) { return heads.map(function (h) { return '<th scope="col" class="mono' + (cls || '') + '">' + esc(h) + '</th>'; }).join(''); };
        var html = '<div class="ossim-sec-head"><h2>Processes and resources</h2><p>Available <span class="mono">' + esc(avail || '–') + '</span></p></div>' +
            '<div class="ossim-table-wrap"><table class="ossim-t ossim-bank"><thead><tr><th rowspan="2" scope="col">Process</th>' +
            '<th colspan="' + heads.length + '" scope="colgroup">Allocated</th><th colspan="' + heads.length + '" scope="colgroup">Maximum</th>' +
            '<th colspan="' + heads.length + '" scope="colgroup" class="ossim-need">Still needs</th></tr><tr>' + hs() + hs() + hs(' ossim-need') + '</tr></thead><tbody>' +
            A.map(function (r, i) { return '<tr><th scope="row">' + esc(r[0]) + '</th>' + g(r) + g(M[i] || []) + g(N[i] || [], ' ossim-need') + '</tr>'; }).join('') +
            '</tbody></table></div><p class="ossim-note">Still needs is maximum minus allocated. Run Safety Algorithm looks for an order in which every process can finish.</p>';
        if (host.dataset.key !== html) { host.dataset.key = html; host.innerHTML = html; }
        var r = document.getElementById('bankers-result-area');
        if (r) {
            var t = r.textContent || '';
            var bad = /UNSAFE|DENIED|DEADLOCK|EXCEED|REJECT/i.test(t);
            r.classList.toggle('ossim-err', bad);
            r.classList.toggle('ossim-ok', !bad && /SAFE|GRANTED/i.test(t));
        }
    }

    /* ================================================================ */
    /* OS Builder Quest                                                  */
    /* ================================================================ */
    var LEVELS = ['Snap modules', 'Order the logic', 'Fill in C', 'Meet the API spec', 'Survive stress tests', 'Port to x86 or RISC-V'];
    var SUBSYS = ['Boot, GDT/IDT and the user stack', 'Timer interrupts and alarms', 'Scheduling and priority donation', 'System calls and trap dispatch',
        'fork, exec, wait and copy-on-write', 'Semaphores and mutexes', 'Pipes and shared memory', 'Two-level paging and page faults', 'Swapping and mmap', 'Buffer cache and file systems'];

    function setHtml(node, html) { if (node.dataset.key !== html) { node.dataset.key = html; node.innerHTML = html; } }

    // The bundle's scorecard reads 0 after a reload until the next quest is passed, so use its saved progress.
    function questStats() {
        try {
            var j = JSON.parse(localStorage.getItem('ossim_v2_osb_progress'));
            var q = j.completedQuests;
            return {
                done: Object.keys(q).filter(function (k) { return Object.keys(q[k]).some(function (l) { return q[k][l] === true; }); }).length + ' of 10',
                badges: String((j.badges || []).length), lines: String(j.linesOfCode || 0)
            };
        } catch (e) { return null; }
    }

    function quest() {
        var view = document.getElementById('tab-view-quest');
        if (!view) return;
        watch(view, function () {
            var wrap = view.querySelector('.quest-view-wrapper');
            if (!wrap) return;
            wrap.classList.add('ossim-quest');
            var val = function (id) { var e = document.getElementById(id); return e ? e.textContent.trim() : ''; };
            var bar = wrap.querySelector('.quest-header-bar');
            if (bar) {
                var qs = questStats() || { done: val('quest-score-completed').replace(/\s*\/\s*/, ' of ') || '0 of 10', badges: val('quest-score-badges') || '0', lines: val('quest-score-lines') || '0' };
                var head = bar.querySelector('.ossim-quest-head');
                if (!head) { head = el('div', { class: 'ossim-quest-head ossim-own' }); bar.insertBefore(head, bar.firstChild); }
                setHtml(head, '<h1>OS Builder Quest</h1>' +
                    '<p>Build a small kernel one subsystem at a time. The material follows eXpOS (NITC), Pintos (Stanford) and xv6 (MIT 6.S081). Each level asks more of you, from snapping in finished modules to porting the kernel to another instruction set.</p>' +
                    '<p class="ossim-quest-stats"><span><b class="mono">' + esc(qs.done) + '</b> subsystems done</span>' +
                    '<span><b class="mono">' + esc(qs.badges) + '</b> kernel badges</span>' +
                    '<span><b class="mono">' + esc(qs.lines) + '</b> lines of C written</span></p>');
                var reset = document.getElementById('btn-osb-reset-progress');
                if (reset && reset.textContent.trim() !== 'Reset quest progress') reset.textContent = 'Reset quest progress';
            }
            var deck = document.getElementById('quest-level-deck');
            if (deck) {
                if (!wrap.querySelector('.ossim-lv-head')) deck.parentNode.insertBefore(el('h2', { class: 'ossim-lv-head ossim-own', id: 'ossim-lv-h' }, 'Level'), deck);
                deck.setAttribute('aria-labelledby', 'ossim-lv-h');
                deck.querySelectorAll('.quest-level-card').forEach(function (c) {
                    var lv = +c.dataset.level, prog = c.querySelector('.quest-level-card-progress');
                    var p = prog ? prog.textContent.trim() : '', pm = p.match(/(\d+)\s*\/\s*(\d+)\s*(.*)/);
                    var pt = pm ? pm[1] + ' of ' + pm[2] + ' ' + pm[3].toLowerCase() : p;
                    var mine = c.querySelector('.ossim-lv');
                    if (!mine) { mine = el('span', { class: 'ossim-lv ossim-own' }); c.appendChild(mine); }
                    setHtml(mine, '<span class="mono ossim-lv-num">' + lv + '</span><span class="ossim-lv-name">' + esc(LEVELS[lv] || '') + '</span>' +
                        '<span class="ossim-lv-prog' + (pm && pm[1] === pm[2] ? ' ossim-good' : '') + '">' + esc(pt) + '</span>');
                    var t = c.querySelector('.quest-level-card-title');
                    var lab = 'Level ' + lv + ', ' + (LEVELS[lv] || '') + '. ' + (t ? t.textContent.trim() : '') + '. ' + pt;
                    if (c.getAttribute('aria-label') !== lab) c.setAttribute('aria-label', lab);
                });
            }
            var rib = document.getElementById('quest-track-ribbon');
            if (rib) {
                if (!rib.getAttribute('aria-label')) rib.setAttribute('aria-label', 'Subsystems');
                var lastOpen = -1;
                rib.querySelectorAll('.quest-track-btn').forEach(function (b) {
                    var i = +b.dataset.questIdx, locked = b.dataset.locked === 'true';
                    if (!locked) lastOpen = Math.max(lastOpen, i);
                    var mine = b.querySelector('.ossim-subsys');
                    if (!mine) { mine = el('span', { class: 'ossim-subsys ossim-own' }); b.appendChild(mine); }
                    setHtml(mine, '<span class="mono ossim-subsys-num">' + (i + 1) + '</span><span class="ossim-subsys-name">' + esc(SUBSYS[i] || '') + '</span>');
                    var cur = b.classList.contains('active');
                    if (cur && b.getAttribute('aria-current') !== 'step') b.setAttribute('aria-current', 'step');
                    if (!cur && b.hasAttribute('aria-current')) b.removeAttribute('aria-current');
                });
                var note = rib.querySelector('.ossim-lock-note');
                if (!note) { note = el('p', { class: 'ossim-lock-note ossim-own' }); rib.appendChild(note); }
                var nt = lastOpen >= 0 && lastOpen < 9 ? 'Pass subsystem ' + (lastOpen + 1) + ' at this level to open subsystem ' + (lastOpen + 2) + '.' : '';
                if (note.textContent !== nt) note.textContent = nt;
            }
            var stage = document.getElementById('quest-stage-container');
            if (stage && !wrap.querySelector('.ossim-work-head')) stage.parentNode.insertBefore(el('h2', { class: 'ossim-work-head ossim-own' }, 'Work area'), document.getElementById('quest-guidance-deck') || stage);
        });
    }

    /* ================================================================ */
    /* Test Centre                                                       */
    /* ================================================================ */
    var TOPIC_NAMES = {
        'ALL': 'All topics', 'unit1-hw': 'Hardware and the OS', 'unit1-proc': 'Processes and threads', 'unit1-sched': 'CPU scheduling',
        'unit2-sync': 'IPC and synchronisation', 'unit2-deadlock': 'Deadlocks', 'unit3-mem': 'Memory and paging', 'unit3-vm': 'Virtual memory',
        'unit3-disk': 'Storage and disks', 'unit4-virt': 'Virtualisation and containers'
    };
    var tc = { idx: 0, key: '' };
    function showAll() { try { return localStorage.getItem('ossim-tc-all') === '1'; } catch (e) { return false; } }

    function testCentre() {
        var view = document.getElementById('tab-view-challenge');
        if (!view) return;
        view.addEventListener('click', function (e) {
            var nav = e.target.closest('[data-tc]');
            if (nav) {
                var a = nav.dataset.tc;
                if (a === 'prev') tc.idx--; else if (a === 'next') tc.idx++;
                else if (a === 'all') { try { localStorage.setItem('ossim-tc-all', showAll() ? '0' : '1'); } catch (x) { /* storage off */ } }
                renderTc(true);
                return;
            }
            var f = e.target.closest('.btn-topic-filter');
            if (f) { tc.idx = 0; tc.topic = f.dataset.ossimLabel || ''; tc.key = ''; renderTc(false); }
        });
        watch(view, function () { renderTc(false); });
    }

    function renderTc(focus) {
        var view = document.getElementById('tab-view-challenge');
        var box = document.getElementById('chal-questions-container');
        if (!view || !box) return;
        var root = box.parentNode;
        root.classList.add('ossim-tc');
        var all = showAll();
        document.documentElement.classList.toggle('ossim-tc-paged', !all);

        // Intro and progress (ours), above the bundle's title block, which is kept but hidden
        var intro = root.querySelector('.ossim-tc-intro');
        if (!intro) {
            intro = el('div', { class: 'ossim-tc-intro ossim-own' });
            root.insertBefore(intro, root.firstChild);
        }
        var sc = (document.getElementById('chal-scorecard') || {}).textContent || '';
        var att = sc.match(/ATTEMPTED:\s*(\d+)\s*\/\s*(\d+)/i), cor = sc.match(/SCORE:\s*(\d+)/i), acc = sc.match(/ACCURACY:\s*(\d+)/i);
        var done = att ? +att[1] : 0, pool = att ? +att[2] : 100;
        var html = '<h1>Test Centre</h1><p>' + pool + ' problems from units 1 to 4, with worked solutions.</p>' +
            '<div class="ossim-progress"><div><span>Answered</span><span class="mono">' + done + ' of ' + pool + '</span></div>' +
            '<div class="ossim-meter" role="progressbar" aria-label="Questions answered" aria-valuemin="0" aria-valuemax="' + pool + '" aria-valuenow="' + done + '"><span style="width:' + (done / pool * 100) + '%"></span></div>' +
            '<p>' + (cor ? cor[1] : 0) + ' correct, ' + (acc ? acc[1] : 0) + '% accuracy</p></div>';
        if (intro.dataset.html !== html) { intro.innerHTML = html; intro.dataset.html = html; }

        // Topic list: plain names and counts
        var filters = root.querySelectorAll('.btn-topic-filter');
        filters.forEach(function (b) {
            if (!b.dataset.ossimLabel) {
                var m = b.textContent.match(/\((\d+)\)/);
                var name = TOPIC_NAMES[b.dataset.cat] || plainLabel(b.textContent.replace(/\(\d+\)/, ''));
                b.dataset.ossimLabel = name;
                b.title = plainLabel(b.textContent);
                b.innerHTML = '<span class="ossim-radio" aria-hidden="true"></span><span class="ossim-topic">' + esc(name) + '</span><span class="mono ossim-count">' + (m ? m[1] : '') + '</span>';
            }
            b.setAttribute('aria-pressed', b.classList.contains('active') ? 'true' : 'false');
        });
        var bar = filters[0] && filters[0].parentNode;
        if (bar) {
            bar.classList.add('ossim-topics');
            var lbl = bar.querySelector(':scope > span');
            if (lbl && /Filter/i.test(lbl.textContent)) lbl.textContent = 'Topic';
            bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Topic');
            var tools = bar.querySelector('.ossim-tc-tools');
            if (!tools) { tools = el('div', { class: 'ossim-tc-tools ossim-own' }); bar.appendChild(tools); }
            var t = '<button type="button" class="ossim-link" data-tc="all">' + (all ? 'Show one question at a time' : 'Show all questions on one page') + '</button>';
            if (tools.innerHTML !== t) tools.innerHTML = t;
        }

        // One question at a time
        var cards = [].slice.call(box.querySelectorAll(':scope > .xray-card'));
        var activeF = root.querySelector('.btn-topic-filter.active');
        var topic = tc.topic || (activeF ? activeF.dataset.ossimLabel : 'All topics');
        var key = topic + ':' + cards.length + ':' + (cards[0] ? cards[0].id : '');
        if (key !== tc.key) { tc.key = key; tc.idx = 0; }
        tc.idx = Math.max(0, Math.min(tc.idx, cards.length - 1));
        cards.forEach(function (c, i) {
            c.classList.toggle('ossim-current', i === tc.idx);
            var q = c.id.replace('quiz-card-', '');
            var lab = c.querySelector('[id^="options-group-"]');
            if (lab && !lab.getAttribute('role')) { lab.setAttribute('role', 'radiogroup'); lab.setAttribute('aria-label', 'Answer options for question ' + q); }
        });
        var cur = cards[tc.idx];
        var top = root.querySelector('.ossim-qline');
        if (!top) { top = el('div', { class: 'ossim-qline ossim-own' }); box.parentNode.insertBefore(top, box); }
        var line = all ? '<span>' + esc(topic) + ', ' + cards.length + ' questions</span>' :
            (cur ? '<span>' + esc(topic) + ', question ' + (tc.idx + 1) + ' of ' + cards.length + '</span><span class="mono">Q' + cur.id.replace('quiz-card-', '') + '</span>' : '');
        if (top.innerHTML !== line) top.innerHTML = line;
        var nav = root.querySelector('.ossim-qnav');
        if (!nav) { nav = el('nav', { class: 'ossim-qnav ossim-own', 'aria-label': 'Questions' }); box.parentNode.insertBefore(nav, box.nextSibling); }
        var navHtml = all ? '' :
            '<button type="button" class="ossim-btn-outline" data-tc="prev"' + (tc.idx === 0 ? ' disabled' : '') + '>Previous question</button>' +
            '<button type="button" class="ossim-btn-primary" data-tc="next"' + (tc.idx >= cards.length - 1 ? ' disabled' : '') + '>Next question</button>';
        if (nav.innerHTML !== navHtml) nav.innerHTML = navHtml;
        if (focus && cur && !all) {
            var h = cur.children[1]; if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
            var sc2 = document.getElementById('app-viewport'); cur.scrollIntoView({ block: 'nearest' });
            if (sc2) { /* keep the question line in view */ top.scrollIntoView({ block: 'start' }); }
        }
    }

    function start() { workshop(); testCentre(); quest(); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
