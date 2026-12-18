# 复现分栋与校验

面向维护者，使用 Blender 5.3.1 和 Python 3.11 或更高版本。请在仓库根目录运行。脚本从已发布的《东校区白模·男生楼与道路》读取对象编号和坐标，适合该版模型。准备新输出目录，避免覆盖协作者的修改。更新版本号时一并更新 `split.py` 和协作说明。

```powershell
$blender = 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe'
$python = 'C:\Program Files\Blender Foundation\Blender 5.3\5.3\python\bin\python.exe'
$source = '..\outputs\东校区白模·男生楼与道路.blend'
$out = '..\outputs\东校区白模分栋-v1.0.0'
$master = Join-Path $out '东校区总装-v1.0.0.blend'

& $blender --background --factory-startup --disable-autoexec $source --python-exit-code 1 --python scripts/white_model/split.py -- $out
& $blender --background --factory-startup --disable-autoexec $master --python-exit-code 1 --python scripts/white_model/catalog.py
Copy-Item -LiteralPath docs/white-model.md -Destination (Join-Path $out '使用说明.md')
& $python -B scripts/white_model/pack.py $out
```

- `parts.py` 标明原集合、门牌和简化体块的归属。一个网格含多个建筑时，按原有不相连的几何拆出各部分。跨界面或共用顶点会中止导出，便于复查分界。
- `split.py` 在仓库外的临时目录中生成独立文件，保留材质、相机和两套场景。临时集合库缺少界面数据，转换时可能出现 `Library file, loading empty scene` 提示。交付文件使用完整的 Blender 场景，移动目录并回读全部模型后才发布。
- `catalog.py` 根据已通过校验的总装生成两份清单。总图按白模面片投影，便于查找文件。个别简化建筑沿用方位暂名。
- `pack.py` 在输出文件夹旁生成两个外部 ZIP 并校验文件哈希。若同名 ZIP 已存在，请选用空的外部目录。

复核解压后的完整基线包时，只需运行以下命令。编辑任何部件后，对应的发布校验值会改变。

```powershell
& $blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python scripts/white_model/split.py -- $out --verify
```

维护者进行单栋迭代时直接更新所选文件和库链接。重新拆分旧母版会重新生成全部旧模型。
