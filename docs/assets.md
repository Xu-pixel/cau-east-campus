# 校园二进制素材

[Google Drive](https://drive.google.com/drive/folders/1SQIn6b5Y0aCTxcEZwUX9AI-9gI1McrYX) 是主库。[清单](../assets/manifest.json)记录 Drive 文件 ID、版本、大小和 SHA-256。GitHub Releases 只分发可公开的运行副本，Vercel 部署构建产物。修改已登记的源文件会导致审计失败。替换素材请新建版本。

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

PR 检查不接触 Drive 凭据。它校验候选文件并上传实机对照图到 Actions 的 Artifacts。合入 main 后，Drive asset intake 上传并回读核验，同名不同内容会中止。获准公开的运行文件由 Drive 回读内容发布到 Releases。机器人把回执移到 `assets/archive/`，更新清单并推送 main。新运行版本在清单更新后的构建中生效。失败时仍使用上一个已登记版本。

## 维护者设置

在 [Actions Secrets](https://github.com/Xu-pixel/cau-east-campus/settings/secrets/actions) 新增一个仓库 Secret `CAU_DRIVE_OAUTH`。值为 JSON 对象，包含 `client_id`、`client_secret`、`refresh_token` 三个字符串。Google 账号和 OAuth 授权需要能读取主库已有文件并创建文件和目录。工作流通过内置 GitHub 令牌写入回执，分支保护须允许此操作。

在 [Drive asset intake](https://github.com/Xu-pixel/cau-east-campus/actions/workflows/drive.yml) 选择 main，先运行 `audit` 核验主库和 Releases。补录历史 PR 时运行 `archive` 并填写已合并的 PR 编号。也可使用 GitHub CLI。

```sh
gh workflow run drive.yml --ref main -f operation=audit
gh workflow run drive.yml --ref main -f operation=archive -f pr=2
```

未配置凭据时，纯代码合并照常进行。有附件的归档会明确报错，配置后重跑。补录还会处理当前 main 上所有待登记项。重复执行会复用同名同内容的文件。
