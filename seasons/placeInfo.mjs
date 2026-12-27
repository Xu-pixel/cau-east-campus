import {campus,localName} from './campus.mjs';
import {englishName,englishCategory} from './placeEnglish.mjs';

// Only the text travels with the campus. Official pages open on an explicit tap.
const art=id=>'https://myjxzx.cau.edu.cn/art/2024/6/19/art_52036_'+id+'.html';
const garden=['校园景观设计','https://cau120.cau.edu.cn/xq/mtjj/155dd37be7d040cea8bc1d7046ec6add.htm'];
const dining=['学校餐饮服务','https://www.cau.edu.cn/fk/fktjbz/b106bac498d040f4936a9d7da0716682.htm'];
const faculty=(host,id)=>['学院介绍','https://'+host+'.cau.edu.cn/col/col'+id+'/index.html'];
const card=(category,art,intro,facts=[],links=[])=>({category,art,intro,facts,links});
export const displayName=(name,lang='zh')=>lang==='en'?englishName(name):name==='月迹'?'月迹 · 老水塔':localName(name);
const features={
 '图书馆':card('学习空间 · 东区新馆','library',
  '2019 年启用的东区新馆，地上七层、地下一层。从体育馆走向主入口，留意广场地面上的二十四节气。',[
   ['一个人自习','二层设有电子阅览区，三至六层以普通阅览区为主。'],
   ['一起做作业','馆内有讨论空间和影音学习室。来之前可到图书馆官网查阅空间服务和开放通知。']
  ],[['图书馆官网','https://lib.cau.edu.cn/?pageId=139890&websiteId=76037&wfwfid=23242'],['建筑与楼层',art(36)]]),
 '国际学院':card('中外合作办学 · ICB','college',
  '国际学院创立于 1994 年。学院 2026 年报考指南列出三个中外合作办学专业，合作院校为两所美国大学。',[
   ['美国科罗拉多大学（丹佛）','国际经济与贸易（经济学）、传播学。'],
   ['美国俄克拉荷马州立大学','农林经济管理（农业商务）。']
  ],[faculty('icb',48346),['2026 报考指南','https://icb.cau.edu.cn/art/2026/4/29/art_48443_1110060.html']]),
 '体育馆':card('奥运场馆 · 迎新报到','arena',
  '门前的摔跤雕塑，提醒着路过的人这里曾是一座奥运赛场。',[
   ['2008 年的赛场','北京奥运会的摔跤比赛和北京残奥会的坐式排球比赛都在这里举行。'],
   ['新生第一站','漫游里的报到任务从这里开始。实际报到安排请以学校通知为准。']
  ],[['场馆介绍','https://www.cau.edu.cn/whsh/aytyg/index.htm'],['奥运故事','https://news.cau.edu.cn/zhxwnew/70e24986094b45b69b53dec62dcb2fe5.htm']]),
 '老图书馆':card('校园记忆 · 1986','college',
  '老馆建成于 1986 年。三十多年后，图书馆的主要阅览空间搬到了体育馆北面的新馆。',[
   ['老馆的新一页','2019 年启动改造，2021 年完成竣工移交。'],
   ['找新馆','在地图中搜索“图书馆”或“新图”，就能找到新馆南广场。']
  ],[['老馆改造记录','https://jjc.cau.edu.cn/art/2021/7/19/art_31312_772805.html']]),
 '月迹':card('校园记忆 · 一教北侧','tower',
  '据学校美育教学中心介绍，1952 年师生为解决生活用水问题修建了这座水塔。日光下，塔身的琉璃砖红中透紫。',[
   ['沿路看看','沿着绿地向北，可以找到谷仓环廊和学源。'],
   ['四季变化','爬山虎攀上塔身，叶子从春夏的绿渐渐转为秋天的红。']
  ],[['老水塔的故事',art(25)],garden]),
 '谷仓':card('校园花园 · 一教北侧','garden',
  '这里的“谷仓”是一段环廊。沿廊走一圈，可以从不同角度看一教北面的花园。',[
   ['顺路去看看','向南是月迹老水塔，继续向北则能走到学源。']
  ],[garden]),
 '学源':card('校园花园 · 一教北侧','garden',
  '学源、谷仓和月迹串起了一教北边的绿地。从这里向南散步，水塔会逐渐出现在前方。',[],[garden]),
 '智农园':card('校园花园 · 公寓前广场','garden',
  '一号公寓前的广场在迎接学校 120 周年校庆时更新。散步时，可以在广场上找找百年校钟。',[],[garden]),
 '松庭':card('校园花园','garden',
  '这片庭园是一处利用松树营造的休憩空间。它与一教北面的绿地同属迎接学校 120 周年校庆的校园环境更新项目。',[],[garden]),
 '百年校钟':card('校园记忆 · 2005','bell',
  '一号公寓前的百年校钟，全名叫“百年校庆纪念钟”。2005 年，北京校友会将这口钟赠给母校。',[
   ['钟上的农大','仔细看钟身，可以找找农科大学老校门的浮雕和下沿的犁铧图案。']
  ],[['百年校钟','https://video.cau.edu.cn/xyyx/1e636db2c9f2423eb20c1e214ca7892e.htm']]),
 '老校门':card('校园记忆 · 白杨道','gate',
  '红柱、绿瓦和横向展开的门廊，勾勒出东区老校门的轮廓。它见证了北京农业机械化学院时期的校园生活。',[
   ['校门也开过店','这里一度改作书店、打印店等。2010 年，学校修葺了这座校门。'],
   ['向里走','沿白杨道往北看，尽头的西楼就是今天的第二教学楼。']
  ],[['老校门',art(24)],['修葺往事','https://news.cau.edu.cn/art/2015/6/9/art_8769_380288.html']]),
 '主楼':card('校园建筑 · 马锦明大楼','main',
  '东区主楼建成于 1960 年底。站在南面的礼农园看过去，楼体中央高、两翼低，左右沿着中轴线展开。',[
   ['从南门看主楼','南门、礼农园和主楼几乎在同一条线上。往西走是老校门和二教所在的另一条轴线。']
  ],[['主楼影像','https://video.cau.edu.cn/xyyx/3c132810a3504cda9deff3ff827156e6.htm']]),
 '礼农园':card('校园记忆 · 主楼前广场','main',
  '南门与主楼之间是礼农园。站在这里看，广场上的毛主席像正好落在主楼中轴线上。',[
   ['塑像的蓝本','1968 年，校内教师参考一张北戴河的照片，塑造了双手背在身后、风衣扬起的形象。塑像的比例也考虑了身后主楼的轮廓。']
  ],[['塑像的由来','https://myjxzx.cau.edu.cn/art/2024/6/19/art_52037_27.html']]),
 '第一教学楼':card('教学楼 · 东楼','college',
  '一教在二教东面，过去也叫东楼。2003 年的校园报道写到，楼门还是红漆木格的，教室里已经换上了天蓝色的新座椅。',[
   ['课间散步','从楼侧绕到北面，沿绿地向北，依次可以看到月迹老水塔、谷仓环廊和学源。']
  ],[['校报里的东楼','https://news2023.cau.edu.cn/art/2003/9/24/art_10894_198620.html'],garden]),
 '第三教学楼':card('教学楼 · 三教','college',
  '三教在食品大楼北面。2002 年，这两栋楼陆续投入使用。',[
   ['从三教出发','往东可去图书馆南广场，沿楼往西则能走到三教西庭。']
  ],[['校园建设往事','https://ltc.cau.edu.cn/art/2021/7/5/art_51849_1018748.html']]),
 '第二教学楼':card('教学楼 · 西楼','college',
  '二教也叫西楼，1953 年 12 月建成，是东校区早期保留下来的建筑之一。',[
   ['抬头认路','站在楼前向南望，能沿着白杨道找到老校门。往东穿过教学区，可以去一教。']
  ],[['西楼往事',art(23)]]),
 '工学院':card('院系 · 农业工程','college',
  '工学院的历史可以追溯到上世纪五十年代的农业机械专业。2002 年，机械、车辆与交通、农业工程研究等方向汇到了一起。',[
   ['走进庭院','在楼群西侧的小路上找一找履带拖拉机，看看农机的车轮和履带有什么不同。']
  ],[faculty('coe',28280)]),
 '水院':card('院系 · 水利与智能工程学院','college',
  '同学们常说的“水院”，研究怎样把有限的水更好地用在农田里。节水灌溉、农业水资源利用和设施农业工程都是这里的研究方向。',[],[faculty('water',30255)]),
 '信电学院':card('院系 · 信息与电气工程学院','college',
  '从农田里的传感器到农业用电，信息与电气工程学院把信息技术、电气工程和农业生产联系在一起。',[],[faculty('ciee',26676)]),
 '人发学院':card('院系 · 人文与发展学院','college',
  '这栋楼也叫民主楼。人发学院成立于 2002 年，学科涉及农村区域发展、社会学、法学和传播学等。',[],[['专业介绍','https://cohd.cau.edu.cn/col/col47984/index.html']]),
 '理学院':card('院系 · 基础科学','college',
  '理学院的教学和研究涵盖应用数学、应用物理、应用力学、化学与应用化学。农药学也是学院的重要研究方向。',[],[faculty('sci',183)]),
 '经管院':card('院系 · 经济管理学院','college',
  '一袋粮食从农田到餐桌，价格是怎么形成的？农业经济、农产品贸易和经营管理都是经管院师生研究的问题。',[],[faculty('cem',56783)]),
 '食品学院':card('院系 · 食品科学与营养工程学院','college',
  '食品从加工到端上餐桌，要经过哪些环节？这里可以学到食品加工、质量安全和营养知识，还有葡萄与葡萄酒工程。',[],[faculty('spxy',22457)]),
 '训练中心':card('工程实践 · 机械工程训练中心','college',
  '工程训练中心把课堂搬进了车间。学生在这里接触车床等加工设备，练习把图纸上的零件做出来。',[],[['走进实训车间','https://news2023.cau.edu.cn/art/2014/3/12/art_10867_245747.html']]),
 '一号公寓':card('学生公寓 · 公主楼','college',
  '大家常把一号公寓叫作“公主楼”。楼前广场的景观名叫“智农”，在这里可以看到百年校钟。',[
   ['去食堂怎么找','公寓一食堂和二食堂都在楼北侧，一食堂在一层，二食堂在二层。']
  ],[dining,garden]),
 '三号公寓':card('学生公寓 · 公三','college',
  '从图书馆南广场向东看，能看到同学们口中的“公三”，也有人叫它“王子楼”。',[
   ['约饭认路','公寓三食堂在三号公寓地下。沿楼西侧向北走，找带蓝色拱棚的入口。']
  ],[dining]),
 '风味餐厅':card('校园餐饮 · 二号公寓','food',
  '从国际学院往东北走到二号公寓。一层是公寓四食堂（研一），二层是风味餐厅（研二）。漫游地图共用一个室外定位点。',[],[dining]),
 '公寓一食堂':card('校园餐饮 · 一层','food','在一号公寓北侧一层。同学说去“一食堂”时，记住它和二食堂在同一片楼里。',[],[dining]),
 '公寓二食堂':card('校园餐饮 · 二层','food','在一号公寓北侧二层。名字里的“二”指食堂编号，别把它和体育馆东侧的二号公寓弄混。',[],[dining]),
 '公寓三食堂':card('校园餐饮 · 公三地下','food','用餐区在三号公寓（王子楼）地下。西侧入口有蓝色拱棚，从入口往西南走就是图书馆前的广场。',[],[dining])
};

// Wayfinding notes follow the scene's own entrances. They describe positions,
// not opening hours, access permissions or current residence assignments.
const notes={
 '东南门':'新生漫游可以从这里出发。沿主路往北走，右手边会经过人发学院和体育馆。继续往前，就是图书馆南广场。',
 '东门':'东门靠近东操场北面的运动区。向西走可以去图书馆，向南是操场和体育馆。',
 '南门':'从这里入校，正前方是礼农园和马锦明大楼。导航里说的“老校门”在这座门的西边。',
 '北门':'石柱旁留有步行口。往北过街是北区家属院入口，往南沿家属区步道走，可以回到水院。',
 '水院西侧通道':'这里是水院西侧的步行口。顺着围栏找到开口，往南走进教学区，往北可以去 41 号楼。',
 '北区家属院入口':'从北门过街，就到了北区家属院的入口。转身向南能看见北门石柱。要找具体楼栋，可以在地图里搜索楼号。',
 '沿河路':'沿着图书馆东北角的高网走，隔河能看到对岸的建筑。顺着河岸往东南，经过公三北口，可以一路走到东门。',
 '公三北口':'这里靠近三号公寓北侧，沿河的高网在转角处接上了矮栏。沿河往西北回图书馆，往东南去东门。',
 '42号楼':'这栋住宅在水院东侧闸机以北。楼前的树池和门廊朝向南侧，从门前路往西走，可以到家属区步道。',
 '西门':'从学清路一侧进入东校区。向东可以先看理学院和老图书馆，再沿校园道路走向体育馆。',
 '西北门':'这座校门在学清路沿线，靠近西区家属院。若要去理学院或校医院，西门离它们更近。',
 '公三门前路':'三号公寓前的小路，连接公三入口与图书馆东侧。约人在公三见面时，可以把这里作为集合点。',
 '体育馆南公交站':'体育馆和东南门之间的站点。向北能看到体育馆，向南经过人发学院一带。',
 '求是园':'这片开阔绿地在图书馆南面。站在南广场向北看，可以把新馆的正立面看得很完整。',
 '西门厅':'图书馆西侧的门厅，隔着道路与工学院一带相望。这里的“西门”指图书馆西门，校园西门要远得多。',
 '地库入口':'图书馆北侧的地下车库入口。步行去新馆正门时，沿楼外侧绕到南广场。',
 '东操场':'跑道和场地在体育馆东边，攀岩墙在操场北侧。和同学约运动时，可以先说好在看台还是攀岩墙旁碰面。',
 '二号公寓':'这栋公寓靠近东操场东南角。一层有公寓四食堂，二层有风味餐厅。从这里往西南走可以到国际学院。',
 '八号楼':'在东操场东边、二号公寓北面。地图里搜“八号楼”可以把它和其他带数字的公寓区分开。',
 '留学生公寓':'位于一号公寓东侧，往北经过五四楼可以走到商业街。这里和开设合作办学项目的国际学院是两个地点。',
 '水利实验室':'这片实验用房在水院大楼南侧。顺着楼外的道路向东，可以到水院草坪。',
 '金工楼':'教学区西侧的校园建筑，东边是第二教学楼。它和三教北边的机械工程训练中心是地图上两个不同的点。',
 '西区家属院':'这里指东校区西侧的家属院。沿外围道路向南，可以去西门和理学院。',
 '北区家属院':'北门以北的生活区，楼栋沿道路分布。可以在地图中输入楼号定位，漫游只展示公共道路和建筑外观。',
 '兴农园':'这片绿地在主楼和一号公寓之间，适合从主楼往东南门方向散步时顺路逛一逛。',
 '一亩四园':'一教北边的一片花园。沿东侧小路走，能接上谷仓环廊和月迹老水塔。',
 '求真':'二教北侧的景观节点。向南走到二教，再沿白杨道走下去，就是老校门。',
 '三教西庭':'第三教学楼西侧的庭院。想从三教转去西边的生活区，可以从这里认方向。',
 '工学院庭院':'工学院几栋楼之间围合出的小院。沿院内小路向西走，能找到一台履带拖拉机。',
 '履带拖拉机':'留意车身两侧绕成一圈的履带。和轮胎相比，履带把车重分散到更大的接地面积上，适合在松软的田地里作业。',
 '商业街':'国际学院以南的生活服务区。沿街向南能到五四楼和留学生公寓，店铺以现场营业情况为准。',
 '五四楼':'五四楼在商业街南段西侧，南边紧邻留学生公寓。往西不远是一号公寓前的广场。',
 '公主楼东侧':'这里是一号公寓靠近商业街的一端。从这边沿公寓往西走，可以到百年校钟前的广场。',
 '壹品图文':'二号公寓东面的图文店地标。打印资料前可以先在地图上看看它与公寓、餐厅的相对位置。',
 '曾宪梓报告厅':'位于工学院北部的报告厅。去听讲座时可以先找工学院庭院，再往北走，具体会场以活动通知为准。',
 '竹影弯廊':'老校门旁边的弯廊。沿廊向东能回到白杨道，向北可以到主楼西侧的花架。',
 '校友之家':'老图书馆北面的校园地标。向南是老图书馆，向西则朝着理学院的方向。',
 '主楼西侧花架':'教学区西南侧的一段花架，位于主楼与经管院之间。从这里往南可以接上竹影弯廊。',
 '水院草坪':'水院和图书馆之间的一片草坪。从草坪北边可以走向水院的东侧入口。',
 '水院东侧闸机':'水院大楼东端的一处入口，南边是水院草坪。实地进出请留意现场通行提示。',
 '家属区步道':'北门南侧的步行路段，连接北侧生活区和水院一带。沿路向南可以返回教学区。',
 '图书馆北路':'新馆北侧的横向道路。去正门广场需要沿馆外一侧绕行，往东能接上沿河车场。',
 '沿河车场':'位于图书馆东北方向、三号公寓以北。沿新馆东侧向南走，就能回到公三与图书馆之间。',
 '公三东路':'三号公寓东边的道路。往南经过攀岩墙可到东操场，往西能回到公三。',
 '学清路天桥':'西门外跨越学清路的人行天桥。站到桥面，可以回看西门与校内道路的连接处。',
 '科贸楼':'学清路东侧、校园西侧边界上的楼宇。从西门往北沿街走，可以拿它当作沿线参照。',
 '同仁堂街角':'靠近西北门的沿街转角。沿学清路向南，依次可以找到科贸楼和西门。',
 '学清路公交站':'位于学清路沿线，西门以南。来校前请另查当日公交线路和到站信息。',
 '攀岩墙':'东操场北面的攀岩设施。抬头看墙面的不同倾角和岩点分布，向北则是公三东路。',
 '校医院':'校医院在理学院南边，老图书馆西边。地图把抵达点放在东翼门前，方便从校园道路找到入口。',
 '88号楼':'这栋楼位于国际学院和五四楼之间，靠近商业街北段。向北走可以回到国际学院。'
};
// Reuse the illustration and the original university URLs in both languages.
const englishLinks={
 '图书馆官网':'Library website','建筑与楼层':'Building and floor guide',
 '学院介绍':'About the college','2026 报考指南':'2026 admissions guide',
 '场馆介绍':'About the venue','奥运故事':'Olympic memories',
 '老馆改造记录':'Renovating the Old Library','老水塔的故事':'The story of the tower',
 '校园景观设计':'Campus landscape design','百年校钟':'The Centennial Bell',
 '老校门':'The Old Gate','修葺往事':'Restoring the gate','主楼影像':'Main Building video',
 '塑像的由来':'Making the statue','校报里的东楼':'The East Building in the campus paper',
 '校园建设往事':'Building the campus','西楼往事':'The West Building',
 '专业介绍':'Degree programs','走进实训车间':'Inside the workshop','学校餐饮服务':'Campus dining guide'
};
const feature=(category,intro,facts=[])=>({category,intro,facts});
const englishFeatures={
 '图书馆':feature('Study spaces · East Campus',
  'On the walk from the gymnasium to the main entrance, look down at the paving in the plaza. It marks the 24 solar terms of the traditional Chinese calendar. The library opened in 2019, with seven floors above ground and one below.',[
   ['Studying on your own','The electronic reading area is on the second floor. Most of floors three through six are general reading rooms.'],
   ['Studying together','There are spaces for group discussions and rooms for audiovisual study. Check the library website for room information and opening notices before visiting.']
  ]),
 '国际学院':feature('International partnerships · ICB',
  'International College Beijing (ICB) was founded in 1994. Its 2026 admissions guide lists three undergraduate majors offered with two US universities.',[
   ['University of Colorado Denver','International Economics and Trade (Economics) and Communication.'],
   ['Oklahoma State University','Agricultural and Forestry Economics and Management (Agribusiness).']
  ]),
 '体育馆':feature('Olympic venue · Check-in',
  'The sculpture of wrestlers outside the entrance recalls the days when this gymnasium was an Olympic venue.',[
   ['Beijing 2008','The gymnasium hosted wrestling at the Olympic Games and sitting volleyball at the Paralympic Games.'],
   ['Your first stop','New students check in here in the virtual tour. For in-person registration, follow the university’s announcements.']
  ]),
 '老图书馆':feature('Campus history · 1986',
  'The Old Library was completed in 1986. More than three decades later, the main reading rooms moved to the new library north of the gymnasium.',[
   ['A new chapter','Work began in 2019. The renovated building was handed back to the university in 2021.'],
   ['Finding the new library','Search the map for “Library” or “New Library” to find the plaza outside its south entrance.']
  ]),
 '月迹':feature('Campus history · North of Teaching 1',
  'The university’s arts education center dates this tower to 1952. Students and staff built it to supply water on campus. Its red glazed bricks look purple in sunlight.',[
   ['Along the path','Follow the green space north to Granary Walk and Xueyuan Walk.'],
   ['As the seasons turn','Ivy climbs the tower. Its leaves stay green through spring and summer, then turn red in autumn.']
  ]),
 '谷仓':feature('Gardens · North of Teaching 1',
  'The “granary” here is a circular covered walkway. Make a full circuit to see the garden north of Teaching Building 1 from every angle.',[
   ['On the way','The old water tower at Yueji is to the south. Continue north to reach Xueyuan Walk.']
  ]),
 '学源':feature('Gardens · North of Teaching 1',
  'Xueyuan Walk, Granary Walk and Yueji run through the green space north of Teaching Building 1. Walk south from here and the old water tower will gradually come into view.'),
 '智农园':feature('Gardens · Hall 1 Plaza',
  'The university renewed the plaza in front of Residence Hall 1 for its 120th anniversary. Look for the Centennial Bell in the plaza.'),
 '松庭':feature('Campus gardens',
  'Pine trees shade this quiet spot for a break. The university refreshed this courtyard and the gardens north of Teaching Building 1 for its 120th anniversary.'),
 '百年校钟':feature('Campus history · 2005',
  'The full name of the bell in front of Residence Hall 1 is the “Centennial Commemorative Bell.” The Beijing Alumni Association gave it to the university in 2005.',[
   ['A closer look','Look for a relief of the old gate of the College of Agriculture and a pattern of plowshares along the lower rim.']
  ]),
 '老校门':feature('Campus history · Poplar Avenue',
  'Red columns, green roof tiles and a wide portico mark the Old Gate. Students walked through it when this was Beijing Agricultural Mechanization College.',[
   ['When the gate housed shops','A bookstore and a print shop once operated here. The university restored the gate in 2010.'],
   ['Looking into campus','Look north along Poplar Avenue. The West Building at the far end is now Teaching Building 2.']
  ]),
 '主楼':feature('Architecture · Ma Jinming Building',
  'The Main Building was completed in late 1960. From Linong Garden to the south, you can see how the tall central section rises above two matching wings.',[
   ['The view from South Gate','South Gate, Linong Garden and the Main Building form an almost straight line. Farther west, a second axis connects the Old Gate and Teaching Building 2.']
  ]),
 '礼农园':feature('Campus history · Main Building Plaza',
  'Linong Garden lies between South Gate and the Main Building. From here, the statue of Chairman Mao in the plaza lines up with the center of the building.',[
   ['From photograph to sculpture','In 1968, faculty members worked from a photograph taken in Beidaihe. They captured Mao with his hands behind his back and his coat billowing in the wind, scaling the statue to suit the outline of the building behind it.']
  ]),
 '第一教学楼':feature('Classrooms · East Building',
  'Teaching Building 1 stands east of Teaching Building 2, hence its old name, the East Building. In 2003 the campus paper noted that the red wooden lattice doors were still in place, while the classrooms had new sky-blue seats.',[
   ['Between classes','Walk around to the north side and follow the garden path. You’ll pass the old water tower at Yueji, then Granary Walk and Xueyuan Walk.']
  ]),
 '第二教学楼':feature('Classrooms · West Building',
  'Completed in December 1953, Teaching Building 2 is one of the oldest surviving buildings on East Campus. It also goes by the name West Building.',[
   ['Finding your bearings','Face south from the front of the building to see the Old Gate down Poplar Avenue. Head east through the academic area for Teaching Building 1.']
  ]),
 '第三教学楼':feature('Classrooms · Teaching 3',
  'Teaching Building 3 is just north of the food science building. Both opened in 2002.',[
   ['From here','Head east to the plaza south of the library, or follow the building west to its courtyard.']
  ]),
 '工学院':feature('Academics · Agricultural engineering',
  'The college grew out of an agricultural machinery program that dates back to the 1950s. In 2002 it brought together mechanical engineering, vehicles and transport, and agricultural engineering research.',[
   ['In the courtyard','Look for a crawler tractor on the path west of the buildings. How do its tracks differ from the wheels on other farm machinery?']
  ]),
 '水院':feature('Academics · CWRIE',
  'How can farms make better use of limited water? At the College of Water Resources and Intelligence Engineering, known to students as “Shuiyuan,” researchers study efficient irrigation, agricultural water use and engineering for protected cultivation.'),
 '信电学院':feature('Academics · CIEE',
  'From field sensors to power supplies on farms, the College of Information and Electrical Engineering brings information technology and electrical engineering into agriculture.'),
 '人发学院':feature('Academics · Democracy Building',
  'This building is also known as the Democracy Building. Founded in 2002, the College of Humanities and Development Studies covers rural and regional development, sociology, law and communication.'),
 '理学院':feature('Academics · Basic sciences',
  'The college teaches and conducts research in applied mathematics, applied physics, applied mechanics, chemistry and applied chemistry. Pesticide science is another major research area.'),
 '经管院':feature('Academics · CEM',
  'What determines the price of a bag of grain as it travels from farm to table? Students and faculty at the College of Economics and Management study agricultural economics, trade in farm products and business management.'),
 '食品学院':feature('Academics · Food science',
  'What happens to food between the processing plant and your plate? At the College of Food Science and Nutritional Engineering, students explore processing, food quality and safety, nutrition, grape growing and winemaking.'),
 '训练中心':feature('Hands-on mechanical engineering',
  'At the Mechanical Engineering Training Center, the workshop is the classroom. Students learn to use lathes and other machine tools to turn engineering drawings into finished parts.'),
 '一号公寓':feature('Student housing · Princess Hall',
  'Students often call Residence Hall 1 “Princess Hall.” In front of the hall, look for the Centennial Bell and a garden called Zhinong.',[
   ['Where to eat','Both dining halls are on the north side of this building. Dining Hall 1 is on the first floor and Dining Hall 2 is on the second.']
  ]),
 '三号公寓':feature('Student housing · Gongsan',
  'Look east from the library’s south plaza and you’ll see the building students call “Gongsan.” Some also call it “Prince Hall.”',[
   ['Meeting for a meal','Dining Hall 3 is in the basement. Walk north along the west side of the building and look for the entrance with a blue arched canopy.']
  ]),
 '风味餐厅':feature('Campus dining · Residence Hall 2',
  'Walk northeast from International College Beijing to Residence Hall 2. Dining Hall 4 (Yan Yi) is on the first floor. Fengwei Restaurant (Yan Er) is on the second floor. Both share one outdoor pin in this tour.'),
 '公寓一食堂':feature('Campus dining · First floor',
  'You’ll find Dining Hall 1 on the first floor on the north side of Residence Hall 1. Dining Hall 2 is in the same building, one floor up.'),
 '公寓二食堂':feature('Campus dining · Second floor',
  'Go to the second floor on the north side of Residence Hall 1. The “2” refers to the dining hall. Residence Hall 2 is farther away, east of the gymnasium.'),
 '公寓三食堂':feature('Campus dining · B1',
  'Dining Hall 3 is in the basement of Residence Hall 3 (Prince Hall). Look for the blue arched canopy on the west side. The library plaza is southwest of the entrance.')
};
const englishNotes={
 '东南门':'You can start the new student tour here. Walk north along the main road, passing Humanities and Development and the CAU Gymnasium on your right. Keep going to reach the library’s south plaza.',
 '东门':'East Gate is near the sports facilities north of the East Sports Field. Go west for the library or south for the field and gymnasium.',
 '南门':'As you enter, Linong Garden and the Ma Jinming Building are straight ahead. The Old Gate marked on the map is west of this one.',
 '北门':'Look for the pedestrian opening beside the stone pillars. Cross the street to the north for the North Residential Area, or follow the footpath south to Water Resources.',
 '水院西侧通道':'Follow the fence to the pedestrian opening west of the Water Resources building. Walk south into the academic area or north toward Building 41.',
 '北区家属院入口':'This entrance is across the street from North Gate. Turn south to see the gate’s stone pillars. To find a particular building, search the map by number.',
 '沿河路':'Follow the tall fence at the northeast corner of the library and look across the river at the buildings on the opposite bank. The riverbank path leads southeast past Hall 3’s north entrance to East Gate.',
 '公三北口':'Near the north side of Residence Hall 3, the tall riverside fence meets a low railing at the bend. Follow the river northwest to the library or southeast to East Gate.',
 '42号楼':'This residential building stands north of the east turnstile at Water Resources. The tree beds and porch face south. Take the road in front west to the residential footpath.',
 '西门':'This entrance to East Campus is on Xueqing Road. Heading east, you’ll pass the College of Science and the Old Library on the way to the gymnasium.',
 '西北门':'Northwest Gate is on Xueqing Road near the West Residential Area. For the College of Science or the Campus Hospital, West Gate is closer.',
 '公三门前路':'This lane links the entrance to Residence Hall 3 with the east side of the library. It’s a handy meeting spot if you’re joining friends at Hall 3.',
 '体育馆南公交站':'The stop sits between the gymnasium and Southeast Gate. Look north to see the gymnasium. The road south takes you past Humanities and Development.',
 '求是园':'This open green space lies south of the library. Stand in the south plaza and face north for a full view of the library façade.',
 '西门厅':'The library’s west lobby faces the engineering buildings across the road. This is the west entrance to the library. The campus West Gate is much farther away.',
 '地库入口':'The underground garage entrance is on the north side of the library. To reach the main entrance on foot, go around the building to the south plaza.',
 '东操场':'The track and field are east of the gymnasium, with a climbing wall at the north end. If you’re meeting friends, pick a landmark in advance, such as the stands or the climbing wall.',
 '二号公寓':'Residence Hall 2 is near the southeast corner of the East Sports Field. Dining Hall 4 is on the first floor and Fengwei Restaurant on the second. Walk southwest to International College Beijing.',
 '八号楼':'This building is east of the East Sports Field and north of Residence Hall 2. Search for “Building 8” to distinguish it from the numbered residence halls.',
 '留学生公寓':'This residence is east of Hall 1. Walk north past the May Fourth Building to reach Shopping Street. International College Beijing (ICB), which runs programs with US universities, is a separate destination.',
 '水利实验室':'The labs are south of the Water Resources building. Follow the road outside the labs east to the Water Resources Lawn.',
 '金工楼':'This building is on the west side of the academic area, with Teaching Building 2 to the east. The Engineering Training Center has a separate map pin north of Teaching Building 3.',
 '西区家属院':'This residential neighborhood is on the western side of East Campus. Follow the perimeter road south toward West Gate and the College of Science.',
 '北区家属院':'Residential buildings line the streets north of North Gate. Search by building number on the map. The tour covers only public roads and building exteriors.',
 '兴农园':'This garden lies between the Main Building and Residence Hall 1. It makes a pleasant stop on a walk from the Main Building to Southeast Gate.',
 '一亩四园':'This garden lies north of Teaching Building 1. The path on its eastern edge leads to Granary Walk and the old water tower at Yueji.',
 '求真':'This garden landmark is north of Teaching Building 2. Walk south to the building, then continue down Poplar Avenue to the Old Gate.',
 '三教西庭':'The courtyard is on the west side of Teaching Building 3. Use it to get your bearings before heading to the residential area farther west.',
 '工学院庭院':'The engineering buildings enclose a small courtyard. Follow the path west through the courtyard to find a crawler tractor.',
 '履带拖拉机':'Look at the continuous tracks on each side of the tractor. They spread its weight over a larger area than tires do, helping it work on soft soil.',
 '商业街':'This shopping area is south of International College Beijing. Walk south along the street to the May Fourth Building and the international student residence. Check on site to see which shops are open.',
 '五四楼':'Look on the west side of the southern stretch of Shopping Street. The international student residence is immediately south, and the plaza in front of Hall 1 is a short walk west.',
 '公主楼东侧':'This end of Residence Hall 1 is closest to Shopping Street. Walk west along the building to the plaza by the Centennial Bell.',
 '壹品图文':'The print shop is east of Residence Hall 2. Before heading out to print your work, check the map to see where the shop is in relation to the residence hall and restaurant.',
 '曾宪梓报告厅':'The lecture hall is in the northern part of the engineering complex. Find the Engineering Courtyard first, then walk north. Check the event announcement for the exact venue.',
 '竹影弯廊':'This curved walkway runs beside the Old Gate. Follow it east to Poplar Avenue or head north to the pergola west of the Main Building.',
 '校友之家':'Alumni House stands north of the Old Library. Walk south to the library or west toward the College of Science.',
 '主楼西侧花架':'In the southwest of the academic area, a pergola stands between the Main Building and Economics and Management. A path leads south to Bamboo Walk.',
 '水院草坪':'The lawn lies between the Water Resources building and the library. From its northern edge, you can walk to the east entrance of Water Resources.',
 '水院东侧闸机':'This entrance is at the east end of the Water Resources building, with the lawn to the south. When visiting in person, follow the posted access instructions.',
 '家属区步道':'This footpath south of North Gate connects the northern residential area to Water Resources. Follow it south to return to the academic area.',
 '图书馆北路':'This road runs along the north side of the library. Walk around the building to reach the main entrance plaza, or head east to the riverside parking lot.',
 '沿河车场':'The parking lot is northeast of the library and north of Residence Hall 3. Follow the east side of the library south to get back to the space between the two buildings.',
 '公三东路':'This road runs east of Residence Hall 3. Head south past the climbing wall to the East Sports Field or west to return to Hall 3.',
 '学清路天桥':'The footbridge crosses Xueqing Road outside West Gate. From the bridge, look back to see where the gate meets the campus roads.',
 '科贸楼':'The Kemao Building stands on the east side of Xueqing Road, along the western edge of campus. Look for it as you walk north from West Gate.',
 '同仁堂街角':'This street corner is near Northwest Gate. Follow Xueqing Road south to the Kemao Building, then continue to West Gate.',
 '学清路公交站':'This stop is on Xueqing Road, south of West Gate. Check bus routes and arrival times for the day of your visit before you travel.',
 '攀岩墙':'The climbing wall is north of the East Sports Field. Look up to see the changing angles of the wall and the pattern of handholds. Hall 3 East Road lies to the north.',
 '校医院':'The hospital is south of the College of Science and west of the Old Library. The map brings you to the entrance of the east wing, where you can approach from the campus road.',
 '88号楼':'This building is near the north end of Shopping Street, between International College Beijing and the May Fourth Building. A short walk north takes you back to the college.'
};
const dirs=['北','东北','东','东南','南','西南','西','西北'];
const directions=['north','northeast','east','southeast','south','southwest','west','northwest'];
export function nearbyPlaces(item,places,lang='zh'){
 const compass=lang==='en'?directions:dirs;
 return places.filter(p=>p!==item).map(p=>{
  const dx=p.a-item.a,dz=p.b-item.b;
  const direction=compass[(Math.round(Math.atan2(dx,-dz)*4/Math.PI)+8)%8];
  return {item:p,distance:Math.hypot(dx,dz),direction}
 }).sort((a,b)=>a.distance-b.distance)
}
export function describePlace(item,places,lang='zh'){
 const {name,group}=item;
 const en=lang==='en';
 if(Object.hasOwn(features,name)){
  const original=features[name];
  if(!en)return original;
  return {...englishFeatures[name],art:original.art,links:original.links.map(([text,url])=>[englishLinks[text],url])}
 }
 const art=group===0?'gate':group===4?'arena':group===5?'garden':'college';
 const category=en?englishCategory(group):campus.categories[group];
 const housing=group===6&&/^\d+号楼$/.test(name);
 const north=item.b< -320||item.a> -200;
 const near=nearbyPlaces(item,places,lang);
 const fact=near.find(p=>p.item.group!==6);
 const neighbor=near.find(p=>p.item.group===6&&p.item.name.endsWith('号楼'));
 const distance=fact&&Math.round(fact.distance/5)*5;
 const facts=[];
 if(en){
  const title=englishName(name);
  const intro=englishNotes[name]||(housing?
   title+' is in the '+(north?'northern':'western')+' residential area of East Campus. Search the map by building number to find the pedestrian entrance out front.':
   'Select “'+title+'” on the map to find the nearest pedestrian entrance.');
  if(fact&&fact.distance<180&&fact.distance>3)facts.push(['Finding your bearings','Look '+fact.direction+' for '+englishName(fact.item.name)+', about '+distance+' m away in a straight line.']);
  if(housing&&neighbor&&neighbor.distance<95)facts.push(['Nearby building',englishName(neighbor.item.name)+' is to the '+neighbor.direction+'.']);
  return card(category,art,intro,facts)
 }
 const intro=notes[name]||(housing?
  '这是东校区'+(north?'北侧':'西侧')+'生活区的'+name+'。在地图中搜索楼号，就能找到楼前的步行入口。':
  '从地图上的“'+name+'”可以定位到附近的步行入口。');
 if(fact&&fact.distance<180&&fact.distance>3)facts.push(['认方向',displayName(fact.item.name)+'在'+fact.direction+'侧，直线距离约 '+distance+' 米。']);
 if(housing&&neighbor&&neighbor.distance<95)facts.push(['相邻楼栋',neighbor.item.name+'在'+neighbor.direction+'侧。']);
 return card(category,art,intro,facts)
}
