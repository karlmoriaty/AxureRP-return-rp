#!/usr/bin/env node
// share-export.mjs — 把 .rp 原型打成单个自包含 HTML：内联样式/脚本/数据，无外部资源，离线可直接打开
// 用法：node share-export.mjs <file.rp> [-o out.html] [--title 名称] [--with-notes]
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readRp } from './rp-read.mjs';
const USAGE = `用法: node share-export.mjs <file.rp> [-o out.html] [--title 名称] [--with-notes]
  -o           输出 HTML 路径，默认与源文件同目录的 <源文件名>.html
  --title      分享页标题，默认为源文件名
  --with-notes 额外包含页面与元件上的原型批注（默认不包含）
说明: 产物是单个自包含 HTML，可离线打开；需要链接分享时把该文件直接托管到
      GitHub Pages / OSS / 内网 nginx 等任意静态空间即可，无需服务端。`;
const PAGE_TARGET = /^打开页面「(.+?)」/;
const CANVAS_PADDING = 40;
const MIN_CANVAS = { w: 960, h: 600 };
const escapeHtml = text => String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
// 内联 JSON 里出现 </script> 会提前结脚本块；< 统一转义成 \u003c 即可阻断，JSON.parse 语义不变。
const embedJson = value => JSON.stringify(value).replaceAll('<', '\\u003c');
const round = n => (typeof n === 'number' ? Math.round(n * 100) / 100 : null);
function pageSize(page) {
    let right = 0, bottom = 0;
    for (const w of page.widgets ?? []) {
        if ([w.x, w.y, w.w, w.h].some(v => typeof v !== 'number'))
            continue;
        right = Math.max(right, w.x + w.w);
        bottom = Math.max(bottom, w.y + w.h);
    }
    return {
        w: Math.max(MIN_CANVAS.w, Math.ceil(right) + CANVAS_PADDING * 2),
        h: Math.max(MIN_CANVAS.h, Math.ceil(bottom) + CANVAS_PADDING * 2)
    };
}
function pageInteractions(page) {
    const rows = [];
    for (const ix of page.interactions ?? []) {
        for (const c of ix.cases ?? []) {
            const actions = (c.actions ?? []).map(a => a.human);
            rows.push({ event: ix.event, description: c.description || (ix.disabled ? '（已禁用）' : '默认'), actions });
        }
    }
    return rows;
}
function widgetNoteText(widget) {
    return (widget.notes ?? []).map(n => `${n.field}：${n.value}`);
}
export function buildShareModel(rp, { title, generatedAt, withNotes }) {
    const pages = rp.pages.map(page => {
        const size = pageSize(page);
        return {
            name: page.name,
            folder: page.folder ?? [],
            record: page.record ?? null,
            size,
            notes: withNotes ? (page.notes ?? []).map(n => ({ field: n.field, value: n.value })) : [],
            interactions: pageInteractions(page),
            widgets: (page.widgets ?? []).map(w => {
                const links = [];
                for (const ix of w.interactions ?? []) {
                    for (const c of ix.cases ?? []) {
                        for (const action of c.actions ?? []) {
                            const match = action.type === 'link' ? PAGE_TARGET.exec(action.human ?? '') : null;
                            if (match)
                                links.push(match[1]);
                        }
                    }
                }
                return {
                    id: w.id,
                    name: w.name ?? '',
                    type: w.type ?? '',
                    x: round(w.x), y: round(w.y), w: round(w.w), h: round(w.h),
                    text: w.text ?? '',
                    panel: (w.panel ?? []).map(p => p.name),
                    notes: withNotes ? widgetNoteText(w) : [],
                    links
                };
            })
        };
    });
    return {
        title,
        generatedAt,
        source: rp.path ?? null,
        format: rp.format ?? null,
        withNotes: Boolean(withNotes),
        counts: rp.counts ?? null,
        globals: (rp.globalVariables ?? []).map(v => ({ name: v.name, value: v.value })),
        pages
    };
}
function noscriptList(pages) {
    const items = pages.map((p, i) => `<li>${escapeHtml(p.name)}${p.folder.length ? `（${escapeHtml(p.folder.join(' / '))}）` : ''} · 元件 ${p.widgets.length}</li>`);
    return `<noscript><div class="noscript-fallback"><h2>分享页需要启用 JavaScript</h2><ol>${items.join('')}</ol></div></noscript>`;
}
const STYLE = `
*{box-sizing:border-box}
html,body{margin:0;height:100%}
body{font:14px/1.5 -apple-system,"PingFang SC","Microsoft YaHei",sans-serif;color:#1f2937;background:#f3f4f6;display:flex;flex-direction:column}
header.share-bar{display:flex;align-items:center;gap:12px;padding:10px 16px;background:#111827;color:#f9fafb;flex:none}
header.share-bar .title{font-weight:600;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
header.share-bar .meta{color:#9ca3af;font-size:12px;white-space:nowrap}
header.share-bar .spacer{flex:1}
header.share-bar button{border:1px solid #374151;background:#1f2937;color:#e5e7eb;border-radius:6px;padding:4px 10px;cursor:pointer;font-size:13px}
header.share-bar button:hover:not(:disabled){background:#374151}
header.share-bar button:disabled{opacity:.4;cursor:default}
main{display:flex;flex:1;min-height:0}
aside{width:240px;flex:none;background:#fff;border-right:1px solid #e5e7eb;overflow:auto;padding:12px 8px}
aside h2{font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:#6b7280;margin:8px 8px}
aside .folder{font-size:12px;color:#9ca3af;margin:10px 8px 4px}
aside button.nav-item{display:flex;justify-content:space-between;gap:8px;width:100%;text-align:left;border:0;background:transparent;border-radius:6px;padding:6px 8px;cursor:pointer;color:#111827;font:inherit}
aside button.nav-item:hover{background:#f3f4f6}
aside button.nav-item[aria-current="page"]{background:#eef2ff;color:#3730a3;font-weight:600}
aside button.nav-item .count{color:#9ca3af;font-size:12px}
section.stage{flex:1;overflow:auto;padding:16px}
.page-head{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;margin-bottom:12px}
.page-head h1{font-size:18px;margin:0}
.page-head .crumbs{color:#6b7280;font-size:12px}
.canvas-wrap{background:#fff;border:1px solid #e5e7eb;border-radius:10px;box-shadow:0 1px 2px rgba(0,0,0,.04);overflow:auto;max-width:100%}
.canvas{position:relative;background:#fff;margin:0 auto}
.widget{position:absolute;border:1px dashed #d1d5db;border-radius:4px;background:#fafafa;color:#111827;font-size:13px;padding:2px 4px;overflow:hidden;display:flex;align-items:center}
.widget[data-type*="Button"]{background:#eef2ff;border-color:#c7d2fe;justify-content:center}
.widget[data-type*="Text"]{border-style:none;background:transparent;align-items:flex-start}
.widget[data-type*="Image"]{background:#f1f5f9;justify-content:center;color:#94a3b8}
.widget .label{white-space:pre-wrap;word-break:break-word;max-height:100%;overflow:hidden}
.widget .panel-badge{position:absolute;right:2px;top:2px;font-size:10px;color:#6b7280;background:#f3f4f6;border-radius:3px;padding:0 3px}
.widget a.hit{position:absolute;inset:0;cursor:pointer;text-decoration:none;outline-offset:2px}
.widget a.hit:hover{box-shadow:inset 0 0 0 2px #6366f1}
.widget .link-hint{position:absolute;left:2px;bottom:2px;font-size:10px;color:#4f46e5;background:rgba(238,242,255,.9);border-radius:3px;padding:0 3px;pointer-events:none}
.block{margin-top:16px;background:#fff;border:1px solid #e5e7eb;border-radius:10px;padding:12px 16px}
.block h3{font-size:13px;margin:0 0 8px;color:#374151}
.block ul{margin:0;padding-left:20px}
.block li{margin:2px 0}
.block table{border-collapse:collapse;width:100%;font-size:13px}
.block th,.block td{border:1px solid #e5e7eb;padding:6px 8px;text-align:left;vertical-align:top}
.block th{background:#f9fafb;font-weight:600}
.muted{color:#9ca3af}
.noscript-fallback{padding:24px;max-width:720px;margin:0 auto}
`;
const SCRIPT = `
(function(){
  var data = JSON.parse(document.getElementById('rp-data').textContent);
  var byName = new Map();
  data.pages.forEach(function(p, i){ byName.set(p.name, i); });
  var state = { index: 0 };

  var nav = document.getElementById('nav');
  var canvas = document.getElementById('canvas');
  var pageTitle = document.getElementById('page-title');
  var crumbs = document.getElementById('page-crumbs');
  var pageMeta = document.getElementById('page-meta');
  var prev = document.getElementById('prev');
  var next = document.getElementById('next');
  var pageIxBlock = document.getElementById('page-interactions');
  var notesBlock = document.getElementById('page-notes');

  var folderOrder = [];
  var groups = new Map();
  data.pages.forEach(function(p, i){
    var key = p.folder.length ? p.folder.join(' / ') : '';
    if (!groups.has(key)) { groups.set(key, []); folderOrder.push(key); }
    groups.get(key).push(i);
  });

  var buttons = [];
  folderOrder.forEach(function(key){
    if (key) {
      var h = document.createElement('div');
      h.className = 'folder';
      h.textContent = key;
      nav.appendChild(h);
    }
    groups.get(key).forEach(function(i){
      var b = document.createElement('button');
      b.className = 'nav-item';
      b.type = 'button';
      var span = document.createElement('span');
      span.textContent = data.pages[i].name;
      var count = document.createElement('span');
      count.className = 'count';
      count.textContent = String(data.pages[i].widgets.length);
      b.appendChild(span); b.appendChild(count);
      b.addEventListener('click', function(){ show(i); });
      nav.appendChild(b);
      buttons.push({ el: b, index: i });
    });
  });

  function show(index){
    if (index < 0 || index >= data.pages.length) return;
    state.index = index;
    var page = data.pages[index];
    buttons.forEach(function(b){ if (b.index === index) b.el.setAttribute('aria-current','page'); else b.el.removeAttribute('aria-current'); });
    pageTitle.textContent = page.name;
    crumbs.textContent = page.folder.length ? page.folder.join(' / ') : '';
    pageMeta.textContent = '元件 ' + page.widgets.length + (page.record !== null ? ' · 记录 #' + page.record : '');
    prev.disabled = index === 0;
    next.disabled = index === data.pages.length - 1;

    canvas.textContent = '';
    canvas.style.width = page.size.w + 'px';
    canvas.style.height = page.size.h + 'px';

    page.widgets.forEach(function(w){
      var box = document.createElement('div');
      box.className = 'widget';
      box.dataset.type = w.type;
      if (w.x !== null) box.style.left = w.x + 'px';
      if (w.y !== null) box.style.top = w.y + 'px';
      if (w.w !== null) box.style.width = w.w + 'px';
      if (w.h !== null) box.style.height = w.h + 'px';
      var label = document.createElement('span');
      label.className = 'label';
      label.textContent = w.text || w.name || '';
      box.appendChild(label);
      if (w.panel.length) {
        var badge = document.createElement('span');
        badge.className = 'panel-badge';
        badge.textContent = w.panel.join(' / ');
        box.appendChild(badge);
      }
      if (w.notes.length) box.title = w.notes.join('\\n');
      var targets = w.links.map(function(name){ return byName.has(name) ? byName.get(name) : -1; }).filter(function(i){ return i >= 0; });
      if (targets.length) {
        box.classList.add('linked');
        var hit = document.createElement('a');
        hit.className = 'hit';
        hit.href = '#';
        hit.setAttribute('role','link');
        hit.setAttribute('aria-label','跳转到「' + w.links[0] + '」');
        hit.addEventListener('click', function(e){ e.preventDefault(); show(targets[0]); });
        box.appendChild(hit);
        var hint = document.createElement('span');
        hint.className = 'link-hint';
        hint.textContent = '→ ' + w.links[0];
        box.appendChild(hint);
      }
      canvas.appendChild(box);
    });

    pageIxBlock.textContent = '';
    if (page.interactions.length) {
      pageIxBlock.hidden = false;
      var table = document.createElement('table');
      var head = document.createElement('tr');
      ['事件','用例','动作'].forEach(function(t){ var th = document.createElement('th'); th.textContent = t; head.appendChild(th); });
      table.appendChild(head);
      page.interactions.forEach(function(row){
        var tr = document.createElement('tr');
        [row.event, row.description, row.actions.join('；') || '—'].forEach(function(t){ var td = document.createElement('td'); td.textContent = t; tr.appendChild(td); });
        table.appendChild(tr);
      });
      pageIxBlock.appendChild(table);
    } else {
      pageIxBlock.hidden = true;
    }

    if (notesBlock) {
      var noteRows = [];
      page.notes.forEach(function(n){ noteRows.push('【页面】' + n.field + '：' + n.value); });
      page.widgets.forEach(function(w){
        (w.notes || []).forEach(function(n){ noteRows.push('【' + (w.name || '元件 #' + w.id) + '】' + n); });
      });
      notesBlock.textContent = '';
      notesBlock.hidden = false;
      if (noteRows.length) {
        var ul = document.createElement('ul');
        noteRows.forEach(function(t){ var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
        notesBlock.appendChild(ul);
      } else {
        var empty = document.createElement('p');
        empty.className = 'muted';
        empty.textContent = '当前页面没有批注。';
        notesBlock.appendChild(empty);
      }
    }
  }

  prev.addEventListener('click', function(){ show(state.index - 1); });
  next.addEventListener('click', function(){ show(state.index + 1); });
  document.addEventListener('keydown', function(e){
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.key === 'ArrowLeft') show(state.index - 1);
    else if (e.key === 'ArrowRight') show(state.index + 1);
  });

  show(0);
})();
`;
export function renderShare(rp, { title, generatedAt, withNotes }) {
    const model = buildShareModel(rp, { title, generatedAt, withNotes });
    const globalsRows = model.globals.length
        ? `<table><tr><th>变量</th><th>默认值</th></tr>${model.globals.map(v => `<tr><td>${escapeHtml(v.name)}</td><td>${escapeHtml(JSON.stringify(v.value))}</td></tr>`).join('')}</table>`
        : '<p class="muted">原型没有全局变量。</p>';
    const notesSection = withNotes ? '<section class="block" id="page-notes" hidden></section>' : '';
    const meta = [
        model.format ? escapeHtml(model.format) : null,
        model.counts ? `${model.counts.pages} 页 / ${model.counts.widgets} 元件` : null,
        escapeHtml(generatedAt)
    ].filter(Boolean).join(' · ');
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="return_rp share-export">
<title>${escapeHtml(title)}</title>
<style>${STYLE}</style>
</head>
<body>
<header class="share-bar">
  <span class="title">${escapeHtml(title)}</span>
  <span class="meta">${meta}</span>
  <span class="spacer"></span>
  <button type="button" id="prev">← 上一页</button>
  <button type="button" id="next">下一页 →</button>
</header>
<main>
  <aside>
    <h2>页面</h2>
    <nav id="nav"></nav>
  </aside>
  <section class="stage">
    <div class="page-head">
      <h1 id="page-title"></h1>
      <span class="crumbs" id="page-crumbs"></span>
      <span class="crumbs" id="page-meta"></span>
    </div>
    <div class="canvas-wrap"><div class="canvas" id="canvas"></div></div>
    <section class="block" id="page-interactions" hidden></section>
    ${notesSection}
    <section class="block">
      <h3>全局变量</h3>
      ${globalsRows}
    </section>
  </section>
</main>
${noscriptList(model.pages)}
<script type="application/json" id="rp-data">${embedJson(model)}</script>
<script>${SCRIPT}</script>
</body>
</html>
`;
}
function fail(message) {
    console.error(`share-export: ${message}\n${USAGE}`);
    process.exit(1);
}
function main() {
    const argv = process.argv.slice(2);
    let file = null, out = null, title = null, withNotes = false;
    for (let i = 0; i < argv.length; i++) {
        const token = argv[i];
        if (token === '-h' || token === '--help') {
            console.log(USAGE);
            return;
        }
        if (token === '-o') {
            out = argv[++i];
            if (!out)
                fail('-o 缺少输出路径');
            continue;
        }
        if (token === '--title') {
            title = argv[++i];
            if (!title)
                fail('--title 缺少标题');
            continue;
        }
        if (token === '--with-notes') {
            withNotes = true;
            continue;
        }
        if (token.startsWith('-'))
            fail(`未知选项 ${token}`);
        if (file)
            fail(`多余的位置参数 ${token}`);
        file = token;
    }
    if (!file)
        fail('缺少 .rp 源文件');
    const source = resolve(file);
    let stat;
    try {
        stat = statSync(source);
    }
    catch {
        fail(`源文件不存在：${source}`);
    }
    if (!stat.isFile())
        fail(`源文件不是普通文件：${source}`);
    const rp = readRp(readFileSync(source), { path: source });
    const target = out ? resolve(out) : join(dirname(source), `${basename(source, extname(source))}.html`);
    if (target === source)
        fail('输出路径不能与源文件相同');
    const docTitle = title ?? basename(source, extname(source));
    const html = renderShare(rp, { title: docTitle, generatedAt: new Date().toISOString(), withNotes });
    writeFileSync(target, html, 'utf8');
    console.log(`已生成单文件分享页：${target}`);
    console.log(`页面 ${rp.counts.pages} · 元件 ${rp.counts.widgets} · 交互 ${rp.counts.interactions} · 内联无外部依赖${withNotes ? ' · 含批注' : ''}`);
}
if (process.argv[1] === fileURLToPath(import.meta.url))
    main();
