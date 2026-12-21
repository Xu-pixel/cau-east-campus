# 中国农业大学东校区漫游

[在线漫游](https://cau-3d.vercel.app/) · [English](README.en.md) · [校园平面图](docs/reference/east-campus-plan.png) · [任务清单](TODO.md) · [参与贡献](CONTRIBUTING.md)

用 Three.js 构建的校园漫游。可以沿路步行、在地图上传送，或飞到空中俯瞰校园。按 **L** 切换季节、时间和天气，按 **T** 播放一分钟导览。部分楼高、坡度和建筑细节仍为估算。

## 信电学院与曾宪梓报告厅

启动后打开 `/#bridge`，可在离地 20 米处俯看两栋楼和跨路连廊。按 **V** 降落，沿路向南走可从桥下通过。打开 `/#photo-20` 回到地面夜景。地图可选「曾宪梓报告厅」。

默认素材包括五组 1024 × 1024 的表面纹理。WebGPU 预选「高画质」，移动、静止和截图均按设备像素比渲染，上限约 525 万像素。按 **C → 镜头与画质** 查看实时分辨率。切到「电影」可额外启用 4 倍多重采样。详见[材质与渲染说明](docs/rendering.md)。

页面先载入约 1.4 MB 的基础材质，当前时段的光照单独请求。进入后即可走动。按 **C** 查看后台高清材质进度，网络中断后可在这里重试。

## 冬季实拍机位

按 **C** 选择「实拍点」「信电夜景」或「视频路线」。在机位页按 **[** 和 **]** 前后切换，手机上点顶部箭头。地址末尾加 `#photo-21` 直达信电学院门厅，加 `#photo-16` 查看三号公寓南侧台阶。

[39 个机位与视频时间索引](docs/photo-walk.md) 收录两组照片和三段视频对应的位置。模型保留充电桩、站台和护栏，车位留空。

## 漫游操作

| 操作 | 电脑 |
| --- | --- |
| 行走与环视 | 单击画面，WASD 移动，鼠标环视，Esc 释放鼠标 |
| 地图传送 | M 打开地图，选择道路或地标 |
| 飞行 | V 起飞或降落，E 上升，Q 下降，离地限高 80 米 |
| 取景 | C 选择机位和画质，H 隐藏界面 |

在手机上，拖动左下角控制行走，在其他区域滑动环视，双指捏合缩放。

推荐使用开启硬件加速的 Chrome 或 Edge。浏览器未提供 WebGPU 时会自动使用 [WebGL 兼容模式](https://cau-3d.vercel.app/?renderer=webgl)。兼容模式提供固定光照预设，完整日历和动态风需要 WebGPU。

## 固定时段与实拍核对

按 **L**，可以在 12 个时段间切换。春夏秋均有晴朗、阴天、雨后，冬季再增加积雪。156 个组合使用离线烘焙的间接光。原始拍摄时刻和导览机位另有预设。打开 `/#lamps` 查看 16:58 工院南路的雪后灯影。

[逐机位记录](docs/field-review.json)列出 39 处差异、修正与剩余偏差。按[本地对照说明](docs/photo-walk.md#本地对照)可从本人持有的原始文件生成并排和叠图对照。

## 一键启动

安装 Bun 1.5.0 或更高版本。克隆仓库后，在项目根目录运行以下命令。

```sh
bun run dev
```

打开终端显示的地址。首次启动会自动安装依赖，下载并校验约 17.58 MiB 的[运行素材](docs/assets.md)，无需登录。再次启动时只会下载缺失或损坏的文件。

本地和正式站默认共用六套 Comfy Tatami 路面与建筑材质，WebGPU 还加载四套树皮。打开 `/#photo-3` 查看柏油路，`/#photo-22` 查看红砖墙。用 `CAU_PBR_DIR=../campus-pbr bun dev` 预览[本地导出](docs/rendering.md#本地-tatami-材质)，首次打包需要 FFmpeg。`CAU_PBR_DIR=off bun dev` 可切回基础材质。

正式站用 `bun run build:blob` 只部署代码，材质、几何和分时光照由浏览器从 Vercel Public Blob 加载。`bun run build` 保留自包含的离线构建。

## 构建与预览

如果跳过了 `bun run dev`，请先运行 `bun install --frozen-lockfile`。

```sh
bun run build
bun run preview
```

部署时上传整个 `dist/` 目录，保留 `index.html` 和 `assets/` 的相对位置。

## 参与贡献

从[任务清单](TODO.md)选一个区域，按[贡献指南](CONTRIBUTING.md)提交。**画面或交互改动请在 PR 中附实机录屏。** 模型、贴图和视频请通过附件或只读链接分享。

[Three.js 场景开发](docs/scene.md) · [光影与性能](docs/rendering.md) · [植被与积雪](docs/nature.md)

## 素材与许可

[草地](https://polyhaven.com/a/grass_ground)、[沥青裂纹](https://polyhaven.com/a/asphalt_02)、[路面骨料](https://polyhaven.com/a/asphalt_04)、[混凝土](https://polyhaven.com/a/rough_concrete)、[灰泥](https://polyhaven.com/a/grey_plaster_02)、[木纹](https://polyhaven.com/a/fine_grained_wood)、[日间天空](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky)和[晚霞](https://polyhaven.com/a/qwantani_sunset_puresky)来自 Poly Haven，采用 [CC0](https://polyhaven.com/license)。Three.js 采用 [MIT 许可](grade/vendor/THREE-LICENSE.txt)。这些许可仅适用于对应素材和库。
