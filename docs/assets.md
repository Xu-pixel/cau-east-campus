# 校园二进制素材

[Vercel Blob 私有库 cau-campus-archive](https://vercel.com/naomi129977-9049s-projects/~/stores/blob/store_DF9nVMvGbw0BHjGK) 保存运行文件、模型、材质源文件和实拍参考照片。[清单](../assets/manifest.json) 记录运行素材的私有路径、版本、大小和 SHA-256。[Vercel Public Blob](https://vercel.com/naomi129977-9049s-projects/~/stores/blob/store_1Cd8VGvGj7zN4exP) 分发已审核的运行输入和由此生成的浏览器资源。站点访客和本地开发者使用公开地址，无需密钥。替换素材时请新建版本。

## 本地开发

运行 `bun run dev`。首次从 Public Blob 拉取 6 个基础文件和 17 张 Tatami 运行图集，合计约 17.58 MiB。默认缓存为 `../outputs/CAU-East-Campus-Assets`，可用 `CAU_ASSET_DIR` 指定其他目录。`bun run assets:check` 离线核验，`bun run assets:fetch` 补齐文件。实际网页按需加载[材质和分时光照](rendering.md)，构建下载量不代表首屏流量。

## Tatami 图集发布

维护者用 `CAU_PBR_DIR=../campus-pbr bun run build` 生成 9 张路面和外墙图集、8 张树皮图集。将[清单](../assets/tatami.json)中列出的 17 张 JPEG 放入私有库的全新 `runtime/v版本号/` 目录，保留文件名。只更新清单的版本号、字节数和 SHA-256。请勿放入原始照片、整套源文件或预览网页。

合入 main 后，Actions 按固定文件名校验全部 JPEG 的摘要和尺寸，回读核对公开副本，生成首屏包与独立树皮预览。机器人在构建通过后将已核验的整组清单写入 `assets/runtime.json`。在此之前正式站沿用旧索引。私有 `material/` 和 `ref/` 下的文件不参与发布。

## 素材来源

[日间天空](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky)和[晚霞](https://polyhaven.com/a/qwantani_sunset_puresky)来自 Poly Haven。[树皮素材来源](rendering.md#webgpu-树皮)另列。

基础表面包为 [CAUM](../scripts/asset-lib.mjs)，五组表面各含颜色、切线法线和粗糙度，共 15 张 1024² JPEG。

| 表面 | CC0 来源 | 生成方式 |
| --- | --- | --- |
| 路面 | [Asphalt 04](https://polyhaven.com/a/asphalt_04)、[Asphalt 02](https://polyhaven.com/a/asphalt_02) | 第一组提供颗粒、法线与粗糙度，第二组提取较大范围的裂缝 |
| 石材与砖面 | [Rough Concrete](https://polyhaven.com/a/rough_concrete) | 细骨料叠加在独立砖缝、分块和板边上 |
| 外墙 | [Grey Plaster 02](https://polyhaven.com/a/grey_plaster_02) | 灰泥细节叠加于涂层、墙脚和泛碱区域 |
| 木作 | [Fine Grained Wood](https://polyhaven.com/a/fine_grained_wood) | 用木条长边定向 |
| 草地 | [Grass Ground](https://polyhaven.com/a/grass_ground) | 随季节调色，保留微表面法线和粗糙度 |

## 只登记建模需要的素材

合并或直接推送到 main 时，只有 `assets/incoming/*.json` 中明确登记的文件会被归档。工作流不读取 PR 正文、评论或 Issue。实机录屏、视频、视频截帧、渲染对比图和普通附件不进素材库。

| 登记类型 | 允许内容 | 归档方式 |
| --- | --- | --- |
| `ref` | 现场拍摄的原始参考照片，JPG、PNG、WebP | 私有 `ref/`，不发布 |
| `model` | 单个 GLB 2.0 模型，可用 ZIP 封装该文件 | 私有 `model/`，不发布 |
| `material` | 贴图和环境材质，JPG、PNG、WebP、HDR、EXR、KTX2 | 私有 `material/`，不发布 |
| 清单中已有的 ID | 两张天空、路网、盾徽、沥青和表面包的版本更新 | 私有 `runtime/`，经明确授权后分发 |

**公开仓库的 GitHub 附件也会公开。** 私人照片和未获公开许可的源文件不要上传到 GitHub。由库管理员直接放入私有存储。下面的命令仅适用于已有公开授权的输入。文件内容检查可以拦截改扩展名的视频，实拍来源由提交人标明、维护者核对。

将单个文件（最多 100 MiB）的 GitHub 附件地址 `https://github.com/user-attachments/assets/<UUID>` 设为 `URL`，按实际来源和许可执行对应命令。使用字母、数字、点、连字符和下划线命名文件。

```sh
bun run assets:register ref ../gate.jpg "$URL" '本人实拍，东南门朝北' '获准公开供建模参考'
bun run assets:register model ../library.glb "$URL" '图书馆 GLB v1.0.0' '作者授权公开'
bun run assets:register material ../brick.png "$URL" '本人制作，外墙砖' 'CC0'
bun run assets:register asphalt ../asphalt-v1.1.0.jpg "$URL" '本人制作' 'CC0' --public
```

只提交生成的 `assets/incoming/*.json`。三种源文件按类别、SHA-256 和文件名存入私有库，禁止使用 `--public`。运行文件需使用清单已有 ID、更高版本和相同扩展名，并显式指定 `--public`。可用 `bun run assets:preview asphalt ../asphalt-v1.1.0.jpg` 和 `bun run preview` 本地试用，重新构建恢复清单版本。

PR 检查不接触 Blob 凭据。它验证候选文件并将临时对照图放在 Actions Artifacts。合并后，Actions 上传登记项并回读校验，同名不同内容会中止。只有获准分发的运行文件才会从私有库回读并发布到 Public Blob。机器人把登记回执移到 `assets/archive/`，按需更新运行清单并推送 main。新版本在清单更新后的构建中生效。

## 站点与离线版

- Vercel 使用 `bun run build:blob`。部署目录只有 HTML、CSS 和 JS。浏览器按[资源索引](../assets/runtime.json)加载路网、盾徽、首屏包、当前光照和材质。已发布版本使用固定路径，相同内容在不同部署之间复用。原始表面包只用于制作分片。
- 旧资源索引仍可提供首屏和扫描纹理。若路灯图格式过旧，两个渲染器都会在页面里用当前几何重新生成路灯遮挡。独立的分时漫反射文件仍沿用旧模型。需要与新楼形完全对应时，使用本地构建，或按下方流程更新公开资源索引。详见[校园光影与启动](lighting-campus.md)。
- `bun run test:blob` 在上述构建后用 Chrome 检查 WebGPU、WebGL 和时段切换。也可指定已部署的站点地址。
- `bun run build` 仍生成可独立运行的本地版，包含所有分时光照和材质。PR 对照图使用本地构建，未合并的更改不会写入公开库。

## 维护者设置

在 [Actions Secrets](https://github.com/Xu-pixel/cau-east-campus/settings/secrets/actions) 维护两个独立的读写令牌。`BLOB_READ_WRITE_TOKEN` 对应私有库，`PUBLIC_BLOB_READ_WRITE_TOKEN` 对应公开库。两者均不进入网页或 Vercel 构建环境。

[素材工作流](https://github.com/Xu-pixel/cau-east-campus/actions/workflows/blob.yml) 在 main 接收登记文件或几何、光照输入发生变化时运行。只向公开库写入清单限定的运行文件和固定列表内的派生文件。只登记源文件不会触发公开发布。可手动运行以下操作。

```sh
gh workflow run blob.yml --ref main -f operation=audit
gh workflow run blob.yml --ref main -f operation=archive
gh workflow run blob.yml --ref main -f operation=publish
```

- `audit` 只读核对私有库与公开库中的 6 个基础文件和 17 张已发布的 Tatami 图集。
- `archive` 处理待登记项。涉及运行输入时自动发布。重复执行复用同名同内容文件，冲突时停止。
- `publish` 从私有库回读已登记的运行输入，重新烘焙，按内容摘要上传缺少的文件，核验公开副本并测试构建。成功后机器人提交索引，触发 Vercel 部署。若校验或提交失败，检查日志并重跑，原索引仍然可用。
