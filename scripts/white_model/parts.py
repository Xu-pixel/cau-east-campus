"""Ownership rules for the 男生楼与道路 white model. Blender coordinates in metres."""
from math import hypot

FOLDERS = dict(A="教学科研", B="公共建筑", D="学生公寓", R="家属区", G="校门",
               S="场地设施", V="植被与季节", X="校外参照")
NAMES = dict(
    A01="图书馆", A02="工学院", A03="第三教学楼", A04="食品学院",
    A05="第一教学楼", A06="第二教学楼", A07="主楼", A08="老图书馆",
    A09="老图书馆北楼", A10="信电学院", A11="水院北楼", A12="农业水资源实验室",
    A13="报告厅", A14="机械工程训练中心", A15="理学院", A16="金工楼",
    A17="计算机楼", A18="经管学院西楼", A19="经管学院东楼", A20="经管学院西南楼",
    A21="人发与思政学院楼", A22="国际学院楼", A23="八号楼", A24="八号楼北配楼",
    A25="经管庭院北楼", A26="经管庭院南楼",
    B01="体育馆主馆", B02="体育馆北侧副馆", B03="体育馆低翼附馆", B04="水塔",
    B05="图书馆西北服务楼", B06="水院东配楼", B07="锅炉房", B08="幼儿园",
    B09="商店", B10="教职工活动中心", B11="校医院", B12="金码大厦",
    B13="中以中心", B14="五四楼", B15="招待所", B16="浴室及配套楼",
    D01="一号公寓", D02="二号公寓", D03="三号公寓",
    G01="北门", G02="东门", G03="西门", G04="西北门", G05="老校门", G06="南门", G07="东南门",
    S01="道路路缘与标线", S02="地形滨河与铺地", S03="图书馆广场与地面盾徽",
    S04="广场花园与水景设施", S05="图书馆西街与地库", S06="工院南路与三教庭院",
    S07="公三院前与树池", S08="东操场", S09="西侧球场", S10="东侧球场",
    S11="体育馆南公交站", S12="北门道路与指示牌", S13="照明导视与小品",
    S14="停车区与车辆", S15="图书馆单车", S16="工学院单车", S17="公三单车",
    S18="主楼前绿岛", S19="北街及东侧通道",
    V01="常绿乔木", V02="常季地被", V03="常季水渠", V04="冬季地被与融雪",
    V05="冬季水渠", V06="冬季挡风被", X01="远山与城市天际线")
for i in [*range(5, 8), *range(9, 31), *range(31, 43)]:
    NAMES[f"R{i:02}"] = f"家属区{i}号楼"
for i in range(1, 6):
    NAMES[f"X{i+1:02}"] = f"河对岸住宅{i}"
for n, season in [(1, "常季"), (2, "冬季")]:
    for k, zone in enumerate(["核心区", "北区", "南区", "西区", "东区"]):
        NAMES[f"V{n}{k}"] = season + "乔木·" + zone

# Existing labels store the south facade anchor, not the footprint centroid.
# A building can have several masses. Never use Blender iteration order to match them.
ANCHORS = {
    "A10": [(-191, -187), (-190, -83)], "A13": [(-136, -91)], "A14": [(-187, -10)],
    "A25": [(-152, 138)], "A18": [(-192, 186)], "A19": [(-111, 186)], "A26": [(-156, 202)],
    "A05": [(-170, 297)], "A06": [(-285, 297)],
    "A07": [(-223, 365), (-281, 371), (-176, 371)],
    "A09": [(-271, 201), (-294, 175), (-243, 168)], "A08": [(-287, 235), (-254, 235)],
    "A17": [(-341, 240)], "A15": [(-392, 162)], "B11": [(-402, 213)],
    "A16": [(-408, 299)], "A20": [(-374, 389)], "B12": [(-446, 389), (-439, 404)],
    "A21": [(-24, 406)], "D01": [(90, 406), (35, 414), (136, 414)],
    "B13": [(182, 341)], "B14": [(189, 383)], "B15": [(189, 407)],
    "A22": [(209, 281)], "A24": [(238, 129)], "A23": [(250, 169)],
    "D02": [(256, 206), (266, 243)], "B16": [(307, 239)], "B07": [(10, -187)],
    "B08": [(-247, 47)], "B09": [(-311, -19)], "B10": [(-315, -147)],
}
for i, x, z in [
        (29,-368,-244),(30,-258,-240),(26,-440,-192),(27,-385,-192),(28,-283,-192),
        (25,-471,-131),(24,-470,-97),(20,-470,-60),(19,-470,-39),(23,-311,-6),
        (22,-312,21),(21,-312,59),(9,-316,90),(10,-247,90),
        (7,-330,141),(6,-289,141),(5,-244,141),
        *[(18-i,-440,z) for i,z in enumerate([-13,21,59,90])],
        *[(14-i,-385,z) for i,z in enumerate([-13,21,59,90])]]:
    ANCHORS[f"R{i:02}"] = [(x,z)]
for i, (x,z) in enumerate([(-318,-673),(-302,-633),(-277,-594),(-250,-556),(-228,-700),
                            (-211,-659),(-225,-501),(-206,-454),(-195,-409),(-166,-348)],31):
    ANCHORS[f"R{i}"] = [(x,z)]  # Four staggered bays per northern residence.


def mass_owner(label):
    x,z = map(float,label.split("@")[1].split(","))
    candidates = [k for k, points in ANCHORS.items()
                  if any(hypot(x-u,z-v) < (28 if z < -320 else 1) for u,v in points)]
    if len(candidates) != 1:
        raise ValueError((label, candidates))
    return candidates[0]


SIGNS = {
    "A01": "牢记嘱托强农报国", "A02": "1952 工 学 院 COLLEGEOFENGINEERING",
    "A03": "第三教学楼", "A04": "食品学院", "A05": "第一教学楼", "A06": "第二教学楼",
    "A07": "主楼", "A08": "老图书馆",
    "A10": "信电学院 信息与电气工程学院 COLLEGEOFINFORMATIONANDELECTRICALENGINEERING",
    "A12": "农业水资源高效利用全国重点实验室 STATEKEYLABORATORYOFEFFICIENTUTILIZATIONOFAGRICULTURALWATERRESOURCES",
    "A13": "报告厅", "A14": "机械工程训练中心", "A15": "理学院", "A16": "金工楼",
    "A22": "国际学院楼", "A23": "八号楼", "B01": "体育馆 中国农业大学体育馆 CHINAAGRICULTURALUNIVERSITYGYMNASIUM",
    "B05": "P", "D01": "学生一号公寓", "D02": "学生二号公寓",
    "D03": "学生3号公寓 出口 请刷卡 入口 投入口 公三食堂 垃圾集中投放点",
    "G01": "共享单车 禁止入内 东校区北门",
    "S05": "解民生之多艰 育天下之英才", "S06": "工学院", "S08": "1 2 3 4 5 6 7 8",
    "S11": "体育馆南 公交站", "S12": "机动车 石板房南路 SHIBANFANGNANLU 西 东",
    "S13": "图书馆↑ CAU 奥运体育馆↓ 工学院← 图书馆←", "S14": "校园班车",
    **{k:v for k,v in NAMES.items() if k.startswith("G") and k != "G01"}
}
SIGN_OWNER = {s:k for k,v in SIGNS.items() for s in v.split()}


def owner(obj):
    label = obj.get("模型分组")
    x,y,_ = obj.location
    if not label:
        text = "".join(obj["标识文字"].split())
        if text == "中国农业大学":
            return "G01" if y > 0 else "S14"
        if text == "第三教学楼" and x > -70:
            return "S06"  # wayfinding posts, not the building entrance
        return SIGN_OWNER[text]
    group, part = label.split("/",1)
    code = group[:2]
    if code in ("01","02","03","04","05","06") or "阅览室玻璃门" in part:
        return "A01"
    if code == "07":
        return "A01" if "门槛" in part else "S03"
    if code == "08":
        return {"08 常季地被":"V02","08 常季水渠":"V03"}.get(obj.users_collection[0].name,"S04")
    if code == "11":
        return "S07" if part.startswith("院前") else "D03"
    if code == "12":
        if "公交站台" in part:
            return "S11"
        return "B02" if part.startswith(("北侧","两馆之间")) else "B01"
    if code == "14" and "常绿" in label:
        return "V01"
    if code == "14" or label.startswith("23 冬季/乔木"):
        area = 1 if y > 150 else 2 if y < -145 else 3 if x < -150 else 4 if x > 75 else 0
        return f"V{1 if code == '14' else 2}{area}"
    if code == "15":
        return "S19" if part == "东侧下沉通道" else "S14"
    if code == "19":
        return "S05" if "木花箱" in part else "A01"
    if code == "20":
        return {"水院":"A11","信电":"A10","农业":"A12","实验":"S14","附楼":"B05","路面":"S19"}[part[:2]]
    if code == "21":
        return {"体育馆低翼和附馆":"B03","公寓南侧单车":"S17"}.get(part,"S08")
    if code == "22":
        if part.startswith("家属区南立面"):
            return "R41" if x < -90 else "R42"
        if part.startswith("家属区"):
            return "R"+part[3:5]
        return "G01" if part.startswith(("石柱","灰钢板")) else "S12"
    if code == "23":
        return "V05" if part.startswith("水渠") else "V06" if part.startswith("挡风被") else "V04"
    if code == "24":
        return {"图书馆":"S15","工学院":"S16","三号公":"S17"}[part[:3]]
    if code == "25":
        if part.startswith("单栋@"):
            return mass_owner(part)
        return {"校道、步道与滨河绿带":"S02"}[part]
    if group == "26 西北角":
        return "S05" if "双步道" in part else "B05"
    if code == "29":
        return "S02" if part.startswith("场地") else "S01"
    return {"09":"S13","10":"A02","13":"X01","16":"S13","26":"A03","27":"A04","28":"S06"}[code]


# Only disconnected components are separated. All vertices of every face must agree.
def gate(x,y,material):
    if x < -480:
        return "G04" if y > 0 else "G03"
    if x > 0:
        return "G02"
    if y < -420:
        return "G05" if x < -260 else "G06" if x < -135 else "G07"
    return "S18" if y < -380 else "A07"


def across_river(x,y,material):
    if x < 90:
        return "X02"
    if x < 107.5:
        return "X03"
    if x < 130:
        return "X04"
    return "X05" if y > 152 else "X06"


MIXED = {
    "22 北门/水院东立面和沿路配楼": lambda x,y,m: "A11" if x < -53 else "B06",
    "26 第三教学楼/北门与院内入口": lambda x,y,m: "A04" if y < -70 else "A03",
    "25 校园/校门与路旁树列": gate,
    "25 校园/简化建筑与屋檐": across_river,
    "25 校园/球场场地": lambda x,y,m: "S09" if x < 76 else "S10",
    "21 运动场/彩绘水塔和场边树阵": lambda x,y,m: "S08" if m.startswith(("07 ","08 ")) else "B04",
}
