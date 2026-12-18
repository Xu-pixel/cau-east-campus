"""Generate an offline building lookup and UTF-8 CSV from a validated assembly."""
from pathlib import Path
from html import escape
import csv
import hashlib
import json
import sys

import bpy
import numpy as np


def footprint(obj, key):
    # Project sizeable horizontal/sloping faces. Ignore lettering, railings and small trim.
    label = obj.get("模型分组","")
    if (not label or (key=="S01" and "连续沥青车道" not in label)
        or (key=="S02" and "滨河" not in label)
        or (key=="S08" and "跑道与草皮" not in label)):
        return ""
    mesh = obj.data
    vertices = np.empty((len(mesh.vertices),3),dtype="f")
    mesh.vertices.foreach_get("co",vertices.ravel())
    mat = np.asarray(obj.matrix_world)
    verts = vertices @ mat[:3,:3].T + mat[:3,3]
    verts[:,1] *= -1
    threshold = .04 if key.startswith(("G","S")) else .16 if key=="B04" else 1.4
    paths = []
    for poly in mesh.polygons:
        if abs(poly.normal.z)*poly.area < threshold:
            continue
        if key == "S02" and not mesh.materials[poly.material_index].name.startswith("13 "):
            continue
        pts = verts[poly.vertices[:],:]
        if key[0] not in "GS" and np.max(pts[:,2]) < 2:
            continue
        if poly.normal.z < 0:
            pts = pts[::-1]
        paths.append("M"+" ".join(f"{x:.1f},{y:.1f}" for x,y,_ in pts)+"Z")
    return "".join(paths)


def generate():
    master = Path(bpy.data.filepath)
    base = master.parent
    m = json.loads((base/"manifest.json").read_text(encoding="utf-8"))
    assert master.name == m["assembly"]["file"]
    rows = [dict(id="ALL",category="总装",name="东校区总装",root="两场景 · 相对链接",
                 faces=m["source"]["faces"],objects=sum(t["objects"] for t in m["parts"]),
                 **m["assembly"]),*m["parts"]]
    shapes = {}
    for row in rows:
        key = row["id"]
        file = base / row["file"]
        assert file.stat().st_size == row["bytes"]
        with file.open("rb") as fp:
            assert hashlib.file_digest(fp,"sha256").hexdigest() == row["sha256"]
        if key=="ALL" or not (key[0] in "ABDRG" or key in {"S01","S02","S08","S09","S10","S11"}):
            continue
        root = next(c for c in bpy.data.collections if c.name == row["root"])
        shape = "".join(footprint(o,key) for o in root.all_objects)
        if shape:
            shapes[key] = shape
        else:
            print("No footprint",key)
    with (base/"逐文件大小.csv").open("w",newline="",encoding="utf-8-sig") as stream:
        writer = csv.writer(stream)
        writer.writerow(["编号","名称","分类","相对路径","字节","KiB","MiB","网格对象数","面数","根集合或说明","SHA-256"])
        for r in rows:
            size = r["bytes"]
            writer.writerow([r["id"],r["name"],r["category"],r["file"],size,
                             f"{size/1024:.2f}",f"{size/1048576:.4f}",r["objects"],r["faces"],r["root"],r["sha256"]])
    paths = []
    for key in sorted(shapes,key=lambda k:("S02 S01 S08 S09 S10".split().index(k)
                                           if k in ("S02","S01","S08","S09","S10") else 9)):
        name = next(r["name"] for r in rows if r["id"]==key)
        paths.append(f'<path id="map-{key}" data-key="{key}" class="k{key[0]}" d="{shapes[key]}"><title>{escape(name)} · {key}</title></path>')
    data = json.dumps(rows,ensure_ascii=False,separators=(",",":")).replace("<",r"\u003c")
    html = TEMPLATE.replace("__PATHS__","".join(paths)).replace("__DATA__",data).replace("__VERSION__",escape(m["version"]))
    (base/"分栋索引.html").write_text(html,encoding="utf-8")
    print("CATALOG",len(rows),len(shapes))


TEMPLATE = r"""<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>东校区 · 白模分栋索引</title>
<style>
*{box-sizing:border-box}body{margin:0;font:14px/1.55 "Segoe UI","Microsoft YaHei",sans-serif;background:#f4f5f1;color:#1c332e;--line:#dce3de;--muted:#65776f;--green:#106151;--accent:#b85326}
main{max-width:1570px;margin:auto;padding:23px 3vw 26px}header,.bar,.actions,.row,.maphead,.legend{display:flex;align-items:center;gap:12px}
header,.bar,.maphead{justify-content:space-between}header{margin-bottom:19px}header small{font-size:12px;letter-spacing:.14em;color:var(--green);font-weight:700}
h1{font-size:clamp(22px,2vw,30px);margin:1px 0 0;line-height:1.4;letter-spacing:.02em}h1 em{font:13px monospace;color:var(--muted);margin-left:9px}
button,input,select,.action{font:inherit;min-height:36px;padding:7px 12px;border:1px solid #cbd6cf;background:white;color:inherit;border-radius:7px;outline-offset:2px}
button,select,.action{cursor:pointer}button:hover,.action:hover{border-color:var(--green);background:#edf5f1}a{color:var(--green);text-decoration:none}a:hover{text-decoration:underline}
.action.primary{background:var(--green);color:#fff;border-color:var(--green)}.action.primary:hover{background:#094d40}
.grid{display:grid;grid-template-columns:minmax(310px,37%) minmax(0,1fr);gap:19px}
aside,article{background:#fff;border:1px solid var(--line);border-radius:13px;overflow:hidden;min-width:0;display:flex;flex-direction:column}
aside{background:#eaf0ea}.maphead{padding:15px 19px 0;color:#36564c}.maphead small{font-size:12px;color:var(--muted)}
.map{position:relative;min-height:320px;flex:1;overflow:hidden}.map svg{position:absolute;width:100%;height:100%;inset:0}
svg path[data-key]{cursor:pointer;fill:#708b7e;stroke:#557164;stroke-width:1.2;stroke-linejoin:round}
svg path.kR{fill:#a6b4a4;stroke:#829885}svg path.kA{fill:#478173;stroke:#35665b}svg path.kD{fill:#bb9066;stroke:#8f704e}
svg path.kG{fill:#614a39;stroke:#694b3f;stroke-width:6}svg path.kS{fill:#acc8b5;stroke:#96b29d;stroke-width:1}
#map-S02{fill:#93bdc9;stroke:#93bdc9}#map-S01{fill:#fff;stroke:#fff;stroke-width:1.6}
svg path[data-key].selected,svg path[data-key]:hover{fill:#e9783f!important;stroke:#b54b1a!important;stroke-width:3}
svg text{pointer-events:none;fill:#3e5c52;font-weight:600;font-size:23px;paint-order:stroke;stroke:#eaf0ea;stroke-width:5}
.legend{font-size:12px;padding:5px 18px 11px;color:#496356;flex-wrap:wrap;gap:6px 16px}
.legend i{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:5px}
.detail{background:#fff;padding:13px 18px 16px;border-top:1px solid var(--line)}
.detail strong{font-size:17px}.detail b{font-weight:500;color:var(--green);margin-left:auto}
.detail code{font:12px/1.55 Consolas,"Microsoft YaHei",monospace;overflow-wrap:anywhere;display:block;color:#52635c;margin:6px 0 10px}
.detail small{font-size:12px;color:var(--muted)}.detail button{font-size:12px;min-height:30px;padding:4px 9px}
.bar{padding:15px;gap:9px}.bar input{flex:1;min-width:10px;padding-left:12px}.bar select{max-width:38%}
.stats{border-top:1px solid #e7ece8;background:#f7f9f7;color:var(--muted);padding:9px 18px;font-size:13px;display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap}
.stats b{color:#224e43;font-weight:600}
.scroller{overflow:auto;flex:1;border-top:1px solid var(--line);scrollbar-color:#bdcfc7 white}
table{border-spacing:0;text-align:left;width:100%;white-space:nowrap;font-variant-numeric:tabular-nums}
thead{position:sticky;top:0;background:white;z-index:1}
td,th{border-bottom:1px solid #e6ebe7;padding:11px 10px}th{font-size:12px;color:#52675d}
th:first-child,td:first-child{padding-left:17px}td:first-child{font:13px Consolas,monospace;color:#65796e}
td:nth-child(n+4),th:nth-child(n+4){text-align:right}th:last-child,td:last-child{padding-right:18px}
td:nth-child(3),td:last-child{color:var(--muted);font-size:13px}td:nth-child(4){font-weight:600}
td button,th button{padding:0;min-height:0;border:0;color:inherit;background:none;font-size:inherit}
td button:hover,th button:hover{background:transparent;text-decoration:underline}
tbody tr{cursor:pointer}tbody tr:hover{background:#f3f8f4}tr.selected{background:#e4f3ec!important}tr.selected td:first-child{box-shadow:inset 3px 0 #167963;color:#145d4d}
#empty{padding:30px 18px;text-align:center;color:var(--muted)}
footer{font-size:13px;color:#617168;margin:15px 2px 0}footer a{font-weight:600;margin-right:10px}
@media(min-width:891px){.grid{height:calc(100dvh - 183px);min-height:565px;max-height:1040px}}
@media(max-width:1120px){.extra{display:none}.actions{gap:7px}.bar{flex-wrap:wrap}}
@media(max-width:890px){header{align-items:flex-start;flex-wrap:wrap}.grid{display:flex;flex-direction:column}.map{min-height:350px}article{height:530px}.bar input{flex:1 0 100%}.bar select{max-width:55%}.actions{flex-wrap:wrap}main{padding:15px}.bar{padding:12px}td,th{padding:10px 6px}}
@media(max-width:600px){.category,.faces{display:none}.maphead small{font-size:11px}.legend{gap:6px 11px}.detail{padding:12px}.stats{font-size:12px}.action{font-size:13px}.row{flex-wrap:wrap;gap:6px}td:nth-child(2){white-space:normal}.bar input{font-size:16px}}
</style>
<main><header><div><small>中国农业大学  /  东校区</small><h1>白模分栋索引<em>v__VERSION__</em></h1></div>
<div class="actions"><a class="action" href="逐文件大小.csv" download>导出大小表 CSV</a><a class="action primary" href="使用说明.md">协作说明 ↗</a></div></header>
<div class="grid"><aside>
<div class="maphead"><strong>校园总图</strong><small>点选建筑定位文件</small></div>
<div class="map"><svg viewBox="-552 -770 950 1240" aria-label="分栋位置示意图，北向上" role="img">
<g>__PATHS__</g>
<g transform="translate(270 -640)"><text text-anchor="middle" y="-15">N</text><path d="M0 0L-12 49L0 40L12 49Z" fill="#355f50"/></g>
<g transform="translate(-500 -640)" style="pointer-events:none"><text y="-14">100 m</text><path stroke="#355f50" stroke-width="4" d="M0 -9V0H100V-9"/></g>
<text x="-250" y="-405">北区</text><text x="223" y="-170">小月河</text><text x="-395" y="68">家属区</text>
<text x="152" y="173" text-anchor="middle" style="font-size:19px">东操场</text></svg></div>
<div class="legend"><span><i style="background:#478173"></i>教学科研</span><span><i style="background:#708b7e"></i>公共建筑</span><span><i style="background:#bb9066"></i>学生公寓</span><span><i style="background:#a6b4a4"></i>家属区</span></div>
<section class="detail"><div class="row"><strong id="detailName"></strong><b id="size"></b></div><code id="file"></code>
<div class="row"><a id="take" download>取用此文件 ↓</a><button id="copy">复制相对路径</button><small id="info"></small></div></section></aside>
<article>
<div class="bar"><input id="q" type="search" placeholder="查找建筑、编号或文件名" aria-label="查找文件"><select id="kind" aria-label="分类"><option value="">全部分类</option><option value="buildings">仅校内建筑</option></select><button id="reset">重置</button></div>
<div class="stats"><span id="count" aria-live="polite"></span><span>1 MiB = 1,024 KiB</span></div>
<div class="scroller"><table><thead><tr><th><button data-sort="id">编号</button></th><th>文件</th><th class="category">分类</th><th><button data-sort="bytes">大小</button></th><th class="extra">字节</th><th class="faces"><button data-sort="faces">面数</button></th></tr></thead><tbody></tbody></table>
<div id="empty" hidden>没有匹配的文件，试试其他关键词。</div></div>
</article></div>
<footer><a href="manifest.json">校验清单 ↗</a>列表包含总装和全部子文件。总图由白模投影生成，局部简化。单栋可独立编辑，打开总装需要保留完整目录。</footer>
</main>
<script>
const artifacts = __DATA__, byId = new Map(artifacts.map(r=>[r.id,r]));
const $=s=>document.querySelector(s), query=$('#q'), type=$('#kind'),body=$('tbody');
const size=b=>b>=1048576?(b/1048576).toFixed(2)+' MiB':(b/1024).toFixed(1)+' KiB';
const num=n=>n.toLocaleString('en-US');
const buildings=r=>r.id!=='ALL' && 'ABDR'.includes(r.id[0]);
let selected='A01',sort='id',dir=1;
for (const t of new Set(artifacts.map(r=>r.category)))type.add(new Option(t+'  '+artifacts.filter(r=>r.category===t).length,t));
function select(key,scroll=false){
  document.querySelectorAll('.selected').forEach(e=>e.classList.remove('selected'));
  selected=key;
  const row=byId.get(key),tr=$('#row-'+key);
  $('#take').hidden=!row||key==='ALL';
  if(row){$('#take').href=row.file;$('#take').download=row.file.split('/').pop()}
  if(!row){$('#detailName').textContent='未选中文件';for(const id of ['size','file','info'])$('#'+id).textContent='';$('#copy').disabled=true;return}
  $('#copy').disabled=false;$('#copy').textContent='复制相对路径';
  $('#detailName').textContent=row.id+'  '+row.name;$('#size').textContent=num(row.bytes)+' 字节';
  $('#file').textContent=row.file;
  $('#info').textContent=key==='ALL'?'须保留全部相对链接':num(row.objects)+' 个网格 · '+num(row.faces)+' 个面'+(row.hidden?' · 总装中默认隐藏':'');
  $('#map-'+key)?.classList.add('selected');tr?.classList.add('selected');
  if(scroll&&tr){const s=$('.scroller');s.scrollTop+=tr.getBoundingClientRect().top-s.getBoundingClientRect().top-s.clientHeight/2+26}
}
function render(){
  const term=query.value.trim().toLowerCase();
  const found=artifacts.filter(r=>(!type.value||(type.value==='buildings'?buildings(r):type.value===r.category))&&[r.name,r.id,r.file,r.category].join(' ').toLowerCase().includes(term));
  found.sort((a,b)=>dir*(sort==='id'?(a.id==='ALL'?-1:b.id==='ALL'?1:a.id.localeCompare(b.id)):a[sort]-b[sort]));
  body.replaceChildren();$('#empty').hidden=found.length>0;
  for(const r of found){
    const tr=body.insertRow();tr.id='row-'+r.id;tr.title=r.file;
    const cells=[r.id,r.name,r.category,size(r.bytes),num(r.bytes),num(r.faces)];
    cells.forEach((value,i)=>{
      const c=tr.insertCell();c.className=['','','category','','extra','faces'][i];
      if(i!==1)c.textContent=value;
      else {const b=document.createElement('button');b.textContent=value;c.append(b)}
    });
    tr.onclick=()=>select(r.id);
  }
  document.querySelectorAll('[data-sort]').forEach(b=>{
    b.textContent=({id:'编号',bytes:'大小',faces:'面数'})[b.dataset.sort]+(b.dataset.sort===sort?dir===1?' ↑':' ↓':' ↕');
    b.parentNode.setAttribute('aria-sort',b.dataset.sort===sort?(dir===1?'ascending':'descending'):'none')
  });
  $('#count').textContent=found.length+' 个文件  /  '+size(found.reduce((n,r)=>n+r.bytes,0))+'  ·  含 '+found.filter(buildings).length+' 个校内建筑文件';
  $('.scroller').scrollTop=0;select(found.some(r=>r.id===selected)?selected:found[0]?.id);
}
query.oninput=type.onchange=render;
$('#reset').onclick=()=>{query.value=type.value='';sort='id';dir=1;selected='A01';render()};
document.querySelectorAll('[data-sort]').forEach(b=>b.onclick=()=>{const key=b.dataset.sort;dir=sort===key?-dir:key==='id'?1:-1;sort=key;render()});
document.querySelectorAll('[data-key]').forEach(p=>p.onclick=()=>{
  const key=p.dataset.key;
  if(!$('#row-'+key)){type.value=query.value='';render()}
  select(key,true)
});
$('#copy').onclick=async()=>{
  try {await navigator.clipboard.writeText(byId.get(selected).file);$('#copy').textContent='已复制'}
  catch{const r=document.createRange();r.selectNodeContents($('#file'));getSelection().removeAllRanges();getSelection().addRange(r);$('#copy').textContent='请手动复制'}
};
render();
</script></html>"""

if __name__=="__main__":
    generate()
