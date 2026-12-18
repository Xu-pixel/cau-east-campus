"""Blender 5.3 background tool. Run with the original .blend open, then -- TARGET."""
from collections import defaultdict, Counter
from pathlib import Path
import argparse
import hashlib
import json
import sys
from tempfile import TemporaryDirectory

import bpy
import numpy as np
from mathutils import Vector

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from parts import ANCHORS, FOLDERS, MIXED, NAMES, owner

VERSION = "1.0.0"
MASTER = f"东校区总装-v{VERSION}.blend"


def require(test, message):
    if not test:
        raise RuntimeError(str(message))


def digest(path):
    with path.open("rb") as source:
        return hashlib.file_digest(source,"sha256").hexdigest()


def overview(objects):
    corners = np.array([o.matrix_world @ Vector(v) for o in objects for v in o.bound_box])
    return [corners.min(axis=0).tolist(), corners.max(axis=0).tolist()]


def signature(objects):
    # Include face order, vertex positions, winding, shading, materials and world transforms.
    counts = Counter()
    sha = hashlib.sha256()
    for obj in sorted(objects,key=lambda o:o.name):
        m = obj.data
        require(obj.type == "MESH" and not obj.modifiers and not obj.parent, obj.name)
        counts.update(objects=1, vertices=len(m.vertices), faces=len(m.polygons), edges=len(m.edges))
        meta = [obj.name, obj.get("模型分组"), obj.get("标识文字"), list(obj.location),
                list(obj.rotation_euler),list(obj.scale), obj.hide_render, obj.hide_viewport,
                [(mat.name,list(mat.diffuse_color),mat.roughness) for mat in m.materials]]
        sha.update(json.dumps(meta,sort_keys=True).encode())
        for seq, prop, size, dtype in [
            (m.vertices,"co",3,np.float32), (m.edges,"vertices",2,np.int32),
            (m.loops,"vertex_index",1,np.int32),(m.polygons,"loop_start",1,np.int32),
            (m.polygons,"material_index",1,np.int32),(m.polygons,"use_smooth",1,np.bool_)
        ]:
            buf = np.empty(len(seq)*size,dtype=dtype)
            seq.foreach_get(prop,buf)
            sha.update(buf)
    return {**counts, "geometry":sha.hexdigest()}


def cut(obj):
    """Route disconnected shells without bisecting faces or losing a shared vertex."""
    mesh = obj.data
    fn = MIXED[obj["模型分组"]]
    require(not mesh.uv_layers and not mesh.shape_keys and not obj.parent, obj.name)
    require(all(a.name.startswith(".") or a.name in ("position","material_index","sharp_face")
                for a in mesh.attributes), obj.name)
    require(obj.matrix_world.to_3x3().is_identity, obj.name)
    coords = np.array([v.co for v in mesh.vertices])
    world = coords + np.array(obj.location)
    groups = defaultdict(list)
    for face in mesh.polygons:
        mat = mesh.materials[face.material_index].name
        owners = {fn(*world[i,:2],mat) for i in face.vertices}
        require(len(owners)==1,(obj.name,face.index,owners))
        groups[owners.pop()].append(face)
    used = set()
    for key, faces in groups.items():
        indices = sorted({i for f in faces for i in f.vertices})
        require(used.isdisjoint(indices),f"Shared vertex in {obj.name}")
        used.update(indices)
        lut = {v:i for i,v in enumerate(indices)}
        source = world[indices]
        center = ((source.min(0)+source.max(0))/2).astype("f")
        local = (source-center).astype("f")
        require(np.max(np.abs(local.astype(float)+center-source)) < 0.0001, obj.name)
        name = key + " · " + NAMES[key] + " · " + obj["模型分组"].split("/")[-1]
        data = bpy.data.meshes.new(name)
        data.from_pydata(local.tolist(), [], [[lut[v] for v in f.vertices] for f in faces])
        for mat in mesh.materials:
            data.materials.append(mat)
        for f,orig in zip(data.polygons, faces, strict=True):
            f.material_index = orig.material_index
            f.use_smooth = orig.use_smooth
            require(tuple(indices[v] for v in f.vertices)==tuple(orig.vertices), obj.name)
        data.update()
        require(not data.validate(),name)
        piece = bpy.data.objects.new(name,data)
        piece.location = center
        piece["模型分组"] = obj["模型分组"]
        piece["原对象"] = obj.name
        yield key, piece
    require(len(used)==len(mesh.vertices),obj.name)


def collect(scene):
    parts = defaultdict(list)
    anchor_counts = Counter()
    sources = {}
    seen = set()
    for obj in list(scene.objects):
        if obj.type != "MESH":
            continue
        label = obj.get("模型分组","")
        require(len(obj.users_collection)==1,obj.name)
        group = obj.users_collection[0]
        if label in MIXED:
            routed = list(cut(obj))
            seen.add(label)
        else:
            routed = [(owner(obj), obj)]
        if label.startswith("25 校园/单栋@"):
            anchor_counts[routed[0][0]] += 1
        require(sum(len(o.data.polygons) for _,o in routed)==len(obj.data.polygons),obj.name)
        sources[obj.name] = {}
        for key,piece in routed:
            parts[key].append((piece,group))
            sources[obj.name][key] = len(piece.data.polygons)
    require(seen==set(MIXED),seen)
    require(set(parts)==set(NAMES),set(parts)^set(NAMES))
    expected = {k:(4 if k.startswith("R") and int(k[1:])>=31 else len(v)) for k,v in ANCHORS.items()}
    require(expected==anchor_counts,"Missing mass or duplicate match")
    return parts, sources


def stage(scene, temp):
    parts, sources = collect(scene)
    rows = []
    for key in sorted(parts):
        name = NAMES[key]
        folder = FOLDERS[key[0]]
        title = f"{key} {name}"
        root = bpy.data.collections.new(title)
        root["分栋编号"] = key
        root["版本"] = VERSION
        children = {}
        states = set()
        for piece,original in parts[key]:
            if original not in children:
                # Keep the source subdivisions for the facade/detail artists.
                sub = bpy.data.collections.new(f"{key} · {original.name}")
                root.children.link(sub)
                children[original] = sub
                states.add((original.hide_render,original.hide_viewport))
            children[original].objects.link(piece)
        require(len(states)==1,(key,states))
        render, viewport = states.pop()
        require(render==viewport,key)
        # New components must be in a scene during depsgraph evaluation.
        scene.collection.children.link(root)
        bpy.context.view_layer.update()
        objects = list(root.all_objects)
        row = dict(id=key,name=name,category=folder,root=title,hidden=render,
                   file=f"{folder}/{key}-{name}-v{VERSION}.blend",
                   bounds=overview(objects),**signature(objects))
        rows.append(row)
        stage_scene = bpy.data.scenes.new(title)
        stage_scene.collection.children.link(root)
        bpy.data.libraries.write(str(temp/(key+".blend")),{stage_scene},compress=False)
        bpy.data.scenes.remove(stage_scene)
        scene.collection.children.unlink(root)
    return rows,sources


def view(scene,row):
    lo, hi = (Vector(p) for p in row["bounds"])
    center = (hi+lo)*.5
    distance = max(7,(hi-lo).length*1.42)
    scene.cursor.location = (center.x,center.y,max(0,lo.z))
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.length_unit = "METERS"
    scene.unit_settings.scale_length = 1
    scene.render.engine = "BLENDER_WORKBENCH"
    scene.name = row["root"]
    scene["坐标"] = "1 米一单位，X 向东，Y 向北，Z 向上。沿用全校坐标。"
    scene["编辑"] = "请在同名根集合内修改或新增对象，保持根集合名称不变。"
    scene.render.filepath = "//" + row["id"] + ".png"
    angle = {"A02":(1,-.52,.53),"A03":(.76,-.8,.46),"A04":(.6,-1,.48),
             "D03":(-.84,-1,.58),"B01":(-1,-.53,.52),"B02":(-1,.58,.58),
             "A01":(.44,-1,.47)}.get(row["id"],(.53,-1,.72))
    if row["id"].startswith(("V","S","X")):
        angle = (.2,-.64,1.2)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type != "VIEW_3D":
                continue
            space = area.spaces.active
            space.clip_start, space.clip_end = .04, max(distance*3, 2100)
            space.lens = 46
            space.overlay.show_overlays = True
            space.overlay.show_floor = False
            space.overlay.show_axis_x = space.overlay.show_axis_y = False
            space.overlay.show_cursor = False
            if screen.name in ("Layout","Modeling"):
                space.shading.type = "SOLID"
                for sh in (space.shading, scene.display.shading):
                    sh.light = "STUDIO"
                    sh.studio_light = "paint.sl"
                    sh.color_type = "MATERIAL"
                    sh.show_shadows = sh.show_cavity = True
                    sh.shadow_intensity = .32
                    sh.cavity_type = "BOTH"
                    sh.show_object_outline = False
            region = space.region_3d
            if region:
                region.view_location = center
                region.view_distance = distance
                region.view_rotation = (-Vector(angle)).to_track_quat("-Z","Y")
                region.view_perspective = "PERSP"


def load_collection(file, title, link):
    with bpy.data.libraries.load(str(file),link=link,relative=False) as (src, dst):
        require(title in src.collections, (title, file))
        dst.collections = [title]
    return dst.collections[0]


def save(file,copy=False):
    require(not file.exists(), file)
    file.parent.mkdir(parents=True,exist_ok=True)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.context.preferences.filepaths.use_file_compression = True
    result = bpy.ops.wm.save_as_mainfile(filepath=str(file),check_existing=False,
                                         compress=True,copy=copy,relative_remap=False)
    require("FINISHED" in result, result)


def write_editable(rows,temp,target):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    # Opening a scratch scene avoids the source-path metadata produced by Append.
    for row in rows:
        file = target / row["file"]
        bpy.ops.wm.open_mainfile(filepath=str(temp/(row["id"]+".blend")),load_ui=False,use_scripts=False)
        scene = bpy.context.scene
        layer = bpy.context.view_layer
        layer.active_layer_collection = layer.layer_collection.children[row["root"]]
        view(scene,row)
        layer.update()
        require(not bpy.data.libraries and len(bpy.data.objects)==row["objects"],row["id"])
        save(file,copy=True)
        row["bytes"] = file.stat().st_size
        row["sha256"] = digest(file)


def open_file(path):
    bpy.ops.wm.open_mainfile(filepath=str(path),load_ui=True,use_scripts=False)
    bpy.context.view_layer.update()


def rigs():
    return {sc.name:dict(
        active=sc.camera.name, fps=sc.render.fps, frames=[sc.frame_start,sc.frame_end],
        objects=sorted(o.name for o in sc.objects if o.type!="MESH"),
        cuts=sorted([[m.frame,m.camera.name] for m in sc.timeline_markers if m.camera])
    ) for sc in bpy.data.scenes}


def assemble(source, target, rows):
    open_file(source)
    # Retain both original scenes, the camera animation, the world and lighting.
    for scene in bpy.data.scenes:
        for col in list(scene.collection.children):
            if any(o.type=="MESH" for o in col.all_objects):
                require(all(o.type=="MESH" for o in col.all_objects),col.name)
                scene.collection.children.unlink(col)
    bpy.data.orphans_purge(do_recursive=True)
    require(not bpy.data.meshes and not bpy.data.libraries,"Unexpected local mesh")
    headers = {}
    for row in rows:
        root = load_collection(target/row["file"],row["root"],True)
        label = row["category"]
        if row["hidden"]:
            label = "常季替换层"
        elif row["id"].startswith(("V2","V04","V05","V06")):
            label = "冬季层"
        if label not in headers:
            header = bpy.data.collections.new(label)
            header.hide_viewport = row["hidden"]
            header.hide_render = row["hidden"]
            headers[label] = header
            for scene in bpy.data.scenes:
                scene.collection.children.link(header)
        headers[label].children.link(root)
        root.library.filepath = "//"+row["file"]
    for scene in bpy.data.scenes:
        scene["分栋"] = f"v{VERSION}。在各分栋文件的同名根集合内编辑。重开总装刷新链接。"
    bpy.context.view_layer.update()
    save(target/MASTER)


def verify_parts(target,rows):
    for row in rows:
        path = target / row["file"]
        require(path.stat().st_size==row["bytes"] and digest(path)==row["sha256"],str(path))
        open_file(path)
        scene = bpy.context.scene
        title = row["root"]
        require(len(bpy.data.scenes)==1 and len(scene.collection.children)==1,title)
        require(not bpy.data.libraries and not bpy.utils.blend_paths(absolute=True),title)
        require(bpy.context.view_layer.active_layer_collection.name==title,title)
        root = scene.collection.children[title]
        require(len(root.all_objects)==len(scene.objects)==len(bpy.data.objects),title)
        require(not root.hide_viewport and all(o.data.library is None and o.library is None for o in scene.objects),title)
        require(scene.unit_settings.scale_length==1 and scene.unit_settings.system=="METRIC",title)
        require(signature(scene.objects)["geometry"]==row["geometry"],f"Changed mesh in {title}")
        require(np.allclose(overview(scene.objects),row["bounds"],atol=.0001,rtol=0),title)
        center = np.array(row["bounds"]).mean(axis=0)
        views = [a.spaces.active.region_3d for a in bpy.context.screen.areas if a.type=="VIEW_3D"]
        require(views and np.linalg.norm(np.array(views[0].view_location)-center)<.001,title)


def verify(target, manifest):
    rows = manifest["parts"]
    verify_parts(target,rows)
    master = target / manifest["assembly"]["file"]
    require(digest(master)==manifest["assembly"]["sha256"],str(master))
    open_file(master)
    require(rigs()==manifest["rigs"],"Original scene or camera markers changed")
    libs = {lib.filepath.replace(chr(92),"/"):lib for lib in bpy.data.libraries}
    require(len(libs)==len(rows)==len(bpy.data.libraries),list(libs))
    require(not any(o.library is None for o in bpy.data.objects if o.type=="MESH"),"Local geometry in master")
    expected = set()
    for row in rows:
        lib = libs["//"+row["file"]]
        require(Path(bpy.path.abspath(lib.filepath)).resolve()==(target/row["file"]).resolve(),lib.filepath)
        root = bpy.data.collections[row["root"],lib.filepath]
        require(root.library==lib and not root.is_missing and not any(o.is_missing for o in root.all_objects),row["id"])
        require(signature(root.all_objects)["geometry"]==row["geometry"],row["id"])
        require(not expected.intersection(root.all_objects),row["root"])
        expected.update(root.all_objects)
        for scene in bpy.data.scenes:
            parents = [p for p in scene.collection.children if root in p.children[:]]
            require(len(parents)==1 and parents[0].hide_render==parents[0].hide_viewport==row["hidden"],row["root"])
    for scene in bpy.data.scenes:
        require({o for o in scene.objects if o.type=="MESH"}==expected,scene.name)
    summary = manifest["source"]
    for key, getter in [("vertices",lambda o:len(o.data.vertices)),("edges",lambda o:len(o.data.edges)),
                        ("faces",lambda o:len(o.data.polygons))]:
        require(sum(map(getter,expected))==summary[key],key)
    print(f"PASS {len(libs)} relative links · {len(expected)} meshes · {summary['faces']} faces · {len(bpy.data.scenes)} scenes")


def split(source,target):
    require(source.is_file() and source.suffix.lower()==".blend","Open the white model first")
    require(not bpy.data.libraries and len(bpy.data.scenes)==2,"Use the original self-contained model")
    scene = bpy.context.scene
    meshes = [o for o in scene.objects if o.type=="MESH"]
    original = dict(source=dict(file=source.name,bytes=source.stat().st_size,sha256=digest(source),
                                 **signature(meshes)),rigs=rigs(),version=VERSION)
    require(not target.exists(),f"Choose a new version directory. {target} already exists.")
    target.parent.mkdir(exist_ok=True,parents=True)
    with TemporaryDirectory(prefix="white-build-",dir=target.parent) as scratch:
        temp = Path(scratch)
        package = temp/"blends"
        package.mkdir()
        rows,sources = stage(scene,temp)
        for k in ("vertices","edges","faces"):
            require(sum(r[k] for r in rows)==original["source"][k],k)
        print(f"{len(meshes)} original objects routed into {len(rows)} parts",flush=True)
        write_editable(rows,temp,package)
        assemble(source,package,rows)
        assembly = dict(file=MASTER,bytes=(package/MASTER).stat().st_size,sha256=digest(package/MASTER))
        result = dict(**original,assembly=assembly,parts=rows,ownership=sources)
        require(digest(source)==original["source"]["sha256"],"Source changed during export")
        (package/"manifest.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
        # Move the folder before testing to catch any hidden dependency on staging.
        moved = temp/"relocated"/"白模"
        moved.parent.mkdir()
        package.rename(moved)
        verify(moved,result)
        moved.rename(target)
        print("Published",target,flush=True)


if __name__=="__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("target",type=Path)
    parser.add_argument("--verify",action="store_true",help="Check an unedited, unpacked release")
    args = parser.parse_args(sys.argv[sys.argv.index("--")+1:])
    target = args.target.resolve()
    if args.verify:
        verify(target,json.loads((target/"manifest.json").read_text(encoding="utf-8")))
    else:
        require(not any((p/".git").exists() for p in [target,*target.parents]),"Choose a destination outside Git")
        split(Path(bpy.data.filepath).resolve(),target)
