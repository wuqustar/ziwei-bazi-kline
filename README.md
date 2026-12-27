# WUQU STAR · Ziwei BaZi Kline Engine

**WUQU STAR Ziwei BaZi Kline (`ziwei-bazi-kline`) is a deterministic, browser-native Four Pillars (BaZi), Zi Wei Dou Shu and Lines of Fate charting engine with True Solar Time, solar-term month boundaries, historical DST, and 1982 Malaysia/Singapore UTC+7:30 handling.**

> **[Live Demo](https://wuqustar.github.io/ziwei-bazi-kline/) · [API Reference](docs/API.md) · [Tests](#verification)**
>
> **Try the full online tools → [Free Bazi Calculator](https://wuqustar.com/free-bazi-calculator/) · [Lines of Fate (annual candlestick chart)](https://wuqustar.com/destiny/) · [Feng Shui Compass](https://wuqustar.com/fengshui/) · [Five-Element Custom Bracelet](https://wuqustar.com/product/custom-crystal-bracelet/)**

Built and maintained by [WUQU STAR](https://wuqustar.com/). Zero runtime dependencies — plain browser JavaScript, no build step, no backend, no API key. All calculations run locally in the browser; birth details never leave the device.

[中文说明](#中文说明)

## Features

- **Four Pillars (八字 / BaZi)**: year, month, day and hour stems & branches, hidden stems, Ten Gods (十神), symbolic stars (神煞), stem/branch relations.
- **Zi Wei Dou Shu (紫微斗数)**: twelve palaces, fourteen major stars, brightness, birth-year Four Transformations (四化), decade & annual cycles.
- **True Solar Time (真太阳时)**: standard meridian + equation of time + historical daylight saving rules, including the pre-1982 UTC+7:30 meridian for Malaysia and Singapore.
- **Five Elements (五行) & BaZhai (八宅)**: elemental distribution and Eight Mansions feng shui calculations.
- **Meihua Yi Shu (梅花易数)**: classic hexagram calculation.
- **World birthplaces**: city-level longitude/latitude dataset for China, Singapore, Malaysia, the US and more.

## Screenshots

Real output from [wuqustar.com](https://wuqustar.com/free-bazi-calculator/) and the [Live Demo](https://wuqustar.github.io/ziwei-bazi-kline/) — every chart is reproducible from the same birth details.

### Zi Wei Dou Shu · Official Twelve Palaces Chart
The standard chart with star brightness, birth-year 四化, Four Pillars at centre, True Solar Time and 大限 / 流年 / 流月 / 流日 / 流时 switches.
![Zi Wei Dou Shu — Official Twelve Palaces chart with decade and annual switches](docs/screenshots/01-ziwei-foundation.png)

### BaZi · Four Pillars, Five Elements & Favourable Energy
Four Pillars with the Day Master framed as "Your Energy", Five-Element distribution, favourable-element weights and the Ten Gods focus guide.
![BaZi — Four Pillars and Favourable Energy](docs/screenshots/02-bazi-favorables.png)

### Strengths · Energy-Boost Years · Lines of Fate
Birth-year 禄 energy chain, twelve-year boost years, and the first three decades of the Lines of Fate annual candlestick chart. The full 8-decade report is on [wuqustar.com](https://wuqustar.com/destiny/).
![Strengths, Energy-Boost Years and Lines of Fate](docs/screenshots/03-lines-of-fate.png)

### BaZhai Feng Shui & Meihua Yi Shu
House and life gua matching with eight-direction star tables, plus time-based hexagrams showing primary, nuclear and changed gua.
![BaZhai Feng Shui and Meihua Yi Shu](docs/screenshots/04-bazhai-meihua.png)

## Quick start

**Node.js:**

```bash
npm i ziwei-bazi-kline
```

```js
import { generateChart } from 'ziwei-bazi-kline';
const { chart, resolved } = generateChart({
  year: 1985, month: 5, day: 8, hour: 10, minute: 30,
  gender: 'male', country: 'US', birthplace: '纽约', enabled: true
});
console.log(chart.chineseDate); // 乙丑 辛巳 丁未 乙巳
```

**Browser:** open [Live Demo](https://wuqustar.github.io/ziwei-bazi-kline/) or `index.html` directly, or include the engine scripts in any page:

```html
<script src="src/engine/places-world.js"></script>
<script src="src/engine/birthplaces.js"></script>
<script src="src/engine/iztro-engine.js"></script>
<script src="src/engine/lunar.js"></script>
<script src="src/engine/astro.js"></script>
<script src="src/engine/bazhai.js"></script>
<script src="src/engine/meihua.js"></script>
<script>
  const result = window.AeonAstro.generateChart({
    year: 1985, month: 5, day: 8, hour: 10, minute: 30,
    gender: 'male', country: 'US', birthplace: '纽约', enabled: true
  });
  console.log(result.chart.chineseDate); // 乙丑 辛巳 丁未 乙巳
  console.log(result.resolved);          // true solar time correction details
</script>
```

`window.AeonAstro.generateChart(input)` returns `{ chart, resolved }`, where `chart` includes `chineseDate`, `solarDate`, `lunarDate`, `palaces`, `horoscope`, `fiveElementsClass`, and `decadal` ranges.

## Files

| File | Global | Purpose |
|---|---|---|
| `src/engine/astro.js` | `AeonAstro` | Main charting facade & True Solar Time |
| `src/engine/iztro-engine.js` | `AeonIztro` | Bundled Zi Wei / lunisolar core (see NOTICE) |
| `src/engine/birthplaces.js` | `AeonBirthplaces` | Chinese city coordinates |
| `src/engine/places-world.js` | `AeonPlaces` | World country / city dataset |
| `src/engine/lunar.js` | `AeonLunar` | Lunar calendar helpers |
| `src/engine/bazhai.js` | `AeonBazhai` | Eight Mansions feng shui |
| `src/engine/meihua.js` | `AeonMeihua` | Meihua Yi Shu hexagrams |

## Verification

Fixed birth-chart vectors are checked against expected Four Pillars, Five-Element class, shichen range and True Solar Time correction:

```bash
npm test
```

Every vector can be reproduced on the [free online calculator](https://wuqustar.com/free-bazi-calculator/) — the same engine powers the online calculator, Lines of Fate and the Feng Shui Compass. Full field documentation is in [docs/API.md](docs/API.md).

## What is not open source

The commercial interpretation layer, favorable-element weighting, **Lines of Fate** decade/annual scoring rules, product catalogue, and checkout flow are hosted at [wuqustar.com](https://wuqustar.com/) and are not included in this repository. See [Lines of Fate](https://wuqustar.com/destiny/) to see the charting engine applied to an annual candlestick visualization.

## Attribution & License

Original integration code in this repository is released under the [MIT License](LICENSE). Third-party bundled components (`iztro-engine.js`, `birthplaces.js`, and calendar logic in `astro.js`) are derived from the iztro and ziwei-chart projects — see [NOTICE](NOTICE) for attribution and their respective licenses.

## Disclaimer

Traditional Chinese metaphysics is presented here for cultural research, self-reflection, and software engineering purposes only. This software does **not** predict outcomes and is not medical, financial, or legal advice.

---

## 中文说明

**Aeon Bazi Engine** 是 [WUQU STAR（天机纪元）](https://wuqustar.com/) 使用的确定性排盘引擎：纯浏览器 JavaScript，零依赖，支持真太阳时校正、节气切月柱、历史夏令时、1982 年前马来西亚/新加坡 UTC+7:30，覆盖四柱八字、紫微斗数、五行、八宅风水与梅花易数。

在线体验：[免费八字排盘](https://wuqustar.com/free-bazi-calculator/) · [人生K线图 Lines of Fate](https://wuqustar.com/destiny/) · [风水罗盘](https://wuqustar.com/fengshui/) · [按喜用定制能量手串](https://wuqustar.com/product/custom-crystal-bracelet/)

仓库仅开源**确定性历法与排盘计算层**；喜用权重、Lines of Fate 评分规则、解读文案与商城转化链路属于商业部分，不在此开源。第三方来源见 [NOTICE](NOTICE)。本工具仅供传统文化研究与工程参考，不承诺运势结果，亦非医疗、财务或法律建议。
