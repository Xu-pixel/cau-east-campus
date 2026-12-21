# Three.js 场景开发

校园模型由 [grade/site.mjs](../grade/site.mjs) 组装。建筑、道路和植被改动直接写入对应的场景模块。用 `bun dev` 启动本地漫游，打开 `/__board` 定位任务。按 **C** 切换机位，按 **L** 调整光照。

## 从现场位置找到源码

| 区域 | 建模入口 | 复查重点 |
| --- | --- | --- |
| 图书馆和广场 | [主场景](../grade/site.mjs)、[入口](../grade/portal.mjs)、[铺装](../seasons/paving.mjs) | `/#pavers` 检查错缝、地灯和石材色差 |
| 信电学院与曾宪梓报告厅 | [信电学院](../grade/information.mjs)、[报告厅](../grade/auditorium.mjs)、[连廊定位](../grade/hallPlan.mjs) | `/#bridge` 俯看连接关系，`/#photo-20` 检查地面净空 |
| 工学院与第三教学楼 | [工学院](../grade/engineering.mjs)、[第三教学楼](../grade/teaching.mjs) | `/#photo-3` 检查临街立面、树列和路缘 |
| 体育馆 | [场馆](../grade/venue.mjs)、[周边广场](../grade/arenaSquare.mjs) | 观察屋面、格栅和入口遮挡 |
| 公寓 | [宿舍](../grade/dorm.mjs)、[院落](../grade/residence.mjs) | `/#photo-16` 检查台阶和坡道 |
| 道路和植被 | [地形](../grade/terrain.mjs)、[树木](../grade/trees.mjs)、[花园](../grade/garden.mjs) | `/#lamps` 检查雪后道路和树影 |

## 改动与验收

1. 确认模块使用局部坐标还是场地坐标。[测量转换](../grade/survey.mjs)输出以米为单位，+X 向东、+Y 向上、+Z 向南。移动建筑时同步检查[导航](../grade/nav.mjs)、入口碰撞和地图定位。
2. [几何装配](../grade/visibility.mjs)把位置、索引、法线、顶点色和 UV 交给 Three.js。顶点色的第四通道有材质编号，新增构件时复用主场景的 `K` 定义。
3. [WebGPU 渲染器](../seasons/engine.mjs)以 TSL 组织渲染流程，在 [WGSL 光照](../seasons/lighting.wgsl)与[表面着色](../seasons/finishes.wgsl)中处理 PBR 参数。优先在 WebGPU 中复查画面和移动帧耗时。改动共享几何时检查 `/?renderer=webgl` 能否正常显示。
4. 对照[实拍机位](photo-walk.md)核对尺度、材质和光影。按[贡献指南](../CONTRIBUTING.md)提交源码、验证结果和待核实处。

## 白模和模型文件

浏览器里的「白模」模式直接使用校园场景，可以检查轮廓、遮挡和建筑间距。单独交付的 GLB 2.0 可以按[素材说明](assets.md)登记，归档后不会自动替换场景。公三攀岩墙可用 `bun run export:climb` 导出到 `artifacts/攀岩墙.glb`，脚本会用 Three.js 重新加载并校验几何。
