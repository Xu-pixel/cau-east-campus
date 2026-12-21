# 校园二进制素材

[Vercel Blob 私有库 cau-campus-archive](https://vercel.com/naomi129977-9049s-projects/~/stores/blob/store_DF9nVMvGbw0BHjGK) 保存主文件和参考附件。[清单](../assets/manifest.json) 记录运行素材的私有路径、版本、大小和 SHA-256。GitHub Releases 仅分发允许公开的运行副本。Vercel 站点和本地开发共用这些副本，不需要访问私有库。替换素材时请新建版本。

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

## 提交附件

仅上传有权公开的文件。公开 PR 中的附件任何人都可下载。私人照片、令牌和原始采集资料勿贴到 PR。代码建模直接提交源码。把演示图或视频拖进 PR 正文，合并后 Actions 会把正文中的 GitHub 附件存到主库的 `PR-编号`。不扫描评论、Issue 或外站链接。单个文件最多 100 MiB，未登记附件每次最多 12 个。

要替换运行素材或保留源文件名，复制上传所得的 `https://github.com/user-attachments/assets/<UUID>` 地址，设为下面的 `URL` 变量，按实际来源和许可执行对应的一条命令。

```sh
bun run assets:register archive ../hall.zip "$URL" '报告厅模型，作者自制' '仅存档'
bun run assets:register asphalt ../asphalt-v1.1.0.jpg "$URL" '作者自制' 'CC0' --public
```

只提交生成的 `assets/incoming/*.json`。运行文件使用清单已有 ID、递增的版本号和相同扩展名。仅在确认允许公开分发后使用 `--public`。源文件保存在 `source-摘要前缀`，不会解压或部署。可用 `bun run assets:preview asphalt ../asphalt-v1.1.0.jpg` 和 `bun run preview` 试用，重新构建恢复清单版本。

PR 检查不接触 Blob 凭据。它校验候选文件并上传实机对照图到 Actions 的 Artifacts。合入 main 后，Vercel Blob asset intake 上传并回读核验，同名不同内容会中止。获准公开的运行文件从私有库的 `runtime/v版本号/` 回读校验后发布到 Releases。机器人把回执移到 `assets/archive/`，更新清单并推送 main。新运行版本在清单更新后的构建中生效。失败时仍使用上一个已登记版本。

## 维护者设置

在仓库的 [Actions Secrets](https://github.com/Xu-pixel/cau-east-campus/settings/secrets/actions) 中设置 `BLOB_READ_WRITE_TOKEN`，使用该私有库专属的读写令牌。只在 main 的同步步骤中读取，勿放进前端、PR 或公开构建环境。令牌轮换后请运行审计。

[归档工作流](https://github.com/Xu-pixel/cau-east-campus/actions/workflows/blob.yml) 在每次推送到 main 时自动执行。直接推送也会处理 `assets/incoming/`，PR 正文附件需要对应的合并记录。可在 Actions 页面手动运行或用 GitHub CLI。

```sh
gh workflow run blob.yml --ref main -f operation=audit
gh workflow run blob.yml --ref main -f operation=archive -f pr=2
```

- `audit` 只读核对私有库与公开副本中的所有清单文件。
- `archive` 补录已合并的 PR，仍会处理 main 上所有待登记项。日志列出参考附件在库内的路径、字节数和摘要。再次运行时复核已有内容，不覆盖同名文件。
- `seed` 仅用于首次迁移或重建缺失的运行文件。按现有清单验证 Releases 的内容，写入私有库并回读。如果已存在且摘要不同，流程会停止。

无附件和待登记素材时，工作流不访问 Blob。GitHub 内置令牌仅用于查询合并记录、发布公开运行副本和提交回执。归档失败时检查 Actions 日志，修复后重新运行。
