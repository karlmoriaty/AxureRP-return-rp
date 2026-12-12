# 截图转 Axure 实测：从一张图到原生 .rp，全流程与踩坑（RP 9 / RP 11）

> 我用一张自制的后台界面截图，把「截图 → 可编辑 Axure 原型」这条链路完整跑了一遍，记录了每一步的真实输出。结论可能和你预期的不一样：**相似度做到了 98.89%，但 57 个元件里没有一个带可编辑文字**。这篇文章就是解释这个数字为什么会出现，以及真正可编辑的路线该怎么走。

## 一、先说结论

如果你只想知道答案，三条：

1. **截图能把骨架搭出来，但撑不起可编辑交付。** 版式、卡片、分隔线、图片区域能被识别成独立元件；文字在多数平台上识别不了（下面有数据）。
2. **"生成 HTML"和"生成 .rp"是两件不同的事。** 前者交付的是成品页面，后者交付的是工程文件。要回 Axure 继续改的，只有后者有意义。
3. **截图只是入口之一，不是主入口。** 如果你的目标是"AI 起稿、人定稿、Axure 收尾"，更稳的入口是写 RP/1 源码，或者从 Figma / Axure HTML 导出导入。

下面把过程完整摊开。

## 二、环境准备

```sh
git clone https://github.com/karlmoriaty/AxureRP-return-rp.git
cd AxureRP-return-rp
python3 -m venv .venv && source .venv/bin/activate
python -m pip install -r requirements.txt
npm ci
```

Windows 用对应的 PowerShell 写法（`.\.venv\Scripts\Activate.ps1`）。

依赖是 Node 18+、Python 3.10+。**生成原生 `.rp` 还需要本机装 Axure**，并准备一个你自己保存的单页空白工程，用环境变量指过去：

| 变量 | 值 |
|---|---|
| `AXURE_BLANK_TEMPLATE_RP9` | 你的 RP 9 空白 `.rp` 绝对路径 |
| `AXURE_BLANK_TEMPLATE_RP11` | 你的 RP 11 空白 `.rp` 绝对路径 |

只想跑识别、不生成 `.rp` 的话，不需要 Axure。

## 三、第一步：截图识别

仓库自带一张自制示例图 `examples/screenshot/source.png`（960×620）。直接跑：

```sh
node scripts/trace.mjs draft examples/screenshot/source.png \
  -o outputs/screenshot --scale 1 --axvg outputs/screenshot/page.axvg.json
```

`--scale` 是物理像素和逻辑像素的比例，Retina 2x 截图传 `2`。

跑完会得到一组产物，其中最能说明问题的是差分图：

| 文件 | 内容 |
|---|---|
| `draft.spec.json` | 分层规格，后续一切的源头 |
| `02-thin-sheet-render.png` | 按规格重绘的薄页 |
| `03-onion-overlay.png` | 叠图，直观看偏差 |
| `04-compare-and-diff.png` | 并排对比 + 差分 |
| `05-see-through-underlay.png` | 透底检查 |
| `page.axvg.json` | 剪贴板 JSON，用于粘贴进 Axure |

## 四、这次运行的真实数据

我在 Windows + Python 3.14 上跑的，输出如下（不是估算）：

| 指标 | 值 |
|---|---|
| 逻辑尺寸 | 960 × 620 |
| 子元件数 | **57** |
| 其中矢量 / 文字层 | 34 |
| 内嵌图片 | 21（base64 合计 26.6 KB） |
| 整体 MAE | 2.84 / 255 |
| 像素相似度 | **98.89%** |
| 缺失墨迹区域 | **26 处** |
| 编码风险项 | 0 |
| 识别耗时 | 778.8 ms（含编译总耗时 1047.1 ms） |

编译成剪贴板 JSON 时输出 `widgets=60 frames=1`。

注意两个数字口径不同：**57 是规格里的子元件数，60 是展开后的剪贴板元件数**（含容器与背景层）。写文章时这两个数经常被混为一谈，这里分开说明。

## 五、98.89% 的相似度，为什么不能高兴太早

98.89% 看着很漂亮，但它衡量的是**薄页渲染图和源图的平均绝对误差**，换算公式是 `100 × (1 − MAE/255)`。

它**不是** OCR 准确率，也**不是**逐像素相等率。

同一份报告里还有两个数字：

- `ink_mae_per_255 = 42.94`
- `missing_ink_regions_count = 26`

意思是：大面积的背景、卡片、色块都对得很准（所以整体 MAE 很低），但**有 26 处"本该有字或细线的地方是空的"**。墨迹区域的误差高达 42.94，远超整体 2.84。

打开 `ocr-raw.json` 只有 1 条空记录——原因很明确：**OCR 走的是 macOS 的 Apple Vision，Windows 上会退回"仅几何分层"**。所以这次 57 个元件里，带文字的元件是 **0 个**。

这就是我最想强调的一点：整体相似度是给眼睛看的，缺失墨迹才是给验收看的。一个"看起来 99% 像"的原型，可能在 Axure 里一个字的改不了。

## 六、把骨架落进 Axure

`draft` 产出的是剪贴板 JSON，不是 `.rp`。两个版本的落盘方式不同：

**RP 9**：先用 Axure 打开一个**新建的**工作工程，然后执行

```sh
python3 tools/rp9_place.py /absolute/path/to/new-working-project.rp \
  --axvg outputs/screenshot/page.axvg.json
```

这个工具会清空当前页、粘贴、对齐并保存。注意它声明了"请使用新工程"——拿已有的成品工程去跑，内容会被清掉。

**RP 11**：写入剪贴板后由 Axure 粘贴

```sh
node scripts/axvg.mjs paste outputs/screenshot/page.axvg.json --version 11
```

之后在 Axure 里保存。斜线在 RP 9 上还需要加 `--safe-lines`。

## 七、如果非要在截图路线上抠文字

两个办法，按成本排序：

**1. 直接改规格里的文字**

```sh
node scripts/trace.mjs patch outputs/screenshot/draft.spec.json \
  --replace "识别错字=正确文字" --axvg outputs/screenshot/page.axvg.json --safe-lines
```

字段名是 `child.content`，不是 `child.text`——这点很容易踩。

**2. 换一个有 OCR 的平台跑识别**

macOS 上走 Apple Vision，识别出来的文字是真正的文字层。识别完把 `draft.spec.json` 带到 Windows 上继续编译也能用。

## 八、真正可编辑的路线：把意图写成源码

截图是"逆向"，只能拿到像素；源码是"正向"，本来就带着语义。RP/1 是这个项目的文本源码格式，长得像这样：

```text
rp/1 target=9 name="Next encounter" domain=mobile theme=mobile-hifi

page #home name="Discover" device=iphone-17-pro
  phone-shell #shell title="Meet your feathered neighbors." gap=16
    card #bird [fillxhug] title="Kingfisher" body="A flash of blue." actionText="Record" goto="notes"

page #notes name="Journal" device=iphone-17-pro
  phone-shell #shell title="My first field note" gap=16
    input #note [fillx44] value="I spotted it by the water today."
    button #back [fillx44] "Back to discovery" goto="home"
```

页面、元件、变量、交互都在一份可 diff 的文本里，编译成原生 `.rp`：

```sh
node scripts/proto.mjs generate --spec ./source.json --out-dir ./bundle --out-rp ./prototype.rp
```

除了手写，还有三个正向入口：

| 入口 | 适合什么 |
|---|---|
| RP/1 源码 | 需求已经写清楚，要精确控制结构 |
| Figma 节点 JSON | 设计稿已经在 Figma 里 |
| Axure HTML 导出 | 手上只有别人发来的 Axure 发布包 |

后两个都能离线生成可编辑 `.rp`，而且**文字是真的文字**，不是图片。

## 九、生成完怎么验证

不要只看截图。三步：

```sh
# 1. 结构：零不可解析记录、零悬空引用、零问题
node scripts/rp-read.mjs your.rp

# 2. 版本：有没有写进目标版本不存在的键
node scripts/version-lint.mjs your.rp

# 3. 落盘：在 Axure 里打开、保存、重开、点一遍交互
```

`rp-read` 和 `version-lint` 都是离线只读的，不需要 Axure。第 3 步必须有 Axure，这也是我建议把"结构检查"和"真机往返"当成两层证据分开看的原因——它们证明的确实不是同一件事。

## 十、顺手能拿到的两个交付物

原型做完，往往还要交文档。两条命令：

```sh
# 从 .rp 生成 Markdown PRD（批注默认不导出，加 --with-notes 才带）
npx -y -p return_rp return_rp prd-export design.rp -o prd.md

# 打成单个自包含 HTML，离线可打开，无外部资源
npx -y -p return_rp return_rp share-export design.rp -o share.html
```

两个命令都只读，不会改你的原型。

## 十一、必须说清楚的限制

我把这套东西的边界列在这里，省得你踩：

- **截图识别是启发式的**，结果是草稿，不是答案；每张图都要人眼过一遍。
- **图片元件能单独移动，不代表内部图案被矢量化了**。一个图标被切成图片贴进去，你改不了它的颜色细节。
- **静态截图恢复不了业务逻辑**。点击后跳哪里、变量怎么变，截图里没有这个信息。
- **渐变、复杂图标会以内嵌位图写入**，字体渲染取决于本机 Axure。
- **RP 9 / RP 11 有登记的差异**：RP 9 没有缩放锚点、toggle 状态、apply-style 等结构，遇到会**显式报错**而不是静默丢弃——这是有意的设计，别当成 bug。
- **没有 Axure 就没有原生往返**。离线能做的是结构级和浏览器级的验证。

## 十二、我的实际结论

如果你要的是"看一眼能点的原型"，截图路线够用，几分钟的事。

如果你要的是**能交给团队继续改的 Axure 工程**，截图只能当起点，真正的价值在"源码 → 原生 `.rp`"这一段：文字可编辑、结构可 diff、交互可复现。这也是这个项目存在的理由。

项目在这：

- GitHub：https://github.com/karlmoriaty/AxureRP-return-rp
- 文档站（中英）：https://karlmoriaty.github.io/AxureRP-return-rp/zh/
- npm：`return_rp@1.5.0`
- Gitee 镜像：https://gitee.com/karlmoriaty_3a0f/AxureRP-return-rp
- MCP 官方 registry：`io.github.karlmoriaty/return_rp`

MIT 许可，本地运行，不上传设计数据。与 Axure 官方无关联。

---

*本文所有数字均来自本机实际运行输出，未做修饰。示例图由项目自带脚本绘制，不含第三方素材。*
