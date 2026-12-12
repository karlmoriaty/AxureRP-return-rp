# Axure RP 11 原生 .rp 生成实测：离线能出什么，缺什么会报错

> 上一篇讲的是「截图能出什么」，这一篇补另一半：**从源码生成原生 `.rp`**。全程在本机跑，把成功和失败的输出都贴出来——包括两次真实报错。

## 一、结论先行

1. **离线确实能产出真正的 `.rp`。** 这次生成的文件 44,132 字节，1 个页面、6 个元件、2 个交互、3 个动作，`danglingRefs=0`、`problems=0`。文字是可编辑的 VectorShape，不是图片。
2. **有两个硬依赖。** 一是本机 Axure 保存的空白工程模板；二是页面里一旦有动态面板，还需要 Axure 安装目录下的示例工程作为模板源。
3. **失败是显式的。** 缺模板时会打印「已尝试」的三条路径，不会退回去生成一个版本不对的文件。

## 二、环境

Node 18+、Python 3.10+，Python 侧需要 Pillow（`proto.py` 会 import 它）。

```sh
python -m pip install -r requirements.txt
```

我这台机器上第一次跑就栽了：

```
ModuleNotFoundError: No module named 'PIL'
```

原因是 `proto.mjs` 用 `spawnSync('python3', ...)` 调子进程，而机器上 `python3` 指向的解释器和我装了依赖的虚拟环境不是同一个。把虚拟环境的 `Scripts` 放进 `PATH` 就好了。**如果你也遇到同样的报错，先查这个，不要急着重装。**

## 三、第一步：先校验源码

源码是一份 RP/1 JSON。校验不需要 Axure，甚至连字体都不需要：

```sh
node scripts/proto.mjs check --spec examples/rp-language/booking.json
```

真实输出：

```json
{
  "ok": true,
  "structural_ok": true,
  "aesthetic_ok": true,
  "warnings": [],
  "language": "rp/1",
  "target": 9,
  "irVersion": 2,
  "pages": 3,
  "symbols": 28,
  "semanticHash": "f6a601ac42b4777a81fc7c1d26d6fcab7bac368bf873fcbf2eb5db4d9f7503ff",
  "diagnostics": []
}
```

3 个页面、28 个符号、零诊断。`semanticHash` 是个好设计：同样的语义源码永远得到同一个哈希，可以用来判断"这次改动到底有没有改变结构"。

## 四、第二步：生成，以及两次真实失败

直接跑会失败。第一次是这样：

```sh
node scripts/proto.mjs generate --spec examples/rp-language/booking.json \
  --out-dir ./out --out-rp ./out/demo.rp
```

```
请用 Axure RP 9 新建单页空白工程并另存为新文件，再设置 AXURE_BLANK_TEMPLATE_RP9 指向它。
代码包不包含 Axure .rp 模板。
已尝试：
  default: C:\Users\asus\Library\Application Support\zee-axure\templates\axure-rp9-blank.rp（不存在）
  tmp-fallback: C:\Users\asus\AppData\Local\Temp\axure-rp9-blank.rp（不存在）
  tmp-fallback: I:\tmp\axure-rp9-blank.rp（不存在）
```

这段报错值得读三遍，因为它把三件事讲清楚了：**要什么**（你自己保存的 RP 9 单页空白工程）、**为什么仓库里没有**（代码包不分发 Axure 模板）、**找过哪里**（三条候选路径全列出来）。

我把示例的 `target` 改成 11，换上我本机已有的 RP 11 空白模板，第二次仍然失败：

```
Error: ENOENT: no such file or directory, open
'I:\Applications\Axure RP 11.app\Contents\Resources\DefaultSettings\Training\Quick Win.rp'
    at createPanel (scripts/create-panel-clone.mjs:75:32)
```

原因很具体：`booking.json` 里有动态面板，而面板的模板源取的是 Axure 安装目录里的示例工程 `Quick Win.rp`。**这台机器没有装 Axure**，所以路径是残留的、读不到。

结论：**没有动态面板的页面，离线就能生成；有动态面板的页面，必须本机装了 Axure。**

## 五、第三步：换一个不含面板的例子，真生成

用 `counter.json`（一个计数器页面：标题、数值、按钮、一个全局变量），`target` 改成 11：

```sh
node scripts/proto.mjs generate --spec ./counter11.json \
  --out-dir ./out --out-rp ./out/counter11.rp
```

生成成功，文件 **44,132 字节**。

### 用 rp-read 看结构

```sh
node scripts/rp-read.mjs ./out/counter11.rp
```

关键输出：

```
# counter11.rp  （43.1 KB，manifest dataStart=372）
记录 8 条（可解析 7，XML：xml:BreakingChanges）、包 5 个

## 站点地图
  ▸ 页面 Counter  guid#52

## 全局变量
  count = "0"   [id 56]

## 页面明细
### Counter  记录#4  widget 6 个
  [页面交互] OnLoad → 设置富文本 txt-value-3d7613caa4dc = "[[...]]"
  - 「frame-grp-root-…」 Layer  x=0 y=0 w=null h=null
  - 「home-bg-frame-grp-root-…」 VectorShape  x=0 y=0 w=420 h=260
  - 「grp-root-…」 Layer  x=0 y=0 w=null h=null
  - 「txt-title-…」 VectorShape  x=24 y=24 w=350 h=36
      文本："Editable counter"
  - 「txt-value-…」 VectorShape  x=24 y=76 w=350 h=32
      文本："Count: 0"
  - 「btn-increment-…」 VectorShape  x=24 y=124 w=200 h=44
      文本："Add one"
      交互 OnClick
        用例「RP/1 click」
          · 设置全局变量 count = "[[(((var.count)*1) + 1)]]"
          · 设置富文本 txt-value-… = "[[...]]"

## 统计
  packages=5  pages=1  masters=0  widgets=6  dynamicPanels=0  panelStates=0
  interactions=2  actions=3  annotations=0  globalVariables=1
  danglingRefs=0  sentinelSlotsNonZero=0  problems=0
```

这里有三个细节值得说：

- **文字是 VectorShape，不是图片。** 在 Axure 里双击就能改字。
- **交互是真的写进去了**：点击 `btn-increment` 会设置全局变量 `count`，再回写 `txt-value` 的富文本。表达式是 `[[...]]` 形式，Axure 能识别。
- **`problems=0` 且 `danglingRefs=0`**，两个零是这套工具自己定的硬指标，不是"看起来没问题"。

## 六、第四步：版本专属键检查

```sh
node scripts/version-lint.mjs ./out/counter11.rp
```

```
目标版本 Axure RP 11  扫描 108 个对象
  ✅ 无版本专属键违规
  ℹ️  1 处样式属性码跨版本同槽改名（按数值判定，不算违规）：
       Style  record#7  样式属性码 0x6b 跨版本同槽改名：
       RP 9「ANCHOR_VERTICAL」/ RP 11「PIN_VERTICAL」（按数值判定，不算违规）
```

为什么需要这一步？因为"三个零"（记录、引用、问题）查的是结构完整性，查不出**版本专属键**——比如把 RP 11 才有的属性写进 RP 9 文件，文件结构完全正常，但打开就报错。

那条 `0x6b` 的提示也解释了一个常见误解：同一个属性码在 RP 9 叫 `ANCHOR_VERTICAL`、在 RP 11 叫 `PIN_VERTICAL`。**按名字比对会误判成"版本专属"，必须按数值判定。** 这类细节决定了跨版本工具是能真用还是只能演示。

## 七、RP 9 / RP 11 的边界在哪

两个版本共用一套 CLI、MCP 和 Studio，但有登记的差异，遇到就**显式拒绝**而不是悄悄丢弃：

| 能力 | RP 9 | RP 11 |
|---|---|---|
| 缩放锚点（zoom anchors） | 无对应结构，报错 | 支持 |
| toggle-enabled 状态 | 无三态，报错 | 支持 |
| apply-style 动作 | 无类型标签，报错 | 支持 |
| 面板注册链模型 | 需要补链 | 无此模型 |
| filter combo 类型 / delete-repeater-row-by-index | 改写为等价规则，标 partial | 原生支持 |

判断标准很实在：**能被等价改写就改写并标记 partial，不能承载就明确报错。** 不会出现"生成成功、但少了一半效果"。

## 八、验证清单

生成完不要只看文件大小。四步：

```sh
node scripts/rp-read.mjs out.rp        # 三零：不可解析记录 / 悬空引用 / 问题
node scripts/version-lint.mjs out.rp   # 版本专属键
```

```sh
# 在 Axure 里打开、保存、关闭、重开，点一遍交互
return_rp gui-roundtrip out.rp --preview true
```

第四步必须有本机 Axure。**结构检查证明的是"文件没问题"，Axure 往返证明的是"Axure 认这个文件"，这两件事不是一件事**——我用离线检查抓过结构完全合法但 Axure 打不开的坑，反过来也遇到过。

## 九、必须说清楚的三条限制

1. **空白模板要你自己提供。** 仓库不分发 Axure 的 `.rp` 模板，这是许可问题，不是偷懒。
2. **动态面板依赖 Axure 安装目录的示例工程。** 没装 Axure 就只能生成不含面板的页面。
3. **本文没做 Axure 真机往返。** 这台机器没装 Axure，所有结论都停"离线结构级 + 版本级"这两层，GUI 那一层没有实测，不做断言。

## 十、和上一篇的关系

- 截图路线：像素进，骨架出，文字多半不可编辑
- 源码路线：语义进，原生 `.rp` 出，文字和交互都在

如果你要的是**能交给别人继续改的工程**，第二条才是主线，截图只是起稿的一种方式。

---

项目：<https://github.com/karlmoriaty/AxureRP-return-rp> ｜ 中文文档：<https://karlmoriaty.github.io/AxureRP-return-rp/zh/> ｜ Gitee 镜像：<https://gitee.com/karlmoriaty_3a0f/AxureRP-return-rp>
