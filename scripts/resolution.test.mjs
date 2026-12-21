import {test,expect} from 'bun:test';
import {resolutionPlan} from '../seasons/resolution.mjs';

test('high and film keep device pixels for every frame on Retina',()=>{
 for(const quality of ['auto','fine']){
  const plan=resolutionPlan(1470,730,2,quality,8192);
  expect(plan.output).toEqual({width:2940,height:1460});
  expect(resolutionPlan(1470,786,2,quality,8192).output).toEqual({width:2940,height:1572})
 }
});

test('the standard preset retains its fixed pixel budget',()=>{
 expect(resolutionPlan(1470,786,2,'smooth',8192).output).toEqual({width:1547,height:827});
 for(const quality of ['smooth','auto','fine']){
  expect(resolutionPlan(1280,720,1,quality,8192).output).toEqual({width:1280,height:720})
 }
});

test('only bloom and reflections use the smaller effect buffers',()=>{
 const high=resolutionPlan(1470,730,2,'auto',8192);
 const film=resolutionPlan(1470,730,2,'fine',8192);
 expect(high.effects).toEqual({width:1966,height:976});
 expect(film.effects.width).toBeGreaterThan(high.effects.width);
 expect(film.effects.width).toBeLessThan(film.output.width);
 expect(high.output).toEqual(film.output)
});

test('respect DPR, aspect, texture limits and the scene pixel budget across resizes',()=>{
 const wide=resolutionPlan(2560,1440,2,'fine',8192);
 expect(wide.output.width*wide.output.height).toBeLessThan(5_253_000);
 expect(wide.output.width/wide.output.height).toBeCloseTo(16/9,2);
 const portrait=resolutionPlan(900,1600,3,'auto',2048);
 expect(portrait.output).toEqual({width:1152,height:2048});
 expect(resolutionPlan(0,0,2,'auto',8192).output).toEqual({width:4,height:4})
});
