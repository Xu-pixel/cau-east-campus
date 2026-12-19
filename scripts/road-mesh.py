"""Regenerate the road/footway topology from the metric centre lines. Python + Shapely 2.1."""
from pathlib import Path
from math import ceil,hypot
import json,sys,collections,struct,re
from shapely import LineString, Polygon,Point,box,union_all,make_valid,constrained_delaunay_triangles as triangulate
from shapely.ops import nearest_points
check=Path('artifacts/roads')
data=json.loads((check/'scan.json').read_text(encoding='utf8'))
G=data['layout'];ways=G['ways']
roads=[(LineString(x['points']),x['width']) for x in ways if x['kind']=='road']
paths=[(LineString(x['points']),x['width']) for x in ways if x['kind']=='walk']
def parts(s):
 if s.is_empty:return
 if s.geom_type=='Polygon':
  if s.area>1.e-6: yield s
 elif hasattr(s,'geoms'):
  for z in s.geoms:yield from parts(z)
def lines(s):
 if s.is_empty:return
 if s.geom_type in ('LineString','LinearRing'):
  if s.length>.0004:yield s
 elif hasattr(s,'geoms'):
  for z in s.geoms:yield from lines(z)
def band(seq,extra=0):
 return union_all([l.buffer(w/2+extra,quad_segs=4) for l,w in seq],grid_size=.0001)
A=band(roads)
# Remove thin cusps at T and Y junctions.
A=A.buffer(.73,quad_segs=3).buffer(-.73,quad_segs=3).simplify(.025)
B=A.buffer(1.59,quad_segs=4).simplify(.019)
street=band([(LineString(x['points']),x['width']) for x in ways if x['kind']=='street'])
pads=collections.Counter()
base=[]
for name,k,c,key,q in data['surfaces']:
 p=Polygon(list(zip(q[0::3],q[2::3])))
 if not p.is_valid:p=make_valid(p)
 if p.area<1.e-6:continue
 if p.intersects(A):
  a=p.intersection(A).area
  if a<=.0001:continue
  pads[(name,k,round(q[1],3))]+=1
  base.append((name,k,c,key,p,q[1]))
if 'inspect' in sys.argv:
 print(len(roads),len(paths),A.area,A.length,len(list(parts(A))))
 for k,n in pads.most_common(55):print(n,*k)
 print('apartment street',[(list(l.coords),w) for l,w in roads if l.distance(Point(70.65,-3))<8 or l.distance(Point(12.42,60.305))<8])
 inside=A.buffer(-.11);print('in road',[(round(x,2),round(z,2)) for x,z,*_ in data['plants'] if Point(x,z).within(inside)][:25])
 sys.exit(0)

# Keep the source face key for each old paving panel that is clipped. This is
# independent of mesh batch size and identical in the two exporters.
import shapely
shapely.prepare(A)
shapely.prepare(B)
out=collections.defaultdict(bytearray)
counts=collections.Counter()
removed=set()
def emit(t,c,k,vertices):
 if len(vertices)<3:return
 counts[t]+=1
 out[t].extend(struct.pack('<IBB',c,k,len(vertices)))
 for x,y,z in vertices:out[t].extend(struct.pack('<ihi',round(1e4*x),round(1e4*y),round(1e4*z)))
def surface(poly,t,c,k,h):
 if poly.is_empty:return
 for p in parts(poly):
  for tri in triangulate(p).geoms:
   if tri.area<.0000001:continue
   u,v,w=list(tri.exterior.coords)[:3]
   if (v[0]-u[0])*(w[1]-u[1])>(v[1]-u[1])*(w[0]-u[0]):v,w=w,v
   emit(t,c,k,[(x,h(x,z) if callable(h) else h,z) for x,z in (u,v,w)])
for name,k,c,key,q in data['surfaces']:
 if key in removed or q[1]<-.141 or name.startswith(('15 ','11 ','23 ','24 ','14 ')):continue
 if k in (0,1,42) and q[1]>.041:continue
 p=Polygon(list(zip(q[0::3],q[2::3])))
 if not p.is_valid:p=make_valid(p)
 if p.area<1.e-5 or not B.intersects(p):continue
 if B.intersection(p).area<.00002:continue
 removed.add(key)
 surface(p.difference(B),'原有铺装接边',c,k,q[1])
# Height here is relative to the triangular grade planes. The surface sampler
# used by the visitor is built directly from the final tessellation.
asphalt=-.121
top=.016
surface(A,'连续沥青车道',0x53595e,14,asphalt)
foot=band(paths)
surface(foot.difference(B),'步行小路',0xb1ada4,4,-.041)
def zebra(x,z,w,axis,span=3.1):
 return (box(x-w*.5,z-span*.5,x+w*.5,z+span*.5) if axis=='x' else box(x-span*.5,z-w*.5,x+span*.5,z+w*.5))
crossings=[
 (70.65,-3.02,6.2,'x'),(70.65,50.2,6.2,'x'),(70.65,-42.1,6.2,'x'),
 (78.21,60.21,9,'z'),(62.9,60.55,9,'z'),(-43.8,60.55,9,'z'),
 (-54.99,6.63,11,'x'),(-54.99,69.5,11,'x'),(-54.99,-138.82,11,'x'),
 (-54.99,129.7,11,'x'),(-54.99,243.52,11,'x'),(-54.99,316.3,11,'x'),
 (-66.31,-.32,7.25,'z'),(-213.25,-.32,7.25,'z'),(58.2,251.1,6,'z'),
 (-91.94,-276,10,'x'),(104.3,70.5,6,'x')]
# Street entrances remain open. Walkway tails and crossings cut the curbs.
Z=union_all([zebra(x,z,w+5,a,3.33) for x,z,w,a in crossings])
cut=union_all([foot.buffer(.18,quad_segs=2),Z,street])
feather=cut.buffer(.83,quad_segs=2)
kind=collections.Counter()
bandTop=A.buffer(.196,quad_segs=1,join_style='mitre',mitre_limit=1.5)
def rheight(x,z):
 p=Point(x,z)
 fac=max(0,min(1,cut.distance(p)/.83)) if not cut.contains(p) else 0
 flat=min(1,A.distance(p)/1.485)
 return (asphalt+.0035)+(top-asphalt-.0035)*(flat+(1-flat)*fac)
def sections(S,t,c,k):
 surface(S.difference(feather),t,c,k,top)
 surface(S.intersection(cut),t,c,k,rheight)
 surface(S.intersection(feather).difference(cut),t,c,k,rheight)
sections(bandTop.difference(A),'花岗岩缘石',0xbbb9ad,1)
sections(B.difference(bandTop),'人行道和下沉坡口',0xa3a09a,4)
for boundary,name in [(A,'车道路缘立面'),(B,'步道侧壁')]:
 for chunk in [boundary.boundary.difference(feather),boundary.boundary.intersection(cut),boundary.boundary.intersection(feather).difference(cut)]:
  for line in lines(chunk):
   coords=list(line.coords)
   for (x,z),(u,v) in zip(coords,coords[1:]):
    y0,y1=(rheight(x,z),rheight(u,v)) if boundary is A else (top,top)
    emit(name,0x928e80 if boundary is A else 0x797569,1,[(x,-.184,z),(u,-.184,v),(u,y1,v),(x,y0,z)])
# Thin edge strips are clipped as polygons, so neither strip crosses a junction.
W=box(-60,51.4,216,67.5).union(box(64,-147,77,57.5))
rim=A.buffer(-.304,quad_segs=2).difference(A.buffer(-.41,quad_segs=2)).intersection(W).difference(Z)
surface(rim,'车道边线',0xe5e0cc,0,asphalt+.004)
edge=A.buffer(.135,quad_segs=1).difference(A.buffer(.015,quad_segs=1)).intersection(W).difference(feather)
surface(edge,'黄色缘石',0xda9d43,0,top+.003)
# Same lane paint on straights and diagonals. Reserve a clear intersection box.
from shapely.ops import substring
for i,(l,w) in enumerate(roads):
 if w<6.18:continue
 others=union_all([s.buffer(d*.5+2.2,quad_segs=2) for j,(s,d) in enumerate(roads) if i!=j and s.distance(l)<d*.5+2.9])
 paint=[]
 for j in range(4,int(l.length-1),7):
  line=substring(l,j,j+2.91)
  if line.length>.4:paint.append(line.buffer(.079,cap_style='flat'))
 if paint:
  surface(union_all(paint).difference(others).difference(Z.buffer(.8)).intersection(A),'中心虚线',0xe3b268 if w>7.35 or abs(w-6.2)<.01 else 0xcfcbc0,0,asphalt+.0045)
for x,z,w,d in crossings:
 for j in range(-int(w*.5/.698)+1,int(w*.5/.698)):
  X,Y=x+(j*.698 if d=='x' else 0),z+(j*.698 if d=='z' else 0)
  surface(zebra(X,Y,.365,d,2.81).intersection(A),'行人过街带',0xe1e1d5,0,asphalt+.008)
# Retain the south bus layby outside the carriageway.
report=dict(roads=len(roads),paths=len(paths),segments=sum(len(l.coords)-1 for l,w in roads),islands=len(list(parts(A))),length=sum(l.length for l,w in roads),curbs=A.boundary.length,crossings=len(crossings),counts=counts,recut=len(removed),drop=round(top-asphalt,4))
check.joinpath('network.json').write_text(json.dumps(report,indent=2,ensure_ascii=False),encoding='utf8')
print(report)
# Write a candidate only. Compare changes before registering a new version.
version=sys.argv[1] if len(sys.argv)>1 else '1.0.0'
if not re.fullmatch(r'[0-9]+[.][0-9]+[.][0-9]+',version):
 raise ValueError('Expected a version like 1.1.0')
header=json.dumps([[k,len(v)] for k,v in out.items()],ensure_ascii=False,separators=(',',':')).encode()
candidate=check/('campus-road-mesh-v'+version+'.bin')
candidate.write_bytes(b'CAU1'+struct.pack('<I',len(header))+header+b''.join(out.values()))
(check/'roadCutouts.json').write_bytes((json.dumps(sorted(removed), indent=2)+'\n').encode())
print('Candidate', candidate, candidate.stat().st_size, 'bytes')
