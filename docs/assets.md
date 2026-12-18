# 素材管理

[Google Drive 素材根目录](https://drive.google.com/drive/folders/1SQIn6b5Y0aCTxcEZwUX9AI-9gI1McrYX) · [v1.0.0 文件夹](https://drive.google.com/drive/folders/1Zu5cLhUn4Yy89iEm1BVDGt4QSyE0YsAX) · [当前构建清单](../assets/manifest.json)

## 参与 PR 不需要访问个人网盘

Google Drive 由维护者保管原始素材及历史版本。协作者与构建任务只需拿到经批准的发布包。Git 始终只保存代码和清单。仓库还在本地时，用维护者提供的 ZIP 即可。接入 GitHub 后，[Release 与代码仓库采用相同的读取权限](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases)。私有仓库的参与者需有该仓库的读取权限，公开仓库只发布允许向公众再分发的素材。

### 协作者首次构建

在 [清单](../assets/manifest.json) 查看 `bundleVersion`。当前版本为 `1.0.0`，对应 Release 标签 `assets-v1.0.0`，附件名 `cau-east-assets-v1.0.0.zip`。通过浏览器将 ZIP 下载到仓库旁的 `outputs/`，或在有权限的仓库中使用 [GitHub CLI](https://cli.github.com/manual/gh_release_download) 下载。使用 fork 时应指定上游仓库，将示例中的 OWNER/REPO 换成实际仓库名。

```sh
gh release download assets-v1.0.0 --repo OWNER/REPO --pattern cau-east-assets-v1.0.0.zip --dir ../outputs
```

```sh
npm ci
npm run assets:import -- ../outputs/cau-east-assets-v1.0.0.zip
npm run build
```

Windows 和 macOS 使用系统自带的 bsdtar，Linux 导入用 unzip，打包用 zip。导入只读取清单中指定的七个条目，逐个核对字节数和 SHA-256。旧缓存中的同名文件如有差异会报错。换分支后按对应版本导入，已有文件可以复用。

### 维护者发布和合并

1. 首次发布时，在可信的本地分支执行 `npm run assets:pack`。输出位于仓库旁的 `outputs/`。ZIP 按素材自身版本分目录，只有清单中的七个输入文件。打包器会复核 ZIP，也会拒绝替换同名的不同版本包。
2. 检查分发许可与仓库可见范围。把 ZIP 作为同一仓库的 Release 附件，标签和附件名使用上面的约定。可先用本地 ZIP 测试，脚本本身不会上传文件或改动网盘权限。
3. 在 GitHub 的仓库 Actions 变量中设置 `CAU_ASSET_RELEASES=true`，用手动工作流测试下载和构建。未设置时，[PR 工作流](../.github/workflows/pr.yml) 仅检查跟踪文件和素材测试。开启后，独立的下载步骤用 GitHub 自带的只读令牌获取本仓库的指定附件，导入校验后运行构建与场景测试。没有下载权限、缺少附件或校验不符时，构建会失败。
4. 只改代码的 PR 复用现有素材包。更改素材时，贡献者按[协作约定](../CONTRIBUTING.md)在 PR 或任务 Issue 附上候选文件或下载链接及预览情况。维护者核对来源、授权与哈希，按下文登记一个新文件，重新打包。登记命令会递增素材包的补丁版本，七份文件仍各自独立编号。多个候选并行时，先基于最新主分支合并清单，确保未复用任何已发布的包号。
5. 正式包可取后，把最终清单和代码放在同一个待审分支，或由维护者建整合分支。用新的包号重新跑检查后合并。历史附件和原文件都保留。不要从提交者临时链接自动抓取文件，也不要在运行外部 PR 代码的环境中提供 Drive 令牌。[GitHub 对 fork PR 有单独的授权规则](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflows-in-forked-repositories)。

## 基线用量

WebGPU 离线构建需要以下七个输入文件。五份是贴图或环境光，另两份从原有源码的 Base64 数据中无损拆出。各文件已按 Drive 返回的文件名、父目录、大小和 SHA-256 核对。

| ID | 用途 | 文件与查看链接 | 字节 | MiB |
| --- | --- | --- | ---: | ---: |
| `grassColor` | 草地颜色 4096² | [grass_ground_diff_4k-v1.0.0.jpg](https://drive.google.com/file/d/1Ng03hMF4AGXJvXvYw2GMbioHSY-ocGiI/view?usp=drivesdk) | 15,545,899 | 14.826 |
| `grassNormal` | 草地法线 2048² | [grass_ground_nor_gl_2k-v1.0.0.jpg](https://drive.google.com/file/d/1csVKlQlQd3smbDJRuNVDEcJlCHiKPAhP/view?usp=drivesdk) | 5,968,024 | 5.692 |
| `skyDay` | 白天天空 2K | [kloofendal_48d_partly_cloudy_puresky_2k-v1.0.0.hdr](https://drive.google.com/file/d/1lu61Ti7k6dM-_SyPtObTupEDoltbLSAJ/view?usp=drivesdk) | 5,451,493 | 5.199 |
| `skySunset` | 晚霞天空 1K | [qwantani_sunset_puresky_1k-v1.0.0.hdr](https://drive.google.com/file/d/1-A-k3MfLrSWGnxsbs8DC_Vylmh8mMbfm/view?usp=drivesdk) | 1,061,624 | 1.012 |
| `roadMesh` | 路网与标线 11 组 | [campus-road-mesh-v1.0.0.bin](https://drive.google.com/file/d/13brNczJAR-ULI7H4FaSTdwDlyq-uMeWX/view?usp=drivesdk) | 798,389 | 0.761 |
| `asphalt` | 沥青路面 1K | [asphalt_02_diff_1k-v1.0.0.jpg](https://drive.google.com/file/d/1Ju2WBOUDOSl7AKO-8-hezheDED-HfTHe/view?usp=drivesdk) | 731,707 | 0.698 |
| `insignia` | 广场盾徽顶点与索引 | [plaza-shield-v1.0.0.bin](https://drive.google.com/file/d/1c8KuioKrogwdSUpLSOl0n1VLQpv-QbgJ/view?usp=drivesdk) | 92,962 | 0.089 |
| **合计** | | **7 份** | **29,650,098** | **28.277** |

素材目录初始为私有。项目维护者可按参与人授予查看权限，维护素材的人再单独授权。代码仓库的访问权与 Drive 权限分开管理。源码不保存 OAuth 令牌、授权文件或带签名的临时下载地址。

## 维护者从 Drive 取件

**本地缓存。** 从上表的 Drive 文件夹下载并解压。默认缓存根目录是仓库旁的 `outputs/CAU-East-Campus-Assets/`，其下按 `v1.0.0/文件名` 存放。也可以把 `CAU_ASSET_DIR` 指向包含版本文件夹的目录。在 PowerShell 中可用以下命令改位置。

```powershell
$env:CAU_ASSET_DIR = 'D:\CampusAssets'
npm run assets:check
npm run build
```

**按清单下载。** 如果本机已有能读取这些 Drive 文件的临时 OAuth 访问令牌，通过本地密钥管理工具注入环境变量 `GOOGLE_DRIVE_ACCESS_TOKEN`。在仓库根目录执行以下命令。无需把账号密码或令牌发给其他人。

```sh
npm run assets:fetch
npm run assets:check
npm run build
```

- `assets:fetch` 只下载缺少的文件，已有文件同样校验。遇到损坏的缓存会停止使用该版本，请移开损坏的单个文件再重试。`assets:check` 只读取本地。
- 清单的 `view` 是网盘返回的浏览器查看地址，`url` 是 [Drive 的媒体下载接口](https://developers.google.com/workspace/drive/api/guides/manage-downloads) 加上 `#版本化文件名`。井号后面的文件名便于审阅和校对，实际取件靠独立的文件 ID。修改井号后的文字不会切换 Drive 文件。
- `npm run build` 自动检查缓存，缺少文件且提供令牌时才联网。文件全部校验通过后，才在 `seasons/assets/` 及 `grade/generated/` 生成被 Git 忽略的输入。打包完可断网漫游，Drive 不承担浏览器实时贴图加载。
- npm 按锁文件安装 Three.js、esbuild、playwright-core。系统浏览器、可执行程序和可选的 FFmpeg 由开发机提供。无需下载参考视频、截图、GLB 或 Blender 工程。

## 维护者更新单个素材

1. 保留旧文件。只为修改的素材升版本，例如 `grass_ground_diff_4k-v1.1.0.jpg`。在 Drive 根目录下创建对应版本文件夹，将它作为新文件上传，保留旧文件的 ID。
2. 复制新文件的查看链接。在仓库根目录登记，参数依次为素材 ID、本地文件和该链接。下面的链接参数需替换成实际值。

```sh
npm run assets:register -- grassColor "../incoming/grass_ground_diff_4k-v1.1.0.jpg" "新文件的 Drive 查看链接"
```

3. 登记工具检查版本递增、文件类型与新 ID，写入本地缓存和清单。若环境中有 Google 访问令牌，工具会先校对云端元数据。无令牌时请用 Drive 插件核对文件名、大小和 SHA-256。脚本本身不会上传、覆盖云端或更改共享权限。
4. 执行 `npm run assets:pack`、`npm run build` 及对应机位测试，按上面的流程发布独立 ZIP，提交清单差异和必要源码。其他六个文件保持原版本。回滚时恢复旧清单与配套代码后重建。不要覆盖原文件或使用 `latest` 链接。

## 路网与盾徽

两份几何文件都使用本项目的 CAU1 布局。前四字节为 ASCII 的 `CAU1`，其后是小端 uint32 表长、UTF-8 JSON 数组 `[[名称, 字节数], …]` 和按序紧接的原始数据。读取代码见 [asset-lib.mjs](../scripts/asset-lib.mjs)。校徽的 `xy` 与 `triangles` 是小端 uint16 数组。路网的 11 组多边形由 [terrain.mjs](../grade/terrain.mjs) 解析。

修改道路中心线、宽度或影响路网的铺装后，先按现有清单构建，再运行以下命令。重新生成路网才需要 Python 和 Shapely。基线使用 Shapely 2.1.2。

```sh
node scripts/scan-roads.mjs
python -m pip install shapely==2.1.2
python scripts/road-mesh.py 1.1.0
```

候选文件在 `grade-check/`。复核 `network.json`，将新的 `roadCutouts.json` 与 `grade/roadCutouts.json` 比对并同步有变化的部分。按上文上传并登记新的 `roadMesh`，和切割表一起提交。脚本不会自行覆盖当前模型。参考基线包含 72 条车道、70 条步行路线、17 处过街带及 280 个被重切的旧铺装面。仅改纵坡时先检查 `grade/relief.mjs`，未改平面则不必重发路网。
