"""Build full and architecture-only distributions. Standard Python 3.11+."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import csv
import hashlib
import io
import json
import sys


def pack(base, buildings):
    manifest = json.loads((base/"manifest.json").read_text(encoding="utf-8"))
    version = manifest["version"]
    prefix = ("东校区建筑单体" if buildings else "东校区白模分栋") + "-v" + version
    output = base.parent / (prefix+".zip")
    rows = manifest["parts"]
    if buildings:
        rows = [row for row in rows if row["id"][0] in "ABDR"]
    else:
        rows = [manifest["assembly"], *rows]
    records = {row["file"]:row for row in rows}
    csv_text = (base/"逐文件大小.csv").read_text(encoding="utf-8-sig")
    cols, *values = list(csv.reader(io.StringIO(csv_text)))
    table = io.StringIO()
    csv.writer(table).writerows([cols,*[v for v in values if v[3] in records]])
    names = ["manifest.json","分栋索引.html"] if not buildings else []
    readme = Path(__file__).resolve().parents[2]/"docs"/"white-model.md"
    with ZipFile(output,"x",compression=ZIP_DEFLATED,compresslevel=6) as archive:
        for name in [*records,*names]:
            file = (base / name).resolve()
            if not file.is_relative_to(base) or name != file.relative_to(base).as_posix():
                raise ValueError(name)
            archive.write(file,f"{prefix}/{name}")
        archive.writestr(f"{prefix}/逐文件大小.csv",table.getvalue().encode("utf-8-sig"))
        archive.writestr(f"{prefix}/使用说明.md",readme.read_bytes())
    with ZipFile(output) as archive:
        if archive.testzip() or len(archive.namelist())!=len(records)+len(names)+2:
            raise ValueError(output)
        for name,row in records.items():
            with archive.open(f"{prefix}/{name}") as f:
                if hashlib.file_digest(f,"sha256").hexdigest()!=row["sha256"]:
                    raise ValueError(name)
    print(output.name,len(records),output.stat().st_size)


if __name__=="__main__":
    base = Path(sys.argv[1]).resolve(strict=True)
    if any((p/".git").exists() for p in [base,*base.parents]):
        raise ValueError("Both archives must be outside Git")
    for buildings in (True,False):
        pack(base,buildings)
