import campus from './campus-manifest.json' with {type:'json'};
export {campus};
export const placeByName=new Map(campus.places.map(p=>[p[0],p]));
export function tripsFor(groups){
 return campus.entries.filter(([, ,group])=>Object.hasOwn(groups,group)).map(([key,label,group,n,...sky])=>[key,label,[groups[group]+n,...sky]])
}
export function startsFor(groups){
 return tripsFor(groups).map(([key,,settings])=>[key,settings])
}
export const roleNames={fresh:'我是新生',student:'我是老生',alum:'我是校友'};
export const spawnNames=role=>[...new Set([...(role==='alum'?campus.alumni:[]),...campus.gates,...(role==='fresh'?[]:campus.dorms.map(x=>x[0]))])];
export const dormLabel=name=>{
 const [,label,note]=campus.dorms.find(([s])=>s===name)||[];
 return label?label+' · '+note:name
};
export const localName=name=>name===campus.checkIn?'中心体育馆':name;
