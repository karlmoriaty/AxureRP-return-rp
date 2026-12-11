# RP/1 语言参考

RP/1 是本项目自有的原型语言，不是 Axure 的格式。一份源码文件描述页面、组件、数据、状态与交互，然后编译成可编辑的 Axure 工程。

两种写法喂给同一个编译器：

- README 示例里用的紧凑**文本形式**；
- 带已发布 schema 与类型检查的严格 **JSON AST**。

## 文本形式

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

## JSON 形式，最小程序

```json
{
  "language": "rp/1",
  "target": 9,
  "variables": {"count": {"type": "number", "value": 0}},
  "pages": [{
    "id": "home", "name": "Counter", "canvas": {"w": 480, "h": 320},
    "root": {"type": "box", "id": "root", "layout": "column", "padding": 24, "gap": 16, "children": [
      {"type": "label", "id": "value", "text": {"fn": "text", "args": [{"variable": "count"}]}},
      {"type": "button", "id": "add", "text": "Add one", "on": {"click": [
        {"type": "set-variable", "variable": "count", "value": {"op": "+", "left": {"variable": "count"}, "right": 1}}
      ]}}
    ]
  }]
}
```

## 文件头

顶层字段：`$schema`、`language`、`target`、`name`、`theme`、`palette`、`tokens`、`domain`、`device`、`shell`、`static`、`strictAudit`、`devMode`、`product`、`models`、`datasets`、`variables`、`computed`、`statecharts`、`transactions`、`invariants`、`components`、`views`、`rules`、`masters`、`adaptiveViews`、`pages`。

- `language` 固定为 `"rp/1"`；`target` 取 `9` 或 `11`；`irVersion` 为 `2`。
- 未知属性是错误，并给出最接近的属性名提示。
- `domain` 取 `web`、`mobile`、`doc` 或 `test`。
- `canvas` 属于页面，永远不属于根节点。
- 颜色必须是已知的 `$token` 或 `#RRGGBB`。

## 页面与身份

- 页面必须有 `id` 与 `root`；`name` 缺省等于 `id`。
- 标识符匹配 `[A-Za-z_][A-Za-z0-9_-]*`。
- 不给 `canvas` 时，`device: "iphone-17"` 的页面用 `402×874`；web/doc 默认 `1440×900`，其他域默认 `375×812`。
- `canvas` 也接受 `[w, h]`，按内容尺寸计量。
- `name` 会成为原生大纲里的名字；引用永远走 `id`，所以改名不改身份，交互也不会断。

## 布局基元

| 基元 | 属性 |
|---|---|
| 通用 | `x, y, w, h, flex`；尺寸接受数字、`fill`、`hug`、`auto` |
| `box`、`card` | `layout, padding, gap, align, justify, equalHeight, columns, columnGap, rowGap, children, fill, stroke, radius` |
| `label`、`paragraph` | `text, fontSize, fontWeight, color, align, letterSpacing`；段落额外有 `lineGap, lineHeight` |
| `button`、`badge` | 文字属性，外加 `variant, fill, stroke, radius` |
| `input` | 原生 TextBox：`value, placeholder, fill, stroke, radius, fontSize, fontWeight, color, align, textPaddingX` |
| `divider` | `direction, color, fill` |
| `image` | `src` |
| `dynamic-panel` | `states: [{ id, root }]` |
| `repeater` | `dataset, key, template, rowHeight, rowGap, pageSize` |

布局模式有 `row`、`column`、`stack`、`grid`。`lineHeight` 是行高总和；`lineGap` 是文字墨迹之外的额外间距。

## 带类型的运行时取值

可用于 `label`/`button`/`badge` 的文字、`set-text.text`、`set-variable.value`、条件判断与数据动作。

| 形式 | 类型 |
|---|---|
| `"text"`、`12`、`true` | 标量字面量 |
| `{"variable": "count"}` | 已声明变量的类型 |
| `{"widget": {"ref": "field"}}` | 同页某个元件的文字 |
| `{"item": "qty"}` | 当前行或目标行的模型字段 |
| `{"op": "+", "left": ..., "right": ...}` | 数值运算：`+ - * /` |
| `{"op": "==", "left": ..., "right": ...}` | 相等比较；数字另有 `> < >= <=` |
| `{"op": "&&", "left": ..., "right": ...}` | 布尔逻辑：`&&`、`\|\|` |
| `{"fn": "text", "args": [...]}` | 标量转文字 |
| `{"fn": "number", "args": [...]}` | 文字或数字转数字；非数字文字变成 `0` |
| `{"fn": "not", "args": [...]}` | 布尔取反 |
| `{"fn": "lower" \| "upper" \| "length", "args": [...]}` | 文字变换 |
| `{"fn": "concat", "args": [..., ...]}` | 至少两段文字拼接 |

没有任意代码、没有转换器、没有 `eval`。

## 数据、组件、重复

```json
{
  "models": {"Item": {"id": "text", "title": "text", "qty": "number", "active": "boolean"}},
  "datasets": {"items": {"model": "Item", "rows": [{"id": "i1", "title": "Note", "qty": 3, "active": true}]}},
  "variables": {"selected": {"type": "text", "value": "i1"}}
}
```

- 变量属于整个工程，必须有类型和初始值。
- 数据集是编译输入；两个中继器各自保留自己的初始行，运行时改动不会互相传播。
- `{"type": "repeat", ...}` 在编译期展开静态元件；`repeater` 是它的运行时等价物。编译期 `key` 必须是非空且唯一。
- 组件：

```json
{"components": {"Title": {"params": {"value": "text"}, "root": {"type": "label", "id": "title", "text": {"$": "value"}}}}}
```

用 `{"type": "use", "id": "first", "component": "Title", "args": {"value": "Home"}}` 实例化。参数缺失、多余、类型不符，以及递归实例化，都是错误。

## 校验与编译

```sh
node scripts/proto.mjs check   --spec ./source.json
node scripts/proto.mjs schema  --out ./rp-language.schema.json
node scripts/proto.mjs format  --spec ./source.json --out ./formatted.json
node scripts/proto.mjs generate --spec ./source.json --out-dir ./bundle --out-rp ./prototype.rp
```

`check` 只用标准库就能跑——不需要字体、Pillow、Axure 或 GUI 权限。输出路径必须是新的：`.rp`、格式化结果与 schema 输出都永不覆盖。

完整契约、样例与错误码：[references/rp-language.md](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/references/rp-language.md)。
可直接运行的示例在 `examples/rp-language/`。

## 相关

- [MCP 工具](mcp-tools.md)
- [版本对齐](version-parity.md)
