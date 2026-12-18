# 中国农业大学东校区漫游

基于 Three.js、WebGPU、TSL 与 WGSL 的校园漫游。**1.5.2** 默认进入第一人称行走，支持用独立素材包构建。六个离线入口共用同一份校园几何和材质。

**[认领 Todo v1](docs/todo/v1.md)** · [任务版本记录](TODO.md) · [分工与验收](CONTRIBUTING.md) · [素材清单与版本更新](docs/assets.md)

## 第一次构建

使用 Node.js 22 或更新版本及 npm。协作者从项目的 GitHub Releases 或维护者手中获取对应版本素材包，无需申请 Google Drive 权限。本版需要 `cau-east-assets-v1.0.0.zip`，下例将它放在仓库旁的 `outputs/` 中。已校验过七项素材的工作目录可跳过导入。

```text
工作目录/
├── cau-east-campus/                  ← 在这里运行命令
│   ├── package.json
│   └── assets/manifest.json
└── outputs/
    ├── cau-east-assets-v1.0.0.zip    ← 只读素材包
    └── CAU-East-Campus-Assets/       ← 导入后自动创建的缓存
```

```sh
npm ci
npm run assets:import -- ../outputs/cau-east-assets-v1.0.0.zip
npm run build
npm run board
```

构建前会按字节数和 SHA-256 校验全部素材。校验失败时停止打包。输出以单文件方式包含依赖，打开时无需联网或启动服务器。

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

| 快捷键 | 功能 |
| --- | --- |
| C | 选择 69 个机位，切换画质，导出 16 次采样的 3840 × 2160 PNG |
| L | 调节季节、时间、天气、风力与使用痕迹强度，或一键切到十个光影机位 |
| B、G、K | 依次跳转到草坪、男生楼西南、攀岩墙 |
| T | 播放或退出 60 秒电影导览 |

```sh
npm run test:assets
npm run test:scene
npm run check:git
```

`test:assets` 用模拟响应检测下载逻辑、校验和和错误处理。场景测试在构建后执行。浏览器回归脚本的默认环境为 Windows 上的 Edge，相关命令见[协作约定](CONTRIBUTING.md)。

[风与雪](docs/nature.md) 说明近景叶片、风力、雪层厚度、灯位检查、实测数据和复测命令。

[光影设置与性能测试](docs/rendering.md) 记录了画质档位、六个移动机位的基准、同机位图片对比和复测命令。

## 工程范围

- `grade/` 保存建筑、植被、道路、地形、导航和碰撞。坐标以米计，X 向东、Z 向南、Y 向上。平面依照总图估算，楼高、坡度和部分构件尚未实测。
- `seasons/` 保存界面、光照、材质、后处理、相机与导览。修改几何可先使用场景测试，再验证 WebGPU 画面。
- `assets/manifest.json` 锁定每份素材的版本、Drive 链接、大小与 SHA-256。Git 只跟踪文本，构建时才在本地生成贴图输入和几何数据模块。
- `scripts/` 保存素材工具、路网生成器、分工图生成器与提交检查。完整 Blender 工程、原始参考照片与视频、成片、历史试验和编译产物均在此基线之外。

## 素材与许可

[Grass Ground](https://polyhaven.com/a/grass_ground)、[Asphalt 02](https://polyhaven.com/a/asphalt_02)、[日间天空](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky)、[晚霞天空](https://polyhaven.com/a/qwantani_sunset_puresky) 来自 Poly Haven，沿用其 [CC0 许可](https://polyhaven.com/license)。Three.js 0.180.0 的 [MIT 许可](grade/vendor/THREE-LICENSE.txt) 保留在源码和离线页面中。上述许可仅适用于对应素材和库。
