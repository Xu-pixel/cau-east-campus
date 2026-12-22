# 贡献指南

## 提交模型和材质

**GitHub 附件是公开的。** 只上传有权公开的文件，私人素材请直接交给维护者。无需 Vercel 账号。

1. 把文件拖入 GitHub 的 PR 或 Issue 编辑框，复制附件地址（`https://github.com/user-attachments/assets/…`）。文件名用英文字母、数字、点、连字符或下划线，以字母或数字开头。
2. 在仓库根目录逐个登记。按文件类型选一条命令，替换路径、地址、来源和授权，勿加 `--public`。

   ```sh
   bun run assets:register model ../library.zip "模型附件地址" "本人建模，图书馆 v1.0" "授权公开"
   bun run assets:register material ../brick.png "贴图附件地址" "本人制作，外墙砖" "CC0"
   ```

3. 只将生成的 `assets/incoming/*.json` 加入 Git，运行 `bun run check:git` 后提 PR。写明模型的位置和版本，或贴图的使用部位。

## PR 合并后，素材去哪？

合入 `main` 后，GitHub Actions 校验登记文件并将素材存入 **Vercel Blob 私有库**。只贴附件或网盘链接不会触发归档。

| 登记类型 | 支持的文件 | 私有目录 |
| --- | --- | --- |
| `model` | 单个 GLB 2.0 模型，或只含该模型的 ZIP | `model/` |
| `material` | JPG、PNG、WebP、HDR、EXR、KTX2 | `material/` |
| `ref` | 实拍原图（JPG、PNG、WebP） | `ref/` |

**归档不会自动上线。** 在仓库的 `assets/archive/` 查看回执。维护者将素材接入场景后，获准公开的运行文件才会通过 Public Blob 分发。详见[素材管理](docs/assets.md)。

## 提交代码或文档

[Three.js 场景](docs/scene.md)直接提交源码。代码改动请运行 `bun run build`、`bun run test:web` 和 `bun run test:scene`。纯文档改动只需核对命令和链接。

画面或交互改动请附实机录屏，注明机位、光照和画质。录屏、视频截帧和渲染图仅供评审，不登记为素材。
