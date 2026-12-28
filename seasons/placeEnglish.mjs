import {campus} from './campus.mjs';

// Names are for display only. Pins, saved routes and searches keep their
// original keys. The optional second label fits a small map or walking prompt.
const names={
 '东南门':['Southeast Gate','SE Gate'],
 '东门':['East Gate'],
 '西门':['West Gate'],
 '南门':['South Gate'],
 '北门':['North Gate'],
 '西北门':['Northwest Gate','NW Gate'],
 '老校门':['Old Gate'],
 '图书馆':['East Campus Library','Library'],
 '老图书馆':['Old Library'],
 '主楼':['Main Building','Main Bldg'],
 '第一教学楼':['Teaching Building 1','Teaching 1'],
 '第二教学楼':['Teaching Building 2','Teaching 2'],
 '第三教学楼':['Teaching Building 3','Teaching 3'],
 '国际学院':['International College Beijing','ICB'],
 '工学院':['College of Engineering','Engineering'],
 '水院':['Water Resources'],
 '水利实验室':['Hydraulics Lab'],
 '信电学院':['Information & Electrical Engineering','CIEE'],
 '人发学院':['Humanities & Development','COHD'],
 '经管院':['Economics & Management','CEM'],
 '理学院':['College of Science','Science'],
 '食品学院':['Food Science & Nutrition','Food Science'],
 '训练中心':['Engineering Training Center','Training Center'],
 '金工楼':['Metalworking Building','Metalworking'],
 '工学院庭院':['Engineering Courtyard','Eng. Courtyard'],
 '履带拖拉机':['Crawler Tractor'],
 '曾宪梓报告厅':['Tsang Hin Chi Lecture Hall','Tsang Hall'],
 '一号公寓':['Residence Hall 1','Hall 1'],
 '二号公寓':['Residence Hall 2','Hall 2'],
 '三号公寓':['Residence Hall 3','Hall 3'],
 '留学生公寓':['International Student Residence','Intl. Residence'],
 '八号楼':['Building 8','Bldg 8'],
 '五四楼':['May Fourth Building','May Fourth'],
 '公主楼东侧':['Residence Hall 1, East Side','Hall 1 East'],
 '公寓一食堂':['Dining Hall 1','Dining 1'],
 '公寓二食堂':['Dining Hall 2','Dining 2'],
 '公寓三食堂':['Dining Hall 3','Dining 3'],
 '风味餐厅':['Fengwei Restaurant','Fengwei'],
 '体育馆':['CAU Gymnasium','Gymnasium'],
 '东操场':['East Sports Field','East Field'],
 '攀岩墙':['Climbing Wall'],
 '体育馆南公交站':['Gymnasium South Bus Stop','Gym Bus Stop'],
 '求是园':['Qiushi Garden'],
 '西门厅':['Library West Lobby','West Lobby'],
 '地库入口':['Library Garage Entrance','Garage Entrance'],
 '图书馆北路':['Library North Road','Library N Rd'],
 '沿河车场':['Riverside Parking Lot','River Parking'],
 '公三门前路':['Hall 3 Approach'],
 '公三东路':['Hall 3 East Road','Hall 3 E Rd'],
 '礼农园':['Linong Garden'],
 '松庭':['Pine Court'],
 '兴农园':['Xingnong Garden'],
 '智农园':['Zhinong Garden'],
 '一亩四园':['Four Gardens on One Mu','Four Gardens'],
 '学源':['Xueyuan Walk'],
 '月迹':['Yueji · Old Water Tower','Water Tower'],
 '谷仓':['Granary Walk'],
 '求真':['Qiuzhen Pavilion','Qiuzhen'],
 '百年校钟':['Centennial Bell'],
 '三教西庭':['Teaching Building 3, West Court','West Court 3'],
 '商业街':['Shopping Street','Shops'],
 '壹品图文':['Yipin Print Shop','Yipin Print'],
 '竹影弯廊':['Bamboo Walk'],
 '校友之家':['Alumni House'],
 '主楼西侧花架':['Main Building West Pergola','West Pergola'],
 '水院草坪':['Water Resources Lawn','CWRIE Lawn'],
 '水院东侧闸机':['Water Resources East Turnstile','CWRIE East'],
 '家属区步道':['Residential Footpath','Housing Path'],
 '西区家属院':['West Residential Area','West Housing'],
 '北区家属院':['North Residential Area','North Housing'],
 '学清路天桥':['Xueqing Road Footbridge','Footbridge'],
 '科贸楼':['Kemao Building'],
 '同仁堂街角':['Tong Ren Tang Corner','Tong Ren Tang'],
 '学清路公交站':['Xueqing Road Bus Stop','Xueqing Stop'],
 '校医院':['Campus Hospital','Hospital'],
 // Four extra stops on the northeast walk are not map destinations.
 '水院西侧通道':['Water Resources West Passage','CWRIE West'],
 '北区家属院入口':['North Residential Entrance','N. Housing Entry'],
 '沿河路':['Riverside Road','Riverside Rd'],
 '公三北口':['Hall 3 North Entrance','Hall 3 North'],
 '学清路':['Xueqing Road','Xueqing Rd'],
 '清华东路':['Tsinghua East Road','Tsinghua E Rd'],
 '石板房南路':['Shibanfang South Road','Shibanfang S Rd'],
 '小月河':['Xiaoyue River'],
 '白杨道':['Poplar Avenue','Poplar Ave'],
 '图书馆南广场':['Library South Plaza','Library Plaza'],
 '东校区':['East Campus'],
 '中国农业大学东校区':['CAU East Campus'],
 '北园':['North Garden'],
 '西部教学区':['West Academic Area'],
 '水渠草坪':['Canalside Lawn'],
 '奥运体育馆西侧':['West of the CAU Gymnasium','Gym West'],
 '西门林荫道':['West Gate Avenue'],
 '经管院花廊':['CEM Flower Walk'],
 '北门林荫路':['North Gate Avenue'],
 '风味餐厅南':['South of Fengwei Restaurant','Fengwei South'],
 // Door signs and nicknames sometimes appear alongside a map label.
 '经济管理学院 · 经管院':['Economics & Management · CEM','CEM'],
 '理学院 · 逸夫楼':['College of Science · Shaw Building','Science'],
 '风味餐厅 · 公寓四食堂':['Fengwei Restaurant (2F) · Dining Hall 4 (1F)','Fengwei'],
 '公主楼东侧 · 女生公寓':['Princess Hall · East Side','Hall 1 East'],
 '经济管理学院':['College of Economics and Management','CEM'],
 '水利与智能工程学院':['College of Water Resources and Intelligence Engineering','CWRIE'],
 '水利与土木工程学院':['College of Water Resources and Civil Engineering','CWRCE'],
 '信息与电气工程学院':['College of Information and Electrical Engineering','CIEE'],
 '食品科学与营养工程学院':['College of Food Science and Nutritional Engineering','Food Science'],
 '人文与发展学院':['College of Humanities and Development Studies','COHD'],
 '机械工程训练中心':['Mechanical Engineering Training Center','Training Center'],
 '公主楼':['Princess Hall'],
 '王子楼':['Prince Hall'],
 '公寓四食堂':['Dining Hall 4','Dining 4'],
 '马锦明大楼':['Ma Jinming Building','Ma Jinming'],
 '民主楼':['Democracy Building','Democracy Bldg'],
 '逸夫楼':['Shaw Building'],
 '东楼':['East Building'],
 '西楼':['West Building']
};
const aliases=new Map();
for(const [key,,,words] of campus.places){
 if(words)for(const word of words.split(' '))aliases.set(word,key)
}
aliases.set('月迹 · 老水塔','月迹');
aliases.set('壹品图文广告','壹品图文');

function label(name,compact){
 const key=Object.hasOwn(names,name)?name:aliases.get(name)??name;
 if(Object.hasOwn(names,key)){
  const [full,short]=names[key];
  return compact&&short?short:full
 }
 const building=/^(\d+)\s*号?楼$/.exec(key);
 return building?(compact?'Bldg ':'Building ')+building[1]:name
}
export const englishName=name=>label(name,false);
export const shortEnglishName=name=>label(name,true);
const categories=['Gates','Academics & Offices','Residence Halls','Dining','Sports','Campus Life & Gardens','Residential Areas & Buildings'];
export const englishCategory=group=>categories[group];
