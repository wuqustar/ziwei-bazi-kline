import test from 'node:test';
import assert from 'node:assert/strict';
import { generateChart, createContext, AeonPlaces, AeonBirthplaces } from '../index.mjs';

const VECTORS = [
  {
    name: 'New York, 1985-05-08 10:30 male (US daylight saving, +8 min true solar time)',
    input: { year: 1985, month: 5, day: 8, hour: 10, minute: 30, gender: 'male', country: 'US', birthplace: '纽约', enabled: true },
    chineseDate: '乙丑 辛巳 丁未 乙巳',
    fiveElementsClass: '土五局',
    timeRange: '09:00~11:00',
    solarMinute: 37,
    correctionMinutes: 8,
    dstActive: true,
  },
  {
    name: 'Beijing, 1991-04-27 04:00 male (standard meridian 120E, −12 min)',
    input: { year: 1991, month: 4, day: 27, hour: 4, minute: 0, gender: 'male', country: 'CN', birthplace: '北京市', enabled: true },
    chineseDate: '辛未 壬辰 丁卯 壬寅',
    fiveElementsClass: '木三局',
    timeRange: '03:00~05:00',
    solarMinute: 47,
    correctionMinutes: -12,
    dstActive: false,
  },
  {
    name: 'New York, 1998-08-17 14:00 male (no correction)',
    input: { year: 1998, month: 8, day: 17, hour: 14, minute: 0, gender: 'male', country: 'US', birthplace: '纽约', enabled: true },
    chineseDate: '戊寅 庚申 丙申 乙未',
    fiveElementsClass: '金四局',
    timeRange: '13:00~15:00',
    solarMinute: 0,
    correctionMinutes: 0,
    dstActive: true,
  },
];

for (const v of VECTORS) {
  test(v.name, () => {
    const { chart, resolved } = generateChart(v.input);
    assert.equal(chart.chineseDate, v.chineseDate);
    assert.equal(chart.fiveElementsClass, v.fiveElementsClass);
    assert.equal(chart.timeRange, v.timeRange);
    assert.equal(chart.palaces.length, 12);
    assert.equal(resolved.minute, v.solarMinute);
    assert.equal(resolved.correctionMinutes, v.correctionMinutes);
    assert.equal(resolved.dstActive, v.dstActive);
    assert.equal(resolved.applied, true);
  });
}

test('chart contains twelve named palaces and solar/lunar dates', () => {
  const { chart } = generateChart(VECTORS[0].input);
  assert.ok(chart.solarDate);
  assert.ok(chart.lunarDate);
  assert.equal(new Set(chart.palaces.map((p) => p.name)).size, 12);
  assert.ok(chart.palaces.some((p) => p.name === '命宫'));
  assert.ok(chart.palaces.some((p) => p.decadal && Array.isArray(p.decadal.range)));
});

test('birthplace datasets are loaded', () => {
  assert.ok(AeonPlaces.countries.length > 50);
  assert.ok(AeonPlaces.cities.length > 100);
  assert.ok(AeonBirthplaces.length > 100);
});

test('createContext returns independent engine globals', () => {
  const ctx = createContext();
  assert.equal(typeof ctx.AeonAstro.generateChart, 'function');
  assert.equal(typeof ctx.AeonBazhai, 'object');
  assert.equal(typeof ctx.AeonMeihua, 'object');
});
