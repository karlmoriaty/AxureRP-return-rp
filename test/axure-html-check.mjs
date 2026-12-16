// Axure HTML 导出 → axvg spec 转换回归：无需 Axure 安装，只需 python3。
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const fixtures = join(root, 'test/fixtures/axure-html-sample');
const work = mkdtempSync(join(tmpdir(), 'return_rp-axure-html-'));
const env = { ...process.env, PYTHONUTF8: '1', PYTHONIOENCODING: 'utf-8' };
const results = [];
const runPy = args => spawnSync('python3', [join(root, 'scripts/axure_html.py'), ...args], { cwd: root, env, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
const convert = (out, extra = []) => {
    const outSpec = join(work, out);
    const res = runPy([fixtures, '-o', outSpec, ...extra]);
    assert.equal(res.status, 0, res.stderr || res.stdout);
    const spec = JSON.parse(readFileSync(outSpec, 'utf8'));
    return { spec, summary: JSON.parse(res.stdout) };
};
function check(name, action) {
    try {
        action();
        results.push({ name, passed: true });
        console.log(`PASS ${name}`);
    }
    catch (error) {
        results.push({ name, passed: false, detail: error.message });
        console.log(`FAIL ${name}: ${error.message}`);
    }
}
const py = spawnSync('python3', ['--version'], { encoding: 'utf8' });
if (py.status !== 0) {
    console.log('SKIP axure html checks: python3 not available');
}
else {
    try {
        let homeSpec;
        check('list pages reads sitemap order and page urls', () => {
            const res = runPy([fixtures, '--list']);
            assert.equal(res.status, 0, res.stderr || res.stdout);
            const list = JSON.parse(res.stdout);
            assert.deepEqual(list.pages.map(p => [p.name, p.url]), [['首页', 'home.html'], ['详情', 'detail.html']]);
        });
        check('home page converts masters, html text backfill, panel states as stacked groups, image fallback', () => {
            const { spec, summary } = convert('home.spec.json', ['--page', 'home.html']);
            homeSpec = spec;
            assert.deepEqual([summary.frames, summary.children, summary.text, summary.shapes, summary.lines,
                summary.images, summary.images_degraded, summary.gradients, summary.vectors_skipped,
                summary.hidden_skipped, summary.empty_skipped, summary.masters_expanded, summary.panels,
                summary.interactions, summary.interactions_skipped], [1, 12, 5, 3, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1]);
            assert.deepEqual(summary.warnings, [
                "卡片: 动作 'setVarValue' 暂不迁移，已跳过",
                '动态面板: 动态面板含 2 个状态，已按状态分组静态输出（不支持状态切换）',
                '缺失图片: 图片引用 images/missing.png 在导出目录中不存在，已用 #E5E5E5 占位',
                '渐变条: 渐变角度未迁移（按垂直方向栅格化）',
            ]);
            assert.deepEqual(spec.interactions, [{ page: '首页', widget: '卡片', event: 'OnClick', target: '详情', window: 'current' }]);
            assert.equal(spec.frames.length, 1);
            const frame = spec.frames[0];
            assert.deepEqual([frame.name, frame.x, frame.y, frame.w, frame.h, frame.bg], ['首页', 0, 0, 400, 476, '#FFFFFF']);
            const imageKeys = Object.keys(spec.images ?? {});
            assert.equal(imageKeys.length, 2);
            for (const key of imageKeys) {
                assert.match(key, /^[0-9a-f]{40}$/);
                assert.deepEqual([...Buffer.from(spec.images[key], 'base64').subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], `图片 ${key} 不是 PNG`);
            }
            const keyRank = Object.fromEntries(imageKeys.map((key, index) => [key, index]));
            const children = frame.children.map(child => child.imageKey ? { ...child, imageKey: keyRank[child.imageKey] } : child);
            assert.deepEqual(children, [
                { kind: 'rect', name: '页头背景', x: 0, y: 0, w: 400, h: 48, fill: '#2563EB' },
                { kind: 'text', name: '主标题', content: '设计周记', x: 24, y: 64, w: 352, h: 36,
                    size: 26, weight: 700, align: 'left', color: '#1F2937' },
                { kind: 'text', name: '说明文字', content: '用三问完成本周回顾', x: 24, y: 108, w: 352, h: 40,
                    size: 14, weight: 400, align: 'left', color: '#333333', lineHeight: 22, letterSpacing: 0.5 },
                { kind: 'rect', name: '卡片', x: 24, y: 170, w: 352, h: 96, fill: '#F3F4F6',
                    border: { color: '#FFFFFF', thickness: 1 }, corners: 8 },
                { kind: 'text', name: '卡片标题', content: '本周主题', x: 40, y: 186, w: 200, h: 24,
                    size: 16, weight: 700, align: 'left', color: '#1F2937' },
                { kind: 'hline', name: '分隔线', x: 24, y: 290, w: 352, thickness: 1, color: '#303030' },
                { kind: 'circle', name: '头像', x: 300, y: 60, w: 48, h: 48, fill: '#2563EB',
                    border: { color: '#FFFFFF', thickness: 2 } },
                { kind: 'image', name: 'Logo 图片', imageKey: 0, x: 24, y: 220, w: 64, h: 32 },
                { kind: 'group', name: '动态面板 · 状态1', x: 24, y: 300, w: 352, h: 80, children: [
                        { kind: 'text', name: '面板文本', content: '面板内文本', x: 40, y: 320, w: 200, h: 24,
                            size: 15, weight: 400, align: 'left', color: '#333333', lineHeight: 24 },
                    ] },
                { kind: 'group', name: '动态面板 · 状态2', x: 24, y: 396, w: 352, h: 80, children: [
                        { kind: 'text', name: '状态二文本', content: '第二个状态', x: 40, y: 416, w: 200, h: 24,
                            size: 14, weight: 400, align: 'left', color: '#333333' },
                    ] },
                { kind: 'rect', name: '缺失图片（图片占位）', x: 240, y: 220, w: 64, h: 32, fill: '#E5E5E5' },
                { kind: 'image', name: '渐变条（渐变）', imageKey: 1, x: 24, y: 252, w: 200, h: 32 },
            ]);
        });
        check('axvg build consumes the generated spec', () => {
            assert(homeSpec, 'home spec missing');
            const out = join(work, 'home.axvg.json');
            const res = spawnSync(process.execPath, ['scripts/axvg.mjs', 'build', join(work, 'home.spec.json'), '-o', out], { cwd: root, encoding: 'utf8' });
            assert.equal(res.status, 0, res.stderr || res.stdout);
            assert.match(res.stdout, /widgets=15\b/);
            assert.match(res.stdout, /frames=1\b/);
            assert.ok(JSON.parse(readFileSync(out, 'utf8')));
        });
        check('detail page without objectPaths falls back to absolute coords and explicit text', () => {
            const { spec, summary } = convert('detail.spec.json', ['--page', 'detail.html']);
            assert.deepEqual(Object.keys(spec), ['frames']);
            assert.deepEqual(spec.frames[0], {
                name: '详情', x: 0, y: 0, w: 320, h: 180, bg: '#F9FAFB',
                children: [
                    { kind: 'rect', name: '容器', x: 20, y: 20, w: 300, h: 160, corners: 6 },
                    { kind: 'text', name: '详情标题', content: '详情页标题', x: 40, y: 48, w: 260, h: 28,
                        size: 20, weight: 700, align: 'left', color: '#1F2937' },
                ],
            });
            assert.deepEqual([summary.children, summary.text, summary.shapes], [2, 1, 1]);
            assert.deepEqual(summary.warnings, ['页面「详情」未找到 objectPaths 层级信息，按绝对坐标输出（嵌套元件可能重叠）']);
        });
        check('all-pages stacks frames with page-local child coords', () => {
            const { spec, summary } = convert('all.spec.json', ['--all-pages']);
            assert.deepEqual(spec.frames.map(f => [f.name, f.y, f.h, f.children.length]), [['首页', 0, 476, 12], ['详情', 516, 180, 2]]);
            assert.deepEqual([spec.frames[1].children[0].x, spec.frames[1].children[0].y], [20, 20]);
            assert.equal(summary.warnings.length, 5);
            assert.equal(summary.interactions, 1);
            assert.equal(summary.interactions_skipped, 1);
        });
        check('unknown page and missing output are rejected', () => {
            const bad = runPy([fixtures, '-o', join(work, 'x.spec.json'), '--page', 'nope']);
            assert.notEqual(bad.status, 0);
            assert.match(bad.stdout + bad.stderr, /未找到页面/);
            const noOut = runPy([fixtures]);
            assert.notEqual(noOut.status, 0);
            assert.match(noOut.stdout + noOut.stderr, /缺少 -o/);
        });
    }
    finally {
        rmSync(work, { recursive: true, force: true });
    }
}
const failed = results.filter(r => !r.passed).length;
console.log(JSON.stringify({ evidence: 'axure-html-fixtures', total: results.length,
    passed: results.length - failed, failed }));
process.exitCode = failed ? 1 : 0;
