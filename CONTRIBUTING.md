# 贡献指南

代码和文档通过 Pull Request（PR）提交。只交模型或素材时，按[素材流程](docs/assets.md)提交登记 JSON。Issue 和外部链接仅供讨论。

## 认领任务

1. 在[任务清单](TODO.md)中打开当前版本，查看依赖和验收标准。认领时把「待认领」改为自己的 GitHub 用户名，或在[任务 Issue](https://github.com/Xu-pixel/cau-east-campus/issues) 中留言。
2. 按[一键启动](README.md#一键启动)运行项目。在本地开发地址后加 `/__board`，点击建筑查看对应的源码和复查机位。
3. 一次聚焦一栋楼、一个区域或一项功能。涉及相邻建筑、共用路面或树列时，先在 Issue 说明改动边界。

## 提交代码或文档

- **代码改动**先运行 `bun run build`、`bun run test:web` 和 `bun run test:scene`。用 `bun run preview` 复查改动。修改场地时，走一遍相邻道路，检查碰撞、地面高度和地图定位。
- **画面或交互改动**请附一段浏览器实机录屏，建议 10–30 秒。先停在改动处，再走近、转动镜头或演示操作。注明机位、季节、时间、天气和画质。视频放在 PR 或 Issue 中，也可贴只读链接。
- **纯文档改动**核对命令和链接即可，无需构建或录屏。

暂存文件后运行 `bun run check:git`。除已登记的[校园平面图](docs/reference/east-campus-plan.png)外，Git 只收文本。PR 中写明关联任务、复查步骤、测试结果和仍待核实的尺寸。验收通过后再勾选任务，附上 PR 或提交链接。

## 提交模型或素材

| 内容 | 请提供 |
| --- | --- |
| [Three.js 场景](docs/scene.md) | 提交 `grade/` 或 `seasons/` 的源码改动，附机位和复查方法 |
| GLB 模型 | 交付单个 `.glb` 或只含该文件的 ZIP，附用途、场地坐标和版本 |
| 贴图、HDR 或几何数据 | 文件、用途、来源和授权说明。有对比图时请使用同一机位和光照 |

公开仓库的附件任何人都能下载。只分享有权公开的文件，勿上传私人照片或凭据。仅明确登记的实拍照片、GLB 模型、材质和必要的运行数据由 GitHub Actions 存入私有 Vercel Blob。录屏、截帧和渲染图只用于评审，勿登记为素材。

本地试用新素材时，无需修改 `assets/manifest.json`。以沥青贴图为例，首次启动后在仓库根目录执行以下命令。

```sh
bun run assets:preview asphalt ../incoming/asphalt_02_diff_1k-v1.1.0.jpg
bun run preview
```

记录效果后停止预览，运行 `bun run build` 恢复清单中的正式素材。
