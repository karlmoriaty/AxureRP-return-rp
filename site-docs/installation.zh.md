# 安装

## 依赖要求

| 依赖 | 版本 | 用途 |
|---|---|---|
| Node.js | 18+ | CLI、MCP 服务器、Studio、测试 |
| Python | 3.10+ | 原生编译与图像处理 |
| Axure RP | 9 或 11 | 原生 `.rp` 生成、保存重开、自动预览（**可选**） |

只有原生产物需要 Axure。Studio、浏览器预览和 HTML/CSS/JS 导出无需安装它。

## 从源码安装

macOS / Linux：

```sh
git clone https://github.com/karlmoriaty/AxureRP-return-rp.git
cd AxureRP-return-rp
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
npm ci
```

Windows PowerShell：

```powershell
git clone https://github.com/karlmoriaty/AxureRP-return-rp.git
cd AxureRP-return-rp
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
npm ci
```

## 从发布压缩包安装

从[发布页](https://github.com/karlmoriaty/AxureRP-return-rp/releases)下载 `return_rp-<version>-share.zip`，解压后运行：

```sh
npm ci --ignore-scripts
```

分享包不含测试与私有素材。原生生成仍然需要本机 Axure，以及你自己保存的空白工程。

## 只用 CLI 或 MCP，不克隆仓库

```sh
npx -y -p return_rp return_rp --help
npx -y -p return_rp return_rp-mcp
```

原生生成与图像处理仍需要上面列出的 Python 依赖。

## 准备空白模板

原生生成会组装进一个**你在对应 Axure 版本里保存的单页空白工程**。把环境变量指向你自己的文件：

| 变量 | 取值 |
|---|---|
| `AXURE_BLANK_TEMPLATE_RP9` | 你的 RP 9 空白 `.rp` 绝对路径 |
| `AXURE_BLANK_TEMPLATE_RP11` | 你的 RP 11 空白 `.rp` 绝对路径 |

只需要设你要用的那一个。模板从不随项目分发。

## 验证安装

```sh
return_rp --help
node -e "console.log(process.version)"
python -c "import PIL; print(PIL.__version__)"
```

如果 MCP 能连上但工具列表是空的，说明可选的 `@modelcontextprotocol/sdk` 依赖缺失：在项目目录执行 `npm ci --ignore-scripts`，然后重连客户端。

## 下一步

- [工作流](workflow.md)
- [MCP 工具](mcp-tools.md)
- [常见问题排查](troubleshooting.md)
