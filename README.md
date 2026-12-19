# 中国农业大学东校区漫游

[在线漫游](https://cau-3d.vercel.app/) · [English](README.en.md) · [任务清单](TODO.md) · [参与贡献](CONTRIBUTING.md)

用 Three.js 构建的校园漫游。可以沿路步行、在地图上传送，或飞到空中俯瞰校园。按 **L** 切换季节、时间和天气，按 **T** 播放一分钟导览。部分楼高、坡度和建筑细节仍为估算。

## 漫游操作

| 操作 | 电脑 |
| --- | --- |
| 行走与环视 | 单击画面，WASD 移动，鼠标环视，Esc 释放鼠标 |
| 地图传送 | M 打开地图，选择道路或地标 |
| 飞行 | V 起飞或降落，E 上升，Q 下降，离地限高 80 米 |
| 取景 | C 选择机位和画质，H 隐藏界面 |

在手机上，拖动左下角控制行走，在其他区域滑动环视，双指捏合缩放。

推荐使用开启硬件加速的 Chrome 或 Edge。浏览器未提供 WebGPU 时会自动使用 [WebGL 兼容模式](https://cau-3d.vercel.app/?renderer=webgl)。该模式提供固定光照预设，连续调时、动态风和 4K 截图需要 WebGPU。

## 一键启动

安装 Node.js 22.12+ 和 npm。克隆仓库后，在项目根目录运行以下命令。

```sh
npm run dev
```

打开终端显示的地址。首次启动会自动安装依赖，下载并校验约 28 MiB 的[运行素材](docs/assets.md)，无需登录。再次启动时只会下载缺失或损坏的文件。

## 构建与预览

如果跳过了 `npm run dev`，请先运行 `npm ci`。

```sh
npm run build
npm run preview
```

部署时上传整个 `dist/` 目录，保留 `index.html` 和 `assets/` 的相对位置。

## 参与贡献

从[任务清单](TODO.md)选一个区域，按[贡献指南](CONTRIBUTING.md)提交。**画面或交互改动请在 PR 中附实机录屏。** 模型、贴图和视频请通过附件或只读链接分享。

[分栋白模](docs/white-model.md) · [光影与性能](docs/rendering.md) · [植被与积雪](docs/nature.md)

## 素材与许可

[草地](https://polyhaven.com/a/grass_ground)、[沥青](https://polyhaven.com/a/asphalt_02)、[日间天空](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky)和[晚霞](https://polyhaven.com/a/qwantani_sunset_puresky)来自 Poly Haven，采用 [CC0](https://polyhaven.com/license)。Three.js 采用 [MIT 许可](grade/vendor/THREE-LICENSE.txt)。这些许可仅适用于对应素材和库。
