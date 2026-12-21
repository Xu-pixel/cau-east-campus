# 仓库工作约定

## 入口与目录

- 场景只面向 Three.js 浏览器漫游。以 `grade/` 的模型和网页实机画面为准，优先优化 WebGPU。WebGL 仅保留兼容路径。
- 在仓库根目录使用 Bun 1.5.0 或更高版本。`bun run dev` 自动准备依赖和素材。直接构建时先执行 `bun install --frozen-lockfile`。
- Vite 入口为 `seasons/index.html` → `seasons/main.ts` → `seasons/app.mjs`。WebGPU 渲染在 `seasons/engine.mjs`，WebGL 兼容模式在 `seasons/webgl/`。两者共用场景和界面。发布目录只含 `dist/index.html` 和 `dist/assets/`。
- `grade/` 负责场景与通行。坐标单位为米，+X 向东，+Z 向南，+Y 向上。先确认模块使用场地坐标还是局部坐标，避免重复应用 `grade/survey.mjs` 中的转换。
- 建筑改动先查 [TODO.md](TODO.md) 指向的任务和源码。保留无关区域的随机种子和共用参数。改动占地时一起核对 `grade/terrain.mjs`、`grade/nav.mjs`、碰撞与地图定位。

## 文件边界

- 除供参考的 [校园平面图](docs/reference/east-campus-plan.png) 外，Git 只跟踪 UTF-8 文本。勿提交二进制、内嵌 Base64、LFS 指针、凭据或个人路径。截图、录屏和测试报告放在 `artifacts/`。
- `grade/generated/`、`seasons/assets/` 和 `dist/` 会被重建，修改其源文件。仅在发布已核验的新素材时按[素材说明](docs/assets.md)更新 `assets/manifest.json`。
- 中英文 README 保持同步。任务看板由 `scripts/board.mjs` 解析，保留任务的五行格式和编号。改任务后用开发服务器的 `/__board` 检查。

## 验证

- 纯文档修改核对链接、命令和 `git diff --check`。所有改动暂存后运行 `bun run check:git`，它读取 Git 索引。
- 代码修改运行 `bun run build`、`bun run test:web`、`bun run test:scene`。素材工具另跑 `bun run test:assets`。
- 浏览器测试使用构建产物。本机通过 Browse 连接已有浏览器，按相应脚本的步骤复查。调用 `scripts/browser.mjs` 的脚本会另起浏览器进程。按改动选择 `test:walk`（行走）、`test:travel`（地图、飞行和触控）、`test:facade`（立面闪烁）、`test:leaves`（树叶闪烁）或 `test:snow`（积雪），用 `bun run <脚本名>` 执行。
- 共享界面或渲染入口改动需复查 `/` 和 `/?renderer=webgl`。画面或交互 PR 按[贡献指南](CONTRIBUTING.md)附实机录屏，明确未能执行的测试。
