/* ============================================================
  梅花易数引擎 · 浏览器版
  移植自 miniprogram/utils/meihua.js（规则逐字未改）
  依赖 window.AeonLunar（engine/lunar.js 先加载）
  全局导出：window.AeonMeihua
   ============================================================ */
(function () {
'use strict';

var LUNAR = window.AeonLunar || {};
var solar2lunar = LUNAR.solar2lunar;
var DI_ZHI = LUNAR.DI_ZHI || ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];

/* ---------- 基础表 ---------- */

const GUA_LIST = ['乾','兑','离','震','巽','坎','艮','坤'];
const NUM_TO_GUA = ['','乾','兑','离','震','巽','坎','艮','坤'];
const GUA_TO_NUM = { 乾:1, 兑:2, 离:3, 震:4, 巽:5, 坎:6, 艮:7, 坤:8 };
const GUA_WUXING = { 乾:'金', 兑:'金', 离:'火', 震:'木', 巽:'木', 坎:'水', 艮:'土', 坤:'土' };
const GUA_SYMBOL = { 乾:'☰', 兑:'☱', 离:'☲', 震:'☳', 巽:'☴', 坎:'☵', 艮:'☶', 坤:'☷' };
const GUA_DIR = { 乾:'西北', 兑:'正西', 离:'正南', 震:'正东', 巽:'东南', 坎:'正北', 艮:'东北', 坤:'西南' };
const GUA_YAO = {
  乾:[1,1,1], 兑:[1,1,0], 离:[1,0,1], 震:[1,0,0],
  巽:[0,1,1], 坎:[0,1,0], 艮:[0,0,1], 坤:[0,0,0],
};

const YAO_KEY = {};
GUA_LIST.forEach((g) => { YAO_KEY[GUA_YAO[g].join('')] = g; });

const SHENG = { 金:'水', 水:'木', 木:'火', 火:'土', 土:'金' };
const KE = { 金:'木', 木:'土', 土:'水', 水:'火', 火:'金' };

const HOUTIAN_NUM = { 坎:1, 坤:2, 震:3, 巽:4, 乾:6, 兑:7, 艮:8, 离:9 };
const HOUTIAN_DIR_OPTIONS = [
  { value:'坎', label:'正北', num:1 },
  { value:'坤', label:'西南', num:2 },
  { value:'震', label:'正东', num:3 },
  { value:'巽', label:'东南', num:4 },
  { value:'乾', label:'西北', num:6 },
  { value:'兑', label:'正西', num:7 },
  { value:'艮', label:'东北', num:8 },
  { value:'离', label:'正南', num:9 },
];

const RELATION_INFO = {
  用生体: { jiXiong:'优',   score:2,  desc:'外有助力，事多顺遂。' },
  体克用: { jiXiong:'平顺', score:1,  desc:'自身能掌控，但需费力。' },
  比和:   { jiXiong:'顺',   score:1,  desc:'体用同气，和谐顺遂。' },
  体生用: { jiXiong:'偏逆', score:-1, desc:'自身耗泄，付出偏多。' },
  用克体: { jiXiong:'重慎', score:-2, desc:'受制于人，阻碍较多。' },
};

const YAO_NAMES = ['初','二','三','四','五','上'];

const HEX_NAMES = {
  乾:{乾:'乾为天',兑:'天泽履',离:'天火同人',震:'天雷无妄',巽:'天风姤',坎:'天水讼',艮:'天山遁',坤:'天地否'},
  兑:{乾:'泽天夬',兑:'兑为泽',离:'泽火革',震:'泽雷随',巽:'泽风大过',坎:'泽水困',艮:'泽山咸',坤:'泽地萃'},
  离:{乾:'火天大有',兑:'火泽睽',离:'离为火',震:'火雷噬嗑',巽:'火风鼎',坎:'火水未济',艮:'火山旅',坤:'火地晋'},
  震:{乾:'雷天大壮',兑:'雷泽归妹',离:'雷火丰',震:'震为雷',巽:'雷风恒',坎:'雷水解',艮:'雷山小过',坤:'雷地豫'},
  巽:{乾:'风天小畜',兑:'风泽中孚',离:'风火家人',震:'风雷益',巽:'巽为风',坎:'风水涣',艮:'风山渐',坤:'风地观'},
  坎:{乾:'水天需',兑:'水泽节',离:'水火既济',震:'水雷屯',巽:'水风井',坎:'坎为水',艮:'水山蹇',坤:'水地比'},
  艮:{乾:'山天大畜',兑:'山泽损',离:'山火贲',震:'山雷颐',巽:'山风蛊',坎:'山水蒙',艮:'艮为山',坤:'山地剥'},
  坤:{乾:'地天泰',兑:'地泽临',离:'地火明夷',震:'地雷复',巽:'地风升',坎:'地水师',艮:'地山谦',坤:'坤为地'},
};

const HEX_MEANING = {
  '乾为天':'刚健中正，自强不息','天泽履':'如履薄冰，循礼而行','天火同人':'与人同心，合作可成','天雷无妄':'不妄为，守正免灾',
  '天风姤':'不期而遇，宜防纠缠','天水讼':'争讼不利，宜和解','天山遁':'退避隐忍，守静为宜','天地否':'闭塞不通，宜守待时',
  '泽天夬':'决断果行，去恶务尽','兑为泽':'和悦相说，利于沟通','泽火革':'变革求新，顺时而改','泽雷随':'随顺时势，择善而从',
  '泽风大过':'负重过甚，宜缓不宜急','泽水困':'困顿受制，宜守正待援','泽山咸':'感应相与，情意相通','泽地萃':'聚集相逢，人气汇聚',
  '火天大有':'大有收获，宜谦以守','火泽睽':'意见相违，求同存异','离为火':'光明附丽，宜守中道','火雷噬嗑':'咬合去梗，宜明断是非',
  '火风鼎':'鼎新调养，稳重图变','火水未济':'事未完成，尚需努力','火山旅':'旅居在外，宜安分随缘','火地晋':'晋升上进，逐步上升',
  '雷天大壮':'气势壮盛，宜正不宜妄','雷泽归妹':'嫁娶之事，宜守正防失','雷火丰':'丰大旺盛，盛极宜防衰','震为雷':'震动惊惧，宜镇静自守',
  '雷风恒':'恒久不变，守常能久','雷水解':'解冻释疑，困难渐解','雷山小过':'小有过越，宜谨小慎微','雷地豫':'愉悦和乐，宜防懈怠',
  '风天小畜':'小有积蓄，宜畜养待时','风泽中孚':'诚信中实，以诚感人','风火家人':'家道和顺，宜正内而外','风雷益':'增益受益，宜积极进取',
  '巽为风':'顺风而入，宜谦顺渐进','风水涣':'涣散流通，宜聚而不散','风山渐':'循序渐进，不宜躁进','风地观':'观察观望，宜静观其变',
  '水天需':'等待时机，宜守正待时','水泽节':'节制有度，宜适可而止','水火既济':'事已成，宜守成防变','水雷屯':'初创艰难，宜稳步图进',
  '水风井':'井养不穷，宜守常济人','坎为水':'重重险陷，宜守正防险','水山蹇':'行路艰难，宜止以待援','水地比':'亲比相辅，宜择善而从',
  '山天大畜':'大有蓄积，宜厚积薄发','山泽损':'损下益上，宜减省自律','山火贲':'文饰华美，宜重质不重表','山雷颐':'颐养正道，宜谨言慎食',
  '山风蛊':'积弊待治，宜整饬革新','山水蒙':'蒙昧待启，宜求教明师','艮为山':'止而不行，宜安守本分','山地剥':'剥落衰退，宜静守待时',
  '地天泰':'通达顺畅，上下交泰','地泽临':'临事而治，宜顺势而为','地火明夷':'光明受伤，宜韬光养晦','地雷复':'一阳来复，宜静待转机',
  '地风升':'上升渐进，宜稳步上升','地水师':'用众行险，宜谨慎有谋','地山谦':'谦逊有德，宜低调行事','坤为地':'厚德载物，宜顺承守正',
};

const GUA_XIANG = {
  乾:{ meaning:'天、圆、刚健，主权威、刚果。', person:'父、领导、长者、权威', body:'首、肺、骨、大肠', thing:'天、圆、金属、珠宝、政府', dir:'西北', time:'秋、戌亥月' },
  兑:{ meaning:'泽、悦、口舌，主言语、欢悦。', person:'少女、口才之人、教师', body:'口、舌、肺、齿', thing:'泽、饮食、乐器、金属', dir:'正西', time:'秋、酉月' },
  离:{ meaning:'火、明、丽，主文书、光明。', person:'中女、文人、目疾者', body:'目、心、小肠', thing:'火、电子、文书、战争', dir:'正南', time:'夏、午月' },
  震:{ meaning:'雷、动、惊，主变动、行动。', person:'长男、动者、司机', body:'足、肝、神经', thing:'雷、车、声音、武', dir:'正东', time:'春、卯月' },
  巽:{ meaning:'风、入、顺，主渗透、反复。', person:'长女、商人、风行者', body:'股、胆、气管', thing:'风、木、绳、长物', dir:'东南', time:'春、辰巳月' },
  坎:{ meaning:'水、险、陷，主劳苦、暗昧。', person:'中男、盗贼、水上人', body:'耳、肾、膀胱', thing:'水、酒、鱼、暗', dir:'正北', time:'冬、子月' },
  艮:{ meaning:'山、止、阻，主停滞、等待。', person:'少男、山中人、僧道', body:'手、脾、背', thing:'山、石、门、墓', dir:'东北', time:'四季、丑寅月' },
  坤:{ meaning:'地、顺、容，主包容、缓慢。', person:'母、老妇、农民', body:'腹、脾、胃', thing:'地、布、田、众', dir:'西南', time:'四季、未申月' },
};

const SEASON_INFO = {
  春:{ branches:['寅','卯'], 旺:'木', 相:'火', 休:'水', 囚:'金', 死:'土' },
  夏:{ branches:['巳','午'], 旺:'火', 相:'土', 休:'木', 囚:'水', 死:'金' },
  秋:{ branches:['申','酉'], 旺:'金', 相:'水', 休:'土', 囚:'火', 死:'木' },
  冬:{ branches:['亥','子'], 旺:'水', 相:'木', 休:'金', 囚:'土', 死:'火' },
  四季:{ branches:['辰','戌','丑','未'], 旺:'土', 相:'金', 休:'火', 囚:'木', 死:'水' },
};

const MONTH_BRANCH_BY_LUNAR = ['','寅','卯','辰','巳','午','未','申','酉','戌','亥','子','丑'];

const WAI_YING_TYPES = ['天时','地理','人事','声音','数字','颜色','方向','时间','物象','动静'];

const XIN_FA = [
  '心静：排盘前静心，不急不躁。',
  '心诚：专注所问之事，不杂念。',
  '感通：感而遂通，不强行排盘。',
  '不占：有些事不必占，占多则乱。',
  '善易者不卜：观象知理，不必事事排盘。',
];

const NOTES = [
  '梅花易数解读有主观成分，本工具严格按文档规则整理数据，仅供参考。',
  '不同流派在排盘、体用、时间参考等方面有差异，结果可能不同。',
  '取象灵活，需结合所问之事与实际情况综合判断。',
  '外应是卦盘的印证，不是替代；突发、异常的外应力量更强。',
  '本工具不涉及医疗、法律、投资等专业建议。',
];

/* ---------- 问事解读：话题取象、五行流转、本互变叙事 ---------- */

/* 同卦格局（本/互/变上下卦相同）：XX 气叠加、纯 X 之象 */
const SAME_GUA_NOTE = {
  '乾乾': '**上下皆乾**——纯阳之卦，阳气极盛、刚健叠加，凡事宜刚断果行、不宜柔滞',
  '坤坤': '**上下皆坤**——纯阴之卦，阴气厚藏、柔顺承载，凡事宜顺势守柔、不宜强争',
  '唱唱|离离': '**上下皆离**——双明之卦，火光叠加、光明焕发，凡事宜昭明显扬、不宜隐匿',
  '震震': '**上下皆震**——双雷之卦，雷威叠加、震动剧烈，凡事宜速断果行、不宜拖延',
  '巽巽': '**上下皆巽**——双风之卦，风行叠加、渗透反复，凡事宜渐入渐出、不宜强冲',
  '坎坎': '**上下皆坎**——重坎之卦，险陷叠加、忧劳重重，凡事宜守正避险、不宜冒进',
  '艮艮': '**上下皆艮**——重艮之卦，山止叠加、止而不动，凡事宜静守待时、不宜妄动',
  '兑兑': '**上下皆兑**——双泽之卦，悦泽叠加、口舌相向，凡事宜和悦沟通、不宜争辩',
};

/* 体克用 话题化实操建议（合作/创意类场景：收敛即克制） */
const RELATION_ADVICE_TOPIC = {
  love:    { '体克用': '——创意/感情场景：克制对方的最优策略是「我方收敛不外溢」，少说少给，对方自然失势。' },
  work:    { '体克用': '——职场/合作场景：克制对方的最优策略是「我方不主动发声」，让对方先表态，我据其后发制人。' },
  study:   { '体克用': '——学术场景：克制对方的最优策略是「我方守住原创先发权」，减少过早分享，让对方难以参照。' },
};

/* 八卦卦德（象义流转用） */
const GUA_DE_SIMPLE = { 乾:'刚健', 兑:'喜悦', 离:'光明', 震:'行动', 巽:'进入', 坎:'险陷', 艮:'停止', 坤:'顺承' };

/* 所测之事的话题识别
 * hard：硬话题词——所指为明确「事」而非「人」，命中即优先于感情人称词（老公/老婆…）。
 * 例：「老公的案件」按官司解，不按感情解；「和老婆吵架」不含硬词，仍按感情解。
 */
const TOPIC_DEFS = [
  { key:'work',    label:'工作职场', words:['请假','调休','休假','上班','加班','工作','离职','辞职','跳槽','升职','升迁','面试','考核','项目','出差','调岗','领导','老板','上司','同事','职场','业绩','转正','述职','招聘','兼职','岗位','工资','薪资'] },
  { key:'love',    label:'感情婚恋', words:['感情','恋爱','喜欢','表白','相亲','结婚','婚姻','分手','复合','离婚','对象','脱单','暗恋','前任','情人','男朋友','女朋友','交往','挽回','姻缘','追求','老婆','老公','妻子','丈夫','媳妇','太太','爱人','白头到老','伴侣','另一半'] },
  { key:'wealth',  label:'财运求财', words:['财运','求财','赚钱','投资','生意','买卖','收入','欠款','讨债','还钱','合伙','股票','基金','破财','赚','亏','借款','贷款','发财'] },
  { key:'study',   label:'学业考试', words:['考试','高考','中考','考研','考公','学习','升学','成绩','论文','答辩','证书','上岸','复习','挂科','录取','分数','课题','导师','课题组','导师组','师门','开题','答辩','发论文','学术','科研','师兄','师姐','同门','师弟','师妹'] },
  { key:'health',  label:'健康疾病', hard:['生病','病','手术','住院','确诊','心脏','心','肝','胆','肾','肺','胃','脾','脾胃','脑','血压','血糖','血脂','血管','骨头','骨折','癌症','肿瘤','癌','瘤'], words:['生病','病','身体','健康','手术','怀孕','怀孕','生育','康复','体检','吃药','住院','确诊','美容','医美','超声炮','微整','光子','激光','整形','瘦脸','注射','玻尿酸','肉毒','抗衰','除皱','皮肤','脸上','脸部','心脏','心','肝','胆','肾','肺','胃','脾','脾胃','脑','血压','血糖','血脂','血管','骨头','骨折','癌症','肿瘤','癌','瘤','头','眼','眼睛','耳朵','牙','牙齿','鼻子','喉咙','嗓子','神经','经期','月经','失眠','便秘','上火','发炎','发烧','咳嗽','过敏'] },
  { key:'travel',  label:'出行走动', words:['出行','旅行','旅游','搬家','航班','高铁','动车','路上','出发','返程','回家','行程','远行','门票','预约','约不到','约不上','抢票','景点','景区','入园','进园'] },
  { key:'lawsuit', label:'官司是非', hard:['案件','官司','诉讼','判决','开庭','立案','赌博','判刑','坐牢','拘留','被抓','涉案','报警','派出所','罚款','刑'], words:['案件','官司','诉讼','纠纷','吵架','矛盾','仲裁','是非','小人','举报','投诉','维权','争端','赌博','判决','开庭','立案','判刑','坐牢','拘留','被抓','涉案','报警','派出所','罚款','律师','刑期','偷偷','抄袭','剽窃','偷用','盗用','冒名','仿冒'] },
  { key:'seek',    label:'寻人寻物', words:['找到','丢失','寻人','寻物','丢了','找回','失物','下落','在哪','哪儿','哪里','何处','什么地方','哪个','地方','找不到','放哪','放在哪','藏哪','去哪'] },
];

/* 分话题八卦象义：问什么事，就取什么事之象 */
const TOPIC_GUA_YI = {
  work:    { 乾:'领导、权威、决策层', 兑:'沟通、口舌、同事之悦', 离:'文书、明面规章', 震:'变动、启动、雷厉风行', 巽:'调令、申请、文书流转', 坎:'暗中周折、劳碌', 艮:'停止、暂停、守候', 坤:'众人、顺从、包容' },
  love:    { 乾:'强势一方、父辈长辈', 兑:'喜悦、甜言、少女', 离:'热情、瞩目、中女', 震:'心动、行动、长男', 巽:'细语、传闻、长女', 坎:'陷溺、暧昧、纠葛', 艮:'阻隔、停滞、观望', 坤:'包容、守候、母性' },
  wealth:  { 乾:'大财、本金、金玉', 兑:'口舌之财、小利', 离:'明账、文书之财', 震:'来去匆匆之财', 巽:'进退之财、市利', 坎:'暗损、流失', 艮:'积存、止住', 坤:'田土、不动产' },
  study:   { 乾:'名次、名校、严师', 兑:'讲习、口试', 离:'文书、文明、上榜', 震:'发奋、开窍', 巽:'入微、笔记、文书', 坎:'苦读、磨砺', 艮:'静定、专注', 坤:'厚积、踏实' },
  health:  { 乾:'头、肺、骨', 兑:'口、舌、齿', 离:'目、心', 震:'肝、足、神经', 巽:'股、胆、风疾', 坎:'耳、肾、水湿', 艮:'背、脾、手', 坤:'腹、胃、脾' },
  travel:  { 乾:'远行、西北', 兑:'口舌、正西', 离:'明途、正南', 震:'车马、正东、迅捷', 巽:'票据预约、文书凭证、东南', 坎:'水路、险陷、正北', 艮:'山阻、景区山岳、东北', 坤:'平陆、西南、缓慢' },
  lawsuit: { 乾:'官府、官长', 兑:'争辩、口舌', 离:'文书、明断', 震:'惊动、发作', 巽:'进退未定', 坎:'暗亏、陷阱', 艮:'止讼、了结', 坤:'大众、和解' },
  seek:    { 乾:'贵重之物、金属', 兑:'有损可修之物', 离:'明处可见之物', 震:'动处、有声之处', 巽:'草木、绳索、飘动之处', 坎:'水边、暗处', 艮:'近处、止处、山上', 坤:'低处、土中、布帛' },
  general: { 乾:'主导、权威', 兑:'喜悦、口舌', 离:'光明、文书', 震:'行动、变动', 巽:'渗透、出入', 坎:'险陷、劳苦', 艮:'停止、阻滞', 坤:'柔顺、包容' },
};

/* 特殊格局：卦名 → 象义断语 */
const SPECIAL_HEX = {
  '天地否':'乾升坤降、两不相交，有背离、分离之象',
  '地天泰':'天地交泰、上下相通，有通达、和合之象',
  '水火既济':'水火相交、各正其位，事有归着、落定之象',
  '火水未济':'阴阳失位、未能相交，事未落定、尚需磨合之象',
  '天风姤':'一柔遇五刚，不期而遇，常牵涉男女情缘、意外机缘',
  '雷风恒':'雷风相与，恒久守常，事能长久之象',
  '风水涣':'风行水上，涣然冰释，有离散、消解之象',
  '山地剥':'阴长阳消，剥落将尽，宜顺时而止之象',
  '地雷复':'一阳来复，剥极必复，有转机、回归之象',
  '泽天夬':'刚决柔，果决去滞，宜决断了结之象',
  '天雷无妄':'守正无为，不可妄动；其九五爻辞"无妄之疾，勿药有喜"，主虚惊一场、不必治而自安',
  '水山蹇':'前有险阻，宜止不宜进之象',
  '雷水解':'雷雨作而险散，困难纾解之象',
  '火泽睽':'二女同居、其志不同行，背离、分歧、对立之象',
  '雷泽归妹':'少女从长男，情有所趋而位有失正之象',
  '泽山咸':'山上有泽，二气相感以通，情意感通之象',
  '风火家人':'一家之内，各正其位，家道和顺之象',
  '泽火革':'二女同居其志不相得，水火相息，变革之象',
  '火山旅':'火在山上，行旅在外，小亨可安，出行得所归宿之象',
  '天火同人':'天火同明，与人同心，和同共济之象',
  '地风升':'地中生木，积小成高，循序渐进上升之象',
  '水天需':'云上于天，待时而动，宜守正缓图之象',
};

/* 所求为「离开 / 分开」类：分离之象反为得偿所愿 */
const SEPARATION_WORDS = ['请假','调休','休假','离职','辞职','离开','分开','分手','离婚','退出','撤离','脱离','退学','解约','调走'];

/* ---------- 深度解读素材（结论先行的叙事式输出） ---------- */

/* 变卦终局形态：直接决定「问题的答案」——成（落定）/久（维系）/散（离散）/变（动荡）/滞（待时） */
const ENDING_TYPE = {
  成: ['水火既济','地天泰','火天大有','火风鼎','风雷益','水地比','泽地萃','雷火丰','地泽临','地雷复','山天大畜','雷天大壮','天泽履','水风井','地风升','火地晋','风山渐','天火同人','水泽节','乾为天'],
  久: ['雷风恒','风火家人','风泽中孚','艮为山','坤为地','巽为风','山地谦'],
  散: ['火泽睽','风水涣','天水讼','山地剥','天山遁','泽火革','雷水解','天地否','泽水困','火雷噬嗑','雷泽归妹','泽天夬'],
  变: ['震为雷','天雷无妄','山风蛊','泽雷随','离为火','火山旅','火水未济'],
  滞: ['水雷屯','水山蹇','坎为水','风天小畜','水天需','地火明夷','雷山小过','雷地豫','风地观'],
};
const ENDING_DESC = {
  成: '事有归着、终能落定',
  久: '守常能久、归于维系',
  散: '离散背离、了断分离',
  变: '动荡变更、翻出新局',
  滞: '受阻滞留、待时而动',
};
function endingTypeOf(name) {
  for (const t in ENDING_TYPE) if (ENDING_TYPE[t].indexOf(name) >= 0) return t;
  return '变';
}

/* 是非之问：直接作答，不再给五档倾向
   覆盖「能不能」「会不会」以及「我能…吗 / 会…吗 / 可以…吗」 */
const YES_NO_RE = /会不会|能不能|能否|可否|成不成|是不是|有没有|可不可以|行不行|会不会成|能不能成|能[^吗]{0,6}吗|会[^吗]{0,6}吗|可以[^吗]{0,6}吗/;

/* 爻位通用义（无爻辞收录时的兜底提示） */
const YAO_POS_MEANING = {
  1: '事在萌始，机微初现——宜观察蓄力，不宜急进',
  2: '居内卦之中，得中之位——宜就低不就高、守中行事，反能无咎',
  3: '内外之际，多凶多惧之位——事在转折关口，宜谨慎过渡',
  4: '近君之位，多惧——宜进退有度、留有余地',
  5: '君位得中，事之主位——宜以主导之姿定夺，当断则断',
  6: '事之终位，物极之位——宜收束了结，不宜再启新局',
};

/* 已测卦爻辞库（按测试用例逐步收录，未收录走爻位通用义） */
const YAO_TEXT = {
  '乾为天':   { 1:'潜龙勿用', 2:'见龙在田，利见大人', 3:'君子终日乾乾，夕惕若厉，无咎', 4:'或跃在渊，无咎', 5:'飞龙在天，利见大人', 6:'亢龙有悔' },
  '雷风恒':   { 1:'浚恒，贞凶', 2:'悔亡', 3:'不恒其德，或承之羞，贞吝', 4:'田无禽', 5:'恒其德，贞；妇人吉，夫子凶', 6:'振恒，凶' },
  '雷山小过': { 1:'飞鸟以凶', 2:'过其祖，遇其妣；不及其君，遇其臣，无咎', 3:'弗过防之，从或戕之，凶', 4:'无咎，弗过遇之；往厉必戒', 5:'密云不雨，自我西郊；公弋取彼在穴', 6:'弗遇过之，飞鸟离之，凶' },
  '火风鼎':   { 1:'鼎颠趾，利出否', 2:'鼎有实，我仇有疾，不我能即，吉', 3:'鼎耳革，其行塞；雉膏不食，方雨亏悔，终吉', 4:'鼎折足，覆公餗，其形渥，凶', 5:'鼎黄耳，金铉，利贞', 6:'鼎玉铉，大吉，无不利' },
  '山天大畜': { 1:'有厉，利已', 2:'舆说輹', 3:'良马逐，利艰贞；曰闲舆卫，利有攸往', 4:'童牛之牿，元吉', 5:'豶豕之牙，吉', 6:'何天之衢，亨' },
  '天火同人': { 1:'同人于门，无咎', 2:'同人于宗，吝', 3:'伏戎于莽，升其高陵，三岁不兴', 4:'乘其墉，弗克攻，吉', 5:'同人先号咷而后笑，大师克相遇', 6:'同人于郊，无悔' },
  '离为火':   { 1:'履错然，敬之，无咎', 2:'黄离，元吉', 3:'日昃之离，不鼓缶而歌，则大耋之嗟，凶', 4:'突如其来如，焚如，死如，弃如', 5:'出涕沱若，戚嗟若，吉', 6:'王用出征，有嘉折首，获匪其丑，无咎' },
  '天风姤':   { 1:'系于金柅，贞吉；有攸往，见凶', 2:'包有鱼，无咎，不利宾', 3:'臀无肤，其行次且，厉，无大咎', 4:'包无鱼，起凶', 5:'以杞包瓜，含章，有陨自天', 6:'姤其角，吝，无咎' },
  '风水涣':   { 1:'用拯马壮，吉', 2:'涣奔其机，悔亡', 3:'涣其躬，无悔', 4:'涣其群，元吉', 5:'涣汗其大号，涣王居，无咎', 6:'涣其血，去逖出，无咎' },
  '风泽中孚': { 1:'虞吉，有它不燕', 2:'鸣鹤在阴，其子和之', 3:'得敌，或鼓或罢，或泣或歌', 4:'月几望，马匹亡，无咎', 5:'有孚挛如，位正当也', 6:'翰音登于天，贞凶' },
};

/* 收录卦动爻白话提示（覆盖通用爻位义，避免爻辞与通用义打架） */
const YAO_HINT = {
  '乾为天':   { 1:'时机未到，宜藏锋蓄力，不宜崭露头角', 2:'可以显露能力，寻求贵人或平台', 3:'勤奋戒惧，可保无咎', 4:'进退皆可，关键一跃看时机', 5:'大展身手，宜居高顺势', 6:'物极必反，过刚过满则生悔' },
  '雷风恒':   { 1:'一开始就深挖不止，反致凶险，宜循序渐进', 2:'守中而行，悔吝可消', 3:'三心二意将招致羞辱，宜专一', 4:'久无所获，方法或对象可能不对，宜调整', 5:'守柔持久则吉，刚躁则凶', 6:'躁动不安，反坏长久，宜静守' },
  '雷山小过': { 1:'起步过急过高，易招凶险，宜低飞', 2:'不攀高标准，就低接物，反能无咎', 3:'不防范则可能被伤害，宜谨慎', 4:'适可而止，前进有戒', 5:'蓄势待发，宜暗中精准出手', 6:'过度冒进，孤立无援，凶' },
  '火风鼎':   { 1:'先颠覆旧局、淘汰糟粕，反有利', 2:'实力在握，小人无法靠近，吉', 3:'暂时受阻，雨来则通，终吉', 4:'担当过重、德不配位，凶险', 5:'得中正之位，利于稳健持守', 6:'温润以成，大吉' },
  '山天大畜': { 1:'有危险，止步有利，不宜妄动', 2:'暂时脱辐，停车修整，不是坏事', 3:'虽良马驰骋，亦须守正练武，方可远行', 4:'防患于未然，元吉', 5:'从根本上解决问题，吉', 6:'大道畅通，亨达' },
  '天火同人': { 1:'出门即可同人，无私心则无咎', 2:'只同自己人，格局偏小，有所憾', 3:'暗藏敌意、居高窥伺，久无所成', 4:'虽欲进攻，终能自止，转吉', 5:'先悲后喜，同心者终相遇', 6:'与人和同于外，虽无成亦无咎' },
  '离为火':   { 1:'起步错乱，心存敬畏则无咎', 2:'守中得正，大吉', 3:'老人不歌则嗟，宜乐天知命', 4:'突发之灾，宜防火急与冒进', 5:'忧惧自警，终获吉祥', 6:'果断行动，有斩获但不可滥杀' },
  '天风姤':   { 1:'以制动，守正则吉，妄动则凶', 2:'有所容纳，但不轻与人共享', 3:'坐立不安、进退艰难，虽厉无大咎', 4:'错失所遇，起事则凶', 5:'内含美德，天赐良缘或机遇', 6:'遇于穷末之地，无大咎亦难为功' },
  '风水涣':   { 1:'事初涣散，借力快动则吉，机会窗口在开局，动作要快，忌迟疑观望', 2:'奔向可靠之机，犹豫可消', 3:'舍去小我、不计私利，无悔', 4:'散私党、聚公心，大吉', 5:'发号施令、破旧立新，无咎', 6:'远离仇害、彻底脱险，无咎' },
  '风泽中孚': { 1:'诚信守常则吉，心有旁骛则不安', 2:'以诚感人，同声相应', 3:'情绪起伏，宜守正勿躁', 4:'不贪全、绝私交，无咎', 5:'诚信凝聚人心，正当其位', 6:'虚声过高，宜务实，否则凶' },
};


/* ---------- 健康部位定位：器官→主卦+辅卦+象义（用于健康话题显式输出） ---------- */
const HEALTH_ORGANS = {
  '心脏|心血管|心':{ gua:'坎', main:'离', aux:'乾', yi:'心属火，主血脉、心藏神；心开窍于舌，与小肠相表里' },
  '脾胃|胃肠|消化':{ gua:'坤', main:'坤', aux:'艮', yi:'脾胃属中央土，坤主藏纳（胃/腹），艮主运化（脾/手）' },
  '胃|胃部':       { gua:'坤', main:'坤', aux:'艮', yi:'胃为阳明燥土，主受纳腐熟；坤为腹，艮为脾' },
  '脾|脾脏':       { gua:'艮', main:'艮', aux:'坤', yi:'脾为太阴湿土，主运化升清；艮为阳土主止，坤为阴土主藏' },
  '肝|肝脏':       { gua:'震', main:'震', aux:'巽', yi:'肝属木，主疏泄藏血；震为肝/足，与胆相表里' },
  '胆':            { gua:'巽', main:'巽', aux:'震', yi:'胆为中正之官，与肝相表里；巽主决断' },
  '肾|肾脏|生殖':  { gua:'坎', main:'坎', aux:'坤', yi:'肾属水，主藏精主水；坎为耳/肾/膀胱' },
  '肺|肺脏|呼吸':  { gua:'乾', main:'乾', aux:'兑', yi:'肺属金，主气司呼吸；乾为头/肺/骨，肺开窍于鼻' },
  '大肠':          { gua:'乾', main:'乾', aux:'兑', yi:'大肠与肺相表里，主传导；乾为大肠' },
  '小肠':          { gua:'坎', main:'离', aux:'坎', yi:'小肠与心相表里，主受盛化物；离为心/小肠' },
  '脑|头部|头':    { gua:'乾', main:'乾', aux:'坤', yi:'脑为髓海，乾为头/骨/首；坤为腹' },
  '眼|眼睛|目':    { gua:'坎', main:'离', aux:'巽', yi:'眼为肝之外候，离为目/心' },
  '耳|耳朵':       { gua:'坎', main:'坎', aux:'坤', yi:'坎为耳/肾/膀胱，肾开窍于耳' },
  '鼻|鼻子':       { gua:'坤', main:'乾', aux:'兑', yi:'肺开窍于鼻，乾为肺/头' },
  '口|舌':         { gua:'坤', main:'兑', aux:'坤', yi:'兑为口/舌/齿，心开窍于舌' },
  '牙|牙齿':       { gua:'坎', main:'兑', aux:'乾', yi:'兑为口/舌/齿，乾为骨' },
  '骨头|骨骼|骨':   { gua:'坎', main:'乾', aux:'坤', yi:'肾主骨，乾为骨' },
  '血管|血压|血糖|血脂': {gua:'坎', main:'坎', aux:'离', yi:'心主血脉，坎为肾/水（循环），离为心' },
  '神经|神经|失眠':{ gua:'震', main:'震', aux:'巽', yi:'震为肝/神经，神经与肝风关联' },
  '皮肤|肤|脸上|脸部':{gua:'坤', main:'巽', aux:'艮', yi:'肺主皮毛，巽为风（皮肤纹理），艮为脾（肌肉）' },
};

function detectOrgan(quest) {
  const q = (quest || '');
  for (const pat in HEALTH_ORGANS) {
    const re = new RegExp(`(${pat})`);
    if (re.test(q)) return { organ: q.match(re)[1], ...HEALTH_ORGANS[pat] };
  }
  return null;
}

/* 分话题五档倾向的问事答语 */
const TOPIC_VERDICT = {
  work:    { '优':'所谋可成，宜把握时机积极争取', '顺':'大体可成，顺势推进即可', '平':'成败参半，宜谋定而后动', '慎':'阻力较大，宜缓行或另辟蹊径', '重慎':'时机未至，宜守静蓄力' },
  love:    { '优':'情缘顺遂，宜坦诚相待', '顺':'关系向好，顺其自然', '平':'尚未明朗，宜静观其变', '慎':'阻碍较多，不宜强求', '重慎':'缘分未到，宜先安顿自己' },
  wealth:  { '优':'财气通畅，可适度进取', '顺':'小有进账，稳中求利', '平':'得失相抵，不宜贪进', '慎':'破耗之象，宜守财止损', '重慎':'破财风险高，切忌妄动' },
  study:   { '优':'发挥可期，宜乘势用功', '顺':'稳步向上，功不唐捐', '平':'成绩平平，须再加力', '慎':'状态受阻，宜调整方法', '重慎':'不利大考，宜以稳为主' },
  health:  { '优':'气血通畅，向好之象', '顺':'向愈之象，宜加调养', '平':'病情平稳，宜遵医嘱', '慎':'缠绵之象，宜早就诊', '重慎':'宜高度重视，尽早就医' },
  travel:  { '优':'一路顺遂，可以出行', '顺':'大体顺利，小有周折', '平':'行程平常，留意细节', '慎':'途中多阻，宜改期或谨慎', '重慎':'不利远行，宜暂缓' },
  lawsuit: { '优':'理直气壮，可得公断', '顺':'占理在手，胜负有望', '平':'各执一词，宜求和解', '慎':'形势不利，宜退让息争', '重慎':'切忌硬撼，宜避讼为上' },
  seek:    { '优':'失物可寻，线索明朗', '顺':'有望找回，顺迹而寻', '平':'下落未明，再等等看', '慎':'寻回较难，宜降低期待', '重慎':'恐难寻回，宜舍勿念' },
  general: { '优':'事有可为，宜积极', '顺':'大势平顺，可行', '平':'平顺之中，宜观望', '慎':'阻碍在前，宜谨慎', '重慎':'不宜妄动，守成为上' },
};

/* 体用关系 → 对求测者的含义（取象 × 生克的合成断语，措辞保持中性，不预设立场） */
const RELATION_YI = {
  '用生体': '外来生助，于我有益，事态向我靠拢',
  '体克用': '主动权在我，事可掌控，但需亲力亲为',
  '比和':   '体用一气，内外相合，彼此同气',
  '体生用': '我方付出耗泄，需量力而行',
  '用克体': '受制于外，阻力明显，宜谨慎应对',
};

function detectTopic(quest) {
  const q = (quest || '').trim();
  if (!q) return { key: 'general', label: '所问之事' };
  /* 硬话题词优先：所问为明确之事（案件、生病…）时，即使提及老公/老婆也按事解 */
  for (const t of TOPIC_DEFS) {
    if (t.hard && t.hard.some((w) => q.indexOf(w) >= 0)) return { key: t.key, label: t.label };
  }
  for (const t of TOPIC_DEFS) {
    if (t.words.some((w) => q.indexOf(w) >= 0)) return { key: t.key, label: t.label };
  }
  return { key: 'general', label: '所问之事' };
}

function topicYiOf(topicKey, gua) {
  const map = TOPIC_GUA_YI[topicKey] || TOPIC_GUA_YI.general;
  return map[gua] || TOPIC_GUA_YI.general[gua];
}

/** 上下卦五行流转：气往哪流、谁得益谁耗泄 */
function flowBetween(lower, upper) {
  const lw = GUA_WUXING[lower];
  const uw = GUA_WUXING[upper];
  if (lw === uw) return `下卦${lower}与上卦${upper}同为${lw}，比和一气，内外相合`;
  if (SHENG[lw] === uw) return `下卦${lower}（${lw}）生上卦${upper}（${uw}），气自内向外流，内侧付出而外侧受益`;
  if (SHENG[uw] === lw) return `上卦${upper}（${uw}）生下卦${lower}（${lw}），气自外向内流，得外来生助`;
  if (KE[lw] === uw) return `下卦${lower}（${lw}）克上卦${upper}（${uw}），内制外，主动权在内侧`;
  if (KE[uw] === lw) return `上卦${upper}（${uw}）克下卦${lower}（${lw}），外制内，受外部制约`;
  return '';
}

/** 本互变之间的卦德转换：如 艮（止）→ 巽（动） */
function deChange(oldGua, newGua, posName) {
  if (oldGua === newGua) return '';
  return `${posName}由本卦${oldGua}（${GUA_DE_SIMPLE[oldGua]}）化为${newGua}（${GUA_DE_SIMPLE[newGua]}）`;
}

/* ---------- 两人之问：人位定位与关系叙事 ---------- */

/* 卦之阴阳（阳卦为男、阴卦为女）与所主之人 */
const GUA_YIN_YANG = { 乾:'阳', 震:'阳', 坎:'阳', 艮:'阳', 坤:'阴', 巽:'阴', 离:'阴', 兑:'阴' };
const GUA_REN = { 乾:'老父', 坤:'老母', 震:'长男', 坎:'中男', 艮:'少男', 巽:'长女', 离:'中女', 兑:'少女' };

/* 五行性情（取象写人用） */
const WUXING_XINGQING = { 木:'仁厚进取', 火:'热情急躁', 土:'诚信稳重', 金:'刚毅果决', 水:'智慧柔和' };

/* 两人之问：识别问题中的对方（含性别），用于人位定位 */
const PAIR_DEFS = [
  { other:'老婆',     gender:'female', asker:'male',   words:['老婆','妻子','媳妇','太太','夫人','爱人'] },
  { other:'老公',     gender:'male',   asker:'female', words:['老公','丈夫','先生'] },
  { other:'男朋友',   gender:'male',   asker:'female', words:['男朋友','男友'] },
  { other:'女朋友',   gender:'female', asker:'male',   words:['女朋友','女友'] },
  { other:'母亲',     gender:'female', asker:'',       words:['母亲','妈妈','老妈'] },
  { other:'父亲',     gender:'male',   asker:'',       words:['父亲','爸爸','老爸'] },
  { other:'儿子',     gender:'male',   asker:'',       words:['儿子'] },
  { other:'女儿',     gender:'female', asker:'',       words:['女儿'] },
  { other:'兄弟',     gender:'male',   asker:'',       words:['兄弟','哥哥','弟弟'] },
  { other:'姐妹',     gender:'female', asker:'',       words:['姐妹','姐姐','妹妹'] },
  { other:'对象',     gender:'',       asker:'',       words:['对象','恋人','另一半','伴侣','情人','喜欢的人','相亲对象','对方'] },
  /* 注：单字「她/他」易误触「其他/他们/她们/他人」等上下文，故不单独收录 */
];

/* 所求为「相伴不离」类：变卦呈背离之象时反为不吉 */
const UNION_WORDS = ['白头到老','不分离','不离','一直','永远','长久','在一起','复合','和好','结婚','相伴','白首','走到最后','走下去','长久'];

/* ---------- 寻物之问：方位、高低明暗、遮蔽、容器、可寻性 ---------- */

/* 八卦所主之处（寻物定位用） */
const SEEK_PLACE = {
  乾: '西北方，高处、明处、贵重物品或金属旁',
  兑: '正西方，开口容器、饮食器皿、有破损的杂物处',
  离: '正南方，明处、干燥处、电子电器、窗台旁',
  震: '正东方，动处、门边、走道、常挪动之处',
  巽: '东南方，高处、绳线缠绕处、草木织物之间、窗边通风处',
  坎: '正北方，低处、暗处、水边、凹陷之处',
  艮: '东北方，高处、角落、柜顶床角、静止不动之处',
  坤: '西南方，低处、暗处、土中、布帛织物之下',
};

/* 体用关系 → 可寻性 */
const SEEK_RECOVER = {
  '用生体': '物恋其主，稍候自现——大概率能找回',
  '比和': '物未远离，就在常处——翻找常用之地必得',
  '体克用': '物可寻回，但需费一番翻找功夫',
  '体生用': '物藏得深、寻之费神——需耐心，一时难见',
  '用克体': '寻之费力，恐难寻回——宜降低期待',
};

/* 变卦特殊格局 → 遮蔽/挪动之象 */
const SEEK_HEX_STATE = {
  '山水蒙': '蒙者蔽也——物被遮盖、裹藏，不在明面，视而不见',
  '山地剥': '剥者落也——物被层层压着，挪开杂物方见',
  '风水涣': '涣者散也——物已离开原位，被动过、挪动过',
  '雷水解': '解者散也——物曾被移动，宜往别处寻',
  '火泽睽': '睽者背也——物不在原以为的地方，方向想偏了',
};

/* 互卦特殊格局 → 容器/藏纳之象 */
const SEEK_HEX_CONTAINER = {
  '山雷颐': '颐为口、主含纳——多在抽屉、盒子、包之夹层等容器之内',
  '水雷屯': '屯者难也——塞在狭窄、堆积之处',
  '坎为水': '重重包裹——物外还有包裹，藏得较深',
};

/* ---------- 应期已移除：梅花应期难精，留着易误导。
   仅保留 detectTimeWindow 给未来按日对比类需求用，引擎不再生成「几个月/几季」字样。 ---------- */

const TIME_WINDOW_DEFS = [
  { label:'今天', days:1,   words:['今天','今日'] },
  { label:'明天', days:2,   words:['明天','明日'] },
  { label:'本周', days:7,   words:['这周','本周','这个星期'] },
  { label:'下周', days:14,  words:['下周','下星期','下一个星期'] },
  { label:'本月', days:30,  words:['本月','这个月'] },
  { label:'下月', days:60,  words:['下个月','下月'] },
  { label:'今年', days:365, words:['今年','年底','年内'] },
];

function detectTimeWindow(quest) {
  const q = quest || '';
  for (const d of TIME_WINDOW_DEFS) {
    if (d.words.some((w) => q.indexOf(w) >= 0)) return d;
  }
  return null;
}

/* ---------- 出行方位参考：宜生体之方，避克体之方 ---------- */

const WUXING_DIRS = {
  木: '东、东南',
  火: '正南',
  土: '东北、西南',
  金: '正西、西北',
  水: '正北',
};

function travelDirNote(tiGua) {
  const tiWx = GUA_WUXING[tiGua];
  const shengWx = Object.keys(SHENG).find((e) => SHENG[e] === tiWx);
  const keWx = Object.keys(KE).find((e) => KE[e] === tiWx);
  return `方位参考：宜往${WUXING_DIRS[shengWx]}（${shengWx}生体），避${WUXING_DIRS[keWx]}（${keWx}克体）。`;
}

function detectPair(quest) {
  const q = (quest || '').trim();
  if (!q) return null;
  for (const p of PAIR_DEFS) {
    if (p.words.some((w) => q.indexOf(w) >= 0)) {
      return { otherLabel: p.other, otherGender: p.gender, askerGender: p.asker || '' };
    }
  }
  return null;
}

/* 疑心之问检测：真假探查需更强信号（真假/是真的吗/抄袭/偷用/看出来…）。
   「是否/是不是/有没有」单用多为形势问，会被剔出以免误吞"是否成/能否"。 */
const SUSPICION_PROBES = [
  /* 强真假信号 */
  '是真的','是假的','是真的吗','是真是假','真假','真的吗','假的吗','真的假的',
  '是真的还是','是真是假','是真是假','真的假的',
  /* 偷类信号 */
  '偷偷','背着我','抄袭','剽窃','偷用','盗用','仿冒','冒名','参考我的','是否在偷',
  /* 探查信号 */
  '看出来','看得出来','看穿','怀疑','疑心','知道吗','听说','听说我','听说他','参考我','参考了','参照我','参照了',
];

function detectSuspicion(quest) {
  const q = (quest || '').trim();
  if (!q) return false;
  return SUSPICION_PROBES.some((w) => q.indexOf(w) >= 0);
}

/** 人位定位：以卦之阴阳配问者与对方之性别（如上震长男=我、下兑少女=老婆）；不明则以体卦为问者 */
function assignSelfPos(upper, lower, pair, dongYao) {
  if (pair && pair.askerGender && pair.otherGender) {
    const uFem = GUA_YIN_YANG[upper] === '阴';
    const lFem = GUA_YIN_YANG[lower] === '阴';
    const aFem = pair.askerGender === 'female';
    const oFem = pair.otherGender === 'female';
    if (uFem !== lFem) {
      if (uFem === aFem && lFem === oFem) return 'upper';
      if (uFem === oFem && lFem === aFem) return 'lower';
    }
  }
  /* 兜底：体卦为求测人（动爻在下卦 → 体在上卦） */
  return dongYao <= 3 ? 'upper' : 'lower';
}

/** 两人之间的五行生克：谁生谁、谁克谁；受克一方亦有「让着对方」之意，不单指消耗 */
function pairFlow(selfGua, otherGua, selfLabel, otherLabel) {
  const sw = GUA_WUXING[selfGua];
  const ow = GUA_WUXING[otherGua];
  if (sw === ow) return `${selfLabel}（${selfGua}${sw}）与${otherLabel}（${otherGua}${ow}）比和，同气相守，相处平顺`;
  if (SHENG[sw] === ow) return `${selfLabel}（${selfGua}${sw}）生${otherLabel}（${otherGua}${ow}），我方付出滋养、疼爱对方，对方受惠而我方略有耗泄`;
  if (SHENG[ow] === sw) return `${otherLabel}（${otherGua}${ow}）生${selfLabel}（${selfGua}${sw}），对方付出滋养、疼爱我方，我方受益而对方略有耗泄`;
  if (KE[sw] === ow) return `${selfLabel}（${selfGua}${sw}）克${otherLabel}（${otherGua}${ow}），我方克制、管束对方——对方多让着我、迁就我，受制未必即是消耗`;
  if (KE[ow] === sw) return `${otherLabel}（${otherGua}${ow}）克${selfLabel}（${selfGua}${sw}），对方克制、管束我方——我方多让着对方、迁就对方，受制未必即是消耗`;
  return '';
}

/** 两人之问的深度解读：人位沿用至互卦、变卦，以开始→发展→结果叙事 */
function buildPairReading({ quest, ben, hu, bian, dongYao, finalLabel, topic }) {
  const q = (quest || '').trim();
  const pair = detectPair(q);
  const selfPos = assignSelfPos(ben.upper, ben.lower, pair, dongYao);
  const otherPos = selfPos === 'upper' ? 'lower' : 'upper';
  const selfLabel = '我';
  const otherLabel = pair ? pair.otherLabel : '对方';
  const posName = (p) => (p === 'upper' ? '上卦' : '下卦');
  const guaAt = (g, p) => (p === 'upper' ? g.upper : g.lower);

  const bs = guaAt(ben, selfPos);
  const bo = guaAt(ben, otherPos);
  const hs = guaAt(hu, selfPos);
  const ho = guaAt(hu, otherPos);
  const vs = guaAt(bian, selfPos);
  const vo = guaAt(bian, otherPos);

  const personDesc = (g) => `${g}为${GUA_REN[g]}、五行属${GUA_WUXING[g]}，性情${WUXING_XINGQING[GUA_WUXING[g]]}`;
  const xq = (g) => WUXING_XINGQING[GUA_WUXING[g]];

  /* 人位说明 */
  const genderNote = pair && pair.askerGender
    ? `（问者${pair.askerGender === 'female' ? '为女' : '为男'}，${otherLabel}${pair.otherGender === 'female' ? '为女' : pair.otherGender === 'male' ? '为男' : '性别未明'}）`
    : '';
  const positionText = `两人之问，以卦配人：${posName(selfPos)}${bs}（${GUA_REN[bs]}，阳男阴女）为${selfLabel}之位，${posName(otherPos)}${bo}（${GUA_REN[bo]}）为${otherLabel}之位${genderNote}。此一经定，人位沿用至互卦、变卦不变。`;

  /* 本卦 · 开始（五行生克为主，卦象为辅） */
  const benYi = `问「${q}」为两人之问。本卦${ben.name}，以五行生克为主：${pairFlow(bs, bo, selfLabel, otherLabel)}。卦象为辅：${posName(selfPos)}${bs}为${GUA_REN[bs]}，性情${xq(bs)}，正应${selfLabel}；${posName(otherPos)}${bo}为${GUA_REN[bo]}，性情${xq(bo)}，正应${otherLabel}。两人关系由此开局。`;

  /* 五行流转（人位视角） */
  const flowText = [
    `本卦：${pairFlow(bs, bo, selfLabel, otherLabel)}。`,
    `互卦：${pairFlow(hs, ho, selfLabel, otherLabel)}。`,
    `变卦：${pairFlow(vs, vo, selfLabel, otherLabel)}。`,
    `性情流转：${selfLabel}由「${xq(bs)}」而「${xq(hs)}」而「${xq(vs)}」；${otherLabel}由「${xq(bo)}」而「${xq(ho)}」而「${xq(vo)}」。`,
  ].join('');

  /* 互卦 · 发展（64卦象义为主，五行生克为辅） */
  const huMeaning = HEX_MEANING[hu.name] || '';
  const huSpecial = SPECIAL_HEX[hu.name] ? SPECIAL_HEX[hu.name] : '';
  const huSelfChange = hs === bs ? `${selfLabel}位之${bs}不变` : `${selfLabel}位由${bs}（${xq(bs)}）化为${hs}（${xq(hs)}）`;
  const huOtherChange = ho === bo ? `${otherLabel}位之${bo}不变` : `${otherLabel}位由${bo}（${xq(bo)}）化为${ho}（${xq(ho)}）`;
  const huYi = `互卦${hu.name}，以卦象义为主——${huMeaning}${huSpecial ? '；' + huSpecial : ''}。人位沿用本卦：${posName(selfPos)}仍属${selfLabel}，${posName(otherPos)}仍属${otherLabel}；${huSelfChange}；${huOtherChange}。五行生克为辅：${pairFlow(hs, ho, selfLabel, otherLabel)}。此为两人关系之中间发展。`;

  /* 变卦 · 结果（64卦象义为主，五行生克为辅；谁克谁，谁为背离之主动） */
  const bianMeaning = HEX_MEANING[bian.name] || '';
  const bianSpecial = SPECIAL_HEX[bian.name] ? SPECIAL_HEX[bian.name] : '';
  const bianSelfChange = vs === bs ? `${selfLabel}位之${bs}不变` : `${selfLabel}位由${bs}（${xq(bs)}）化为${vs}（${xq(vs)}）`;
  const bianOtherChange = vo === bo ? `${otherLabel}位之${bo}不变` : `${otherLabel}位由${bo}（${xq(bo)}）化为${vo}（${xq(vo)}）`;
  const sWx = GUA_WUXING[vs];
  const oWx = GUA_WUXING[vo];
  let activeNote = '';
  if (KE[sWx] === oWx) activeNote = `终局${selfLabel}（${vs}${sWx}）克${otherLabel}（${vo}${oWx}），背离之主动在我——恐因我方难以再忍；`;
  else if (KE[oWx] === sWx) activeNote = `终局${otherLabel}（${vo}${oWx}）克${selfLabel}（${vs}${sWx}），背离之主动在对方——恐因对方难以再忍；`;
  const bianFlowText = activeNote
    ? activeNote.replace(/；$/, '')
    : pairFlow(vs, vo, selfLabel, otherLabel);
  const bianYi = `变卦${bian.name}，以卦象义为主——${bianMeaning}${bianSpecial ? '；' + bianSpecial : ''}。人位同前：${bianSelfChange}；${bianOtherChange}。五行生克为辅：${bianFlowText}。此为两人关系之终局。`;

  /* 所求语境：求相伴不离者，遇背离之象为凶 */
  const bianSep = /背离|分离|对立|分歧|离散/.test(bianSpecial);
  const wantUnion = UNION_WORDS.some((w) => q.indexOf(w) >= 0);
  let unionNote = '';
  if (bianSep && wantUnion) unionNote = `所求为相伴不离，而变卦终呈背离之象，白首之愿恐有变数；`;
  else if (bianSep) unionNote = '变卦呈背离之象，此段关系恐难善终；';

  /* 问事解答 */
  const verdictMap = TOPIC_VERDICT[topic.key] || TOPIC_VERDICT.general;
  const answer = `就「${topic.label}」而言：起于${ben.name}，中经${hu.name}，终于${bian.name}。${unionNote}${activeNote}综合倾向「${finalLabel}」——${verdictMap[finalLabel] || TOPIC_VERDICT.general[finalLabel]}。`;

  return {
    topicKey: topic.key,
    topicLabel: topic.label,
    pair: true,
    posTag: '人位',
    positionText,
    benYi,
    flowText,
    huYi,
    bianYi,
    answer,
  };
}

/**
 * 寻物之问：不问形势，问「在哪里、能否找回」。
 * 可寻性看体用；方位与特征看变卦（上下卦所主之处）；
 * 容器线索看互卦；遮蔽/挪动看变卦格局；应期看动爻数与用卦数。
 */
function buildSeekReading({ quest, ben, hu, bian, tiGua, yongGua, relation, yongWangShuai, finalLabel }) {
  const q = (quest || '').trim();

  /* 方位定位（变卦为准） */
  const positionText = `失物以变卦定位——变卦${bian.name}：上卦${bian.upper}主${SEEK_PLACE[bian.upper]}；下卦${bian.lower}主${SEEK_PLACE[bian.lower]}。先从这两处所指的方位与特征找起。`;

  /* 本卦 · 失物之象与可寻性 */
  const yongNote = ['旺','相'].indexOf(yongWangShuai) >= 0
    ? `用卦${yongGua}当令（${yongWangShuai}），物气未散，可寻`
    : `用卦${yongGua}失令（${yongWangShuai || '衰'}），物气已散，寻回偏难`;
  const benYi = `问「${q}」为寻物之问。本卦${ben.name}：体卦${tiGua}为失主，用卦${yongGua}为失物之象——${yongGua}主${SEEK_PLACE[yongGua]}。体用${relation}：${SEEK_RECOVER[relation] || ''}。${yongNote}。`;

  /* 线索流转 */
  const container = SEEK_HEX_CONTAINER[hu.name];
  const flowText = `失物之象（用卦${yongGua}，${GUA_DIR[yongGua]}方）→ 互卦${hu.name}（中途之态${container ? '：' + container : ''}）→ 变卦${bian.name}（终处之象）。`;

  /* 互卦 · 中途状态 */
  const huYi = `互卦${hu.name}——${HEX_MEANING[hu.name] || ''}。${container ? container + '。' : `其上下卦主${SEEK_PLACE[hu.upper]}、${SEEK_PLACE[hu.lower]}。`}物之中途状态如此。`;

  /* 变卦 · 终处 */
  const state = SEEK_HEX_STATE[bian.name];
  let moveNote = '';
  if (bian.upper === '艮' || bian.lower === '艮') moveNote = '卦见艮止——物已静置多时，未被挪动；';
  else if (bian.upper === '震' || bian.lower === '震') moveNote = '卦见震动——物可能被挪动过，不止一处；';
  const bianYi = `变卦${bian.name}——${HEX_MEANING[bian.name] || ''}。${state ? state + '。' : ''}${moveNote}物之终处：上卦${bian.upper}主${SEEK_PLACE[bian.upper]}，下卦${bian.lower}主${SEEK_PLACE[bian.lower]}。`;

  /* 解答 */
  const recover = SEEK_RECOVER[relation] || `综合倾向「${finalLabel}」`;
  const answer = `寻物之问：${recover}；${yongNote}。方位以变卦为准——${bian.upper}主${SEEK_PLACE[bian.upper]}，${bian.lower}主${SEEK_PLACE[bian.lower]}${moveNote ? '；' + moveNote.replace(/；$/, '') : ''}。解读本内容属传统文化研究与娱乐参考，不构成任何决策依据。`;

  return {
    topicKey: 'seek',
    topicLabel: '寻人寻物',
    pair: false,
    posTag: '方位',
    positionText,
    benYi,
    flowText,
    huYi,
    bianYi,
    answer,
  };
}

/**
 * 疑心之问：是真是假、有没有、是否、偷偷…的真伪探查叙事
 * 逻辑：用卦与体关系定「对方与我是否暗中有关」；互卦定「中间是否暗通」；
 *       变卦特殊格局定「最终真相形态」（改造/虚惊/蒙蔽/解破等）。
 */
function buildSuspicionReading({ quest, ben, hu, bian, tiGua, yongGua, relation, finalLabel, yongWangShuai }) {
  const q = (quest || '').trim();

  /* 体用关系 → 关系定性 */
  const REL_VERDICT = {
    '用生体': { short:'**确有此事**，且对方主动靠近、对我有利', long:'用卦生体——对方/这件事的能量主动流向我，"有"且主动' },
    '体克用': { short:'**确有此事**，但主动权在我方手中', long:'体卦克用——我方能压制、识别或制衡这件事，"有"且我能掌控' },
    '比和':   { short:'**双方确有共鸣/同谋**，真假相杂', long:'体用比和——这件事与我方同气，"有"且有共谋或心意相通之处' },
    '体生用': { short:'**我方在助长此事**，可能反被耗泄', long:'体生用——我方付出/主动，"有"但我在喂养这件事' },
    '用克体': { short:'**对方握有我关键、对我不利**', long:'用克体——对方/这件事制我，"有"且对方向我施压/真假对人不利' },
  };

  /* 互卦 → 中间是否有接触/暗通 */
  const HU_HEX_VERDICT = {
    '天风姤': '互卦姤——**中间确有"不期而遇"的接触/信息偶然相遇**',
    '火泽睽': '互卦睽——中间有**背离、意见相左**，对方可能在糊弄',
    '雷泽归妹':'互卦归妹——中间有**位失正之处**，事有出格之嫌',
    '泽山咸': '互卦咸——中间**感应相与、有默契/共鸣**',
    '风水涣': '互卦涣——中间有**离散、涣散**，事已不完整',
    '山水蒙': '互卦蒙——中间**蒙蔽、视而不见**，真假混杂',
    '雷水解': '互卦解——中间有**解开、释疑**之机',
    '风火家人':'互卦中——中间**家道内情**，内里有人协调',
  };

  /* 变卦 → 终局形态 */
  const BIAN_VERDICT = {
    '泽火革': { short:'终局已**改头换面**——真相已被改造', long:'变卦革——「革，去故也」，真相已经过改造，原貌不复' },
    '火山旅': { short:'终局为**旅人在外**——已不在原位', long:'变卦旅——事情已移位、不在原本处' },
    '火水未济':{ short:'终局**事未成、真假尚在变化**', long:'变卦未济——「未济」，事尚未定型，不可轻下结论' },
    '风水涣': { short:'终局**已离散、真相流失**，难追回', long:'形}{涣——「涣，散也」，事已散不可聚' },
    '山水蒙': { short:'终局**蒙蔽、掩盖**', long:'变卦蒙——「蒙」，事被遮盖，真相隐匿' },
    '雷水解':  { short:'终局**解开、释疑**', long:'变卦解——「解」，难散而解，最终可见' },
    '天火同人':{ short:'终局**与人同、共谋**，已「同化」', long:'变卦同人——与人同、想法已一致' },
    '天雷无妄':{ short:'终局**虚惊一场**（无妄之疾勿药有喜）', long:'变卦无妄——「无妄之疾，勿药有喜」，不真实/夸大' },
    '泽山咸':  { short:'终局**感应相通，真情实意**', long:'变卦咸——「二气相感」，事为真' },
    '风山渐':  { short:'终局**渐明、徐徐展开**', long:'变卦渐——「渐」，慢慢才看清' },
    '天水讼':  { short:'终局**有争讼、对立**，真假在争', long:'终局讼——「争讼」，真假由争而定' },
    '火泽睽':  { short:'终局**背离分歧、对立**', long:'变卦睽——「二女同居其志不同行」，双方说法不一' },
    '天风姤':  { short:'终局**不期而遇、暗中相遇**', long:'变卦姤——「不期而遇」，事在暗中' },
  };

  /* 倾向性：基于体用关系 + 变卦的特殊格局 */
  const huKey = HU_HEX_VERDICT[hu.name] || `互卦${hu.name}——中间过程存在，但形态不详`;
  const bianKey = BIAN_VERDICT[bian.name] || { short:`变卦${bian.name}——终局由此卦之义定`, long:'' };
  const relV = REL_VERDICT[relation] || { short:'关系未定', long:'真假难判' };

  /* 综合答语 */
  let answer;
  const bianFake = ['泽火革','火山旅','火水未济','山水蒙','风水涣','天雷无妄','火泽睽','天水讼'].indexOf(bian.name) >= 0;
  if (bian.name === '天雷无妄') {
    answer = `${relV.short}。${bianKey.long}——**多半不真实 / 严重夸大，属"无妄之疾"，不必因此焦虑处理**。`;
  } else if (bian.name === '泽火革') {
    answer = `${relV.short}。${bianKey.long}——确有参照/借鉴痕迹，但已被改造，难以复原原貌。`;
  } else if (bian.name === '火泽睽' || bian.name === '天水讼') {
    answer = `${relV.short}。${bianKey.long}——双方说法不一/真假在争，需细问或取证。`;
  } else if (bian.name === '天火同人') {
    answer = `${relV.short}。${bianKey.long}——确实雷同/共谋，难分彼此。`;
  } else if (bian.name === '泽山咸' || bian.name === '风山渐') {
    answer = `${relV.short}。${bianKey.long}——此事为真，但需徐徐展开/感应分辨。`;
  } else if (bianFake) {
    answer = `${relV.short}。${bianKey.long}。`;
  } else {
    answer = `${relV.short}。${bianKey.long}。`;
  }

  /* 本卦 · 用卦与体关系 */
  const benYi = `问「${q}」为疑心之问。本卦${ben.name}——体卦${tiGua}为我，用卦${yongGua}为所问之事/对方。${relV.long}。`;

  /* 五行流转 · 互卦+变卦 */
  const flowText = `本卦：${flowBetween(ben.lower, ben.upper)}；${REL_VERDICT[relation] ? REL_VERDICT[relation].short : ''}。互卦：${flowBetween(hu.lower, hu.upper)}；${huKey}。变卦：${flowBetween(bian.lower, bian.upper)}；${BIAN_VERDICT[bian.name] ? BIAN_VERDICT[bian.name].short : '终局形态按此卦之义定'}。`;

  /* 互卦 · 中间过程 */
  const huYi = `互卦${hu.name}——${HEX_MEANING[hu.name] || ''}。${huKey}。`;

  /* 变卦 · 终局 */
  const bianYi = `变卦${bian.name}——${HEX_MEANING[bian.name] || ''}。${BIAN_VERDICT[bian.name] ? BIAN_VERDICT[bian.name].long : ''}`;

  return {
    topicKey: 'suspicion',
    topicLabel: '疑心探查',
    pair: false,
    posTag: '真相',
    benYi,
    flowText,
    huYi,
    bianYi,
    answer,
  };
}

/* 分话题卦象深化：特定卦在特定话题下的「一句话点题」 */
const HEX_TOPIC_GLOSS = {
  love: {
    '雷风恒': '恒久守常——关系趋于维系而非离散，不是和好如初，是不崩、能过、慢慢回稳',
    '泽风大过': '负重过甚——婚姻像被压弯的梁，压得喘不过气，但弯而未断',
    '火泽睽': '意见相违、渐行渐远——需防沟通失和',
    '风水涣': '涣然冰释——离散消解之象，所求分离则反成',
    '山雷颐': '各养各口——关系进入各自顾好自己的阶段',
    '天风姤': '一阴遇五阳——不期而遇，外来情缘，需防暧昧纠缠',
    '天水讼': '争讼口舌——防言语冲突扩大',
  },
  wealth: {
    '风水涣': '风行水上，财如水流通；机会来时要快接，财过不留',
    '山雷颐': '颐者养也，自求口实——凭手艺、本职吃饭之象，无横财，一单一单做',
    '风泽中孚': '诚信中实——细水长流之财，可落袋但忌暴利',
    '泽风大过': '负重过甚——求财压力山大，但压弯不等于断，撑住即有',
    '水火既济': '事已成、财有归着——宜守成，忌贪进',
    '火风鼎': '鼎新调养——财从稳定的新格局中来，宜稳不宜躁',
    '地天泰': '天地交泰——财源通路打开，可顺势进取',
    '雷火丰': '丰大旺盛——财气旺极，盛极防衰',
    '水雷屯': '初创艰难——财机在起步阶段，需耐心培育',
  },
  work: {
    '火风鼎': '鼎新之象——岗位/项目有调整，宜顺势入局',
    '地天泰': '上下相通——领导支持、流程顺畅',
    '雷水解': '困难渐解——工作上的坎正在过去',
    '水雷屯': '初创艰难——新项目需耐心培育，不可急于求成',
    '天雷无妄': '不妄为——少折腾，按规矩来最稳',
    '山天大畜': '畜养待机——能力被看见，但需等待合适出口',
    '泽天夬': '决断了结——岗位/关系到了必须表态的时候',
  },
  study: {
    '山天大畜': '厚积薄发——积累够了，只待发挥',
    '火风鼎': '鼎新取士——适合展现新意、脱颖而出',
    '水风井': '井养不穷——稳扎稳打，功不唐捐',
    '水雷屯': '起步艰难——基础尚未扎实，需加力',
    '坎为水': '重重险陷——考试/竞争压力大，宜调整方法',
  },
  health: {
    '山天大畜': '大畜——身体有积蓄病灶之象，宜早就医排查',
    '雷水解': '解——病情有松动、缓解之机',
    '地天泰': '泰——气血渐通，向愈之象',
    '山地剥': '剥——阴长阳消，宜高度重视',
    '地雷复': '复——一阳来复，转机已现',
  },
  travel: {
    '水火既济': '既济——行程已定，宜守成',
    '水天需': '需——宜缓行，等待更好时机',
    '火山旅': '旅——出行在外，宜安分随缘',
    '天雷无妄': '无妄——不宜妄动，改期更稳',
    '水山蹇': '蹇——途中多阻，宜改期或谨慎',
  },
  lawsuit: {
    '天水讼': '讼——各执一词，胜负看证据',
    '火泽睽': '睽——双方说法不一，难速决',
    '泽天夬': '夬——可果断了结，宜速战速决',
    '地天泰': '泰——占理有望，可得公断',
  },
  seek: {
    '水雷屯': '屯——物在初创、堆积处，塞而不显',
    '山水蒙': '蒙——被遮盖，不在明面',
    '风天小畜': '小畜——物在小处、近处，稍加寻找即得',
    '地天泰': '泰——失物未远，顺迹可寻',
  },
};
function hexTopicGloss(topicKey, hexName) {
  return (HEX_TOPIC_GLOSS[topicKey] || {})[hexName] || '';
}

/**
 * 深度解读：结论先行 —— 直接结论 + 本卦起点/互卦过程/变卦终局 + 动爻提示 + 建议 + 一句话收尾。
 * 是非之问（会不会/能不能/我能…吗）直接作答；形势之问给五档倾向。
 * 输出挂在 questionReading.deep，由结果页渲染为「深度解读」卡。
 */
function buildDeepReading({ quest, topic, ben, hu, bian, tiGua, yongGua, bianYongGua, relation, finalLabel, dongYao }) {
  const q = (quest || '').trim();
  const yi = (g) => topicYiOf(topic.key, g);
  const hexMeaning = (name) => SPECIAL_HEX[name] || HEX_MEANING[name] || '';
  const ending = endingTypeOf(bian.name);
  const wantSeparation = q && SEPARATION_WORDS.some((w) => q.indexOf(w) >= 0);
  const yesNo = YES_NO_RE.test(q);
  const bianRel = tiGua && bianYongGua ? relationOf(tiGua, bianYongGua) : '';
  const huRels = [singleRelation(tiGua, hu.upper), singleRelation(tiGua, hu.lower)];

  /* ---- 直接结论（结论先行） ---- */
  let tag = finalLabel;
  let text = `起于${ben.name}，中经${hu.name}，终于${bian.name}——综合倾向「${finalLabel}」：${(TOPIC_VERDICT[topic.key] || TOPIC_VERDICT.general)[finalLabel] || ''}。`;

  if (yesNo && wantSeparation) {
    if (ending === '散') {
      tag = '所请可成';
      text = `变卦${bian.name}，${ENDING_DESC[ending]}——所问正是分开、了断，此象反为得偿所愿，所请可成。`;
    } else if (ending === '成' || ending === '久') {
      tag = '离不成';
      text = `变卦${bian.name}——${hexMeaning(bian.name)}，${ENDING_DESC[ending]}。若天意要散，此处当见睽、见涣、见遁；偏偏收在${ending === '久' ? '恒久守常' : '落定归着'}之象——离不成。不是和好如初，而是「闹而未散、负重维持、回归常轨」。`;
    } else if (ending === '滞') {
      tag = '悬而未决';
      text = `变卦${bian.name}，${ENDING_DESC[ending]}——了断之念被拖住、悬着，短期内难有结果，多半僵在原处。`;
    } else {
      tag = '有变数';
      text = `变卦${bian.name}主动荡变更——不是直线了断，也不是安稳维系，而是局面翻新：形态大变、关系重组，结局取决于你的动作。`;
    }
  } else if (yesNo) {
    if (ending === '成') {
      tag = '能成';
      text = `变卦${bian.name}，${ENDING_DESC[ending]}——答案：能成。`;
    } else if (ending === '散') {
      tag = '难成';
      text = `变卦${bian.name}，${ENDING_DESC[ending]}——答案：难成。卦见离散背离之象，不宜强推。`;
    } else if (ending === '久') {
      tag = '可成·守常';
      text = `变卦${bian.name}，${ENDING_DESC[ending]}——答案：能成，但形态是「维持、守常」，不是圆满爆发，是细水长流。`;
    } else if (ending === '滞') {
      tag = '暂不成';
      text = `变卦${bian.name}，${ENDING_DESC[ending]}——答案：暂时不成，须待时。卦见阻滞，急也无用。`;
    } else {
      tag = '有变数';
      text = `变卦${bian.name}主动荡变更——原样难成，换个形态、换条路径则有生机。`;
    }
  } else if (wantSeparation && ending === '散') {
    tag = '所请可成';
    text = `变卦${bian.name}，${ENDING_DESC[ending]}——所求正是离开、暂停，此象反为得偿所愿，所请可成。`;
  } else {
    /* 非是非问：用终局形态给叙事式结论 */
    const topicMap = TOPIC_VERDICT[topic.key] || TOPIC_VERDICT.general;
    if (ending === '成') {
      tag = '可成';
      text = `变卦${bian.name}，${ENDING_DESC[ending]}——${topicMap[finalLabel]}，事有归着。`;
    } else if (ending === '久') {
      tag = '守常';
      text = `变卦${bian.name}，${ENDING_DESC[ending]}——${topicMap[finalLabel]}，宜以守常、维系为吉。`;
    } else if (ending === '散') {
      tag = '离散';
      text = `变卦${bian.name}，${ENDING_DESC[ending]}——所问之事终有离散、了断之象，宜早作收束。`;
    } else if (ending === '滞') {
      tag = '待时';
      text = `变卦${bian.name}，${ENDING_DESC[ending]}——${topicMap[finalLabel]}，急也无用。`;
    }
  }

  /* ---- 三段叙事 ---- */
  const glossBen = hexTopicGloss(topic.key, ben.name);
  const glossHu = hexTopicGloss(topic.key, hu.name);
  const glossBian = hexTopicGloss(topic.key, bian.name);
  const sections = [
    {
      tag: '本卦 · 起点',
      text: `本卦${ben.name}——${hexMeaning(ben.name)}${glossBen ? `；${glossBen}` : ''}。上卦${ben.upper}为外（${yi(ben.upper)}），下卦${ben.lower}为内（${yi(ben.lower)}）；外见${GUA_DE_SIMPLE[ben.upper]}，内存${GUA_DE_SIMPLE[ben.lower]}。${relation ? `体用「${relation}」——${RELATION_YI[relation]}。` : ''}此为事之起点。`,
    },
    {
      tag: '互卦 · 过程',
      text: `互卦${hu.name}——${hexMeaning(hu.name)}${glossHu ? `；${glossHu}` : ''}。${huRels.indexOf('生体') >= 0 ? '过程之中有生扶，中段得力，事有接续之机' : huRels.indexOf('克体') >= 0 ? '过程之中受压制，中段吃力，像被压弯的梁——但压弯不等于折断' : '过程之中平顺相持，无大助亦无大阻，事在缓行'}。此为事之中段。`,
    },
    {
      tag: '变卦 · 终局',
      text: `变卦${bian.name}——${hexMeaning(bian.name)}${glossBian ? `；${glossBian}` : ''}。用卦由${yongGua}（${GUA_DE_SIMPLE[yongGua]}）转为${bianYongGua}（${GUA_DE_SIMPLE[bianYongGua]}），事态由「${GUA_DE_SIMPLE[yongGua]}」转向「${GUA_DE_SIMPLE[bianYongGua]}」${bianRel ? `，终局用位对体「${bianRel}」` : ''}。${ENDING_DESC[ending]}。此为事之终局。`,
    },
  ];

  /* ---- 动爻提示（收录卦用爻辞 + 白话提示，未收录走爻位通用义） ---- */
  const yaoText = (YAO_TEXT[ben.name] || {})[dongYao];
  const yaoHint = (YAO_HINT[ben.name] || {})[dongYao];
  const yao = yaoText
    ? `${YAO_NAMES[dongYao - 1]}爻动，爻辞「${yaoText}」——${yaoHint || YAO_POS_MEANING[dongYao]}。`
    : `${YAO_NAMES[dongYao - 1]}爻动——${YAO_POS_MEANING[dongYao]}。`;

  /* ---- 建议（结合结论的行动指引） ---- */
  const adviceMap = {
    '离不成': [
      '别把精力耗在「要不要了断」的反复拉扯里——卦象明示此局未散，越拉扯越耗自己',
      '用「守常」代替「求变」：先把日常过稳，关系自会回到轨道',
      '放下「和好如初」的执念，接受「不崩、能过、慢慢回稳」即是此阶段的吉',
    ],
    '所请可成': [
      '所请可成——宜把心思放在安排后路、体面收场上',
      '好聚好散，留有余地，日后好相见',
      '尘埃落定前少放话、多做实际准备',
    ],
    '能成': [
      '卦许其成——可着手推进，谋定而后动',
      '过程中的周折（互卦之象）提前备好应对，不碍大局',
      '落定之后宜守成防变，见好就收',
    ],
    '可成·守常': [
      '能成，但成在「稳」不在「猛」——按部就班比抢跑更有效',
      '把预期调成细水长流，反而容易守住成果',
      '财如水，过不留；机会窗口出现时果断出手，忌观望',
    ],
    '难成': [
      '此事宜缓，强推多阻，正面硬撼最耗力',
      '换路径或等窗口期，比死磕同一条路省力',
      '守成蓄力，把这一局当垫脚而非决战',
    ],
    '暂不成': [
      '时机未至——急也无用，先把自身准备做足',
      '等待期内磨练实力，窗口开启时才能一把抓住',
    ],
    '有变数': [
      '结局取决于你的动作：主动调整形态者得生机',
      '原路不通就换路，忌在旧形态里死磕',
    ],
    '悬而未决': [
      '此局悬而未决——与其反复试探，不如给自己设个期限，期限内专注别的正事',
      '悬着的局最忌两头下注，先按「维持现状」安排生活',
    ],
  };
  const advice = (adviceMap[tag] || []).slice();

  /* ---- 一句话收尾 ---- */
  const finalMap = {
    '离不成': '此局未散——先把日子过回常态，答案已在你手里。',
    '所请可成': '此局将散——所请可成，安排好后路、好聚好散。',
    '能成': '卦许其成——谋定而后动，可也。',
    '可成·守常': '成在守常——不疾不徐，细水长流。',
    '难成': '卦不见成——缓一步不是认输，是等风来。',
    '暂不成': '事缓则圆——先蓄力，待时而动。',
    '有变数': '变局之中，主动者得生机。',
    '悬而未决': '悬局勿扰——先安顿自己，局自会松动。',
  };
  let finalWord = finalMap[tag];
  if (!finalWord) {
    if (finalLabel === '优' || finalLabel === '顺') finalWord = '大势在卦上向好，人事跟上即是吉。';
    else if (finalLabel === '平') finalWord = '卦象平平——不赌大运，做好本分，静待其变。';
    else finalWord = '卦有预警——守成蓄力，不妄动即是吉。';
  }

  return { tag, text, sections, yao, advice, final: finalWord };
}

/**
 * 问事解读：结合所测问题，在本卦取象、在互卦看过程、在变卦看结果，
 * 并描述本互变之间的五行气流转与卦德转换。
 */
function buildQuestionReading({ quest, ben, hu, bian, yongGua, bianYongGua, finalLabel, dongYao, tiGua, relation, yongWangShuai }) {
  const topic = detectTopic(quest);
  const q = (quest || '').trim();

  /* 寻物之问：问「在哪里、能否找回」，走定位解读 */
  if (topic.key === 'seek') {
    return buildSeekReading({ quest, ben, hu, bian, tiGua, yongGua, relation, yongWangShuai, finalLabel });
  }

  /* 疑心之问：有没有/是不是/真假/偷偷/抄袭 — 真伪探查叙事。
     例外：若含人物词且话题是 love/general，让两人叙事先接管。 */
  if (detectSuspicion(q)) {
    const pairHitEarly = detectPair(q);
    if (!(pairHitEarly && (topic.key === 'love' || topic.key === 'general'))) {
      return buildSuspicionReading({ quest, ben, hu, bian, tiGua, yongGua, relation, finalLabel, yongWangShuai });
    }
  }

  /* 两人之问（问及我与他/她）：仅在问题本身是关系之事（感情/泛问）时走人位叙事；
     案件、病灾等硬话题即便提及他人，也按话题解读 */
  const pairHit = detectPair(q);
  if (pairHit && (topic.key === 'love' || topic.key === 'general')) {
    return buildPairReading({ quest, ben, hu, bian, dongYao, finalLabel, topic });
  }

  const yi = (g) => topicYiOf(topic.key, g);

  /* 卦名断语：优先特殊格局，兜底 64 卦本义 */
  const hexNote = (name) => SPECIAL_HEX[name]
    ? `其卦${name}，${SPECIAL_HEX[name]}。`
    : (HEX_MEANING[name] ? `其卦${name}，${HEX_MEANING[name]}。` : '');

  /* 本卦：事之起始格局（卦义 + 问题取象 + 体用合成 + 同卦格局 + 健康部位定位） */
  const benSpecial = hexNote(ben.name);
  const sameHexNote = SAME_GUA_NOTE[`${ben.upper}${ben.lower}`] ? `${SAME_GUA_NOTE[`${ben.upper}${ben.lower}`]}。` : '';
  let organNote = '';
  if (topic.key === 'health') {
    const org = detectOrgan(quest);
    if (org) organNote = `**部位定位**：所问「${org.organ}」——${org.yi}；主卦「${org.main}」，辅卦「${org.aux}」。`;
  }
  /* 体克用 话题化实操建议（合作/创意/感情类） */
  const adviceNote = (relation === '体克用' && RELATION_ADVICE_TOPIC[topic.key])
    ? RELATION_ADVICE_TOPIC[topic.key]['体克用']
    : '';
  const relNote = relation && RELATION_YI[relation]
    ? `体卦${tiGua}为「${yi(tiGua)}」，用卦${yongGua}为「${yi(yongGua)}」，${relation}——${RELATION_YI[relation]}${adviceNote}`
    : '';
  const benYi = `${benSpecial}${sameHexNote}上卦${ben.upper}为「${yi(ben.upper)}」，下卦${ben.lower}为「${yi(ben.lower)}」；${flowBetween(ben.lower, ben.upper)}。${organNote}${relNote}此为问事之起始格局${q ? `——问「${q}」，即以此象开局` : ''}。`;

  /* 五行流转：本 → 互 → 变 的气路 */
  const flowText = [
    `本卦：${flowBetween(ben.lower, ben.upper)}。`,
    `互卦：${flowBetween(hu.lower, hu.upper)}。`,
    `变卦：${flowBetween(bian.lower, bian.upper)}。`,
    `象之流转：${ben.upper}${GUA_DE_SIMPLE[ben.upper]}·${ben.lower}${GUA_DE_SIMPLE[ben.lower]} → ${hu.upper}${GUA_DE_SIMPLE[hu.upper]}·${hu.lower}${GUA_DE_SIMPLE[hu.lower]} → ${bian.upper}${GUA_DE_SIMPLE[bian.upper]}·${bian.lower}${GUA_DE_SIMPLE[bian.lower]}。`,
  ].join('');

  /* 互卦：中间过程 */
  const huSpecial = hexNote(hu.name);
  const huChanges = [deChange(ben.lower, hu.lower, '下卦'), deChange(ben.upper, hu.upper, '上卦')].filter(Boolean).join('；');
  const huYi = `互卦${hu.name}：上卦${hu.upper}为「${yi(hu.upper)}」，下卦${hu.lower}为「${yi(hu.lower)}」。${huSpecial}${huChanges || '上下卦之象未变'}。此为事之中间过程，看势如何接续、演变。`;

  /* 变卦：最终结果（含终局用位对体的生克） */
  const bianSpecial = hexNote(bian.name);
  const bianRel = tiGua && bianYongGua ? relationOf(tiGua, bianYongGua) : '';
  const bianRelNote = bianRel && RELATION_YI[bianRel] ? `终局用卦${bianYongGua}（${GUA_WUXING[bianYongGua]}）对体卦${tiGua}（${GUA_WUXING[tiGua]}）为「${bianRel}」，${RELATION_YI[bianRel]}。` : '';
  const bianYi = `变卦${bian.name}：上卦${bian.upper}为「${yi(bian.upper)}」，下卦${bian.lower}为「${yi(bian.lower)}」。${bianSpecial}用卦由${yongGua}（${GUA_DE_SIMPLE[yongGua]}）变为${bianYongGua}（${GUA_DE_SIMPLE[bianYongGua]}），事态终由「${GUA_DE_SIMPLE[yongGua]}」转向「${GUA_DE_SIMPLE[bianYongGua]}」。${bianRelNote}此为事之终局。`;

  /* 所求语境：分离之象的正反读法 */
  const wantSeparation = q && SEPARATION_WORDS.some((w) => q.indexOf(w) >= 0);
  const bianSeparate = /背离|分离|离散|冰释/.test(bianSpecial);
  let separationNote = '';
  if (bianSeparate && wantSeparation) {
    separationNote = `变卦呈分离、背离之象——所求正是${q.indexOf('婚') >= 0 || q.indexOf('分手') >= 0 ? '分开、了断' : '离开、暂停'}，此象反为得偿所愿，主所请可成；`;
  } else if (bianSeparate) {
    separationNote = '变卦呈分离之象，若所求重在相聚、合作，需防渐行渐远；';
  }

  /* 问事解答（出行类附方位参考） */
  const verdictMap = TOPIC_VERDICT[topic.key] || TOPIC_VERDICT.general;
  const dirNote = topic.key === 'travel' && tiGua ? travelDirNote(tiGua) : '';
  const answer = `就「${topic.label}」而言：起于${ben.name}，中经${hu.name}，终于${bian.name}。${separationNote}综合倾向「${finalLabel}」——${verdictMap[finalLabel] || TOPIC_VERDICT.general[finalLabel]}。${dirNote}`;

  /* 深度解读：结论先行的叙事式输出 */
  const deep = buildDeepReading({
    quest: q, topic, ben, hu, bian,
    tiGua, yongGua, bianYongGua, relation, finalLabel, dongYao,
  });

  return { topicKey: topic.key, topicLabel: topic.label, benYi, flowText, huYi, bianYi, answer, deep };
}

/* ---------- 工具 ---------- */

function mod8(n) { return n % 8 === 0 ? 8 : n % 8; }
function mod6(n) { return n % 6 === 0 ? 6 : n % 6; }

function guaFromYao(yao) {
  return YAO_KEY[yao.join('')];
}

function numToGua(n) {
  return NUM_TO_GUA[mod8(n)];
}

function shichenIndexToZhiIndex(idx) {
  return idx; // 0=子...11=亥
}

function hourToShichenIndex(hour) {
  if (hour === 23 || hour === 0) return 0;
  return Math.floor((hour + 1) / 2);
}

function getShichenOptions() {
  return DI_ZHI.map((z, i) => {
    const start = i === 0 ? 23 : i * 2 - 1;
    const end = i === 0 ? 0 : i === 11 ? 22 : i * 2;
    const startLabel = i === 0 ? '23:00' : String(start).padStart(2,'0') + ':00';
    const endLabel = String(end).padStart(2,'0') + ':59';
    return { value:i, label:`${z}时 ${startLabel}-${endLabel}` };
  });
}

function getMonthOptions() {
  return ['','寅','卯','辰','巳','午','未','申','酉','戌','亥','子','丑'].map((z, i) => ({
    value: z,
    label: i === 0 ? '自动（按排盘时间）' : `${['','正','二','三','四','五','六','七','八','九','十','冬','腊'][i]}月 · ${z}`,
  }));
}

function branchToSeason(branch) {
  for (const s in SEASON_INFO) {
    if (SEASON_INFO[s].branches.indexOf(branch) >= 0) return s;
  }
  return '四季';
}

function wangShuaiOf(wuxing, season) {
  const info = SEASON_INFO[season];
  const keys = ['旺','相','休','囚','死'];
  for (const k of keys) if (info[k] === wuxing) return k;
  return '';
}

function relationOf(ti, yong) {
  const t = GUA_WUXING[ti];
  const y = GUA_WUXING[yong];
  if (ti === yong) return '比和';
  if (t === y) return '体克用';   // 同五行不同卦，按文档示例取体克用
  if (SHENG[y] === t) return '用生体';
  if (KE[t] === y) return '体克用';
  if (SHENG[t] === y) return '体生用';
  if (KE[y] === t) return '用克体';
  return '';
}

function singleRelation(tiGua, gua) {
  const t = GUA_WUXING[tiGua];
  const g = GUA_WUXING[gua];
  if (tiGua === gua) return '比和';
  if (t === g) return '体克'; // 同五行不同卦
  if (SHENG[g] === t) return '生体';
  if (KE[g] === t) return '克体';
  if (SHENG[t] === g) return '泄体';
  if (KE[t] === g) return '体克';
  return '';
}

function relationTagClass(score) {
  if (score >= 1.5) return 'ji-da-ji';
  if (score >= 0.5) return 'ji-ji';
  if (score > -0.5) return 'ji-ping';
  if (score > -1.5) return 'ji-xiong';
  return 'ji-da-xiong';
}

/* ---------- 核心排卦 ---------- */

function buildGuaCard(label, upper, lower, dongYao, tiYong) {
  const benYao = GUA_YAO[lower].concat(GUA_YAO[upper]);
  const lines = [];
  for (let i = 5; i >= 0; i--) {
    lines.push({
      posNum: i + 1,
      posName: YAO_NAMES[i],
      yang: benYao[i] === 1,
      dong: dongYao === i + 1,
    });
  }
  let upperRole = '';
  let lowerRole = '';
  if (tiYong) {
    if (dongYao <= 3) { upperRole = '体'; lowerRole = '用'; }
    else { upperRole = '用'; lowerRole = '体'; }
  }
  return {
    label,
    name: HEX_NAMES[upper][lower],
    upper,
    lower,
    upperSymbol: GUA_SYMBOL[upper],
    lowerSymbol: GUA_SYMBOL[lower],
    upperRole,
    lowerRole,
    upperWuxing: GUA_WUXING[upper],
    lowerWuxing: GUA_WUXING[lower],
    lines,
  };
}

function buildHexagram(upper, lower, dongYao) {
  const benYao = GUA_YAO[lower].concat(GUA_YAO[upper]);
  const huLower = guaFromYao([benYao[1], benYao[2], benYao[3]]);
  const huUpper = guaFromYao([benYao[2], benYao[3], benYao[4]]);
  const bianYao = benYao.slice();
  bianYao[dongYao - 1] = 1 - bianYao[dongYao - 1];
  const bianLower = guaFromYao([bianYao[0], bianYao[1], bianYao[2]]);
  const bianUpper = guaFromYao([bianYao[3], bianYao[4], bianYao[5]]);

  let tiGua, yongGua, bianYongGua;
  if (dongYao <= 3) {
    tiGua = upper;
    yongGua = lower;
    bianYongGua = bianLower;
  } else {
    tiGua = lower;
    yongGua = upper;
    bianYongGua = bianUpper;
  }

  const tiYong = { ti: tiGua, yong: yongGua, bianYong: bianYongGua };
  const ben = buildGuaCard('本卦', upper, lower, dongYao, tiYong);
  const hu = buildGuaCard('互卦', huUpper, huLower, null, null);
  const bian = buildGuaCard('变卦', bianUpper, bianLower, null, tiYong);

  return { ben, hu, bian, tiGua, yongGua, bianYongGua };
}

/* ---------- 五种排盘法 ---------- */

function divinateByTime({ year, month, day, hour }) {
  // hour: 0..23; 23/0 -> 子(1), 1/2 ->丑(2) ...
  const zhiIdx = hourToShichenIndex(hour);
  const yearZhiIdx = (year - 4) % 12;
  const nian = yearZhiIdx + 1; // 年支序数 1..12，以子=1
  const yue = month;
  const ri = day;
  const shi = zhiIdx + 1;

  const upperSum = nian + yue + ri;
  const lowerSum = upperSum + shi;
  const upper = numToGua(upperSum);
  const lower = numToGua(lowerSum);
  const dongYao = mod6(lowerSum);

  const process = [
    `年支数：${DI_ZHI[yearZhiIdx]}年为${nian}；月令：${yue}；日：${ri}；时辰数：${shi}。`,
    `上卦 = (${nian}+${yue}+${ri})÷8 = ${upperSum}÷8 → 余${mod8(upperSum)} → ${upper}。`,
    `下卦 = (${nian}+${yue}+${ri}+${shi})÷8 = ${lowerSum}÷8 → 余${mod8(lowerSum)} → ${lower}。`,
    `动爻 = ${lowerSum}÷6 → 余${dongYao} → ${YAO_NAMES[dongYao-1]}爻动。`,
    `本卦：${upper}上${lower}下 → ${HEX_NAMES[upper][lower]}。`,
  ];

  return { upper, lower, dongYao, process, meta:{ nian, yue, ri, shi } };
}

function divinateByNumber({ n1, n2, n3 }) {
  const upper = numToGua(n1);
  const lower = numToGua(n2);
  /* 三数法：第三数独立定动爻；两数法：两数之和定动爻 */
  const hasThird = typeof n3 === 'number' && n3 > 0;
  const dongYao = hasThird ? mod6(n3) : mod6(n1 + n2);
  const process = [
    `数字排盘：上卦 = ${n1}÷8 → 余${mod8(n1)} → ${upper}；下卦 = ${n2}÷8 → 余${mod8(n2)} → ${lower}。`,
    hasThird
      ? `动爻 = 第三数${n3}÷6 → 余${dongYao} → ${YAO_NAMES[dongYao-1]}爻动（三数法）。`
      : `动爻 = (${n1}+${n2})÷6 → 余${dongYao} → ${YAO_NAMES[dongYao-1]}爻动（两数法）。`,
  ];
  return { upper, lower, dongYao, process };
}

function divinateByDirection({ direction, hour }) {
  const upper = direction;
  const zhiIdx = hourToShichenIndex(hour);
  const shi = zhiIdx + 1;
  const lower = numToGua(shi);
  const dongYao = mod6(HOUTIAN_NUM[direction] + shi);
  const process = [
    `方位排盘（后天）：来方${direction}，对应数${HOUTIAN_NUM[direction]}，为上卦${upper}。`,
    `时辰${DI_ZHI[zhiIdx]}，数${shi}，按先天数取为下卦${lower}。`,
    `动爻 = (${HOUTIAN_NUM[direction]}+${shi})÷6 → 余${dongYao} → ${YAO_NAMES[dongYao-1]}爻动。`,
  ];
  return { upper, lower, dongYao, process };
}

function divinateByWaiYing({ gua, hour }) {
  const upper = gua;
  const zhiIdx = hourToShichenIndex(hour);
  const shi = zhiIdx + 1;
  const lower = numToGua(shi);
  const dongYao = mod6(GUA_TO_NUM[gua] + shi);
  const process = [
    `外应排盘：外应属${gua}卦为上卦。`,
    `时辰${DI_ZHI[zhiIdx]}，数${shi}，取为下卦${lower}。`,
    `动爻 = (${GUA_TO_NUM[gua]}+${shi})÷6 → 余${dongYao} → ${YAO_NAMES[dongYao-1]}爻动。`,
  ];
  return { upper, lower, dongYao, process };
}

function divinateByStrokes({ s1, s2 }) {
  const upper = numToGua(s1);
  const lower = numToGua(s2);
  const dongYao = mod6(s1 + s2);
  const process = [
    `字数排盘（按笔画）：第一组笔画${s1}，取上卦${upper}；第二组笔画${s2}，取下卦${lower}。`,
    `总笔画${s1 + s2}，动爻 = ${s1 + s2}÷6 → 余${dongYao} → ${YAO_NAMES[dongYao-1]}爻动。`,
  ];
  return { upper, lower, dongYao, process };
}

/* ---------- 解读 ---------- */

function extractDigits(text) {
  if (!text) return [];
  return (text.match(/\d+/g) || []).map(Number).filter((n) => n > 0 && n <= 60);
}

/* 应期已移除：梅花应期难精，留着易误导。extractDigits 仍保留以供外应数字提取。 */

function analyze({ method, methodName, input, upper, lower, dongYao, yueLing, waiYing = [], quest = '', process = [] }) {
  const { ben, hu, bian, tiGua, yongGua, bianYongGua } = buildHexagram(upper, lower, dongYao);
  const relation = relationOf(tiGua, yongGua);
  const baseInfo = RELATION_INFO[relation];

  const season = branchToSeason(yueLing);
  const tiWangShuai = wangShuaiOf(GUA_WUXING[tiGua], season);
  const yongWangShuai = wangShuaiOf(GUA_WUXING[yongGua], season);

  // 互卦、变卦各卦与体卦关系
  const huRelations = [singleRelation(tiGua, hu.upper), singleRelation(tiGua, hu.lower)];
  const bianRelation = singleRelation(tiGua, bianYongGua);

  // 取象
  const xiangList = [ben, hu, bian].map((g) => ({
    label: g.label,
    name: g.name,
    meaning: HEX_MEANING[g.name] || '',
    guaXiang: GUA_XIANG[g.upper],
    guaXiangLower: GUA_XIANG[g.lower],
  }));

  // 时间参考（应期已移除）

  // 外应综合
  let waiYingScore = 0;
  const waiYingNotes = waiYing.map((w) => {
    let note = '';
    const digitPart = extractDigits(w.content).length ? `（数字：${extractDigits(w.content).join('、')}）` : '';
    if (w.tendency === '顺') {
      waiYingScore += 0.4;
      note = `顺应：${w.type}「${w.content}」${digitPart}，增益减损。`;
    } else if (w.tendency === '逆') {
      waiYingScore -= 0.4;
      note = `逆应：${w.type}「${w.content}」${digitPart}，减损增益。`;
    } else {
      note = `外应：${w.type}「${w.content}」${digitPart}，中性，仅作参考。`;
    }
    return { ...w, note };
  });

  // 综合评分（仅用于倾向性结论，不绝对化）
  let score = baseInfo.score;
  if (['旺','相'].indexOf(tiWangShuai) >= 0) score += 0.3;
  else score -= 0.3;
  if (['旺','相'].indexOf(yongWangShuai) >= 0) {
    // 用旺：顺势更强，逆势也更强
    score += baseInfo.score > 0 ? 0.2 : -0.2;
  }
  huRelations.forEach((r) => {
    if (r === '生体') score += 0.3;
    if (r === '克体') score -= 0.3;
  });
  if (bianRelation === '生体') score += 0.4;
  if (bianRelation === '克体') score -= 0.4;
  score += waiYingScore;

  let finalLabel;
  if (score >= 1.5) finalLabel = '优';
  else if (score >= 0.5) finalLabel = '顺';
  else if (score > -0.5) finalLabel = '平';
  else if (score > -1.5) finalLabel = '慎';
  else finalLabel = '重慎';

  // 结论句
  let wangShort = '';
  if (tiWangShuai === '旺' || tiWangShuai === '相') wangShort = '体卦当令，';
  else if (tiWangShuai === '休' || tiWangShuai === '囚' || tiWangShuai === '死') wangShort = '体卦失令，';

  let bianShort = '';
  if (bianRelation === '生体') bianShort = '变卦终局生体，结果向好；';
  else if (bianRelation === '克体') bianShort = '变卦终局克体，结果有阻力；';
  else if (bianRelation === '比和') bianShort = '变卦终局比和，结果较平稳；';
  else if (bianRelation === '泄体') bianShort = '变卦终局泄体，结果有所消耗；';

  let conclusionText = `${wangShort}体为${tiGua}（${GUA_WUXING[tiGua]}），用为${yongGua}（${GUA_WUXING[yongGua]}），体用关系「${relation}」，${baseInfo.desc}${bianShort}综合判断整体倾向于「${finalLabel}」。`;

  // 建议
  const suggestions = [];
  if (relation === '用生体') {
    suggestions.push('宜主动争取，外部助力较强，顺势而为。');
  } else if (relation === '体克用') {
    suggestions.push('事能掌控，但需亲力亲为，不可松懈。');
  } else if (relation === '比和') {
    suggestions.push('气氛和顺，宜与人协作、稳步推进。');
  } else if (relation === '体生用') {
    suggestions.push('付出的偏多，宜量力而行，避免耗损。');
  } else if (relation === '用克体') {
    suggestions.push('外部阻力较大，宜守不宜攻，先稳自身。');
  }
  if (bianRelation === '生体') suggestions.push('结果方向有利，宜坚持目标。');
  if (bianRelation === '克体') suggestions.push('结果仍有变数，宜留有余地、适时调整。');
  if (huRelations.includes('克体')) suggestions.push('过程中可能遇阻，宜提前准备备选方案。');
  if (huRelations.includes('生体')) suggestions.push('过程中或有贵人相助，宜保持谦和。');
  if (['旺','相'].indexOf(tiWangShuai) < 0) suggestions.push('当前体卦失令，大事可缓，小事可谋。');
  if (waiYingNotes.length === 0) suggestions.push('本次未记录外应，若有突发之象可复盘补充。');
  if (!suggestions.length) suggestions.push('卦盘平平，宜按常理行事，随机应变。');
  suggestions.push('解读本内容属传统文化研究与娱乐参考，不构成任何决策依据，请结合自身实际情况与理性判断。');

  const verdictTagClass = relationTagClass(score);

  /* 问事解读：结合所测问题，本卦取象、互卦看过程、变卦看结果、五行流转 */
  const questionReading = buildQuestionReading({
    quest,
    ben,
    hu,
    bian,
    yongGua,
    bianYongGua,
    finalLabel,
    dongYao,
    tiGua,
    relation,
    yongWangShuai,
  });

  // 体用分析卡
  const tiYongAnalysis = {
    ti: tiGua,
    yong: yongGua,
    tiWx: GUA_WUXING[tiGua],
    yongWx: GUA_WUXING[yongGua],
    relation,
    jiXiong: baseInfo.jiXiong,
    dongYao: `${YAO_NAMES[dongYao - 1]}爻`,
    dongPosition: dongYao <= 3 ? '动爻在下卦' : '动爻在上卦',
    tiWangShuai,
    yongWangShuai,
    yueLing: yueLing,
    season,
  };

  // 互卦变卦分析文字
  const huNote = `互卦上${hu.upper}（${singleRelation(tiGua, hu.upper)}）、下${hu.lower}（${singleRelation(tiGua, hu.lower)}），代表发展过程${huRelations.includes('生体') ? '有助' : huRelations.includes('克体') ? '有阻' : '平平'}。`;
  const bianNote = `变卦用位为${bianYongGua}（${bianRelation}），代表事情最终走向。`;

  return {
    method,
    methodName,
    input,
    quest,
    yueLing,
    season,
    ben,
    hu,
    bian,
    dongYao,
    tiYong: tiYongAnalysis,
    guaXiang: xiangList,
    waiYing: waiYingNotes,
    conclusion: { label: finalLabel, text: conclusionText, score, tagClass: verdictTagClass },
    suggestion: suggestions,
    notes: NOTES,
    process,
    extra: { huNote, bianNote },
    questionReading,
  };
}

function todayLunarMonthBranch() {
  const now = new Date();
  const lunar = solar2lunar(now.getFullYear(), now.getMonth() + 1, now.getDate());
  return MONTH_BRANCH_BY_LUNAR[lunar.month];
}

window.AeonMeihua = {
  GUA_LIST,
  NUM_TO_GUA,
  GUA_TO_NUM,
  GUA_WUXING,
  GUA_SYMBOL,
  GUA_DIR,
  GUA_YAO,
  GUA_XIANG,
  HEX_NAMES,
  HEX_MEANING,
  HOUTIAN_DIR_OPTIONS,
  WAI_YING_TYPES,
  XIN_FA,
  NOTES,
  RELATION_INFO,
  getShichenOptions,
  getMonthOptions,
  hourToShichenIndex,
  numToGua,
  relationOf,
  singleRelation,
  divinateByTime,
  divinateByNumber,
  divinateByDirection,
  divinateByWaiYing,
  divinateByStrokes,
  analyze,
  todayLunarMonthBranch,
};

})();
