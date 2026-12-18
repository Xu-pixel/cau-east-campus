# 协作约定

## 外部贡献者如何提交 PR

从 [素材包说明](docs/assets.md) 获取与当前分支对应的 ZIP。代码和模型参数可以直接提交，PR 不需要读写维护者的 Google Drive。普通代码 PR 保持 `assets/manifest.json` 不变。

如要替换贴图或几何，请在本地预览候选文件，回到正式素材后再复测。以下示例从已导入的缓存构建。

```sh
npm run assets:preview -- grassColor ../incoming/grass_ground_diff_4k-v1.1.0.jpg
npm run build
```

预览后先查看 `seasons/` 下的 HTML，记录机位和结果。第二条命令会恢复正式版本。将命令输出的文件名、素材 ID、版本、字节数、SHA-256，以及维护者可下载的链接和授权说明填入 PR。维护者验收后在自己的可信工作目录登记版本，提供新的只读素材包，再用它复测待合并的代码。初次检查用旧素材通过，只代表代码与旧版兼容。

## 从一个可验证的小任务开始

1. 打开 [当前清单](TODO.md)，按优先级和地块选择任务，先看「定位」中的依赖。任务名旁标注负责人。分支可使用 `edu-01/east-wing` 这样的名称。
2. 按 [首次构建](README.md#第一次构建) 导入素材，运行 `npm run build` 与 `npm run board`，打开 `dist/board-v1.html`。按建筑定位到对应任务，先在漫游中记录机位、季节、时间、天气和镜头参数。
3. 一次改一块可单独验收的区域。涉及共用道路、树列或楼间边界时，先约定接口，再分别完成各自的几何与材质。
4. 在相同机位复测，记录变化和仍属估计的项目。截图、视频及模型放在获准的外部目录，检查权限后附链接。完成验收再勾选任务并补上提交或评审链接。

## 谁维护哪些文件

| 交界 | 建筑负责人 | 共用部分 |
| --- | --- | --- |
| 图书馆、盾徽、门前广场 | 入口看 `portal.mjs`，馆体看 `site.mjs` 的图书馆组 | 广场由 `insignia.template.mjs`、`winterSite.mjs` 和 `kerb.mjs` 维护 |
| 三教、工学院、院间道路 | 两栋楼分属 `teaching.mjs`、`engineering.mjs` | EDU-01 负责三教楼体，ENV-01 负责同文件的工院南路树池，共用路宽交给 MAP-02 |
| 三号公寓、攀岩场 | `dorm.mjs`、`residence.mjs` 维护公寓，`climbing.mjs` 维护岩壁和护栏 | 共用东南角坐标、南翼拱廊净宽与地坪高度 |
| 体育馆、站台和操场 | `venue.mjs` 维护主馆，`site.mjs` 的副馆组维护侧梯 | `grounds.mjs` 内的 `southGym` 维护南站台，`videoSite.mjs` 内的运动场组维护跑道 |
| 校门、家属院、其他院楼 | 新细节优先单独放入 `grade/` 下的模块 | `grounds.mjs` 维护简化体块、平面和地图定位。注意避免简化楼和细化楼重复 |
| 渲染和导航 | `seasons/` 负责天气、镜头、渲染与界面 | `grade/nav.mjs` 与 `terrain.mjs` 负责通行，几何修改一起检查碰撞和地面高度 |

表中省略路径的模型源码均位于 `grade/`。请勿直接编辑 `grade/generated/` 或 `seasons/assets/`，下次构建会重新生成。地块使用场地米制坐标，旧细节模块的局部坐标需经 `survey.mjs` 转换一次。共用造型参数和随机种子要保持稳定，防止修改一棵树后全校的植物排列都变了。

## 复测与提交

```sh
npm run test:assets
npm run build
npm run test:scene
npm run board
npm run check:git
```

Windows 上的 WebGPU 机位检查示例。第一组是北馆侧梯秋季 06:28，第二组是工院南路秋季 13:55。

```sh
node seasons-check.mjs review "66.2_388_0,42.2_835_0" 1280 720
```

格式为 `机位.季节_零点后的分钟数_天气`，机位从 1 开始，季节按春夏秋冬编号 0 到 3，天气按晴朗、阴天、雨后、积雪编号 0 到 3。结果保存在 `seasons-check/`。可按修改范围补跑 `npm run test:autumn`、`npm run test:wear`、`npm run test:climb` 或 `node seasons-tour.mjs`。比对旧版图片时如需生成对照页，另需 FFmpeg 及相应的原始检查输出。

`npm run check:git` 读取已暂存文件。新克隆的仓库可运行 `git config --local core.hooksPath .githooks` 启用同样的提交前检查。不要在源码中内嵌大段 Base64，不加入 LFS 指针、缓存、成片、个人路径、密钥或访问令牌。

## 下一版 Todo

每个二级标题是分工组。每项保留五行格式，便于生成地图。定位名称取自模型的 `layout.pins`，跨项目的任务写「全局」。需要地图上新的位置时，先在模型中补定位。可用 `node scripts/board.mjs v1` 单独渲染某版清单，地图使用当前模型数据，复现历史地图请检出对应提交。

```md
- [ ] **XXX-01 · 任务名称** `P1` · 待认领
  - 写明这次改动的范围。
  - 源码 `grade/site.mjs`
  - 定位 图书馆 · 机位 3、7 · 依赖 LIB-01
  - **验收** 写明同机位下可以直接判断的结果。
```

没有依赖时删去最后的依赖字段。新增任务不复用已关闭编号。向下一版迁移时只更新 [TODO.md](TODO.md) 的当前链接和版本记录，保留旧清单。
