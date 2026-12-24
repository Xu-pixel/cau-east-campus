# 校园光影与启动

## 现有范围

太阳直射和夜间路灯覆盖建筑、步道和校门。低频间接光仍由核心区的离线探针提供，边缘逐步过渡到天空环境光。换季、换天色和飞行继续共用同一套场景。路灯投影只记录静态遮挡物，动态载具与半透明树叶不会在灯下投射新的阴影。

## 路灯图集

[生成器](../seasons/lampField.mjs)从场景灯位中选取高度大于 3.1 米且功率大于 0.48 的灯。对照场景中有 163 盏符合条件。旧矩形范围内有 135 盏，其余 28 盏也需要照亮路面。这次统计只代表该版本的模型，生成器按实际灯位分配。

- 遮挡深度和索引共用 1024² 路面纹理的绿色通道。红色保留原始路面扫描，不增加 WebGL 片段着色器的采样器数量。
- [二进制格式](../seasons/lampLayout.mjs)以 `LPB` 和版本 2 标记。128 × 128 个八米网格各用五字节记录灯数和列表偏移。每个灯号用两字节，每条光源记录用十二字节。着色器从同一份定义读取常量。
- 构建时按半径 15 米的圆和格子是否相交写入灯号。格子坐标每 1024 米重复，散列冲突只会增加候选数。[WGSL](../seasons/lamps.wgsl) 与 [GLSL](../seasons/webgl/lamps.mjs) 用三维距离、光照方向和遮挡深度决定每盏灯的贡献。
- 对照场景占用 1,494 个格子，最密集的格子有 8 个候选。索引与记录合计 90,258 字节。每盏灯分到 72 × 72 深度纹素。灯多时逐步缩小方块，最小为 8 × 8。空间不足时抛错并报告待投影灯数，不会静默丢灯。301 个候选落在同一个散列桶的测试也会核对最后一盏灯。
- 旧图 77,667 字节，新图 98,116 字节，均为上述场景的压缩灯图。每次烘焙的大小随几何变化。

本地执行 `bun run build` 会根据模型、光照规则和图集格式核对缓存，必要时重烘。执行 `bun run build:blob` 只构建代码，浏览器通过现有索引加载已发布文件。若收到旧灯图，渲染器会在首次绘制前用当前几何重建绿色通道。换入旧版高清材质时只复制已验证的绿色通道，细节纹理的红色保持原样。这个过程只影响当前页面。分时漫反射文件仍来自原索引，更新方法见[素材管理](assets.md)。

## 太阳阴影

[共享投影](../seasons/shadowGrid.mjs)从校门、入口、楼体与平台角点、道路两侧和灯位提取水平凸包。每次更新太阳方向时只投影凸包顶点，垂直包络为 −16 至 56 米。远景投影保留原跨度下限并向外留边。相机转头时不重算整个远景。

| 参数 | WebGPU | WebGL 2 |
| --- | ---: | ---: |
| 近景跨度 | 194 米 | 242 米 |
| 触发平移的位移 | 24 米 | 48 米 |
| 远景最小跨度 | 976 米 | 658 米 |
| 每层分辨率 | 2048² | 2048² |

投影中心在光源空间按纹素对齐，近景同时跟随高度变化。当投影纹理坐标距中心的最大轴向偏差从 0.425 增至 0.493 时，近景逐渐切至远景。只有交叠带需要同时采样两层。大范围镜头仍可能看出远景分辨率较低，测试覆盖位置和深度边界，无法代替实机观察。

## 启动与画质

两个后端在主线程分批生成程序纹理，同时启动后台几何构建。WebGL 2 的[首次绘制](../seasons/webgl/arrival.mjs)复用场景、相机、太阳阴影、叶片遮罩、地面铺装、标识、路灯和后处理。用户可以在完整建筑着色器编译期间行走。完整着色器就绪后，动画循环通过 `consumeUpgrade()` 请求重绘，只更换校园主体材质。玻璃栏板和动态载具保留各自材质。首帧之后仍会补充室内视差、墙面细节、镜面反射和高清纹理。

- `#view[data-draw="lite"]` 表示简化着色的场景已提交绘制。加载层隐藏后才开始记录可操作时间。
- `#view[data-draw="full"]` 表示详细材质的场景已提交绘制。WebGL 的 `data-detail="ready"` 还要求高清材质装载完成。等待高清截图时也应核对 `data-light="ready"`，并等待浏览器实际显示画面。
- 已识别的 Direct3D 11 设备和隐藏显卡信息的 Windows 浏览器将八个半精度分量打包到一张 RGBA32F 纹理，再用小型全屏着色器恢复两张半精度附件与硬件深度。车辆、天空和透明材质随后单独绘制。这条路径增加一个全屏处理和约 20 字节/像素的临时显存，在 128 万像素时约 24.4 MiB。其他路径可直接输出双附件。
- 云层采样次数保持原有 33、5、6，改用统一变量控制循环边界。此修改和分阶段编译都只影响 WebGL 2。WebGPU 沿用独立的着色管线。

## 可复查的测量

先在仓库根目录执行以下命令。启动脚本默认读取本地构建的 `dist`，不会发布文件。可在命令末尾追加其他本地构建目录。第二次运行隐藏渲染器信息，用于验证兼容分支。

```sh
bun run build
bun test scripts/baked-light.test.mjs scripts/lamp-grid.test.mjs scripts/release-resources.test.mjs scripts/shadow-grid.test.mjs
bun scripts/test-light-startup.mjs
bun scripts/test-light-startup.mjs --masked
```

[启动测试](../scripts/test-light-startup.mjs)在本机启动静态服务器并禁止外部请求。测试直接进入冬夜视角，按住 W 行走 570 毫秒，等待高清材质和光照，再截取一帧并等待两次动画帧回调。输出单位为毫秒，`gap` 是加载层消失后观测到的最长可见帧间隔。只看着色器链接完成时间容易漏掉驱动在首次绘制时的阻塞。

在 Windows 版 Edge、RTX 5070 Laptop、ANGLE Direct3D 11、1140 × 690 窗口下，用独立场景副本对照。两次冬夜测试使用相同的校区几何和新版路灯，计时从页面导航开始。首轮用内部绘制标记，新版用页面状态标记。电脑负载、资源缓存和浏览器驱动均会影响结果。

| 本地冬夜 WebGL 2 | 首绘 | 可操作 | 高清材质并完成详细绘制 |
| --- | ---: | ---: | ---: |
| 对照版本 | 23.52 秒 | 24.88 秒 | 25.74 秒 |
| 分阶段版本 | 6.08 秒 | 7.44 秒 | 19.05 秒 |

主测试中最长可见帧间隔为 47 毫秒。模拟隐藏显卡的 Windows 浏览器时，启用兼容分支前的最长间隔为 13.63 秒，启用后为 46 毫秒。该场景约 7.53 秒可操作、17.95 秒完整。

同一设备的另一次并发测试可操作时间为 8.95 秒，完整细节为 24.41 秒。旧灯图兼容测试使用上一版本的本地资源，食品学院视角下 WebGL 2 约 8.48 秒可操作、19.31 秒完整，WebGPU 约 12.90 秒可操作、13.79 秒完整。所有时间均为单机采样，未覆盖公网或真实手机。面向新生的角色选择耗时和新建筑的绘制成本需在集成版本另测。

## 后续提案

1. [现有体素场](../seasons/voxel.mjs)为 432 × 40 × 456 个体素，覆盖 X −204 至 228 米、Z −176 至 280 米。187 个时段共享 144 × 152 × 12 的探针布局。全校直接放大到约一平方公里，会让单时段样本数增加约五倍。先保留现有核心场，再按 96 米方块实验外围稀疏探针。每块留一圈重叠采样，部分缺失时回退到天空底光。
2. 外围分块若有效，以季节、天气、时段、场景摘要和格子编号作为缓存键。相机附近保留小片活动区域，远处按最近使用顺序逐出。WebGL 2 优先复用现有光照纹理，检查跨格跳变、下载体积、首次显示和低端显存，再决定是否扩大覆盖。这部分尚未实现。
3. 继续共享网格、光照常量、烘焙数据、相机层和验收用例。WebGPU 的节点材质和 WebGL 2 的兼容着色器保留独立实现。优先核对灯位、遮挡、季节和相机路径，随后再评估是否可抽出更多共同逻辑。当前数据不足以支持直接替换任一后端。

## English notes for maintainers

The two renderers use the same surveyed footprint and lamp atlas. The near shadow follows the camera on a texel-aligned grid. The far shadow covers the convex hull of gates, approaches, roads, building corners and light fixtures. The baked indirect-light field still covers the original central area.

The lamp atlas reuses the green channel of the asphalt texture. Version 2 uses variable-length candidate lists, spatial hashing and adaptive shadow tiles. A legacy public bundle triggers a one-time rebuild from the current scene. The detailed material reuses the validated green channel. Updating the published indirect-light probes still requires rebuilding and publishing the asset index.

For local builds, run `bun scripts/test-light-startup.mjs` and repeat with `--masked`. The output measures preview, first interaction, full shading and the longest visible frame gap in milliseconds. The figures above are local desktop samples. WebGL 2 can accept input before the full shader has linked. Wait for the full draw, light and detail milestones and an actual presented frame before taking a visual baseline.
