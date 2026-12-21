# 校园二进制素材

[Vercel Blob 私有库 cau-campus-archive](https://vercel.com/naomi129977-9049s-projects/~/stores/blob/store_DF9nVMvGbw0BHjGK) 保存运行文件、白模、材质源文件和实拍参考照片。[清单](../assets/manifest.json) 记录运行素材的私有路径、版本、大小和 SHA-256。GitHub Releases 仅分发允许公开的运行副本。Vercel 站点和本地开发共用这些副本，不需要访问私有库。替换素材时请新建版本。

## 本地开发

运行 `bun run dev`。首次从 Releases 拉取 6 个文件，合计约 11.67 MiB，含两张 HDR 天空、路网、盾徽、沥青裂纹和 1K 表面包。默认缓存为 `../outputs/CAU-East-Campus-Assets`，可用 `CAU_ASSET_DIR` 指定其他目录。`bun run assets:check` 离线核验，`bun run assets:fetch` 补齐文件。实际网页按需加载[材质和分时光照](rendering.md)，构建下载量不代表首屏流量。

表面包为 [CAUM](../scripts/asset-lib.mjs)，五组表面各含颜色、切线法线和粗糙度，共 15 张 1024² JPEG。

| 表面 | CC0 来源 | 生成方式 |
| --- | --- | --- |
| 路面 | [Asphalt 04](https://polyhaven.com/a/asphalt_04)、[Asphalt 02](https://polyhaven.com/a/asphalt_02) | 第一组提供颗粒、法线与粗糙度，第二组提取较大范围的裂缝 |
| 石材与砖面 | [Rough Concrete](https://polyhaven.com/a/rough_concrete) | 细骨料叠加在独立砖缝、分块和板边上 |
| 外墙 | [Grey Plaster 02](https://polyhaven.com/a/grey_plaster_02) | 灰泥细节叠加于涂层、墙脚和泛碱区域 |
| 木作 | [Fine Grained Wood](https://polyhaven.com/a/fine_grained_wood) | 用木条长边定向 |
| 草地 | [Grass Ground](https://polyhaven.com/a/grass_ground) | 随季节调色，保留微表面法线和粗糙度 |

## 只登记建模需要的素材

合并或直接推送到 main 时，只有 `assets/incoming/*.json` 的变化会触发自动归档。工作流不读取 PR 正文、评论或 Issue。实机录屏、视频、视频截帧、渲染对比图和普通附件不进素材库。

| 登记类型 | 允许内容 | 归档方式 |
| --- | --- | --- |
| `ref` | 现场拍摄的原始参考照片，JPG、PNG、WebP | 私有 `ref/`，不发布 |
| `model` | 未压缩的 Blender 白模或 GLB，可用 ZIP 封装单个模型 | 私有 `model/`，不发布 |
| `material` | 贴图和环境材质，JPG、PNG、WebP、HDR、EXR、KTX2 | 私有 `material/`，不发布 |
| 清单中已有的 ID | 两张天空、路网、盾徽、沥青和表面包的版本更新 | 私有 `runtime/`，经明确授权后分发 |

**公开仓库的 GitHub 附件也会公开。** 私人照片和未获公开许可的源文件不要上传到 GitHub。由库管理员直接放入私有存储。下面的命令仅适用于已有公开授权的输入。文件内容检查可以拦截改扩展名的视频，实拍来源由提交人标明、维护者核对。

将单个文件（最多 100 MiB）的 GitHub 附件地址 `https://github.com/user-attachments/assets/<UUID>` 设为 `URL`，按实际来源和许可执行对应命令。使用字母、数字、点、连字符和下划线命名文件。

```sh
bun run assets:register ref ../gate.jpg "$URL" '本人实拍，东南门朝北' '获准公开供建模参考'
bun run assets:register model ../A01.zip "$URL" 'A01 图书馆白模 v1.0.0' '作者授权公开'
bun run assets:register material ../brick.png "$URL" '本人制作，外墙砖' 'CC0'
bun run assets:register asphalt ../asphalt-v1.1.0.jpg "$URL" '本人制作' 'CC0' --public
```

只提交生成的 `assets/incoming/*.json`。三种源文件按类别、SHA-256 和文件名存入私有库，禁止使用 `--public`。运行文件需使用清单已有 ID、更高版本和相同扩展名，并显式指定 `--public`。可用 `bun run assets:preview asphalt ../asphalt-v1.1.0.jpg` 和 `bun run preview` 本地试用，重新构建恢复清单版本。

PR 检查不接触 Blob 凭据。它验证候选文件并将临时对照图放在 Actions Artifacts。合并后，Actions 上传登记项并回读校验，同名不同内容会中止。只有获准分发的运行文件才会从私有库回读并发布到 Releases。机器人把登记回执移到 `assets/archive/`，按需更新运行清单并推送 main。新版本在清单更新后的构建中生效。

## 维护者设置

在仓库的 [Actions Secrets](https://github.com/Xu-pixel/cau-east-campus/settings/secrets/actions) 中设置 `BLOB_READ_WRITE_TOKEN`，使用该私有库专属的读写令牌。只在 main 的同步步骤中读取，勿放进前端、PR 或公开构建环境。令牌轮换后请运行审计。

[归档工作流](https://github.com/Xu-pixel/cau-east-campus/actions/workflows/blob.yml) 只接收登记文件。可在 Actions 页面手动运行或用 GitHub CLI。

```sh
gh workflow run blob.yml --ref main -f operation=audit
gh workflow run blob.yml --ref main -f operation=archive
```

- `audit` 只读核对私有库与公开副本中的所有清单文件。
- `archive` 处理 main 上尚未入库的登记项，无需提供 PR 编号。再次运行时复核已有内容，不覆盖同名文件。
- `seed` 仅用于首次迁移或重建缺失的运行文件。按现有清单验证 Releases 的内容，写入私有库并回读。如果已存在且摘要不同，流程会停止。

归档时若没有登记项，就不访问 Blob。GitHub 内置令牌用于发布公开运行副本和提交回执。归档失败时检查 Actions 日志，修复后重新运行。
