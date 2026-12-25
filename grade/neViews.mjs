// Walking previews in survey metres. Only the eye height is relative
// to the walking surface. Each endpoint is also reachable in reverse.
import {riverPoint} from './northernYardPlan.mjs';
import {neGates} from './neBoundary.mjs';

const river=(s,r=0)=>riverPoint(s,r).slice(0,2);
// A few viewpoints sit between map destinations. Let walkers read about
// these spots without adding a new destination to either route planner.
const view=(name,[x,z],[u,v],h,fov,end,guide)=>[name,[x,1.67,z,u,h,v,fov],end,guide];
const gate=id=>neGates.find(g=>g.id===id);
const [readerX,readerZ]=gate('reader').center;
const [waterX,waterZ]=gate('water').center;
export const neViews=[
 view('水院西侧 · 教学区与家属区',[-167.58,-215.1],[waterX-5.29,waterZ],2.28,69,[waterX,-201.52],'水院西侧通道'),
 view('水院东侧 · 内闸分区牌',[readerX,-195.94],[readerX-.94,readerZ],2.11,67,[readerX,-208.38]),
 view('42 号楼 · 门廊和树池',[-49.19,-221.38],[-46.8,-234.63],4.23,67,[-46.8,-232.65]),
 view('北门 · 石柱旁的步行口',[-95.79,-277.85],gate('north').a,2.49,67,[-95.79,-290.7]),
 view('北区家属院 · 过街入口',[-91.94,-307.63],[-103.12,-318.28],2.94,71,[-105.81,-322.89],'北区家属院入口'),
 view('沿河路 · 高网与对岸灯檐',river(8.3,.2),[103.4,-158.5],10.38,71,river(24,.51),'沿河路'),
 view('公三北口 · 高低栏交接',river(105,.54),river(116,-5.91),2.14,65,river(121.23,1.17),'公三北口'),
 view('东门 · 临河转角',river(227.25,.91),[204.1,46.65],2.2,68,[216.81,57.7])
];
