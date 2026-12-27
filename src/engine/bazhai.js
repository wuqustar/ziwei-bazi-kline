/* ============================================================
  八宅排盘引擎 · 浏览器版
  移植自 miniprogram/utils/bazhai.js（规则逐字未改）
  全局导出：window.AeonBazhai
   ============================================================ */
(function () {
'use strict';

/* ---------- 基础表 ---------- */

/* 顺时针顺序（后天八卦）：坎→艮→震→巽→离→坤→兑→乾 */
const CLOCKWISE = ['坎', '艮', '震', '巽', '离', '坤', '兑', '乾'];

const GUA_INFO = {
  坎: { dir: '正北', range: '337.5°–22.5°' },
  艮: { dir: '东北', range: '22.5°–67.5°' },
  震: { dir: '正东', range: '67.5°–112.5°' },
  巽: { dir: '东南', range: '112.5°–157.5°' },
  离: { dir: '正南', range: '157.5°–202.5°' },
  坤: { dir: '西南', range: '202.5°–247.5°' },
  兑: { dir: '正西', range: '247.5°–292.5°' },
  乾: { dir: '西北', range: '292.5°–337.5°' },
};

/* 坐山 = 门向的反方向 */
const OPPOSITE = { 坎: '离', 离: '坎', 震: '兑', 兑: '震', 巽: '乾', 乾: '巽', 坤: '艮', 艮: '坤' };

/* 大游年歌：每句第一个字为伏位卦，后七字依次对应顺时针七个方位 */
const DAYOUNIAN = {
  乾: '六天五祸绝延生',
  坎: '五天生延绝祸六',
  艮: '六绝祸生延天五',
  震: '延生祸绝五天六',
  巽: '天五六祸生绝延',
  离: '六五绝延祸生天',
  坤: '天延绝生祸五六',
  兑: '生祸延绝六五天',
};

const STAR_NAMES = { 生: '生气', 延: '延年', 天: '天医', 伏: '伏位', 祸: '祸害', 六: '六煞', 五: '五鬼', 绝: '绝命' };

/* 八星顺序 */
const STAR_ORDER = ['生气', '延年', '天医', '伏位', '祸害', '六煞', '五鬼', '绝命'];

/* 八星详注：等级、五行、别名、含义、宜用、时段、参考物品 */
const STAR_DETAIL = {
  生气: {
    alias: '贪狼', wuxing: '木', level: '优', score: 4, cls: 's-lucky-1',
    meaning: '事业、收入、生机、家庭',
    uses: '大门、主卧、书房、办公桌、神位',
    period: '亥卯未年月',
    enhance: { colors: '绿、青、蓝、黑', items: '绿植、鱼缸、木质家具' },
  },
  延年: {
    alias: '武曲', wuxing: '金', level: '平顺', score: 3, cls: 's-lucky-2',
    meaning: '长寿、人际、感情、社交',
    uses: '卧室、客厅、婚房',
    period: '巳酉丑年月',
    enhance: { colors: '白、金、银、黄', items: '成双摆件、铜器、圆形物' },
  },
  天医: {
    alias: '巨门', wuxing: '土', level: '平顺', score: 3, cls: 's-lucky-2',
    meaning: '健康、收入、机遇、康复',
    uses: '卧室、厨房、药房、书房',
    period: '辰戌丑未年月',
    enhance: { colors: '黄、棕、米', items: '陶瓷、玉石、黄水晶' },
  },
  伏位: {
    alias: '辅弼', wuxing: '木', level: '顺', score: 2, cls: 's-lucky-3',
    meaning: '稳定、平安、守成',
    uses: '卧室、静室、休息区',
    period: '亥卯未年月',
    enhance: { colors: '绿、青', items: '绿植、木质摆件' },
  },
  祸害: {
    alias: '禄存', wuxing: '土', level: '偏逆', score: -1, cls: 's-evil-1',
    meaning: '口舌、小损耗、轻病',
    uses: '宜作厕所、储物间',
    period: '辰戌丑未年月',
    resolve: { colors: '白、金', items: '金属物品、铜铃' },
  },
  六煞: {
    alias: '文曲', wuxing: '水', level: '较逆', score: -2, cls: 's-evil-2',
    meaning: '交际困扰、损耗、纠纷',
    uses: '宜作厕所、浴室',
    period: '申子辰年月',
    resolve: { colors: '绿、青', items: '绿植、木质物品' },
  },
  五鬼: {
    alias: '廉贞', wuxing: '火', level: '重慎', score: -3, cls: 's-evil-3',
    meaning: '意外、纠纷、重病、突发',
    uses: '宜作厕所、储物间',
    period: '寅午戌年月',
    resolve: { colors: '黑、蓝', items: '水景、黑色物品' },
  },
  绝命: {
    alias: '破军', wuxing: '金', level: '至慎', score: -4, cls: 's-evil-4',
    meaning: '重大损耗、健康影响、家庭影响',
    uses: '宜作厕所、杂物间',
    period: '巳酉丑年月',
    resolve: { colors: '红、紫', items: '红色物品、水景' },
  },
};

/* 各需求对应星位 */
const NEEDS = [
  { key: '财运', first: '生气', second: '天医', desc: '生气主事业收入，天医主健康与偏项收入' },
  { key: '婚姻', first: '延年', second: '天医', desc: '延年主感情人际，天医主身心和合' },
  { key: '健康', first: '天医', second: '延年', desc: '天医主康复养护，延年主平和稳定' },
  { key: '事业', first: '生气', second: '延年', desc: '生气主事业升腾，延年主机遇合作' },
  { key: '学业', first: '天医', second: '伏位', desc: '天医主学业专注，伏位主稳定守成' },
  { key: '人际', first: '延年', second: '生气', desc: '延年主和睦，伏位次主贵人' },
  { key: '求子', first: '生气', second: '天医', desc: '生气主家庭延续，天医主身体和顺' },
  { key: '稳定', first: '伏位', second: '延年', desc: '伏位主平安守成，延年主平和' },
];

/* ---------- 24 山 ---------- */

const MOUNTAINS = [
  { name: '壬', gua: '坎', dir: '正北', start: 337.5 },
  { name: '子', gua: '坎', dir: '正北', start: 352.5 },
  { name: '癸', gua: '坎', dir: '正北', start: 7.5 },
  { name: '丑', gua: '艮', dir: '东北', start: 22.5 },
  { name: '艮', gua: '艮', dir: '东北', start: 37.5 },
  { name: '寅', gua: '艮', dir: '东北', start: 52.5 },
  { name: '甲', gua: '震', dir: '正东', start: 67.5 },
  { name: '卯', gua: '震', dir: '正东', start: 82.5 },
  { name: '乙', gua: '震', dir: '正东', start: 97.5 },
  { name: '辰', gua: '巽', dir: '东南', start: 112.5 },
  { name: '巽', gua: '巽', dir: '东南', start: 127.5 },
  { name: '巳', gua: '巽', dir: '东南', start: 142.5 },
  { name: '丙', gua: '离', dir: '正南', start: 157.5 },
  { name: '午', gua: '离', dir: '正南', start: 172.5 },
  { name: '丁', gua: '离', dir: '正南', start: 187.5 },
  { name: '未', gua: '坤', dir: '西南', start: 202.5 },
  { name: '坤', gua: '坤', dir: '西南', start: 217.5 },
  { name: '申', gua: '坤', dir: '西南', start: 232.5 },
  { name: '庚', gua: '兑', dir: '正西', start: 247.5 },
  { name: '酉', gua: '兑', dir: '正西', start: 262.5 },
  { name: '辛', gua: '兑', dir: '正西', start: 277.5 },
  { name: '戌', gua: '乾', dir: '西北', start: 292.5 },
  { name: '乾', gua: '乾', dir: '西北', start: 307.5 },
  { name: '亥', gua: '乾', dir: '西北', start: 322.5 },
];

function normalizeDegree(deg) {
  let d = Number(deg);
  if (isNaN(d)) return null;
  d = ((d % 360) + 360) % 360;
  return d;
}

/** 度数 → 24山（每山 15°，注意 352.5°–7.5° 跨 0° 边界） */
function degreeToMountain(deg) {
  const d = normalizeDegree(deg);
  if (d === null) return null;
  for (let i = 0; i < MOUNTAINS.length; i++) {
    const m = MOUNTAINS[i];
    if ((d >= m.start && d < m.start + 15) || (d + 360 >= m.start && d + 360 < m.start + 15)) {
      return m;
    }
  }
  return MOUNTAINS[MOUNTAINS.length - 1];
}

/** 度数 → 八卦（后天八卦 45° 分宫） */
function degreeToGua(deg) {
  const d = normalizeDegree(deg);
  if (d === null) return null;
  const idx = Math.floor(((d + 22.5) % 360) / 45);
  return CLOCKWISE[idx];
}

/** 24山 → 所属卦 */
function mountainToGua(mountainName) {
  const m = MOUNTAINS.find((x) => x.name === mountainName);
  return m ? m.gua : null;
}

/* ---------- 八星排布 ---------- */

/** 以某卦为伏位，按大游年歌排八星，返回 { 星名: 卦 } */
function getStars(fuweiGua) {
  const song = DAYOUNIAN[fuweiGua];
  const stars = { 伏位: fuweiGua };
  const idx = CLOCKWISE.indexOf(fuweiGua);
  for (let i = 0; i < song.length; i++) {
    const nextIdx = (idx + i + 1) % 8;
    stars[STAR_NAMES[song[i]]] = CLOCKWISE[nextIdx];
  }
  return stars;
}

/** 生成九宫格展示数据（巽离坤/震中兑/艮坎乾，南在上） */
function buildGrid(stars) {
  const layout = ['巽', '离', '坤', '震', '中', '兑', '艮', '坎', '乾'];
  return layout.map((gua) => {
    if (gua === '中') return { gua: '中', dir: '中宫', star: '', center: true };
    const starName = STAR_ORDER.find((s) => stars[s] === gua) || '';
    const detail = STAR_DETAIL[starName] || {};
    return {
      gua,
      dir: GUA_INFO[gua].dir,
      star: starName,
      level: detail.level || '',
      cls: detail.cls || '',
    };
  });
}

/** 八星方位表 */
function buildStarTable(stars) {
  return STAR_ORDER.map((s) => ({
    star: s,
    gua: stars[s],
    dir: GUA_INFO[stars[s]].dir,
    ...STAR_DETAIL[s],
  }));
}

/* ---------- 命卦 ---------- */

const EAST_GUAS = ['坎', '离', '震', '巽'];
const WEST_GUAS = ['乾', '坤', '艮', '兑'];

/** 通用命卦计算：年份数字根 → 按性别换算 → 5 男寄坤/女寄艮 */
function calcMingGua(birthYear, gender) {
  let base = String(birthYear).split('').reduce((sum, d) => sum + Number(d), 0);
  while (base > 9) {
    base = String(base).split('').reduce((sum, d) => sum + Number(d), 0);
  }
  let num;
  if (gender === 'male') {
    num = 11 - base;
    if (num > 9) num -= 9;
  } else {
    num = base + 4;
    if (num > 9) num -= 9;
  }
  const male = gender === 'male';
  if (num === 5) {
    return { num, gua: male ? '坤' : '艮', special: male ? '五数男寄坤宫' : '五数女寄艮宫', base };
  }
  const mapping = { 1: '坎', 2: '坤', 3: '震', 4: '巽', 6: '乾', 7: '兑', 8: '艮', 9: '离' };
  return { num, gua: mapping[num], special: '', base };
}

function isEast(gua) {
  return EAST_GUAS.indexOf(gua) >= 0;
}

/** 宅命分组判断 */
function matchHouseLife(houseGua, mingGua) {
  const houseEast = isEast(houseGua);
  const mingEast = isEast(mingGua);
  const matched = houseEast === mingEast;
  return {
    matched,
    houseGroup: houseEast ? '东四宅' : '西四宅',
    mingGroup: mingEast ? '东四命' : '西四命',
  };
}

/* ---------- 流年飞星 ---------- */

const FLYING_STARS = {
  1: { name: '一白', alias: '贪狼', wuxing: '水', meaning: '人缘、感情、社交' },
  2: { name: '二黑', alias: '巨门', wuxing: '土', meaning: '健康、养护' },
  3: { name: '三碧', alias: '禄存', wuxing: '木', meaning: '口舌、纷争' },
  4: { name: '四绿', alias: '文曲', wuxing: '木', meaning: '学业、文运' },
  5: { name: '五黄', alias: '廉贞', wuxing: '土', meaning: '灾煞、需注意' },
  6: { name: '六白', alias: '武曲', wuxing: '金', meaning: '偏项收入、机遇' },
  7: { name: '七赤', alias: '破军', wuxing: '金', meaning: '损耗、纠纷' },
  8: { name: '八白', alias: '左辅', wuxing: '土', meaning: '收入、置业' },
  9: { name: '九紫', alias: '右弼', wuxing: '火', meaning: '喜事、庆典' },
};

/** 流年入中星：2000-2099 年 = 9 − 年份后两位数字之和（≤0 则 +9，即 0 取 9） */
function yearlyCenterStar(year) {
  const s = String(year % 100).split('').reduce((sum, d) => sum + Number(d), 0);
  const base = year >= 2000 ? 9 : 10;
  let star = base - s;
  while (star <= 0) star += 9;
  return star;
}

/** 九宫飞泊：中宫起，依次 乾→兑→艮→离→坎→坤→震→巽（洛书轨迹） */
function flyingStarChart(year) {
  const center = yearlyCenterStar(year);
  const order = ['中', '乾', '兑', '艮', '离', '坎', '坤', '震', '巽'];
  const dirMap = { 中: '中宫', 乾: '西北', 兑: '正西', 艮: '东北', 离: '正南', 坎: '正北', 坤: '西南', 震: '正东', 巽: '东南' };
  const result = {};
  order.forEach((pos, i) => {
    const num = ((center - 1 + i) % 9) + 1;
    result[pos] = { num, pos, dir: dirMap[pos], ...FLYING_STARS[num] };
  });
  return { center, result };
}

/** 飞星九宫格（巽离坤/震中兑/艮坎乾，南在上） */
function buildFlyingGrid(chart) {
  const layout = ['巽', '离', '坤', '震', '中', '兑', '艮', '坎', '乾'];
  return layout.map((pos) => {
    const s = chart.result[pos];
    return {
      pos,
      dir: s.dir,
      num: s.num,
      name: s.name,
      alias: s.alias,
      wuxing: s.wuxing,
      meaning: s.meaning,
      center: pos === '中',
      isWuHuang: s.num === 5,
      isCai: s.num === 8 || s.num === 6,
    };
  });
}

/* ---------- 综合排盘 ---------- */

/**
 * @param {object} opts
 *  - doorMountain: 门向 24山名（或用 doorDegree）
 *  - doorDegree:   罗盘度数（优先）
 *  - birthYear:    出生年
 *  - gender:       'male' | 'female'
 */
function generateBazhai(opts) {
  const doorDegree = normalizeDegree(opts.doorDegree);
  const mountain = doorDegree !== null
    ? degreeToMountain(doorDegree)
    : MOUNTAINS.find((m) => m.name === opts.doorMountain) || MOUNTAINS[1];
  const doorGua = mountain.gua;

  /* 坐山 = 门向反方向，宅卦以坐山定 */
  const sittingGua = OPPOSITE[doorGua];
  const houseStars = getStars(sittingGua);

  const ming = calcMingGua(opts.birthYear, opts.gender);
  const mingStars = getStars(ming.gua);

  const match = matchHouseLife(sittingGua, ming.gua);

  return {
    door: {
      mountain: mountain.name,
      gua: doorGua,
      dir: mountain.dir,
      degree: doorDegree,
      degreeText: doorDegree !== null ? `${doorDegree.toFixed(1)}°` : GUA_INFO[doorGua].range,
    },
    house: {
      gua: sittingGua,
      name: `${sittingGua}宅`,
      group: match.houseGroup,
      fuweiDir: GUA_INFO[sittingGua].dir,
      stars: houseStars,
    },
    ming: {
      gua: ming.gua,
      name: `${ming.gua}命`,
      group: match.mingGroup,
      num: ming.num,
      special: ming.special,
      birthYear: opts.birthYear,
      gender: opts.gender === 'male' ? '男' : '女',
      stars: mingStars,
    },
    match,
  };
}

window.AeonBazhai = {
  CLOCKWISE,
  GUA_INFO,
  MOUNTAINS,
  STAR_ORDER,
  STAR_DETAIL,
  NEEDS,
  FLYING_STARS,
  degreeToMountain,
  degreeToGua,
  mountainToGua,
  getStars,
  buildGrid,
  buildStarTable,
  calcMingGua,
  matchHouseLife,
  yearlyCenterStar,
  flyingStarChart,
  buildFlyingGrid,
  generateBazhai,
};

})();
