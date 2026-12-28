// Public, zero-dependency checks: no Axure installation or private workspace required.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, mkdirSync, writeFileSync, existsSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expandSpec, resetIds } from '../scripts/axvg.mjs';
import { listCommands } from '../scripts/registry.mjs';
import { listMcpTools, jobTools, validateInput } from '../scripts/mcp-tools.mjs';
import { encodeStyleEntry } from '../scripts/set-widget-richtext.mjs';
import { assertNotProtected, assertWritable } from '../scripts/engine.mjs';
import { readAnnotations } from '../scripts/rp-read.mjs';
import { packRelease, packShare, releasePaths, sharePaths, assertImportClosure } from '../scripts/pack-release.mjs';
import { renderLayout } from '../examples/render-layout.mjs';
import { renderPrd } from '../scripts/prd-export.mjs';
import { buildShareModel, renderShare } from '../scripts/share-export.mjs';
const root = dirname(dirname(fileURLToPath(import.meta.url)));
const work = mkdtempSync(join(tmpdir(), 'return_rp-core-'));
// Git checkout line endings differ per platform; hashes and rendered text must not.
const readNormalized = path => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
const results = [];
function check(name, action) {
    try {
        action();
        results.push({ name, passed: true });
        console.log(`PASS  ${name}`);
    }
    catch (error) {
        results.push({ name, passed: false, detail: error.message });
        console.log(`FAIL  ${name} — ${error.message}`);
    }
}
function run(file, args = []) {
    return spawnSync(process.execPath, [file, ...args], { cwd: root, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
}
try {
    // 设计质量层的套件以前只能手动跑，CI 看不到；这里聚合进来。
    check('design quality suites (studio)', () => {
        const suites = [
            'test/studio-design-metrics-check.mjs',
            'test/studio-pixel-contrast-check.mjs',
            'test/studio-anti-gaming-check.mjs',
            'test/studio-consistency-check.mjs',
            'test/studio-fix-plan-check.mjs',
            'test/studio-content-plan-check.mjs',
        ];
        for (const file of suites) {
            const result = run(file);
            assert.equal(result.status, 0, `${file}: ${(result.stderr || result.stdout || '').slice(-400)}`);
        }
    });
    check('RP 9 capability parity (RP9 >= RP11)', () => {
        const result = run('test/version-parity-check.mjs');
        assert.equal(result.status, 0, (result.stderr || result.stdout || '').slice(-800));
    });
    check('all public JavaScript sources parse', () => {
        for (const dir of ['bin', 'scripts', 'test', 'examples', 'studio']) {
            for (const file of readdirSync(join(root, dir)).filter(f => f.endsWith('.mjs'))) {
                const result = run('--check', [join(root, dir, file)]);
                assert.equal(result.status, 0, `${dir}/${file}: ${result.stderr}`);
            }
        }
    });
    check('registry covers every production script', () => assert.equal(run('scripts/registry.mjs', ['validate']).status, 0));
    check('CLI and MCP expose the global-variable writer', () => {
        assert.ok(listCommands().some(c => c.command === 'create-global-variable'));
        assert.ok(listMcpTools().some(t => t.name === 'create_global_variable'));
        assert.match(run('bin/axure.mjs', ['create-global-variable', '--help']).stdout, /--default-value/);
    });
    check('MCP tool names are unique and cover CLI commands', () => {
        const tools = [...listMcpTools(), ...jobTools];
        assert.equal(new Set(tools.map(t => t.name)).size, tools.length);
        for (const command of listCommands())
            assert.ok(tools.some(t => t.name === command.command.replaceAll(/[ -]/g, '_')));
    });
    check('MCP accepts paragraph list/wrapping/trimming/spacing/link fields', () => {
        const schema = listMcpTools().find(t => t.name === 'edit_text').inputSchema;
        validateInput(schema, { target: { name: 'StatusBanner' },
            richRuns: [{ list: true, wrapping: 1, trimming: 2, lineSpacing: 72, runs: [{ text: 'Docs', link: { url: 'https://example.com', window: 'new' } }] }] });
        assert.throws(() => validateInput(schema, { target: { name: 'W' }, richRuns: [{ runs: [{ text: 'x' }], unknown: true }] }));
    });
    check('MCP global-variable named arguments include the default value', () => {
        const schema = listMcpTools().find(t => t.name === 'create_global_variable').inputSchema;
        validateInput(schema, { source: '/s.rp', output: '/o.rp', name: 'Counter', defaultValue: '7' });
        assert.throws(() => validateInput(schema, { source: '/s.rp', output: '/o.rp' }));
    });
    check('MCP generation schema exposes structured pages and restricts native target', () => {
        const schema = listMcpTools().find(t => t.name === 'generate_prototype').inputSchema;
        validateInput(schema, { spec: { pages: [{ id: 'home', root: { type: 'label', id: 'title', text: 'Hello' } }] }, output: '/new.rp' });
        assert.throws(() => validateInput(schema, { spec: { pages: [] }, output: '/new.rp' }));
        assert.throws(() => validateInput(schema, { spec: { target: 11, pages: [{ id: 'home' }] }, output: '/new.rp' }));
    });
    check('Axvg public example builds deterministically', () => {
        const spec = JSON.parse(readFileSync(join(root, 'assets/dashboard-example.spec.json')));
        resetIds();
        const first = expandSpec(spec);
        resetIds();
        const second = expandSpec(spec);
        assert.deepEqual(first, second);
        assert.ok(first.scene.items[0].scene.items.length > 10);
    });
    check('Axvg encoding selftest', () => assert.match(run('scripts/axvg.mjs', ['selftest']).stdout, /selftest OK/));
    check('Figma node JSON converts to a buildable axvg spec', () => {
        const py = spawnSync('python3', ['--version'], { encoding: 'utf8' });
        if (py.status !== 0)
            return; // 无 Python 环境时跳过（figma.py 是纯标准库转换器）
        const outSpec = join(work, 'figma.spec.json');
        const res = run('scripts/trace.mjs', ['figma', 'examples/figma/sample-frame.json', '-o', outSpec]);
        assert.equal(res.status, 0, res.stderr || res.stdout);
        const summary = JSON.parse(res.stdout);
        assert.equal(summary.frames, 1);
        assert.equal(summary.images_degraded, 1);
        assert.equal(summary.vectors_skipped, 1);
        const frame = JSON.parse(readFileSync(outSpec, 'utf8')).frames[0];
        assert.equal(frame.name, 'ProfileCard');
        const byName = Object.fromEntries(frame.children.map(c => [c.name, c]));
        assert.equal(byName['Title'].content, 'Figma 转 Axure');
        assert.equal(byName['Title'].weight, 700);
        assert.equal(byName['Card'].corners, 12);
        assert.equal(byName['Card'].border.thickness, 1);
        assert.equal(byName['Card'].shadows.length, 1);
        assert.equal(byName['CTALabel'].align, 'center');
        assert.equal(byName['CTALabel'].lineHeight, 21);
        assert.equal(byName['CTALabel'].letterSpacing, -0.2);
        assert.equal(byName['Title'].lineHeight, 32);
        assert.equal(byName['Title'].letterSpacing, 0.5);
        assert.equal(byName['Divider'].kind, 'hline');
        const built = spawnSync(process.execPath, ['scripts/axvg.mjs', 'build', outSpec, '-o', join(work, 'figma.axvg.json')], { cwd: root, encoding: 'utf8' });
        assert.equal(built.status, 0, built.stderr || built.stdout);
        const widgets = JSON.parse(readFileSync(join(work, 'figma.axvg.json'), 'utf8')).scene.items[0].scene.items;
        const textOf = name => widgets.find(w => w.name === name).text.paragraphs[0];
        assert.equal(textOf('Title').lineSpacing, 24);
        assert.equal(textOf('Title').inlines[0].characterSpacing, 0.5);
        assert.equal(textOf('CTALabel').lineSpacing, 15.75);
        assert.equal(textOf('CTALabel').inlines[0].characterSpacing, -0.2);
    });
    check('Figma gradient fills rasterize to image children', () => {
        const py = spawnSync('python3', ['--version'], { encoding: 'utf8' });
        if (py.status !== 0)
            return; // 无 Python 环境时跳过
        const outSpec = join(work, 'figma-gradient.spec.json');
        const res = run('scripts/trace.mjs', ['figma', 'examples/figma/gradient-frame.json', '-o', outSpec]);
        assert.equal(res.status, 0, res.stderr || res.stdout);
        const summary = JSON.parse(res.stdout);
        assert.equal(summary.gradients, 1);
        assert.equal(summary.images, 0);
        assert.deepEqual(summary.warnings, []);
        const spec = JSON.parse(readFileSync(outSpec, 'utf8'));
        const frame = spec.frames[0];
        assert.equal(frame.name, 'GradientCard');
        assert.equal(frame.children.length, 1);
        const [child] = frame.children;
        assert.deepEqual([child.kind, child.name, child.x, child.y, child.w, child.h], ['image', 'Banner（渐变）', 20, 20, 280, 120]);
        const keys = Object.keys(spec.images ?? {});
        assert.equal(keys.length, 1);
        assert.match(keys[0], /^[0-9a-f]{40}$/);
        assert.equal(child.imageKey, keys[0]);
        assert.deepEqual([...Buffer.from(spec.images[keys[0]], 'base64').subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], '渐变位图不是 PNG');
        const built = spawnSync(process.execPath, ['scripts/axvg.mjs', 'build', outSpec, '-o', join(work, 'figma-gradient.axvg.json')], { cwd: root, encoding: 'utf8' });
        assert.equal(built.status, 0, built.stderr || built.stdout);
        assert.match(built.stdout, /widgets=2\b/);
    });
    check('Axure HTML export converts to a buildable axvg spec', () => {
        const py = spawnSync('python3', ['--version'], { encoding: 'utf8' });
        if (py.status !== 0)
            return; // 无 Python 环境时跳过（axure_html.py 是纯标准库转换器）
        const res = run('test/axure-html-check.mjs');
        assert.equal(res.status, 0, res.stdout + res.stderr);
        assert.match(res.stdout, /"evidence":"axure-html-fixtures","total":6,"passed":6/);
    });
    check('MCP generate_from_axure_html serves spec and native write over stdio', () => {
        const py = spawnSync('python3', ['--version'], { encoding: 'utf8' });
        if (py.status !== 0)
            return; // 无 Python 环境时跳过
        const res = spawnSync(process.execPath, ['test/mcp-axure-html-check.mjs', '--allow-missing-sdk'], { cwd: root, encoding: 'utf8', env: { ...process.env } });
        assert.equal(res.status, 0, res.stdout + res.stderr);
        if (res.stdout.includes('SKIP'))
            return; // 未装 SDK 时该测试自跳过
        assert.match(res.stdout, /"evidence":"mcp-axure-html","total":7,"passed":7/);
    });
    check('annotation extractor pairs fields by key and resolves every OwnerId encoding', () => {
        const dict = (...entries) => ({ tag: 1, entries });
        const u32 = value => ({ tag: 5, value });
        const str = text => ({ tag: 8, text });
        const pair = (key, value) => [key, value];
        const object = (id, className, body) => ({ tag: 9, id, classIndex: 0, className, body });
        const guidA = 'a'.repeat(32), guidB = 'b'.repeat(32);
        const graph = {
            roots: [{ tag: 0x1e, values: [guidA, guidB] }],
            objects: new Map([
                // 数字键名字表/值表按同一 ID 配对 → 页面 id 1
                [10, object(10, 'Axure:Annotation', dict(pair(str('OwnerId'), u32(1)), pair(str('property-name-id-to-name-text'), dict(pair(u32(100), str('说明')), pair(u32(101), str('状态')))), pair(str('property-name-id-to-value'), dict(pair(u32(100), str('点击提交')), pair(u32(101), str('待评审'))))))],
                // GUID 文本 OwnerId + 0x10/0x13 数字对（无名字表 → 字段名回落「批注」）
                [11, object(11, 'Axure:Annotation', dict(pair(str('OwnerId'), str(guidB)), pair(str('property-name-id-to-value'), { tag: 2, items: [{ values: [200, 7] }] })))],
                // 空值必须跳过
                [12, object(12, 'Axure:Annotation', dict(pair(str('OwnerId'), u32(7)), pair(str('property-name-id-to-value'), dict(pair(u32(100), str(''))))))],
                // 结构不认识时退回 StaticFields
                [13, object(13, 'Axure:Annotation', dict(pair(str('OwnerId'), u32(2)), pair(str('StaticFields'), dict(pair(str('备注'), str('纯静态'))))))],
                // 无 OwnerId 时退回 AnnLinkList
                [15, object(15, 'Axure:Annotation', dict(pair(str('StaticFields'), dict(pair(str('备注'), str('链接')))), pair(str('AnnLinkList'), { tag: 2, items: [{ values: [9, 8] }] })))],
                // 非批注对象必须忽略
                [14, object(14, 'Axure:Page', dict(pair(str('Name'), str('首页'))))]
            ])
        };
        const index = readAnnotations(graph);
        assert.deepEqual(index.get(1), [{ field: '说明', value: '点击提交' }, { field: '状态', value: '待评审' }]);
        assert.deepEqual(index.get(2), [{ field: '批注', value: '7' }, { field: '备注', value: '纯静态' }]);
        assert.ok(!index.has(7), 'empty annotation must not register an owner');
        assert.deepEqual(index.get(9), [{ field: '备注', value: '链接' }]);
        assert.deepEqual(index.get(8), [{ field: '备注', value: '链接' }]);
        assert.ok(!index.has(14), 'non-annotation objects must be ignored');
        assert.equal(index.size, 4);
    });
    check('PRD export hides notes by default and escapes pipes and newlines on request', () => {
        const rp = {
            format: 'RP 11', bytes: 128, records: { total: 2, parsed: 2 },
            counts: { pages: 1, masters: 0, widgets: 1, dynamicPanels: 0, interactions: 0, actions: 0, globalVariables: 0, annotations: 2, danglingRefs: 0, sentinelSlotsNonZero: 0, problems: 0 },
            pages: [{
                    name: '首页', folder: [], record: 1,
                    counts: { widgets: 1, interactions: 0, annotations: 1 },
                    notes: [{ field: '说明', value: '页面|批注' }],
                    widgets: [{ name: '按钮|A', type: 'Axure:Button', x: 1, y: 2, w: 3, h: 4, text: '点\n击', notes: [{ field: '说明', value: '元件批注' }], interactions: [] }],
                    interactions: []
                }],
            sitemap: { masters: [] }, globalVariables: [], duplicates: [], problems: []
        };
        const meta = { title: 'T', file: '/demo.rp', generatedAt: '2026-01-01T00:00:00.000Z' };
        const plain = renderPrd(rp, { ...meta, withNotes: false });
        assert.ok(!plain.includes('说明'), 'notes must stay out of the default export');
        assert.ok(!plain.includes('页面批注'));
        assert.ok(plain.includes('按钮\\|A'), 'pipes must be escaped inside table cells');
        assert.ok(plain.includes('点 击'), 'newlines must collapse to spaces');
        const annotated = renderPrd(rp, { ...meta, withNotes: true });
        assert.ok(annotated.includes('**页面批注**'));
        assert.ok(annotated.includes('| 说明 |'));
        assert.ok(annotated.includes('页面|批注'), 'page notes are prose bullets, not table cells');
        assert.ok(annotated.includes('元件批注'));
    });
    check('share export bundles a multi-page prototype into one offline HTML file', () => {
        const rp = {
            format: 'RP 11',
            counts: { pages: 2, widgets: 2 },
            globalVariables: [{ name: 'Counter', value: '0' }],
            pages: [{
                    name: '首页', folder: ['流程'], record: 1,
                    widgets: [{
                            id: 5, name: '跳转', type: 'Axure:Button', x: 10, y: 20, w: 100, h: 32,
                            text: '<img src=x onerror=alert(1)>', panel: [],
                            interactions: [{ event: 'onClick', cases: [{ description: '默认', actions: [{ type: 'link', human: '打开页面「详情」（当前窗口）' }] }] }]
                        }],
                    interactions: []
                }, {
                    name: '详情', folder: [], record: 2,
                    widgets: [{ id: 6, name: '标题', type: 'Axure:Text', x: 0, y: 0, w: 200, h: 24, text: '详情', panel: [], interactions: [] }],
                    interactions: []
                }]
        };
        const meta = { title: '<b>演示&</b>', generatedAt: '2026-01-01T00:00:00.000Z' };
        const html = renderShare(rp, { ...meta, withNotes: false });
        // 单文件：不得引用任何外部脚本 / 样式 / 图片资源。
        assert.ok(!/<script[^>]*\bsrc=/i.test(html), 'no external <script src>');
        assert.ok(!/<link[^>]*\bhref=/i.test(html), 'no external <link href>');
        assert.ok(!/<img[^>]*\bsrc=/i.test(html), 'no external <img src>');
        assert.ok(html.includes('id="rp-data"'), 'inline JSON data island must be present');
        // 数据岛里的 < 一律转义为 \u003c，堵住 </script> 逃逸；注入串不得原样落地。
        assert.ok(!html.includes('<img src=x'), 'raw injection markup must never leak into the page');
        assert.ok(html.includes('\\u003cimg'), 'user text must be \\u003c-escaped inside the JSON island');
        assert.ok(!/<script>alert/i.test(html), 'no script breakout');
        // 标题与空批注块按参数开关。
        assert.ok(html.includes('&lt;b&gt;演示&amp;&lt;/b&gt;'), 'title is HTML-escaped');
        assert.ok(!html.includes('id="page-notes"'), 'notes block absent by default');
        assert.ok(renderShare(rp, { ...meta, withNotes: true }).includes('id="page-notes"'), 'notes block present with --with-notes');
        // 跨页链接目标从「打开页面「…」」人话串解析。
        const model = buildShareModel(rp, { ...meta, withNotes: false });
        assert.deepEqual(model.pages[0].widgets[0].links, ['详情']);
        assert.equal(model.pages.length, 2);
    });
    check('theme presets stay in sync across compiler, language validator, and schema', () => {
        // proto.py 依赖 PIL，无法在零依赖环境 import；这里静态解析同一条目，保证三处主题集合一致。
        const protoText = readNormalized(join(root, 'scripts/proto.py'));
        const dictStart = protoText.indexOf('\nTHEMES = {');
        const dictEnd = protoText.indexOf('\n}\n', dictStart);
        assert.ok(dictStart >= 0 && dictEnd > dictStart, 'proto.py must declare a THEMES dict');
        const dictBlock = protoText.slice(dictStart, dictEnd);
        const entries = [...dictBlock.matchAll(/^ {4}"([^"]+)": \{\n([\s\S]*?)^ {4}\},/gm)]
            .map(m => ({ key: m[1], body: m[2] }));
        const protoThemes = entries.map(e => e.key);
        const languageText = readNormalized(join(root, 'scripts/rp_language.py'));
        const setMatch = languageText.match(/^THEMES = \{([^}]*)\}/m);
        assert.ok(setMatch, 'rp_language.py must declare a THEMES set');
        const languageThemes = [...setMatch[1].matchAll(/"([^"]+)"/g)].map(m => m[1]);
        assert.deepEqual([...protoThemes].sort(), [...languageThemes].sort(), 'proto and rp_language must expose identical theme sets');
        assert.ok(protoThemes.length >= 20 && protoThemes.length <= 30, `theme library size ${protoThemes.length} must stay in 20..30`);
        assert.equal(new Set(protoThemes).size, protoThemes.length, 'theme keys must be unique');
        const required = [
            'name', 'label', 'bg', 'surface', 'surface-2', 'surface-3', 'sidebar-bg', 'sidebar-surface',
            'sidebar-active', 'sidebar-ink', 'sidebar-ink-active', 'ink', 'ink-2', 'ink-3', 'ink-inv',
            'line', 'line-strong', 'brand', 'brand-soft', 'accent', 'accent-soft',
            'success', 'success-soft', 'warning', 'warning-soft', 'danger', 'danger-soft', 'backdrop',
        ];
        for (const { key, body } of entries) {
            const tokens = new Map([...body.matchAll(/"([a-z0-9-]+)":\s*"([^"]*)"/g)].map(m => [m[1], m[2]]));
            assert.equal(tokens.get('name'), key, `${key}: name must equal its key`);
            for (const field of required)
                assert.ok(tokens.has(field), `${key}: missing token "${field}"`);
            for (const [field, value] of tokens) {
                if (field === 'label' || field === 'name')
                    continue;
                assert.match(value, /^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$/, `${key}.${field}: expected hex color, got "${value}"`);
            }
        }
        // 移动域必须靠 mobile- 前缀判别（proto 按前缀分派 mobile/web 自检）。
        assert.ok(protoThemes.some(t => t.startsWith('mobile-')), 'at least one mobile- theme');
        assert.ok(protoThemes.some(t => !t.startsWith('mobile-')), 'at least one web theme');
    });
    check('published reference SVG matches the authored public specification', () => {
        const spec = JSON.parse(readFileSync(join(root, 'assets/dashboard-example.spec.json')));
        assert.equal(readNormalized(join(root, 'assets/demo-layout.svg')), renderLayout(spec).replaceAll('\r\n', '\n'));
    });
    check('all published Markdown file links resolve within the release', () => {
        const paths = new Set(releasePaths());
        for (const path of paths) {
            if (!path.endsWith('.md'))
                continue;
            const text = readFileSync(join(root, path), 'utf8');
            for (const match of text.matchAll(/!?\[[^\]]*\]\(([^)]+)\)/g)) {
                const href = match[1].replace(/^<|>$/g, '').split('#')[0];
                if (!href || /^[a-zA-Z]+:/.test(href))
                    continue;
                const destination = join(dirname(path), href).replaceAll('\\', '/');
                assert.ok(paths.has(destination), `${path}: ${href}`);
            }
        }
    });
    check('IDE adapter files mirror the single SKILL.md entry point', () => {
        const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
        const marker = '<!-- return_rp-adapter -->';
        const adapters = [
            'AGENTS.md',
            'CLAUDE.md',
            '.github/copilot-instructions.md',
            '.cursor/rules/return-rp.mdc',
            '.windsurf/rules/return-rp.md',
            '.clinerules/return-rp.md',
        ];
        const declared = new Set(pkg.files);
        const bodies = adapters.map(path => {
            assert.ok(existsSync(join(root, path)), `missing adapter ${path}`);
            assert.ok(declared.has(path), `package.json files omits ${path}`);
            const text = readNormalized(join(root, path));
            const at = text.indexOf(marker);
            assert.ok(at >= 0, `${path}: missing ${marker}`);
            const body = text.slice(at);
            assert.match(body, /SKILL\.md/, `${path}: does not point at SKILL.md`);
            assert.ok(body.includes('node bin/mcp.mjs'), `${path}: MCP command out of sync with local entry point`);
            assert.ok(body.includes('node bin/axure.mjs --help'), `${path}: CLI command out of sync with local entry point`);
            assert.ok(!/!?\[[^\]]*\]\([^)]+\)/.test(text), `${path}: adapter must stay link-free to keep the release link check honest`);
            return body;
        });
        for (let index = 1; index < bodies.length; index += 1) {
            assert.equal(bodies[index], bodies[0], `${adapters[index]}: body drifted from ${adapters[0]}`);
        }
        assert.match(readNormalized(join(root, '.cursor/rules/return-rp.mdc')), /^---\ndescription:[^]*?alwaysApply: false\n---/, 'cursor rules need description and alwaysApply frontmatter');
        assert.match(readNormalized(join(root, '.windsurf/rules/return-rp.md')), /^---\ntrigger: (manual|always_on|model_decision|glob)\n[^]*?\n---/, 'windsurf rules need a valid trigger frontmatter');
    });
    check('rich text style validation rejects unsupported or invalid values', () => {
        assert.throws(() => encodeStyleEntry('fontSize', 18));
        assert.throws(() => encodeStyleEntry('size', -1));
        assert.equal(encodeStyleEntry('bold', true).value, 700);
        assert.equal(encodeStyleEntry('color', '#2563EB').value, 0xff2563eb);
    });
    check('path guard rejects protected inputs and symlink targets', () => {
        const protectedPath = join(work, 'protected.rp');
        process.env.AXURE_PROTECTED_PATHS = protectedPath;
        assert.throws(() => assertNotProtected(protectedPath), /受保护/);
        const link = join(work, 'protected-link.rp');
        symlinkSync(protectedPath, link);
        assert.throws(() => assertNotProtected(link), /受保护/);
        delete process.env.AXURE_PROTECTED_PATHS;
    });
    check('path guard rejects writes outside the allowed directory', () => {
        process.env.AXURE_WRITE_ROOT = work;
        assertWritable(join(work, 'allowed.json'));
        assert.throws(() => assertWritable(join(tmpdir(), 'return_rp-outside.json')), /AXURE_WRITE_ROOT/);
        delete process.env.AXURE_WRITE_ROOT;
    });
    check('release selection excludes native files, symlinks, and fixture payloads', () => {
        const probe = join(work, 'probe');
        mkdirSync(join(probe, 'scripts'), { recursive: true });
        mkdirSync(join(probe, 'test/fixtures'), { recursive: true });
        writeFileSync(join(probe, 'scripts/public.mjs'), 'export const ok = true;');
        writeFileSync(join(probe, 'scripts/private.rp'), 'native');
        writeFileSync(join(probe, 'test/fixtures/private.json'), 'private');
        symlinkSync(join(probe, 'test/fixtures/private.json'), join(probe, 'scripts/link.json'));
        assert.deepEqual(releasePaths(probe), ['scripts/public.mjs']);
        writeFileSync(join(probe, 'package.json'), JSON.stringify({ files: ['test/public-check.mjs'] }));
        writeFileSync(join(probe, 'test/public-check.mjs'), 'export const publicCheck = true;');
        writeFileSync(join(probe, 'test/local-research.mjs'), 'export const localOnly = true;');
        assert.deepEqual(releasePaths(probe), ['package.json', 'scripts/public.mjs', 'test/public-check.mjs']);
    });
    check('release preserves all public implementations, tests, bilingual docs, and examples', () => {
        const output = join(work, 'release');
        packRelease(output);
        for (const path of releasePaths())
            assert.deepEqual(readFileSync(join(output, path)), readFileSync(join(root, path)), path);
        assert.ok(existsSync(join(output, 'scripts/expr-schema.mjs')));
        assert.ok(existsSync(join(output, 'test/historical-regression.mjs')));
        assert.ok(existsSync(join(output, 'README.zh-CN.md')));
        assert.equal(run(join(output, 'scripts/registry.mjs'), ['validate']).status, 0);
    });
    check('share package keeps every referenced module', () => {
        const paths = sharePaths();
        assertImportClosure(paths);
        assert.ok(paths.includes('scripts/trim-to-single-page.mjs'));
        assert.ok(paths.includes('scripts/create-blank-project.mjs'));
        assert.ok(!paths.some(path => path.startsWith('test/')));
        const output = join(work, 'share');
        packShare(output);
        assert.equal(run(join(output, 'bin/axure.mjs'), ['--help']).status, 0);
    });
    check('source baseline fingerprints match every registered script', () => {
        const baseline = JSON.parse(readFileSync(join(root, 'test/baseline-shas.json')));
        for (const [file, hash] of Object.entries(baseline)) {
            const js = join(root, 'scripts', file);
            const ts = js.replace(/\.mjs$/, '.mts');
            assert.equal(createHash('sha256').update(readNormalized(existsSync(ts) ? ts : js)).digest('hex'), hash, file);
        }
        // .mts 源与其生成的 .mjs 是同一条目，按 .mjs 名去重计数。
        const scripts = readdirSync(join(root, 'scripts')).filter(f => f.endsWith('.mjs') || f.endsWith('.mts'));
        assert.equal(Object.keys(baseline).length, new Set(scripts.map(f => f.replace(/\.mts$/, '.mjs'))).size);
    });
}
finally {
    rmSync(work, { recursive: true, force: true });
}
const failed = results.filter(r => !r.passed).length;
console.log(JSON.stringify({ total: results.length, passed: results.length - failed, failed }));
process.exitCode = failed ? 1 : 0;
