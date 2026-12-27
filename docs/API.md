# API Reference

## Install

**Browser (zero dependencies):**

```html
<script src="src/engine/places-world.js"></script>
<script src="src/engine/birthplaces.js"></script>
<script src="src/engine/iztro-engine.js"></script>
<script src="src/engine/lunar.js"></script>
<script src="src/engine/astro.js"></script>
<script src="src/engine/bazhai.js"></script>
<script src="src/engine/meihua.js"></script>
```

**Node.js (>=18):**

```bash
npm i ziwei-bazi-kline
```

```js
import { generateChart } from 'ziwei-bazi-kline';
```

All calculations are deterministic and run locally — no network requests, no API key, no birth data leaves the process.

---

## `AeonAstro.generateChart(input)`

Returns `{ chart, resolved }`.

### `input`

| Field | Type | Required | Description |
|---|---|---|---|
| `year` | number | yes | Gregorian birth year, e.g. `1985` |
| `month` | number | yes | Gregorian birth month `1–12` |
| `day` | number | yes | Gregorian birth day `1–31` |
| `hour` | number | yes | Clock hour `0–23` in the birthplace's local time |
| `minute` | number | yes | Clock minute `0–59` |
| `gender` | `'male' \| 'female'` | yes | Used for 命宫/身宫 and decade direction |
| `country` | string | yes | ISO country code from `AeonPlaces.countries`, e.g. `'US'`, `'CN'`, `'SG'` |
| `birthplace` | string | yes | City name from `AeonPlaces.cities` (`US` etc.) or `AeonBirthplaces` (`CN`) |
| `enabled` | boolean | no | Apply True Solar Time correction (default `true` when passed from the demo) |

### `resolved` — time correction details

| Field | Type | Description |
|---|---|---|
| `year`, `month`, `day` | number | Corrected Gregorian date |
| `hour`, `minute` | number | Corrected local solar clock time |
| `timeIndex` | number | 0–12 shichen index (0 = early 子, 12 = late 子) |
| `originalShichen` | string | Shichen before correction, e.g. `巳时` |
| `correctedShichen` | string | Shichen after correction |
| `correctionMinutes` | number | Applied offset in minutes (e.g. `+8`, `−12`) |
| `applied` | boolean | Whether correction was applied |
| `crossedDate` | boolean | Whether correction crossed midnight |
| `location` | object | `{ name, longitude, latitude? }` of the birthplace |
| `tzHours` | number | Historical UTC offset (e.g. `-5` for US EDT, `8` for China) |
| `dstRule` | string | `'us'`, `'none'`, etc. |
| `dstActive` | boolean | Whether daylight saving was active on the birth date |
| `standardMeridian` | number | Standard meridian longitude used for True Solar Time (e.g. `-75`, `120`) |

### `chart` — chart data

| Field | Type | Description |
|---|---|---|
| `chineseDate` | string | Four Pillars, e.g. `乙丑 辛巳 丁未 乙巳` |
| `solarDate` | string | Gregorian date string, e.g. `1985-5-8` |
| `lunarDate` | string | Chinese lunar date string |
| `rawDates` | object | `{ lunarDate: { lunarYear, lunarMonth, lunarDay, isLeap } }` |
| `time` | string | Shichen name |
| `timeRange` | string | Shichen clock range, e.g. `09:00~11:00` |
| `gender` | string | `男` / `女` |
| `sign` | string | Western zodiac sign |
| `zodiac` | string | Chinese zodiac animal |
| `soul`, `body` | string | 命主 / 身主 star |
| `earthlyBranchOfSoulPalace`, `earthlyBranchOfBodyPalace` | string | 命宫 / 身宫 earthly branch |
| `fiveElementsClass` | string | 五行局, e.g. `土五局`, `木三局`, `金四局` |
| `palaces` | array | 12 palace objects (see below) |
| `horoscope(date)` | function | Returns decadal / yearly / monthly / daily horoscope for a given `'YYYY-MM-DD'` |
| `star`, `palace`, `isSurrounded`, `surroundedPalaces`, `notSurrounded`, `isSurroundedOneOf`, `notHave`, `has`, `hasOneOf`, `hasMutagen`, `fliesTo`, `selfMutaged`, ... | function | iztro-compatible palace query helpers |

### `chart.palaces[i]`

| Field | Type | Description |
|---|---|---|
| `index` | number | Palace index `0–11` |
| `name` | string | Palace name, e.g. `命宫`, `官禄`, `夫妻` |
| `isBodyPalace`, `isOriginalPalace` | boolean | Body palace / original palace flags |
| `heavenlyStem`, `earthlyBranch` | string | Palace stem & branch |
| `majorStars` | array | 14 major stars with `{ name, type, scope, brightness, mutagen }` |
| `minorStars` | array | Auxiliary stars |
| `adjectiveStars` | array | Minor / adjective stars |
| `changsheng12`, `boshi12`, `jiangqian12`, `suiqian12` | object | 十二长生 / 博士十二神 / 将前十二神 / 岁前十二神 |
| `decadal` | object | `{ range: [startAge, endAge], heavenlyStem, earthlyBranch }` |
| `ages` | array | Age ranges for the palace |
| `has`, `notHave`, `fliesTo`, `mutagedPlaces`, ... | function | iztro-compatible query helpers |

---

## Other globals

| Global | Notable exports |
|---|---|
| `AeonLunar` | `solar2lunar`, `hourToShichenIndex`, `shichenName`, `TIAN_GAN`, `DI_ZHI` |
| `AeonBazhai` | `generateBazhai`, `calcMingGua`, `flyingStarChart`, `yearlyCenterStar`, `getStars`, `buildGrid`, `matchHouseLife`, `GUA_INFO`, `FLYING_STARS` |
| `AeonMeihua` | `divinateByTime`, `divinateByNumber`, `divinateByDirection`, `divinateByWaiYing`, `divinateByStrokes`, `analyze`, `GUA_LIST`, `RELATION_INFO` |
| `AeonPlaces` | `countries`, `cities` |
| `AeonBirthplaces` | Array of Chinese cities with `name`, `province`, `city`, `longitude`, `latitude` |

---

## Example

```js
import { generateChart } from 'ziwei-bazi-kline';

const { chart, resolved } = generateChart({
  year: 1985, month: 5, day: 8, hour: 10, minute: 30,
  gender: 'male', country: 'US', birthplace: '纽约', enabled: true
});

console.log(chart.chineseDate);        // 乙丑 辛巳 丁未 乙巳
console.log(resolved.correctedShichen); // 巳时 (10:30 → 10:37)
console.log(resolved.correctionMinutes); // 8
console.log(chart.palaces.find((p) => p.name === '命宫').majorStars);
```

## True Solar Time rules

- Standard meridian + equation of time correction, plus historical daylight saving rules (`dstRule`, `dstActive`).
- Pre-1982 births in Malaysia and Singapore use the historical `UTC+7:30` meridian rather than the modern `UTC+8`.
- Solar-term month boundaries and the `立春` year boundary are used, not lunar New Year.

## Verification

```bash
npm test
```

Runs fixed birth-chart vectors against expected Four Pillars, Five-Element class, shichen range, and True Solar Time correction.

## Disclaimer

Traditional Chinese metaphysics is provided for cultural research and engineering use only. No outcomes are predicted; not medical, financial or legal advice. See [NOTICE](../NOTICE) for third-party attribution.
