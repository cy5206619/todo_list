# 项目说明

## 项目概览

这是一个本地运行的待办提醒工具，项目目录位于 `C:\Users\33739\Desktop\todo_list`。

- 技术栈：React 19、Vite、ESLint 9。
- 应用类型：单页前端应用。
- 主要入口：`src/main.jsx` 挂载 `src/App.jsx`。
- 数据保存：浏览器 `localStorage`，键名是 `daylist.tasks.v1`。
- 构建产物：`dist/`，由 Vite 生成，不建议手动编辑。

## 常用命令

在项目根目录运行：

```powershell
npm run dev
npm run build
npm run lint
npm run preview
```

注意：这个项目的 Vite 命令都使用了 `--configLoader runner`，这是当前 Windows 环境里已验证可用的配置加载方式。

## 本地启动方式

用户可以双击根目录下的 `启动待办工具.bat` 启动应用。

启动脚本会：

1. 切换到项目目录。
2. 如果没有 `node_modules/`，自动运行 `npm install`。
3. 如果没有 `dist/index.html`，自动运行 `npm run build`。
4. 使用 `server.cjs` 在 `http://127.0.0.1:4173` 提供静态页面。
5. 自动打开浏览器。

`server.cjs` 是一个轻量 Node 静态服务器，服务目录是 `dist/`。如果 4173 端口已被占用，它会尝试直接打开已有服务地址。

## 主要文件

- `package.json`：项目脚本和依赖配置。
- `vite.config.js`：Vite React 插件配置。
- `eslint.config.js`：ESLint 9 flat config，包含 React、React Hooks、React Refresh 规则。
- `index.html`：Vite HTML 入口。
- `src/main.jsx`：React 挂载入口。
- `src/App.jsx`：主要业务逻辑和组件。
- `src/index.css`：全部界面样式和响应式布局。
- `server.cjs`：本地静态服务器，用于双击启动后的生产版访问。
- `启动待办工具.bat`：Windows 双击启动脚本，内容应保持 ASCII，避免 `cmd.exe` 编码问题。
- `.gitignore`：忽略 `node_modules/`、`dist/`、`.npm-cache/`、本地环境文件和编辑器目录。

## 应用功能

当前应用包含这些核心能力：

- 新建待办任务。
- 标题和备注搜索。
- 按视图筛选：全部任务、今天、即将到来、已完成。
- 按分类筛选：工作、生活、学习、其他。
- 标记完成、恢复完成、删除任务。
- 日期和时间提醒。
- 浏览器通知权限申请。
- 到期任务通知逻辑。
- 今日任务统计和完成进度展示。

## 数据结构要点

任务对象大致包含：

- `id`：任务唯一标识。
- `title`：任务标题。
- `note`：补充说明。
- `date`：日期，格式为 `YYYY-MM-DD`。
- `time`：提醒时间，格式为 `HH:mm`。
- `category`：任务分类。
- `priority`：优先级。
- `completed`：是否完成。
- `createdAt`：创建时间戳。
- `notified`：是否已经触发过通知。

## 已验证状态

最近一次检查结果：

- `npm run build` 通过。
- `npm run lint` 通过。

构建输出会刷新 `dist/` 中的文件。

## 维护注意事项

- 源码中的中文文案目前存在明显乱码，例如 `src/App.jsx` 和 `index.html` 中的标题与界面文字。构建和 lint 仍能通过，但后续如果要改善用户界面，应优先修复这些文案编码或替换为正常中文。
- 不要把业务改动直接写进 `dist/`，应该修改 `src/` 后重新构建。
- 如果启动问题与双击打开有关，优先检查 `启动待办工具.bat` 和 `server.cjs`，因为这是用户实际使用的启动路径。
- 如果修改 `.bat` 文件，尽量保持英文和 ASCII 字符，避免 Windows 命令行编码导致脚本无法识别命令。
- 如果需要改 UI，主要编辑 `src/App.jsx` 和 `src/index.css`。
- 如果需要改静态服务或端口，主要编辑 `server.cjs`，同时确认启动脚本仍能正常打开应用。
