# 东校区改造复核

旧审查能指出风险，数字需要按版本重算。下文把旧报告随附的 `campus-audit.json`、干净的 `3a0320a` 和本次工作副本分开。后两列用相同的 `build({webLOD:true, filteredJoints:true})` 生成场景，不计进入漫游后添加的动态车辆。旧报告原始工程没有在这里重跑。

| 检查项 | 旧报告数据 | 3a0320a | 本次副本 |
| --- | --- | --- | --- |
| 占地矩形 / 模型地标 | 179 / 94 | 207 / 109 | 207 / 109 |
| 单栋分组 | 93 组简模 | 85 个输出批次、80 个不同锚点 | 批次和锚点不变，77 段采用新立面 |
| 树干中心缺少障碍矩形 | 262 / 1,276 | 0 / 1,772 | 0 / 1,772 |
| 路灯投影候选 | 127，图集上限 144 | 135，图集上限 144 | 163，改用可变长度索引 |

## 哪些结论会影响决策

**认路优先看近景。** 同一个锚点可能包含额外侧墙，北区一栋住宅也可能分为四段。直接数 `mass(` 文本会漏掉循环，数所有单栋批次又会把手工模型算进去。[立面测试](../scripts/facadeGrammar.test.mjs)在单栋批次中筛选 `K.city`，得到普通体块 37 段和北区 10 栋各 4 段。原有 5、6、7 号楼保留专用模型。窗格沿用两端已有的世界坐标着色器，门厅对齐开间，共墙省略重复开口，8 至 40 号楼使用已有编号。楼层、材质和雨棚造型仍需实拍校对。详见[立面生成规则](facades.md)。

**树干与高差需要不同测试。** 两个版本中，全部树干中心均落在障碍矩形内，并且 `nav.open(x,z)` 均为假。109 个模型入口点均可站立。中心测试不覆盖树冠、车辆外廓和所有斜向擦碰。[通行测试](../scripts/landing-edges.test.mjs)还检查台阶、坡道和双向跨区路线。烘焙时按 0.46 米采样，对高差可疑的区间再测中点，半步高差超过 0.245 米就排除该格。本轮排除 4 格，无法据此推断与旧报告的 4 处悬崖逐点对应。

**“六盒”混合了不同用途。** 旧报告列举了六处文件位置。体素间接光、地面接触阴影、磨损细节、路灯投影和两套太阳阴影的采样范围各有用途。用模型地标中心的水平位置重算，29/109 落在[体素](../seasons/voxel.mjs)范围内，25/109 落在[磨损图](../seasons/wear.mjs)的高密度区。后者向外仍有低密度采样。这两个比例均不能换算为全校受光面积。全校体素间接光覆盖仍待验证。

- [WebGL 2](../seasons/webgl/engine.mjs) 在基线里已按相机水平位移超过 48 米更新近影。本轮纳入高度变化，两端的远影投影使用[地标、楼角、路宽与灯位组成的凸包](../seasons/shadowGrid.mjs)。[投影测试](../scripts/shadow-grid.test.mjs)覆盖采样点及纹素对齐，未逐像素核验所有时间和机位。
- 基线的 12 × 12 旧图集还限制了坐标范围和每个网格的 6 个候选。超额时会警告并截断。当前按高度与功率筛出 163 盏，使用 [8 米网格、可变长列表和动态投影块](../seasons/lampLayout.mjs)。[回读测试](../scripts/lamp-grid.test.mjs)验证了单格 301 个候选，容量仍受纹理尺寸、编码及最小块边长限制。
- 建议保留 WebGPU 与 WebGL 2 入口，把投影、灯光数据、标签排版、导航和相同机位的测试放在共享层。材质编译与驱动兼容处理仍由各后端负责。WebGL 2 先用简化材质，再异步编译重型片元程序。本次没有复测旧报告的 39.47 秒，也没有证据宣布冷启动低于 10 秒。应分别记录冷缓存首屏、首个可操作三维帧和完整材质就绪时间。

## 立面证据与复拍

隔离立面改动后，全校输出从 15,513,360 增至 15,592,512 个顶点，三角形从 10,935,860 增至 10,975,436 个。构建器输出均为 1,434 批。77 段新立面合计 93,192 个顶点，各占一个空间单元。批次数量不能替代实际帧率和 GPU 绘制次数。

独立几何检查在 395 个牌面或字片上各取九点，沿牌面法线检查指定楼体与相邻侧墙。3,555 个点在背后 0.003 至 0.4 米内均有支撑，正面 0.001 至 1.75 米内未见这些楼体遮挡。检查不含动态车辆或树叶。

复拍使用基线渲染器加载新立面与标签，WebGPU 28 张 1280 × 720，WebGL 2 共 8 张 1024 × 576。下表为拍摄参数，位置和目标均为场景坐标，单位米。关闭颗粒和风，设定相机位置、垂直视场角及 `lookAt`，按 1/30 秒步长绘制 8 帧，等待资源就绪再绘制一帧。WebGPU 使用 `setMode(-1, 参数)`，WebGL 2 用日景 0 和夜景 8。这组图用于检查几何，不代表新版灯光已完成双端视觉验收。

| 机位 | 相机位置 | 目标点 | 视场角 | WebGPU 参数 |
| --- | --- | --- | --- | --- |
| 住宅楼前 | -397, 3.07, 41 | -384.61, 6.81, 21 | 59° | [3,789,0] |
| 北区错层 | -207.6, 38, -320.5 | -162.5, 25, -354.8 | 60° | [1,574,0] |
| 机械工程训练中心 | -187.82, 1.89, 2.16 | -187.78, 4.21, -9.82 | 60° | [3,789,0] |
| 八号楼 | 242.6, 1.52, 182.78 | 248.3, 6.41, 169.29 | 68° | [3,789,0] |
| 夜间楼号 | -379.9, 3.01, 36.9 | -384.71, 6.23, 21 | 62° | [3,1077,3] |

## 在仓库根目录复核

下面的只读统计在已准备素材的两个版本中分别运行。运行时地标和可搜索目录的口径也有差异，当前模型包含 109 个标点，清单校验报告 113 个可检索地点和 27 个场景入口。

```sh
node --input-type=module -e "
import {build} from './grade/site.mjs';
import {navigation} from './grade/nav.mjs';
import {streetFixtures} from './seasons/lampField.mjs';
const blocks=[],stats={calls:0,verts:0,tris:0};
const d=build({webLOD:true,filteredJoints:true,emit:b=>{
 stats.calls++;stats.verts+=b.position.length/3;stats.tris+=b.index.length/3;
 if(b.name.startsWith('25 校园/单栋@'))blocks.push(b.name)
}});
const nav=navigation(d), pins=d.layout.pins;
const inBox=(x1,x2,z1,z2)=>pins.filter(([,x,z])=>x>=x1&&x<x2&&z>=z1&&z<z2).length;
console.log({...stats,rects:d.layout.buildings.length,blocks:blocks.length,unique:new Set(blocks).size,
 pins:pins.length,voxel:inBox(-204,228,-176,280),wear:inBox(-184,212,-164,254),
 lights:d.info.length,street:streetFixtures(d).length,
 posts:d.info.filter(([,y,,p])=>y>3.1&&p>.48).length,
 plants:d.plants.length,walkable:d.plants.filter(([x,z])=>nav.open(x,z)).length,
 outside:d.plants.filter(([x,z])=>!d.obstacles.some(([l,n,r,s])=>x>=l&&x<=r&&z>=n&&z<=s)).length,
 closed:pins.filter(([,,,x,z])=>!nav.open(x,z)).length})
"
```

本轮本地运行以下检查，五个测试文件共 21 项通过。`campus:check` 确认 48,520 个道路三角形、9,945 个可行走矩形和 79,592 字节的步行数据。独立入口回归还在六种尺寸下逐一检查了 7 个校门 × 3 处宿舍 × 5 种用餐选择，共 630 条地图预览。检查了路线长度、站名显示和定位点遮挡，未用这组预览代替真实步行。

```sh
bun run campus:check
bun test scripts/facadeGrammar.test.mjs scripts/landing-edges.test.mjs scripts/lamp-grid.test.mjs scripts/shadow-grid.test.mjs scripts/compile-campus.test.mjs
```

[PR 工作流](../.github/workflows/pr.yml)在原有构建后增加 `campus:check`，已有的 `test:unit` 会运行上述专项文件。保留原有场景检查和对照截图。浏览器任务链另用 `bun run test:welcome`。本地通过不能代替 GitHub 托管环境的结果。
