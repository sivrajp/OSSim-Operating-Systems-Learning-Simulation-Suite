/**
 * OSSim "Datasheet" reskin — colour mapping engine (proposal, not part of the protected runtime).
 *
 * The original theme is dark (navy/charcoal surfaces, pale text). The redesign is a cool paper
 * ground with blue-black ink, one blue for actions and red reserved for faults.
 *
 * This file is used twice:
 *   1. In the browser: it re-maps colours in inline `style` attributes and SVG `fill`/`stroke`
 *      attributes that the runtime bundle generates, so dynamically drawn UI matches the new theme.
 *   2. In Node (tools/reskin/build-redesign-css.mjs): the same mapping generates css/redesign.css
 *      from the original stylesheets, which are left untouched.
 *
 * Remove <link href="css/redesign.css"> and <script src="js/ossim-reskin.js"> from index.html
 * to return to the original look.
 */
(function (root) {
    'use strict';

    // ---- Palette (from the redesign mockups) -------------------------------------------------
    var P = {
        ink: [23, 33, 43],        // #17212B  primary text
        ink2: [45, 56, 66],       // #2D3842
        sub: [74, 85, 96],        // #4A5560  secondary text
        muted: [84, 95, 105],     // #545F69  muted text (darkened so it passes AA on tinted panels)
        line: [211, 218, 212],    // #D3DAD4  hairlines
        line2: [185, 194, 187],   // #B9C2BB  stronger borders
        ground: [242, 244, 241],  // #F2F4F1  page
        card: [255, 255, 255],    // #FFFFFF  surfaces
        sunk: [232, 236, 232],    // #E8ECE8  inset / elevated
        sunk2: [221, 227, 222]    // #DDE3DE
    };
    // Hue families: solid (fills, bars, buttons), text (readable on white), tint (light panels)
    var FAM = {
        blue:   { solid: [35, 86, 194],  text: [35, 86, 194],  tint: [227, 233, 246] },
        teal:   { solid: [15, 124, 140], text: [12, 98, 111],  tint: [225, 242, 244] },
        green:  { solid: [14, 124, 102], text: [11, 94, 77],   tint: [230, 243, 239] },
        amber:  { solid: [154, 96, 9],   text: [120, 72, 5],   tint: [251, 241, 222] },
        red:    { solid: [190, 52, 39],  text: [160, 41, 30],  tint: [251, 237, 235] },
        purple: { solid: [123, 63, 160], text: [110, 52, 145], tint: [241, 232, 246] },
        pink:   { solid: [176, 48, 106], text: [150, 38, 90],  tint: [249, 233, 240] }
    };

    var NAMED = { white: [255, 255, 255], black: [0, 0, 0] };

    function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }

    function parseColor(str) {
        var s = str.trim().toLowerCase(), m;
        if (s[0] === '#') {
            var h = s.slice(1);
            if (h.length === 3 || h.length === 4) h = h.split('').map(function (c) { return c + c; }).join('');
            if (h.length !== 6 && h.length !== 8) return null;
            var a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
            return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: a };
        }
        if ((m = s.match(/^rgba?\(([^)]+)\)$/))) {
            var parts = m[1].replace(/\//g, ' ').split(/[\s,]+/).filter(Boolean);
            if (parts.length < 3) return null;
            var num = function (p) { return p.endsWith('%') ? parseFloat(p) * 2.55 : parseFloat(p); };
            var al = parts[3] === undefined ? 1 : (parts[3].endsWith('%') ? parseFloat(parts[3]) / 100 : parseFloat(parts[3]));
            return { r: num(parts[0]), g: num(parts[1]), b: num(parts[2]), a: al };
        }
        if ((m = s.match(/^hsla?\(([^)]+)\)$/))) {
            var q = m[1].replace(/\//g, ' ').split(/[\s,]+/).filter(Boolean);
            var rgb = hslToRgb(parseFloat(q[0]) / 360, parseFloat(q[1]) / 100, parseFloat(q[2]) / 100);
            var aa = q[3] === undefined ? 1 : (q[3].endsWith('%') ? parseFloat(q[3]) / 100 : parseFloat(q[3]));
            return { r: rgb[0], g: rgb[1], b: rgb[2], a: aa };
        }
        if (NAMED[s]) return { r: NAMED[s][0], g: NAMED[s][1], b: NAMED[s][2], a: 1 };
        return null;
    }

    function hslToRgb(h, s, l) {
        if (s === 0) return [l * 255, l * 255, l * 255];
        var hue = function (p, q, t) { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; };
        var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
        return [hue(p, q, h + 1 / 3) * 255, hue(p, q, h) * 255, hue(p, q, h - 1 / 3) * 255];
    }

    function hsl(c) {
        var r = c.r / 255, g = c.g / 255, b = c.b / 255;
        var max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, h = 0, s = 0;
        if (max !== min) {
            var d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            if (max === r) h = (g - b) / d + (g < b ? 6 : 0); else if (max === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
            h *= 60;
        }
        return { h: h, s: s, l: l };
    }

    function family(h) {
        if (h < 12 || h >= 345) return 'red';
        if (h < 66) return 'amber';
        if (h < 165) return 'green';
        if (h < 195) return 'teal';
        if (h < 255) return 'blue';
        if (h < 300) return 'purple';
        return 'pink';
    }

    function fmt(rgb, a) {
        var r = Math.round(rgb[0]), g = Math.round(rgb[1]), b = Math.round(rgb[2]);
        if (a === undefined || a >= 0.999) {
            var hx = function (n) { return ('0' + n.toString(16)).slice(-2); };
            return '#' + hx(r) + hx(g) + hx(b);
        }
        return 'rgba(' + r + ', ' + g + ', ' + b + ', ' + (Math.round(a * 1000) / 1000) + ')';
    }

    // Neutral = low chroma. (HSL saturation would class the old theme's dark "slate" greys such as #1E293B as blue.)
    function isNeutral(c, x) { return (Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b)) / 255 < 0.18 || x.l < 0.04 || x.l > 0.97; }

    // Every colour of the new palette: these are never re-mapped (keeps the mapping idempotent).
    var PALETTE = {};
    (function () {
        var add = function (rgb) { PALETTE[rgb.join(',')] = true; };
        Object.keys(P).forEach(function (k) { add(P[k]); });
        Object.keys(FAM).forEach(function (k) { add(FAM[k].solid); add(FAM[k].text); add(FAM[k].tint); });
    })();

    /** Map one colour for a role: 'bg' | 'text' | 'border' | 'shadow' | 'fill' (SVG shape) */
    function mapColor(c, role, ctx) {
        var x = hsl(c), a = c.a;
        if (a === 0) return null; // transparent stays transparent
        // fills and borders already in the new palette are left alone (text is always mapped: white text must become ink)
        if (role !== 'text' && a >= 0.999 && PALETTE[[Math.round(c.r), Math.round(c.g), Math.round(c.b)].join(',')]) return null;
        ctx = ctx || {};
        if (isNeutral(c, x)) {
            var L = x.l;
            if (role === 'bg' || role === 'fill') {
                if (a < 0.999) {
                    if (L > 0.5) return fmt(P.ink, clamp(a * 0.6, 0.03, 0.12));          // pale hover overlay -> ink wash
                    if (ctx.scrim) return fmt(P.ink, clamp(a * 0.6, 0.35, 0.55));        // fixed overlays: modal backdrops
                    if (a >= 0.5) return fmt(P.card, clamp(a + 0.15, 0.7, 0.95));        // dark glass panels -> white card
                    return fmt(P.ink, clamp(a * 0.25, 0.02, 0.06));                       // faint dark overlays
                }
                if (L < 0.11) return fmt(P.ground);
                if (L < 0.2) return fmt(P.card);
                if (L < 0.3) return fmt(P.sunk);
                if (L < 0.7) return fmt(ctx.onSolid ? P.sub : P.sunk2);
                return null; // already light: keep
            }
            if (role === 'text') {
                if (ctx.onSolid) return '#ffffff';  // text on a solid coloured fill: pure white
                if (L > 0.9) return fmt(P.ink, a);
                if (L > 0.75) return fmt(P.ink2, a);
                if (L > 0.6) return fmt(P.sub, a);
                if (L > 0.4) return fmt(P.muted, a);
                return null; // dark text (used on light chips) keeps working on light surfaces
            }
            if (role === 'border') {
                if (a < 0.999) return fmt(P.ink, clamp(a * 0.9, 0.08, 0.25));
                if (L < 0.5) return fmt(L < 0.25 ? P.line : P.line2);
                return null;
            }
            if (role === 'shadow') {
                if (L > 0.5) return fmt(P.ink, 0.06);
                return fmt(P.ink, clamp(a * 0.3, 0.04, 0.14));
            }
            return null;
        }
        var f = FAM[family(x.h)];
        if (role === 'text') return ctx.onSolid ? '#ffffff' : fmt(f.text, a);
        if (role === 'border') return fmt(f.solid, a);
        if (role === 'shadow') return fmt(f.solid, clamp(a * 0.35, 0.05, 0.2));
        // bg / fill
        if (a < 0.999) {
            if (a >= 0.75 || (ctx.onSolid && a >= 0.5)) return fmt(x.l < 0.3 && !ctx.onSolid && role === 'bg' ? f.tint : f.solid);
            return fmt(f.solid, clamp(a * 0.45, 0.04, 0.14));  // translucent colour washes stay light on paper
        }
        if (x.l < 0.3 && role === 'bg') return fmt(ctx.onSolid ? f.solid : f.tint);   // dark tinted panels -> light tint
        if (x.l > 0.78) return fmt(f.tint);                     // pale tints stay tints
        return fmt(f.solid);                                     // buttons, bars, badges
    }

    var COLOR_RE = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)|\b(?:white|black)\b/g;

    function mapValue(value, role, ctx) {
        if (!value || /var\(--/.test(value) && !COLOR_RE.test(value.replace(/var\([^)]*\)/g, ''))) return value;
        COLOR_RE.lastIndex = 0;
        return value.replace(COLOR_RE, function (tok) {
            var c = parseColor(tok);
            if (!c) return tok;
            var out = mapColor(c, role, ctx);
            return out || tok;
        });
    }

    var ROLE = {
        'color': 'text', 'caret-color': 'text', '-webkit-text-fill-color': 'text', 'text-decoration-color': 'text',
        'background': 'bg', 'background-color': 'bg', 'background-image': 'bg',
        'border': 'border', 'border-color': 'border', 'border-top': 'border', 'border-right': 'border', 'border-bottom': 'border', 'border-left': 'border',
        'border-top-color': 'border', 'border-right-color': 'border', 'border-bottom-color': 'border', 'border-left-color': 'border',
        'border-block': 'border', 'border-inline': 'border', 'border-block-start': 'border', 'border-block-end': 'border', 'border-inline-start': 'border', 'border-inline-end': 'border',
        'outline': 'border', 'outline-color': 'border', 'column-rule': 'border', 'column-rule-color': 'border',
        'box-shadow': 'shadow', 'text-shadow': 'shadow', 'filter': 'shadow',
        'fill': 'fill', 'stroke': 'border', 'stop-color': 'fill', 'accent-color': 'border'
    };

    var SANS = "'Atkinson Hyperlegible Next', 'Segoe UI', system-ui, -apple-system, sans-serif";
    var MONO = "'Atkinson Hyperlegible Mono', 'Cascadia Code', Consolas, ui-monospace, monospace";

    /** Does this declaration block paint a solid, saturated or dark background (so its text must stay light)? */
    var SOLID_TOKEN = /var\(--(primary|primary-light|primary-dark|accent|success|danger|warning|info|p-color-\d)\)/;

    function solidContext(decls, isButton) {
        for (var i = 0; i < decls.length; i++) {
            var d = decls[i];
            if (ROLE[d.prop] !== 'bg') continue;
            if (SOLID_TOKEN.test(d.value)) return true;
            var m = (d.value.match(COLOR_RE) || []);
            for (var j = 0; j < m.length; j++) {
                var c = parseColor(m[j]);
                if (!c || c.a < 0.85) continue;
                var x = hsl(c);
                if (!isNeutral(c, x) && x.l <= 0.78 && (x.l >= 0.3 || (isButton && x.l >= 0.1))) return true;
            }
        }
        return false;
    }

    /**
     * Map a list of declarations [{prop, value, important}] and return only the changed ones.
     * Font families are moved to Atkinson Hyperlegible; very small font sizes are raised to 11px.
     */
    function mapDecls(decls, hint, all) {
        var ctx = { onSolid: !!(hint && hint.onSolid) || solidContext(decls, hint && hint.button), scrim: false };
        var clipText = false;
        for (var q = 0; q < decls.length; q++) {
            var pp = decls[q].prop.toLowerCase(), vv = decls[q].value;
            if (pp === 'position' && /fixed/.test(vv)) ctx.scrim = true;
            if (/background-clip$/.test(pp) && /text/.test(vv)) clipText = true;
            if (pp === 'color') { var tc = parseColor(vv); if (tc && tc.a > 0.5 && hsl(tc).l < 0.35) ctx.darkText = true; }
            // a bright saturated fill behind dark text becomes a solid fill with white text
            if (ROLE[pp] === 'bg') { var bm = vv.match(COLOR_RE) || []; for (var z = 0; z < bm.length; z++) { var bc = parseColor(bm[z]); if (bc && bc.a > 0.85) { var bh = hsl(bc); if (!isNeutral(bc, bh) && bh.l >= 0.3 && bh.l <= 0.78) ctx.onSolid = true; } } }
        }
        var out = [];
        for (var i = 0; i < decls.length; i++) {
            var d = decls[i], prop = d.prop.toLowerCase(), v = d.value, nv = v;
            if (prop.indexOf('--') === 0) continue;
            if (ROLE[prop]) nv = mapValue(v, clipText && ROLE[prop] === 'bg' ? 'text' : ROLE[prop], ctx);  // gradient-clipped text is text
            else if (prop === 'font-family') {
                nv = /mono|consolas|courier|fira|cascadia|menlo/i.test(v) ? MONO : (/inherit|initial|unset/i.test(v) ? v : SANS);
            } else if (prop === 'font-size') {
                var m = v.match(/^\s*([\d.]+)(px|rem)\s*$/);
                if (m) {
                    var n = parseFloat(m[1]);
                    if (m[2] === 'px' && n < 11) nv = '11px';
                    if (m[2] === 'rem' && n < 0.6875) nv = '0.6875rem';
                }
            }
            if (nv !== v || (all && (ROLE[prop] || prop === 'font-family'))) out.push({ prop: d.prop, value: nv, important: d.important });
        }
        return out;
    }

    var api = { parseColor: parseColor, mapColor: mapColor, mapValue: mapValue, mapDecls: mapDecls, ROLE: ROLE, SANS: SANS, MONO: MONO };
    root.OSSimReskin = api;

    // ---- Browser runtime: re-map inline styles & SVG paint generated by the runtime bundle ----
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;

    var done = new WeakMap();   // element -> style/paint signature we last produced
    var cache = new Map();

    function sig(el) {
        return (el.getAttribute('style') || '') + '|' + (el.getAttribute('fill') || '') + '|' + (el.getAttribute('stroke') || '');
    }

    // Two phases so a large batch costs one style recalculation, not one per element:
    // plan() only reads (inline styles, computed backgrounds); apply() only writes.
    function bgJudge(e, memo) {
        if (memo && memo.has(e)) return memo.get(e);
        var res, bgc = parseColor(getComputedStyle(e).backgroundColor || '');
        if (bgc && bgc.a > 0.85) {
            // judge the background as it looks after re-mapping, whatever order elements are processed in
            var mapped = mapColor(bgc, 'bg', {}); var eff = mapped ? parseColor(mapped) : bgc;
            if (eff.a > 0.85) { var bx = hsl(eff); res = bx.l < 0.45 || (!isNeutral(eff, bx) && bx.l <= 0.78); }
            // else: a wash after re-mapping, keep looking further up
        }
        if (memo) memo.set(e, res);
        return res;   // true / false, or undefined when this element paints no opaque background
    }

    function plan(el, memo) {
        if (el.nodeType !== 1 || done.get(el) === sig(el)) return null;
        var job = { el: el, changes: null, attrs: null };
        var st = el.style;
        if (st && st.length) {
            var decls = [];
            for (var i = 0; i < st.length; i++) {
                var p = st[i];
                decls.push({ prop: p, value: st.getPropertyValue(p), important: st.getPropertyPriority(p) === 'important' });
            }
            // Inline light text whose background comes from a class: keep it light if the element
            // actually sits on a solid coloured or dark background.
            var hint = { onSolid: false, button: el.tagName === 'BUTTON' || el.getAttribute('role') === 'button' || /\bbtn\b|btn-|-btn\b/.test(el.className && el.className.baseVal === undefined ? el.className : '') };
            if (!decls.some(function (d) { return ROLE[d.prop] === 'bg'; }) && decls.some(function (d) { return d.prop === 'color'; })) {
                for (var e = el, depth = 0; e && e.nodeType === 1 && depth < 10; e = e.parentElement, depth++) {
                    var j = bgJudge(e, memo);
                    if (j !== undefined) { hint.onSolid = j; break; }
                }
            }
            var key = (hint.onSolid ? 'S|' : '') + (hint.button ? 'B|' : '') + decls.map(function (d) { return d.prop + ':' + d.value; }).join(';');
            var changes = cache.get(key);
            if (!changes) { changes = mapDecls(decls, hint); cache.set(key, changes); if (cache.size > 5000) cache.clear(); }
            if (changes.length) job.changes = changes;
        }
        if (el.closest && el.closest('.analogy-svg-frame, [data-no-reskin]')) {
            return job;
        }
        if (el instanceof SVGElement) {
            var isText = /^(text|tspan|textPath)$/i.test(el.tagName);
            ['fill', 'stroke'].forEach(function (attr) {
                var v = el.getAttribute(attr);
                if (!v) return;
                var role = attr === 'stroke' ? 'border' : (isText ? 'text' : 'fill');
                var nv = mapValue(v, role, {});
                if (nv !== v) (job.attrs = job.attrs || []).push([attr, nv]);
            });
        }
        return job;
    }

    function apply(job) {
        if (document.documentElement.dataset.theme === 'dark') return;
        var el = job.el, k;
        if (job.changes) {
            if (!el.hasAttribute('data-orig-style')) el.setAttribute('data-orig-style', el.getAttribute('style') || '');
            for (k = 0; k < job.changes.length; k++) el.style.setProperty(job.changes[k].prop, job.changes[k].value, job.changes[k].important ? 'important' : '');
        }
        if (job.attrs) {
            for (k = 0; k < job.attrs.length; k++) {
                var a = job.attrs[k][0], key = 'data-orig-' + a;
                if (!el.hasAttribute(key)) el.setAttribute(key, el.getAttribute(a) || '');
                el.setAttribute(a, job.attrs[k][1]);
            }
        }
        done.set(el, sig(el));
    }

    function restoreAll() {
        done = new WeakMap();
        document.querySelectorAll('[data-orig-style]').forEach(function (el) {
            var curDisplay = el.style.display;
            el.setAttribute('style', el.getAttribute('data-orig-style'));
            if (curDisplay) el.style.display = curDisplay;
        });
        document.querySelectorAll('[data-orig-fill]').forEach(function (el) {
            el.setAttribute('fill', el.getAttribute('data-orig-fill'));
        });
        document.querySelectorAll('[data-orig-stroke]').forEach(function (el) {
            el.setAttribute('stroke', el.getAttribute('data-orig-stroke'));
        });
    }

    function remapAll(els) {
        if (document.documentElement.dataset.theme === 'dark') return;
        var memo = new Map(), jobs = [], i, j;
        for (i = 0; i < els.length; i++) { j = plan(els[i], memo); if (j) jobs.push(j); }
        for (i = 0; i < jobs.length; i++) apply(jobs[i]);
    }

    function collect(rootEl, into) {
        if (rootEl.nodeType !== 1 || !rootEl.isConnected) return;
        into.push(rootEl);
        var list = rootEl.querySelectorAll('[style], svg [fill], svg [stroke]');
        for (var i = 0; i < list.length; i++) {
            if (list[i].closest && list[i].closest('.analogy-svg-frame, [data-no-reskin]')) continue;
            into.push(list[i]);
        }
    }

    function sweep(rootEl) {
        if (document.documentElement.dataset.theme === 'dark') return;
        var els = []; collect(rootEl, els); remapAll(els);
    }

    root.__OSSIM_RESKIN_RESTORE__ = restoreAll;
    root.__OSSIM_RESKIN_RUN__ = function () { sweep(document.body); };

    // MutationObserver callbacks run as microtasks, before the browser paints, so new content is
    // re-coloured in the same frame it appears (no flash of the old dark colours).
    function start() {
        if (document.documentElement.dataset.theme !== 'dark') {
            document.documentElement.classList.add('ossim-redesign');
            sweep(document.body);
        }
        new MutationObserver(function (records) {
            if (document.documentElement.dataset.theme === 'dark') return;
            var i, r, restyled = [], added = [];
            for (i = 0; i < records.length; i++) { r = records[i]; if (r.type === 'attributes' && done.get(r.target) !== sig(r.target)) restyled.push(r.target); }
            if (restyled.length) remapAll(restyled);
            for (i = 0; i < records.length; i++) { r = records[i]; if (r.type === 'childList') for (var j = 0; j < r.addedNodes.length; j++) collect(r.addedNodes[j], added); }
            if (added.length) remapAll(added);
        }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'fill', 'stroke'] });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(typeof window !== 'undefined' ? window : globalThis);
