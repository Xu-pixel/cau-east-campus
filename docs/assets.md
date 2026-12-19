# 素材管理

在项目根目录运行 `npm run dev`。首次启动时，npm 按锁文件安装依赖，Node.js 并行下载[清单](../assets/manifest.json)中的七个文件，随后启动 Vite。协作者和 PR 检查都可匿名访问同一组地址。无需个人网盘、访问令牌或手动下载。

| 命令 | 用途 |
| --- | --- |
| `npm run assets:fetch` | 只下载和准备运行素材。无需先安装依赖 |
| `npm run assets:check` | 只核验本地缓存，不联网也不改文件 |
| `npm run dev` | 准备依赖和素材，启动本地网页 |
| `npm run build` | 准备素材，构建一个 Vite 站点到 `dist/`。若未启动过开发服务器，请先执行 `npm ci` |

## 下载与缓存

- 公开下载地址含版本目录及文件名，例如 [plaza-shield-v1.0.0.bin](https://cau-east-assets.vercel.app/assets/v1.0.0/plaza-shield-v1.0.0.bin)。仅分发运行所需的文件。照片、视频、分栋白模和 Blender 工程无需下载。
- 默认缓存为项目旁的 `../outputs/CAU-East-Campus-Assets/v版本号/文件名`。设置 `CAU_ASSET_DIR` 可自定义缓存根目录。旧版同一文件的缓存通过校验后可以直接复用。
- 每次启动都按字节数和 SHA-256 检查文件。缺失或损坏时只重下对应文件。下载中断时可重跑原命令。新文件通过校验后才替换缓存。
- 七项均通过后才写入 Git 忽略的 `seasons/assets/` 和 `grade/generated/`。预览和部署时，网页都从同一个站点加载资源。
- [PR 工作流](../.github/workflows/pr.yml)每次按清单匿名下载、构建并测试，不需要仓库密钥或开关。

## 基线用量

Vite 构建需要以下七个输入文件。五份是贴图或环境光，另两份从原有源码的 Base64 数据中无损拆出。各文件已按 Drive 返回的文件名、父目录、大小和 SHA-256 核对。

| ID | 用途 | 文件与下载链接 | 字节 | MiB |
| --- | --- | --- | ---: | ---: |
| `grassColor` | 草地颜色 4096² | [grass_ground_diff_4k-v1.0.0.jpg](https://cau-east-assets.vercel.app/assets/v1.0.0/grass_ground_diff_4k-v1.0.0.jpg) | 15,545,899 | 14.826 |
| `grassNormal` | 草地法线 2048² | [grass_ground_nor_gl_2k-v1.0.0.jpg](https://cau-east-assets.vercel.app/assets/v1.0.0/grass_ground_nor_gl_2k-v1.0.0.jpg) | 5,968,024 | 5.692 |
| `skyDay` | 白天天空 2K | [kloofendal_48d_partly_cloudy_puresky_2k-v1.0.0.hdr](https://cau-east-assets.vercel.app/assets/v1.0.0/kloofendal_48d_partly_cloudy_puresky_2k-v1.0.0.hdr) | 5,451,493 | 5.199 |
| `skySunset` | 晚霞天空 1K | [qwantani_sunset_puresky_1k-v1.0.0.hdr](https://cau-east-assets.vercel.app/assets/v1.0.0/qwantani_sunset_puresky_1k-v1.0.0.hdr) | 1,061,624 | 1.012 |
| `roadMesh` | 路网与标线 11 组 | [campus-road-mesh-v1.0.0.bin](https://cau-east-assets.vercel.app/assets/v1.0.0/campus-road-mesh-v1.0.0.bin) | 798,389 | 0.761 |
| `asphalt` | 沥青路面 1K | [asphalt_02_diff_1k-v1.0.0.jpg](https://cau-east-assets.vercel.app/assets/v1.0.0/asphalt_02_diff_1k-v1.0.0.jpg) | 731,707 | 0.698 |
| `insignia` | 广场盾徽顶点与索引 | [plaza-shield-v1.0.0.bin](https://cau-east-assets.vercel.app/assets/v1.0.0/plaza-shield-v1.0.0.bin) | 92,962 | 0.089 |
| **合计** | | **7 份** | **29,650,098** | **28.277** |

## 维护者更新单个素材

1. 核实来源和分发授权，将新文件归档至[维护者网盘](https://drive.google.com/drive/folders/1SQIn6b5Y0aCTxcEZwUX9AI-9gI1McrYX)。只提升改动文件的版本，保留旧版。
2. 在独立的 `cau-east-assets` 静态站中增加 `public/assets/v1.1.0/grass_ground_diff_4k-v1.1.0.jpg` 这样的新路径。部署时保留所有历史路径，沿用根目录的 `vercel.json` 缓存规则。只上传已审核的运行文件。不要用漫游网页产物覆盖素材站。
3. 在代码仓库运行下面的命令。登记工具会匿名下载已发布的文件，比对本地内容，校验通过后才更新单个清单条目。

```sh
npm run assets:register -- grassColor "../incoming/grass_ground_diff_4k-v1.1.0.jpg"
npm run build
npm run test:web
```

4. 提交清单和相应源码。回滚时恢复旧清单并重新构建。协作者可按[协作约定](../CONTRIBUTING.md)在本地预览未发布的候选素材。

## 路网与盾徽

两份几何文件都使用本项目的 CAU1 布局。前四字节为 ASCII 的 `CAU1`，其后是小端 uint32 表长、UTF-8 JSON 数组 `[[名称, 字节数], …]` 和按序紧接的原始数据。读取代码见 [asset-lib.mjs](../scripts/asset-lib.mjs)。校徽的 `xy` 与 `triangles` 是小端 uint16 数组。路网的 11 组多边形由 [terrain.mjs](../grade/terrain.mjs) 解析。

修改道路中心线、宽度或影响路网的铺装后，先按现有清单构建，再运行以下命令。重新生成路网才需要 Python 和 Shapely。基线使用 Shapely 2.1.2。

```sh
node scripts/scan-roads.mjs
python -m pip install shapely==2.1.2
python scripts/road-mesh.py 1.1.0
```

候选文件在 `artifacts/roads/`。复核 `network.json`，将新的 `roadCutouts.json` 与 `grade/roadCutouts.json` 比对并同步有变化的部分。按上文上传并登记新的 `roadMesh`，和切割表一起提交。脚本不会自行覆盖当前模型。参考基线包含 72 条车道、70 条步行路线、17 处过街带及 280 个被重切的旧铺装面。仅改纵坡时先检查 `grade/relief.mjs`，未改平面则不必重发路网。
