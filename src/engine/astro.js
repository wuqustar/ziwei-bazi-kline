/* astro.js — ported to browser (generated) */
(function () {
/* ============================================================
   排盘引擎封装（逻辑移植自 ziwei-chart 项目）

   流派标准（文墨天机对齐）:
   - 年分界: 正月初一 (yearDivide: normal)
   - 运限分界: 正月初一 (horoscopeDivide: normal)
   - 子时归属: 23:00~00:59 视为当日 (dayDivide: current)
     即晚子时不进位，日柱/农历日按出生当天计算
   - 小限分界: 自然年 (ageDivide: normal)
   - 安星法: 中州派 (algorithm: zhongzhou)
    ============================================================ */

   var astro = window.AeonIztro.astro;
   var birthplaces = window.AeonBirthplaces;
var worldPlaces = window.AeonPlaces || null;

   astro.config({
     yearDivide: 'normal',
     horoscopeDivide: 'normal',
     ageDivide: 'normal',
     dayDivide: 'current',
     algorithm: 'zhongzhou',
   });

/* ------------------------------------------------------------
   真太阳时 · 出生地匹配（移植自 true-solar-time.ts）
   ------------------------------------------------------------ */

const BEIJING_STANDARD_LONGITUDE = 120;
const MINUTES_PER_LONGITUDE_DEGREE = 4;

const SHICHEN_NAMES = ['子时', '丑时', '寅时', '卯时', '辰时', '巳时', '午时', '未时', '申时', '酉时', '戌时', '亥时'];

function normalizePlace(input) {
  return (input || '').trim().replace(/\s+/g, '');
}

function stripAdministrativeSuffix(value) {
  return value.replace(/(特别行政区|自治州|地区|盟|市|县|区|省)$/u, '');
}

function isSpecificToken(value) {
  return value.length >= 2;
}

function equalsWithoutAdministrativeSuffix(left, right) {
  const l = stripAdministrativeSuffix(left);
  const r = stripAdministrativeSuffix(right);
  return isSpecificToken(l) && l === r;
}

function joinPlace() {
  const value = [].filter.call(arguments, Boolean).join('');
  return value || undefined;
}

function getPlaceTokens(place) {
  const raw = [
    place.name,
    place.province,
    place.city,
    place.area,
    joinPlace(place.province, place.city),
    joinPlace(place.city, place.area),
    joinPlace(place.province, place.city, place.area),
  ];
  return Array.from(new Set(raw.filter(Boolean).map(normalizePlace)));
}

function scoreBirthplaceMatch(input, place) {
  const fullTokens = [
    joinPlace(place.province, place.city, place.area),
    joinPlace(place.province, place.city),
    joinPlace(place.city, place.area),
  ].filter(Boolean).map(normalizePlace);
  const localTokens = [place.name, place.area, place.city].filter(Boolean).map(normalizePlace);
  const tokens = getPlaceTokens(place);

  if (tokens.some((t) => t === input)) return 100;
  if (fullTokens.some((t) => equalsWithoutAdministrativeSuffix(input, t))) return 95;
  if (localTokens.some((t) => equalsWithoutAdministrativeSuffix(input, t))) return 90;
  if (fullTokens.some((t) => isSpecificToken(t) && input.includes(t))) return 85;
  if (localTokens.some((t) => isSpecificToken(t) && input.includes(t))) return 80;
  if (localTokens.some((t) => {
    const stripped = stripAdministrativeSuffix(t);
    return isSpecificToken(stripped) && input.includes(stripped);
  })) return 60;
  return 0;
}

function findBirthplace(input) {
  const normalized = normalizePlace(input);
  if (!normalized) return null;
  const ranked = birthplaces
    .map((place) => ({ place, score: scoreBirthplaceMatch(normalized, place) }))
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score);
  return ranked.length ? ranked[0].place : null;
}

function getEquationOfTimeMinutes(year, month, day) {
  var date = new Date(year, month - 1, day);
  var start = new Date(year, 0, 0);
  var dayOfYear = Math.floor((date.getTime() - start.getTime()) / 86400000);
  var b = (2 * Math.PI * (dayOfYear - 81)) / 364;
  return 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
}

/* 时区标准经度：真太阳时以「当地标准时」为基准，而非北京时间 */
function getStandardMeridian(tzHours) {
  return (tzHours === null || tzHours === undefined ? 8 : tzHours) * 15;
}

function nthSunday(year, month, n) {
  var d = new Date(year, month - 1, 1);
  var shift = (7 - d.getDay()) % 7;
  return new Date(year, month - 1, 1 + shift + (n - 1) * 7);
}

function lastSunday(year, month) {
  var d = new Date(year, month, 0);
  return new Date(year, month - 1, d.getDate() - d.getDay());
}

function lastFriday(year, month) {
  var d = new Date(year, month, 0);
  return new Date(year, month - 1, d.getDate() - ((d.getDay() + 2) % 7));
}

function dstRange(year, rule) {
  if (!rule || rule === 'none' || year < 1970) return null;
  if (rule === 'us' || rule === 'ca') {
    /* 美国/加拿大夏令时历史规则（NIST / Energy Policy Act 2005）：
       2007 起  3月第2个周日 – 11月第1个周日（现行）
       1987–2006 4月第1个周日 – 10月最后一个周日
       1970–1986 4月最后一个周日 – 10月最后一个周日（Uniform Time Act 原规则）
       注：1974–1975 能源危机期间全年 DST、亚利桑那 1967 年曾实行等极端个案不建模；
       美国夏令时按州/城市豁免由城市级 dst:'none' 覆盖（亚利桑那/夏威夷等）。 */
    if (year >= 2007) return [nthSunday(year, 3, 2), nthSunday(year, 11, 1)];
    if (year >= 1987) return [nthSunday(year, 4, 1), lastSunday(year, 10)];
    return [lastSunday(year, 4), lastSunday(year, 10)];
  }
  if (rule === 'eu') return [lastSunday(year, 3), lastSunday(year, 10)];
  /* 埃及：2023 年恢复夏令时（4月最后周五 – 10月最后周五）；2016–2022 无夏令时 */
  if (rule === 'eg') return year >= 2023 ? [lastFriday(year, 4), lastFriday(year, 10)] : null;
  if (rule === 'au') return [nthSunday(year, 10, 1), nthSunday(year, 4, 1)];
  if (rule === 'nz') return [lastSunday(year, 9), nthSunday(year, 4, 1)];
  return null;
}

function inDst(year, month, day, rule) {
  var r = dstRange(year, rule);
  if (!r) return false;
  var t = new Date(year, month - 1, day).getTime();
  if (rule === 'au' || rule === 'nz') return t >= r[0].getTime() || t < r[1].getTime();
  return t >= r[0].getTime() && t < r[1].getTime();
}

/** 全球城市匹配（国家 → 城市），返回 { name, longitude, tz, dst, country } */
function findWorldPlace(input, countryCode) {
  if (!worldPlaces || !input) return null;
  var key = String(input).trim().toLowerCase();
  var list = worldPlaces.cities;
  if (countryCode) {
    var filtered = list.filter(function (c) { return c.c === countryCode; });
    if (filtered.length) list = filtered;
  }
  var exact = null, partial = null;
  for (var i = 0; i < list.length; i++) {
    var c = list[i];
    if (c.n === input || (c.e && c.e.toLowerCase() === key)) { exact = c; break; }
    if (!partial && ((c.n && c.n.indexOf(input) >= 0) || (c.e && c.e.toLowerCase().indexOf(key) >= 0))) partial = c;
  }
  var hit = exact || partial;
  if (!hit) return null;
  var country = null;
  for (var j = 0; j < worldPlaces.countries.length; j++) {
    if (worldPlaces.countries[j].code === hit.c) { country = worldPlaces.countries[j]; break; }
  }
  return {
    name: hit.n,
    longitude: hit.lon,
    tz: hit.tz !== undefined ? hit.tz : (country ? country.tz : 8),
    dst: hit.dst || (country ? country.dst : 'none'),
    country: hit.c
  };
}

function getTrueSolarCorrectionMinutes(year, month, day, longitude, tzHours) {
  return (longitude - getStandardMeridian(tzHours)) * MINUTES_PER_LONGITUDE_DEGREE
    + getEquationOfTimeMinutes(year, month, day);
}

function hourToTimeIndex(hour) {
  if (hour === 23) return 12;
  if (hour >= 0 && hour < 1) return 0;
  return Math.floor((hour + 1) / 2);
}

function dateToTimeIndex(date) {
  var hour = date.getHours();
  if (hour === 23) return 12;
  if (hour === 0) return 0;
  return Math.floor((hour + 1) / 2);
}

function shichenNameForTimeIndex(timeIndex) {
  if (timeIndex === 12) return SHICHEN_NAMES[0];
  return SHICHEN_NAMES[timeIndex] || '';
}

function resolveBirthTime(input) {
  var enabled = input.enabled !== undefined ? input.enabled : input.trueSolarEnabled;
  var world = findWorldPlace(input.birthplace, input.country);
  var location = world
    ? { name: world.name, longitude: world.longitude }
    : (input.birthplace ? findBirthplace(input.birthplace) : null);
  var tzHours = world ? world.tz : 8;
  var dstRule = world ? world.dst : 'none';

  /* 历史时区修正：马来西亚/新加坡 1982-01-01 起才改用 UTC+8，
     此前为 UTC+7:30（中央经线东经 112.5°）。
     按现代时区计算会使 1982 年前出生者校正多减 30 分钟，
     时辰边界附近的排盘随之判错。 */
  if (world && (world.country === 'MY' || world.country === 'SG')) {
    var birthLocal = new Date(input.year, input.month - 1, input.day);
    if (birthLocal.getTime() < new Date(1982, 0, 1).getTime()) tzHours = 7.5;
  }

  var rawDate = new Date(input.year, input.month - 1, input.day, input.hour, input.minute || 0);
  var originalTimeIndex = dateToTimeIndex(rawDate);
  var originalShichen = shichenNameForTimeIndex(originalTimeIndex);

  /* 夏令时：钟表时间回拨 1 小时还原为当地标准时 */
  var dstActive = !!enabled && inDst(input.year, input.month, input.day, dstRule);
  var baseDate = dstActive ? new Date(rawDate.getTime() - 60 * 60000) : rawDate;

  var shouldApply = !!enabled && location !== null;
  var correctionMinutes = shouldApply
    ? getTrueSolarCorrectionMinutes(
        baseDate.getFullYear(), baseDate.getMonth() + 1, baseDate.getDate(),
        location.longitude, tzHours)
    : 0;
  var correctedDate = new Date(baseDate.getTime() + correctionMinutes * 60000);
  var timeIndex = shouldApply ? dateToTimeIndex(correctedDate) : originalTimeIndex;
  var correctedShichen = shichenNameForTimeIndex(timeIndex);

  return {
    year: correctedDate.getFullYear(),
    month: correctedDate.getMonth() + 1,
    day: correctedDate.getDate(),
    hour: correctedDate.getHours(),
    minute: correctedDate.getMinutes(),
    timeIndex: timeIndex,
    originalShichen: originalShichen,
    correctedShichen: correctedShichen,
    correctionMinutes: Math.round(correctionMinutes),
    applied: shouldApply,
    crossedDate:
      input.year !== correctedDate.getFullYear() ||
      input.month !== correctedDate.getMonth() + 1 ||
      input.day !== correctedDate.getDate(),
    location: location,
    tzHours: tzHours,
    dstRule: dstRule,
    dstActive: dstActive,
    standardMeridian: getStandardMeridian(tzHours)
  };
}

const HEAVENLY_STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];

/**
 * 晚子时（23:00~23:59）时柱校正：
 * 日柱与农历日按出生当日（dayDivide: current），
 * 但时柱仍是一日之始，按「次日日干」起子时，
 * 使其与次日早子时（00:00~00:59）的时柱一致。
 * 例：5/28 23:30 与 5/29 00:30 均为甲子时。
 */
function applyNightZiHour(chart, resolved, genderName) {
  if (resolved.timeIndex !== 12) return chart;
  const next = new Date(resolved.year, resolved.month - 1, resolved.day + 1);
  const nextDateStr = `${next.getFullYear()}-${next.getMonth() + 1}-${next.getDate()}`;
  const nextChart = astro.bySolar(nextDateStr, 0, genderName, true);
  const nextDayStem = ((nextChart.chineseDate || '').split(' ')[2] || '').charAt(0);
  const stemIndex = HEAVENLY_STEMS.indexOf(nextDayStem);
  if (stemIndex < 0) return chart;
  const hourGanZhi = HEAVENLY_STEMS[(stemIndex * 2) % 10] + '子';
  const parts = (chart.chineseDate || '').split(' ');
  if (parts.length === 4 && parts[3] !== hourGanZhi) {
    parts[3] = hourGanZhi;
    chart.chineseDate = parts.join(' ');
  }
  return chart;
}

function generateChart(input) {
  const resolved = resolveBirthTime(input);
  const dateStr = `${resolved.year}-${resolved.month}-${resolved.day}`;
  const genderName = input.gender === 'male' ? '男' : '女';
  const chart = astro.bySolar(dateStr, resolved.timeIndex, genderName, true);

  /* 八字四柱按节气排：立春换年柱、十二节换月柱（精确到交节时辰）。
     紫微盘本身仍用站点口径（正月初一换年、农历月首换运限），
     此处只替换 chineseDate 字段，不影响宫位/星曜/流月。 */
  try {
    astro.config({ yearDivide: 'exact', horoscopeDivide: 'exact' });
    const exact = astro.bySolar(dateStr, resolved.timeIndex, genderName, true);
    if (exact && exact.chineseDate) chart.chineseDate = exact.chineseDate;
  } catch (e) {}
  astro.config({ yearDivide: 'normal', horoscopeDivide: 'normal' });

  applyNightZiHour(chart, resolved, genderName);
  return { chart, resolved };
}

/* ------------------------------------------------------------
   运限（大限 / 小限 / 流年 / 流月 / 流日 / 流时）
   ------------------------------------------------------------ */

const FLOW_SCALES = [
  { key: 'decadal', label: '大限' },
  { key: 'yearly', label: '流年' },
  { key: 'monthly', label: '流月' },
  { key: 'daily', label: '流日' },
  { key: 'hourly', label: '流时' },
];

const MUTAGEN_TYPES = ['禄', '权', '科', '忌'];

/** 将 iztro horoscope 结果转为视图模型 */
function formatHoroscope(horo) {
  const scales = FLOW_SCALES.map(({ key, label }) => {
    const item = horo[key] || {};
    const mutagens = MUTAGEN_TYPES.map((type, i) => ({
      type,
      star: (item.mutagen && item.mutagen[i]) || '',
    })).filter((m) => m.star);
    return {
      key,
      label,
      ganzhi: (item.heavenlyStem || '') + (item.earthlyBranch || ''),
      index: typeof item.index === 'number' ? item.index : -1,
      mutagens,
    };
  });
  return {
    lunarDate: horo.lunarDate || '',
    solarDate: horo.solarDate || '',
    scales,
  };
}

/** 取某运限下指定宫位的流曜星名 */
function getFlowStars(horo, scaleKey, palaceIndex) {
  const item = horo && horo[scaleKey];
  if (!item || !Array.isArray(item.stars)) return [];
  const arr = item.stars[palaceIndex] || [];
  return arr.map((s) => s && s.name).filter(Boolean);
}

/* ------------------------------------------------------------
   自化（引擎不直接提供，按天干四化规则整理）
   离心自化：宫位天干使本宫星曜化禄/权/科/忌
   向心自化：对宫天干使本宫星曜化禄/权/科/忌
   ------------------------------------------------------------ */

const STEM_MUTAGENS = {
  甲: ['廉贞', '破军', '武曲', '太阳'],
  乙: ['天机', '天梁', '紫微', '太阴'],
  丙: ['天同', '天机', '文昌', '廉贞'],
  丁: ['太阴', '天同', '天机', '巨门'],
  戊: ['贪狼', '太阴', '右弼', '天机'],
  己: ['武曲', '贪狼', '天梁', '文曲'],
  庚: ['太阳', '武曲', '太阴', '天同'],
  辛: ['巨门', '太阳', '文曲', '文昌'],
  壬: ['天梁', '紫微', '左辅', '武曲'],
  癸: ['破军', '巨门', '太阴', '贪狼'],
};

/**
 * 计算十二宫自化
 * @returns Array<12>，每项为 { 星名: { out: '禄|权|科|忌', in: '禄|权|科|忌' } }
 */
function computeSelfMutagens(palaces) {
  return palaces.map((p, i) => {
    const stars = [
      ...(p.majorStars || []),
      ...(p.minorStars || []),
    ].map((s) => s.name);

    const ownTable = STEM_MUTAGENS[p.heavenlyStem] || [];
    const opposite = palaces[(i + 6) % 12];
    const oppTable = STEM_MUTAGENS[opposite.heavenlyStem] || [];

    const result = {};
    stars.forEach((name) => {
      const outIdx = ownTable.indexOf(name);
      const inIdx = oppTable.indexOf(name);
      if (outIdx >= 0 || inIdx >= 0) {
        result[name] = {
          out: outIdx >= 0 ? MUTAGEN_TYPES[outIdx] : '',
          in: inIdx >= 0 ? MUTAGEN_TYPES[inIdx] : '',
        };
      }
    });
    return result;
  });
}

/* ------------------------------------------------------------
   纳音五行表（六十甲子）
   ------------------------------------------------------------ */

const NAYIN_TABLE = {
  甲子: '海中金', 乙丑: '海中金', 丙寅: '炉中火', 丁卯: '炉中火',
  戊辰: '大林木', 己巳: '大林木', 庚午: '路旁土', 辛未: '路旁土',
  壬申: '剑锋金', 癸酉: '剑锋金', 甲戌: '山头火', 乙亥: '山头火',
  丙子: '涧下水', 丁丑: '涧下水', 戊寅: '城头土', 己卯: '城头土',
  庚辰: '白蜡金', 辛巳: '白蜡金', 壬午: '杨柳木', 癸未: '杨柳木',
  甲申: '泉中水', 乙酉: '泉中水', 丙戌: '屋上土', 丁亥: '屋上土',
  戊子: '霹雳火', 己丑: '霹雳火', 庚寅: '松柏木', 辛卯: '松柏木',
  壬辰: '长流水', 癸巳: '长流水', 甲午: '砂中金', 乙未: '砂中金',
  丙申: '山下火', 丁酉: '山下火', 戊戌: '平地木', 己亥: '平地木',
  庚子: '壁上土', 辛丑: '壁上土', 壬寅: '金箔金', 癸卯: '金箔金',
  甲辰: '覆灯火', 乙巳: '覆灯火', 丙午: '天河水', 丁未: '天河水',
  戊申: '大驿土', 己酉: '大驿土', 庚戌: '钗钏金', 辛亥: '钗钏金',
  壬子: '桑柘木', 癸丑: '桑柘木', 甲寅: '大溪水', 乙卯: '大溪水',
  丙辰: '沙中土', 丁巳: '沙中土', 戊午: '天上火', 己未: '天上火',
  庚申: '石榴木', 辛酉: '石榴木', 壬戌: '大海水', 癸亥: '大海水',
};

function getNayin(ganZhi) {
  return NAYIN_TABLE[ganZhi] || '';
}

/**
 * 农历日期转阳历日期字符串 (YYYY-M-D)
 * 用于流月/流日切换：选中农历月/日后需反查对应阳历日期再交给 horoscope
 * @returns 成功返回 'YYYY-M-D'，无效农历日（如小月三十）返回 null
 */
function lunarToSolarDate(lunarYear, lunarMonth, lunarDay) {
  try {
    const c = astro.byLunar(`${lunarYear}-${lunarMonth}-${lunarDay}`, 0, '男', true, 'zh-CN');
    const nums = (c.solarDate || '').match(/\d+/g);
    if (nums && nums.length >= 3) {
      return `${Number(nums[0])}-${Number(nums[1])}-${Number(nums[2])}`;
    }
  } catch (e) {
    /* 无效农历日（该月无此日） */
  }
  return null;
}

window.AeonAstro = {
  astro,
  generateChart,
  resolveBirthTime,
  getNayin,
  lunarToSolarDate,
  SHICHEN_NAMES,
  formatHoroscope,
  getFlowStars,
  computeSelfMutagens,
  FLOW_SCALES,
  STEM_MUTAGENS,
  MUTAGEN_TYPES,
};

})();
