import {campus,roleNames,spawnNames} from './campus.mjs';
const dormExists=name=>campus.dorms.some(([id])=>id===name);
const suggestedDorm=gender=>campus.dorms.find(([,label])=>
 label===(gender==='female'?'女生公寓':'男生公寓'))?.[0]??campus.dorms[0][0];
export const choose=(role,spawn,dorm,meal,gender='male')=>{
 if(!Object.hasOwn(roleNames,role))return null;
 const slots=spawnNames(role);
 return {
  role,gender:gender==='female'?'female':'male',spawn:slots.includes(spawn)?spawn:slots[0],
  dorm:dormExists(dorm)?dorm:suggestedDorm(gender),
  meal:campus.meals.includes(meal)?meal:null
 }
};
// A page-local avatar preference. Only an explicit dorm choice overrides suggestions.
export function characterPreferences(){
 let gender='male',dorm;
 return {
  get gender(){return gender},
  choose(role){return choose(role,undefined,dorm,null,gender)},
  setGender(plan,value){
   if(value!=='male'&&value!=='female')return;
   plan.gender=gender=value;
   if(plan.role==='fresh'&&!dorm)plan.dorm=suggestedDorm(gender)
  },
  setDorm(plan,name){
   if(plan.role==='fresh'&&dormExists(name))plan.dorm=dorm=name
  }
 }
}
export function welcomeRoute(plan){
 if(plan?.role!=='fresh')return [];
 return [
  {tag:'报到',target:campus.checkIn,all:[campus.checkIn],radius:3.25},
  {tag:'入住',target:plan.dorm,all:[plan.dorm],radius:2.35},
  {tag:'吃饭',target:plan.meal,all:plan.meal?[plan.meal]:campus.meals,radius:1.85}
 ]
}
export function createJournal(plan,pins){
 const tasks=welcomeRoute(plan),landmarks=new Map(pins.map(pin=>[pin[0],pin.slice(3,5)]));
 const done=[];
 let picked=plan.meal;
 const choices=()=>tasks[done.length]?.all??[];
 const distance=(at,n)=>{const [x,z]=landmarks.get(n);return Math.hypot(at[0]-x,at[1]-z)};
 const nearer=at=>choices().reduce((prev,next)=>!prev||distance(at,next)<distance(at,prev)?next:prev,null);
 return {
  plan,done,tasks,
  get step(){return done.length},
  get finished(){return tasks.length>0&&done.length===tasks.length},
  get current(){return tasks[done.length]},
  target(at){
   if(!this.current)return null;
   if(done.length===2&&!picked)picked=nearer(at);
   return this.current.target||picked
  },
  changeMeal(name){
   if(!campus.meals.includes(name)||this.finished)return false;
   picked=name;plan.meal=name;
   tasks[2].target=name;tasks[2].all=[name];return true
  },
  arrive(at){
   if(!this.current||at.deck)return null;
   const target=nearer(at);
   if(!target||distance(at,target)>this.current.radius)return null;
   done.push(target);return target
  }
 }
}
