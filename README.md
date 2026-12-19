# 中国农业大学东校区漫游

**简体中文** · [English](README.en.md) · [在线漫游](https://cau-3d.vercel.app/)

基于 Three.js、WebGPU、TSL 与 WGSL 的校园漫游。**1.6.0** 默认进入第一人称行走。六个离线入口共用同一份校园几何和材质。

修改相机、建筑立面或抗锯齿时，可在构建后运行 `npm run test:facade`。测试使用支持 WebGPU 的浏览器，在相同光照下对比远窗和图书馆石材的深度稳定性及移动时的帧间变化。

修改树叶或日照阴影时，构建后运行 `npm run test:leaves`。它复现四季短片第 27.3 秒的夏季树冠，固定相机并关闭风和胶片颗粒，只推进太阳位置，检查受光叶片的帧间亮度突变。

**[认领 Todo v1](docs/todo/v1.md)** · [任务版本记录](TODO.md) · [分工与验收](CONTRIBUTING.md) · [素材清单与版本更新](docs/assets.md)

## 一键启动

安装 Node.js 22.12+ 和 npm 后，在克隆的项目根目录运行以下命令，打开终端显示的本地地址。

```sh
npm run dev
```

第一次会自动安装依赖，按[清单](assets/manifest.json)下载 7 个文件（28.28 MiB），核对大小和 SHA-256 后启动 Vite。无需登录、令牌或手动解压。下次启动只补缺失或损坏的文件。

- `npm run assets:fetch` 只准备素材，不启动网页。这个命令只用 Node.js 内置模块。
- `npm run assets:check` 离线检查缓存。路径设置和版本更新见[素材说明](docs/assets.md)。
- `npm run build` 构建网页和六个离线页面。若跳过开发服务器直接构建，先执行 `npm ci`。

## 怎样提交修改

> **提交画面或交互改动时，请附一段实机录屏。** 在浏览器里运行修改后的漫游，建议录 10–30 秒。先停在改动处，再走近、转动视角或演示相关操作，方便大家检查细节和移动时的表现。
>
> 把视频拖到 PR 描述或评论中，也可以贴只读链接。请注明机位或地点、季节、时间和画质档位。仅交素材时可在对应 Issue 附视频。请勿把视频提交到 Git。纯文档修改无需录屏。

**协作者无需申请 Google Drive 权限。** 在 [任务清单](TODO.md) 认领一项任务，每次尽量只改一栋楼或一片区域。

| 你改了什么 | 怎么交 |
| --- | --- |
| 代码、建筑参数、Shader 或文档 | 暂存改动后运行 `npm run check:git`，只提交文本，发起 PR。 |
| Blender 白模 | 把改过的单栋 `.blend` 压成 ZIP，附上楼栋编号、基线版本和改动说明。 |
| 贴图、HDR 或几何数据 | 附上改过的文件、用途、来源和授权说明。有预览时附同机位对比图。 |

附件直接拖进 PR 描述或评论。**仅交模型或素材时，发到对应任务的 Issue 即可**，无需创建空 PR。ZIP 超过 25 MB 时，提供维护者可下载的只读链接。公开仓库的附件也会公开，请先确认有权分享。详见 [GitHub 附件规则](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/attaching-files)。

模型、贴图、截图和构建产物都留在 Git 之外。维护者负责核验、归档、登记版本和更新素材清单。具体步骤见[协作约定](CONTRIBUTING.md)。

## 开发与发布

- `npm run dev` 启动 Vite。首页为厚雪，另有 `/wind/`、`/light/`、`/autumn/`、`/climb/`、`/cinema/`。
- `npm run build:web` 先检查 TypeScript，再构建到 `dist/site/`。用 `npm run test:web` 验证各入口及素材哈希，`npm run preview` 预览产物。协作看板独立保留在 `dist/`。
- `seasons/main.ts` 和 `resources.ts` 负责网页启动与素材读取。Three.js、道路、盾徽各有独立的哈希文件。渲染逻辑沿用现有 JS、TSL 和 WGSL。Rollup 使用官方 WASM 包，以适配限制原生扩展的 Windows 环境。
- 发布到 Vercel 时，在空的暂存目录中将 `dist/site/` 复制为 `public/`，再将根目录的 `vercel.json` 放在它旁边。按静态站点发布，输出目录填 `public`，无需在服务器安装依赖或构建。不要上传仓库、素材缓存或本地凭据。发布前如有 `../outputs/东校区漫游·男生楼与道路.html`，会同时生成 `/webgl.html` 供不支持 WebGPU 的浏览器使用。
- 哈希资源放在 `/assets/`，缓存一年。入口 HTML 每次校验。修改素材后更新清单并重新构建，避免覆盖已发布的同名哈希文件。只改网页代码时，贴图和 HDR 地址保持不变。

## 离线版

`npm run build:offline` 用 esbuild 把网页和素材打包成单文件，打开时无需联网或启动服务器。协作看板由 `npm run board` 单独生成。

| 输出文件 | 从哪里开始 |
| --- | --- |
| `seasons/东校区漫游·厚雪.html` | 冬季 17:57，从花园步道向东看男生公寓 |
| `seasons/东校区漫游·风与雪.html` | 秋季 08:25，图书馆前的银杏近枝 |
| `seasons/东校区漫游·光影优化.html` | 秋季 06:23，俯瞰图书馆广场 |
| `seasons/cinema.html` | 夏季水渠与草坪 |
| `seasons/东校区漫游·金秋.html` | 秋季 06:28，体育馆北侧楼梯 |
| `seasons/东校区漫游·攀岩墙.html` | 春季三号公寓东南角 |
| `dist/board-v1.html` | 点选校区和建筑，查看任务归属、机位、源码和验收标准 |

## 漫游与测试

用支持 WebGPU 且开启硬件加速的 Edge 或 Chrome 打开漫游。普通入口默认在地面行走。首次按 WASD、方向键或单击画面即锁定鼠标，移动鼠标环视。Esc 释放后可单击或按 P 恢复。带机位编号的链接保留拍照构图。[浏览器要求先有用户操作](https://developer.mozilla.org/en-US/docs/Web/API/Element/requestPointerLock#security)。空格切换自动步行，H 隐藏界面。

左上角可打开地图或切换飞行。手机左下角滑动控制移动，在其他区域右滑向右看、上滑向上看。双指捏合缩放，飞行时按住右侧箭头升降。

| 快捷键 | 功能 |
| --- | --- |
| M | 地图默认传送。点道路、地名或从列表选地标，也可切换到沿路步行 |
| V | 起飞或降落。WASD 水平移动，Shift 加速，降落时自动寻找可步行的位置 |
| E / Q | 上升 / 下降。相对地形限高 80 米，开阔地最低 3 米。遇到楼体请先升高 |
| C | 选择 69 个机位，切换画质，导出 16 次采样的 3840 × 2160 PNG |
| L | 调节季节、时间、天气、风力与使用痕迹强度，或一键切到十个光影机位 |
| B、G、K | 依次跳转到草坪、男生楼西南、攀岩墙 |
| T | 播放或退出 60 秒电影导览 |

```sh
npm run test:assets
npm run test:scene
npm run test:travel
npm run check:git
```

`test:assets` 用模拟响应检测下载逻辑、校验和和错误处理。场景测试在构建后执行。浏览器回归脚本的默认环境为 Windows 上的 Edge，相关命令见[协作约定](CONTRIBUTING.md)。

[风与雪](docs/nature.md) 说明近景叶片、风力、雪层厚度、灯位检查、实测数据和复测命令。

[光影设置与性能测试](docs/rendering.md) 记录了画质档位、六个移动机位的基准、同机位图片对比和复测命令。

## 工程范围

- [Blender 白模分栋协作](docs/white-model.md) 说明如何独立修改建筑、复核总装和重新生成文件清单。白模文件与总装包存放在仓库外。
- `grade/` 保存建筑、植被、道路、地形、导航和碰撞。坐标以米计，X 向东、Z 向南、Y 向上。平面依照总图估算，楼高、坡度和部分构件尚未实测。
- `seasons/` 保存界面、光照、材质、后处理、相机与导览。修改几何可先使用场景测试，再验证 WebGPU 画面。
- `assets/manifest.json` 锁定每份素材的版本、公开下载地址、大小与 SHA-256。Git 只跟踪文本，构建时才在本地生成贴图输入和几何数据模块。
- `scripts/` 保存素材工具、路网生成器、分工图生成器与提交检查。完整 Blender 工程、原始参考照片与视频、成片、历史试验和编译产物均在此基线之外。

## 素材与许可

[Grass Ground](https://polyhaven.com/a/grass_ground)、[Asphalt 02](https://polyhaven.com/a/asphalt_02)、[日间天空](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky)、[晚霞天空](https://polyhaven.com/a/qwantani_sunset_puresky) 来自 Poly Haven，沿用其 [CC0 许可](https://polyhaven.com/license)。Three.js 0.180.0 的 [MIT 许可](grade/vendor/THREE-LICENSE.txt) 保留在源码和离线页面中。上述许可仅适用于对应素材和库。
