// MCP 层 generate_from_axure_html 回归：真实 stdio 客户端调用，只需 python3，无需 Axure。
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pageWidgetContexts, resolvePageRecord } from '../scripts/ix-actions.mjs';
import { field, parsePayload } from '../scripts/parse-payload.mjs';
let Client, StdioClientTransport;
try {
    ({ Client } = await import('@modelcontextprotocol/sdk/client/index.js'));
    ({ StdioClientTransport } = await import('@modelcontextprotocol/sdk/client/stdio.js'));
}
catch (err) {
    if (process.argv.includes('--allow-missing-sdk') || process.env.AXURE_ALLOW_MISSING_SDK === '1') {
        console.log('SKIP mcp axure html checks: @modelcontextprotocol/sdk not installed');
        process.exit(0);
    }
    console.error(`[MCP-CHECK DIAGNOSTIC] 无法加载 @modelcontextprotocol/sdk：${err.message}`);
    process.exit(1);
}
const skill = dirname(dirname(fileURLToPath(import.meta.url)));
const serverRoot = process.env.AXURE_MCP_TEST_ROOT ?? skill;
const fixtures = join(skill, 'test/fixtures/axure-html-sample');
const py = spawnSync('python3', ['--version'], { encoding: 'utf8' });
if (py.status !== 0) {
    console.log('SKIP mcp axure html checks: python3 not available');
    process.exit(0);
}
const work = mkdtempSync(join(tmpdir(), 'axure-mcp-axure-html-'));
const env = Object.fromEntries(Object.entries(process.env).filter(([, v]) => typeof v === 'string'));
env.AXURE_WRITE_ROOT = work;
env.PYTHONUTF8 = '1';
env.PYTHONIOENCODING = 'utf-8';
const transport = new StdioClientTransport({
    command: process.execPath,
    args: [join(serverRoot, 'bin/mcp.mjs')],
    env,
    stderr: 'pipe',
});
const client = new Client({ name: 'axure-mcp-axure-html-check', version: '1.0.0' });
const results = [];
const payloadOf = result => JSON.parse(result.content.find(item => item.type === 'text')?.text ?? '{}');
const readSpec = path => JSON.parse(readFileSync(path, 'utf8'));
async function check(name, action) {
    try {
        await action();
        results.push({ name, passed: true });
        console.log(`PASS  ${name}`);
    }
    catch (error) {
        results.push({ name, passed: false, detail: error.message });
        console.log(`FAIL  ${name} — ${error.message}`);
    }
}
const call = (name, args) => client.callTool({ name, arguments: args });
// 原生写盘依赖本机空白 .rp 模板；缺模板时该阶段以 E_AXURE_HTML_NATIVE_WRITE 失败，属于环境前提。
function assertCompletedOrTemplateMissing(payload, outputPath) {
    if (payload.status === 'completed') {
        assert.equal(payload.backend, 'rp9-axure-html-native');
        assert.ok(existsSync(outputPath), `输出 .rp 未生成：${outputPath}`);
        assert.equal(typeof payload.sha256, 'string');
        return;
    }
    assert.equal(payload.status, 'failed', JSON.stringify(payload));
    assert.equal(payload.code, 'E_AXURE_HTML_NATIVE_WRITE', `非空白模板缺失的失败：${JSON.stringify(payload)}`);
    assert.ok(existsSync(join(payload.artifacts.directory, 'failure.json')), 'failure.json 缺失');
}
// 复用 ix-actions 的读侧：确认写出的 .rp 确实把 OnClick → goto 落到目标页的 GUID 上。
function identity(graph) {
    return graph.roots.find(n => n.tag === 0x1e).values[graph.roots.find(n => n.tag === 0x12).value - 1];
}
function assertPageLink(buffer, sourcePage, widgetName, targetPage) {
    const graph = parsePayload(resolvePageRecord(buffer, sourcePage));
    const guids = graph.roots.find(n => n.tag === 0x1e).values;
    const targets = [...graph.objects.values()].filter(o => o.className === 'Axure:InteractionTarget');
    assert.ok(targets.length >= 1, '写出的 .rp 未包含 InteractionTarget');
    const expected = identity(parsePayload(resolvePageRecord(buffer, targetPage)));
    assert.ok(targets.some(t => guids[field(t.body, 'target-page-id').values[1] - 1] === expected), 'InteractionTarget 未指向目标页 GUID');
    assert.ok(pageWidgetContexts(buffer, sourcePage).some(c => c.widgets.some(w => field(field(w.body, 'name-block'), 'text')?.text === widgetName)), `交互源元件 ${widgetName} 不在 ${sourcePage}`);
}
await client.connect(transport);
try {
    await check('tool is listed with closed schema', async () => {
        const { tools } = await client.listTools();
        const tool = tools.find(t => t.name === 'generate_from_axure_html');
        assert.ok(tool, '未注册 generate_from_axure_html');
        assert.deepEqual(tool.inputSchema.required, ['source', 'output']);
        assert.equal(tool.inputSchema.additionalProperties, false);
        assert.deepEqual(tool.inputSchema.properties.version.enum, [9, 11]);
        assert.equal(tool.inputSchema.properties.guiPaste.type, 'boolean');
    });
    await check('missing output is rejected as argument error', async () => {
        const result = await call('generate_from_axure_html', { source: fixtures });
        assert.equal(result.isError, true);
        const payload = payloadOf(result);
        assert.equal(payload.status, 'failed');
        assert.equal(payload.stage, 'validation');
        assert.equal(payload.diagnostics[0].code, 'E_AXURE_HTML_ARGUMENT');
    });
    await check('page and allPages are mutually exclusive', async () => {
        const result = await call('generate_from_axure_html', {
            source: fixtures, output: join(work, 'conflict.rp'), page: 'home.html', allPages: true,
        });
        assert.equal(result.isError, true);
        assert.equal(payloadOf(result).code, 'E_AXURE_HTML_PAGE_CONFLICT');
        assert.equal(existsSync(join(work, 'conflict.rp')), false);
    });
    await check('single page converts to spec and reaches native write', async () => {
        const output = join(work, 'home.rp');
        const result = await call('generate_from_axure_html', { source: fixtures, output, page: 'home.html' });
        const payload = payloadOf(result);
        assert.ok(payload.artifacts?.spec, `未产出 spec 工件：${JSON.stringify(payload)}`);
        const spec = readSpec(payload.artifacts.spec);
        assert.equal(spec.frames.length, 1);
        assert.equal(spec.frames[0].name, '首页');
        assert.equal(spec.frames[0].children.length, 11);
        assert.equal(spec.frames[0].w, 400);
        assert.equal(spec.frames[0].h, 344);
        assert.equal(Object.keys(spec.images).length, 2);
        for (const encoded of Object.values(spec.images)) {
            assert.deepEqual([...Buffer.from(encoded, 'base64').subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], '图片载荷不是 PNG');
        }
        if (payload.status === 'completed') {
            assert.equal(payload.axureHtml.warnings.length, 4);
            assert.equal(payload.axureHtml.interactions, 1);
            assert.equal(payload.axureHtml.interactions_skipped, 1);
            assertPageLink(readFileSync(output), '首页', '卡片', '详情');
            assert.equal(payload.axureHtml.source, resolve(fixtures));
        }
        assertCompletedOrTemplateMissing(payload, output);
    });
    await check('pageName overrides the output page name', async () => {
        const output = join(work, 'custom.rp');
        const result = await call('generate_from_axure_html', {
            source: fixtures, output, page: 'home.html', pageName: '自定义页',
        });
        const payload = payloadOf(result);
        const spec = readSpec(payload.artifacts.spec);
        assert.equal(spec.frames[0].name, '自定义页');
        assertCompletedOrTemplateMissing(payload, output);
    });
    await check('allPages stacks frames vertically', async () => {
        const output = join(work, 'all.rp');
        const result = await call('generate_from_axure_html', { source: fixtures, output, allPages: true });
        const payload = payloadOf(result);
        const spec = readSpec(payload.artifacts.spec);
        assert.deepEqual(spec.frames.map(f => [f.name, f.y, f.h, f.children.length]), [['首页', 0, 344, 11], ['详情', 384, 180, 2]]);
        if (payload.status === 'completed') {
            assert.equal(payload.axureHtml.warnings.length, 5);
            assert.equal(payload.axureHtml.interactions, 1);
            assert.equal(payload.axureHtml.interactions_skipped, 1);
        }
        assertCompletedOrTemplateMissing(payload, output);
    });
    await check('scale multiplies frame geometry', async () => {
        const output = join(work, 'scaled.rp');
        const result = await call('generate_from_axure_html', {
            source: fixtures, output, page: 'home.html', scale: 2,
        });
        const payload = payloadOf(result);
        const spec = readSpec(payload.artifacts.spec);
        assert.deepEqual([spec.frames[0].w, spec.frames[0].h], [800, 688]);
        assert.deepEqual([spec.frames[0].children[1].x, spec.frames[0].children[1].y], [48, 128]);
        assertCompletedOrTemplateMissing(payload, output);
    });
}
finally {
    await client.close();
    rmSync(work, { recursive: true, force: true });
}
const failed = results.filter(r => !r.passed).length;
console.log(JSON.stringify({ evidence: 'mcp-axure-html', total: results.length,
    passed: results.length - failed, failed }));
process.exitCode = failed ? 1 : 0;
