#!/usr/bin/env node
// prd-export.mjs — 把 .rp 的页面结构、元件清单、交互、批注与全局变量渲染成 Markdown PRD（只读，不改原型）
// 用法：node prd-export.mjs <file.rp> [-o out.md] [--title 名称] [--with-notes]
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readRp } from './rp-read.mjs';
const USAGE = `用法: node prd-export.mjs <file.rp> [-o out.md] [--title 名称] [--with-notes]
  -o           输出 Markdown 路径，默认与源文件同目录的 <源文件名>.prd.md
  --title      PRD 标题，默认为源文件名
  --with-notes 额外导出页面与元件上的原型批注（默认不导出）`;
const MAX_CELL_TEXT = 80;
function fail(message) {
    console.error(`prd-export: ${message}\n${USAGE}`);
    process.exit(1);
}
// 表格单元格里的 | 与换行会撕裂 Markdown 表格，必须转义；其余字符原样保留。
function cell(value, limit = MAX_CELL_TEXT) {
    if (value === null || value === undefined)
        return '';
    let text = String(value).replace(/\r?\n/g, ' ').replace(/\|/g, '\\|').trim();
    if (text.length > limit)
        text = `${text.slice(0, limit)}…`;
    return text || '—';
}
const num = value => (typeof value === 'number' ? Number(value.toFixed(2)) : '');
function humanBytes(n) {
    if (typeof n !== 'number')
        return '—';
    return n < 1024 ? `${n} B` : n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(2)} MB`;
}
function actionText(action) {
    return `${action.human}${action.disabled ? '（已禁用）' : ''}`;
}
function caseActionsOf(caseEntry) {
    const actions = caseEntry.actions ?? [];
    return actions.length ? actions.map(actionText).join('；') : '（无用例动作）';
}
function interactionRows(interactions) {
    const rows = [];
    for (const ix of interactions ?? []) {
        if (!ix.cases?.length) {
            rows.push([ix.event, '—', '（无用例）']);
            continue;
        }
        for (const c of ix.cases) {
            const description = c.description ? `${c.description}${c.disabled ? '（跨用例禁用）' : ''}` : `${ix.disabled ? '（已禁用）' : '默认'}`;
            rows.push([ix.event, description, caseActionsOf(c)]);
        }
    }
    return rows;
}
function interactionTable(interactions) {
    const rows = interactionRows(interactions);
    if (!rows.length)
        return '';
    const lines = ['| 事件 | 用例 | 动作 |', '| --- | --- | --- |'];
    for (const [event, description, actions] of rows)
        lines.push(`| ${cell(event)} | ${cell(description)} | ${cell(actions, 200)} |`);
    return `${lines.join('\n')}\n`;
}
// 批注按「字段：内容」串成一行，走同一套单元格转义与截断。
function notesText(notes, limit = 200) {
    return (notes ?? []).map(n => `${n.field}：${n.value}`).join('；');
}
function widgetTable(widgets, withNotes) {
    if (!widgets?.length)
        return '';
    const head = ['| # | 名称 | 类型 | 位置 (x, y) | 尺寸 (w × h) | 文本 |'];
    const sep = ['| --- | --- | --- | --- | --- | --- |'];
    if (withNotes) {
        head.push(' 说明 |');
        sep.push(' --- |');
    }
    const lines = [head.join(''), sep.join('')];
    widgets.forEach((w, i) => {
        const name = w.name ? w.name : `(#${w.id})`;
        const geo = [w.x, w.y, w.w, w.h].some(v => v !== null && v !== undefined)
            ? `${num(w.x)}, ${num(w.y)}` : '—';
        const size = [w.w, w.h].some(v => v !== null && v !== undefined) ? `${num(w.w)} × ${num(w.h)}` : '—';
        const panel = w.panel?.length ? `（动态面板：${w.panel.map(s => s.name).join(' / ')}）` : '';
        let row = `| ${i + 1} | ${cell(name)} | ${cell(w.type)} | ${geo} | ${size} | ${cell(w.text)}${panel ? cell(panel, 120) : ''} |`;
        if (withNotes)
            row += ` ${cell(notesText(w.notes))} |`;
        lines.push(row);
    });
    return `${lines.join('\n')}\n`;
}
function widgetInteractions(widgets) {
    const blocks = [];
    for (const w of widgets ?? []) {
        if (!w.interactions?.length)
            continue;
        const table = interactionTable(w.interactions);
        if (table)
            blocks.push(`**「${w.name || `#${w.id}`}」**\n\n${table}`);
    }
    return blocks.length ? `${blocks.join('\n')}\n` : '';
}
export function renderPrd(rp, { title, file, generatedAt, withNotes }) {
    const out = [];
    out.push(`# ${title} · 产品需求文档（PRD）`);
    out.push('');
    out.push('> 由 return_rp `prd-export` 从 Axure 原型结构直接生成：内容只包含文件内可验证的页面、元件、交互与变量，不含设计意图叙述。加 `--with-notes` 时会额外导出页面与元件上的原型批注。');
    out.push('');
    out.push('| 项目 | 值 |');
    out.push('| --- | --- |');
    const meta = [
        ['源文件', `\`${file}\``],
        ['原型格式', rp.format],
        ['生成时间', generatedAt],
        ['文件大小', `${humanBytes(rp.bytes)}（记录 ${rp.records.total} 条，可解析 ${rp.records.parsed}）`],
        ['页面 / 母版', `${rp.counts.pages} / ${rp.counts.masters}`],
        ['元件 / 动态面板', `${rp.counts.widgets} / ${rp.counts.dynamicPanels}`],
        ['交互 / 动作', `${rp.counts.interactions} / ${rp.counts.actions}`],
        ['全局变量', `${rp.counts.globalVariables}`]
    ];
    for (const [key, value] of meta)
        out.push(`| ${key} | ${cell(value, 160)} |`);
    out.push('');
    out.push('## 1. 页面清单');
    out.push('');
    if (!rp.pages.length)
        out.push('（原型中没有页面）');
    else {
        out.push('| # | 页面 | 文件夹 | 元件 | 页面交互 | 记录 |');
        out.push('| --- | --- | --- | --- | --- | --- |');
        rp.pages.forEach((page, i) => {
            out.push(`| ${i + 1} | ${cell(page.name)} | ${cell(page.folder?.join(' / '))} | ${page.counts?.widgets ?? 0} | ${page.counts?.interactions ?? 0} | ${page.record ?? '—'} |`);
        });
    }
    out.push('');
    if (rp.sitemap.masters.length) {
        out.push(`母版：${rp.sitemap.masters.map(m => `${m.name}${m.folder?.length ? `（${m.folder.join(' / ')}）` : ''}`).join('、')}`);
        out.push('');
    }
    out.push('## 2. 页面明细');
    out.push('');
    if (!rp.pages.length)
        out.push('（无页面）');
    for (const [i, page] of rp.pages.entries()) {
        out.push(`### 2.${i + 1} ${page.name}`);
        out.push('');
        const facts = [`元件 ${page.counts?.widgets ?? 0}`, `页面交互 ${page.counts?.interactions ?? 0}`];
        if (withNotes && page.counts?.annotations)
            facts.push(`批注 ${page.counts.annotations}`);
        if (page.folder?.length)
            facts.unshift(`文件夹：${page.folder.join(' / ')}`);
        if (page.record !== null && page.record !== undefined)
            facts.push(`记录 #${page.record}`);
        out.push(`- ${facts.join(' · ')}`);
        out.push('');
        if (withNotes && page.notes?.length) {
            out.push('**页面批注**');
            out.push('');
            for (const note of page.notes)
                out.push(`- **${cell(note.field)}**：${note.value}`);
            out.push('');
        }
        const pageIx = interactionTable(page.interactions);
        if (pageIx) {
            out.push('**页面交互**', '', pageIx);
        }
        const widgets = widgetTable(page.widgets, withNotes);
        if (widgets) {
            out.push('**元件清单**', '', widgets);
        }
        const wIx = widgetInteractions(page.widgets);
        if (wIx)
            out.push('**元件交互**', '', wIx);
        if (!pageIx && !widgets)
            out.push('（空页面：无元件、无交互）', '');
    }
    out.push('## 3. 全局变量');
    out.push('');
    if (!rp.globalVariables.length)
        out.push('（无全局变量）');
    else {
        out.push('| 变量 | 默认值 |');
        out.push('| --- | --- |');
        for (const v of rp.globalVariables)
            out.push(`| ${cell(v.name)} | ${cell(JSON.stringify(v.value), 120)} |`);
    }
    out.push('');
    out.push('## 4. 结构与质量检查');
    out.push('');
    const counts = rp.counts;
    out.push(`- 悬空引用 ${counts.danglingRefs} 处 · 未归零哨兵槽 ${counts.sentinelSlotsNonZero} 处 · 解析问题 ${counts.problems} 个`);
    if (rp.duplicates?.length)
        out.push(`- 重名元件 ${rp.duplicates.length} 组（交互定位有歧义风险）：${rp.duplicates.map(d => `「${d.name}」×${d.locations.length}`).join('、')}`);
    out.push('');
    if (!rp.problems.length)
        out.push('✅ 记录全部可解析、引用完整，未发现结构问题。');
    else {
        out.push('| 类型 | 说明 |');
        out.push('| --- | --- |');
        for (const p of rp.problems)
            out.push(`| ${cell(p.kind)} | ${cell(p.message, 200)} |`);
    }
    out.push('');
    return out.join('\n');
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
    const target = out ? resolve(out) : join(dirname(source), `${basename(source, extname(source))}.prd.md`);
    if (target === source)
        fail('输出路径不能与源文件相同');
    const docTitle = title ?? basename(source, extname(source));
    const markdown = renderPrd(rp, { title: docTitle, file: source, generatedAt: new Date().toISOString(), withNotes });
    writeFileSync(target, markdown, 'utf8');
    console.log(`已生成 PRD：${target}`);
    const notesPart = withNotes ? ` · 批注 ${rp.counts.annotations}` : '';
    console.log(`页面 ${rp.counts.pages} · 元件 ${rp.counts.widgets} · 交互 ${rp.counts.interactions} · 全局变量 ${rp.counts.globalVariables}${notesPart}`);
}
if (process.argv[1] === fileURLToPath(import.meta.url))
    main();
