// Package the same-camera PNG pairs into a standalone comparison page.
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';

const {title,folder,output,split,suffixes,scenes}=process.argv[2]==='--autumn'?{
 title:'金秋漫游',folder:'autumn',output:'artifacts/金秋同机位对照.html',split:57,suffixes:['-old','-new'],
 scenes:{
   north:['北馆侧梯','66　秋季　06:28','放大看红色挂旗下方的墙面，横向板缝还在，环形暗纹已消失。',51.8,50.1],
   avenue:['工院南路','42　秋季　13:55','落叶树呈金黄色，常绿树保留深绿色。',34.5,21.5],
   library:['图书馆','16　秋季　14:15','阳光穿过树冠，枝叶的阴影里仍能看清深浅不同的金色。',29.4,26.5],
   planting:['春季树池','42　春季　13:52','左侧第一个树池保留低矮绿篱，粉花树和树干护箍都已移除。',38.6,23.5]
 }
}:{
 title:'使用痕迹',folder:'proof',output:'artifacts/同机位对照.html',split:44,suffixes:['0','100'],
 scenes:{
   seat:['图书馆西','26　冬季　14:35','长椅坐面沿木纹褪色，靠近地面的混凝土留有细小磨痕。'],
   road:['公寓前路','55　秋季　15:14','车轮常经过的地方有轻微磨损，路沿漆面有局部缺口。'],
   lawn:['水渠草坪','58　夏季　13:33','树下的草长短不一，绿篱有深浅变化，石板接缝里留有少量积灰。'],
   garden:['水畔花园','60　秋季　16:21','秋叶散落在树池和长椅旁，常走的铺地和靠边的石板有了区别。']
 }
};

const files=Object.keys(scenes).map(key=>suffixes.map(suffix=>{
 const source=`artifacts/checks/${folder}/${key}${suffix}.png`;
 // Keep the wall comparison lossless so JPEG artifacts don't mask subtle shadows.
 if(key==='north')return 'data:image/png;base64,'+readFileSync(source).toString('base64');
 const jpeg=execFileSync(process.env.FFMPEG||'ffmpeg',[
   '-hide_banner','-loglevel','error','-nostdin','-threads','1','-i',source,
   '-frames:v','1','-pix_fmt','yuvj444p','-q:v','2','-f','image2pipe','-vcodec','mjpeg','pipe:1'
 ],{windowsHide:true,maxBuffer:64*1024*1024});
 return 'data:image/jpeg;base64,'+jpeg.toString('base64');
}));
const template=readFileSync(new URL('./compare.template.html',import.meta.url),'utf8');
writeFileSync(output,template.replaceAll('__TITLE__',title).replaceAll('__SPLIT__',String(split))
 .replace('/*SCENES*/[]',()=>JSON.stringify(Object.values(scenes)))
 .replace('/*FILES*/[]',()=>JSON.stringify(files)));
