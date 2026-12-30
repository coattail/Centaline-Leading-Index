let raw = null;
let activeSourceMeta = null;

const DATA_ASSET_VERSION = "20261216-housing-november";

const SOURCE_CONFIGS = [
  {
    key: "centaline6",
    label: "中原领先指数（6城）",
    legendLabel: "中原",
    sourceTitle: "中原领先指数（月度）",
    heroSubtitle: "数据来源：Wind、中原研究中心",
    defaultSelectedNames: null,
    dataGlobalKey: "HOUSE_PRICE_SOURCE_DATA",
    scriptPath: `house-price-data.js?v=${DATA_ASSET_VERSION}`,
    data: window.HOUSE_PRICE_SOURCE_DATA,
  },
  {
    key: "nbs70",
    label: "国家统计局（二手住宅70城）",
    legendLabel: "统计局",
    sourceTitle: "国家统计局70城二手住宅销售价格指数（上月=100，链式定基）",
    heroSubtitle: "数据来源：国家统计局（70城二手住宅销售价格指数）",
    defaultSelectedNames: ["北京", "上海", "广州", "深圳", "天津", "重庆"],
    dataGlobalKey: "HOUSE_PRICE_SOURCE_DATA_NBS_70",
    scriptPath: `house-price-data-nbs-70.js?v=${DATA_ASSET_VERSION}`,
    data: window.HOUSE_PRICE_SOURCE_DATA_NBS_70,
  },
];

const cityListEl = document.getElementById("cityList");
const startMonthEl = document.getElementById("startMonth");
const endMonthEl = document.getElementById("endMonth");
const dataSourceEl = document.getElementById("dataSource");
const themeModeEl = document.getElementById("themeMode");
const cityBlockTitleEl = document.getElementById("cityBlockTitle");
const citySearchWrapEl = document.getElementById("citySearchWrap");
const citySearchInputEl = document.getElementById("citySearchInput");
const citySearchHintEl = document.getElementById("citySearchHint");
const compareSourceEl = document.getElementById("compareSource");
const compareHintEl = document.getElementById("compareHint");
const renderBtn = document.getElementById("renderBtn");
const selectAllBtn = document.getElementById("selectAllBtn");
const clearAllBtn = document.getElementById("clearAllBtn");
const drawdownBtn = document.getElementById("drawdownBtn");
const chartTableBtn = document.getElementById("chartTableBtn");
const statusEl = document.getElementById("statusText");
const summaryBodyEl = document.getElementById("summaryBody");
const chartTitleEl = document.getElementById("chartTitle");
const chartMetaEl = document.getElementById("chartMeta");
const footnoteEl = document.getElementById("footnoteText");
const chartStatsOverlayEl = document.getElementById("chartStatsOverlay");
const chartEl = document.getElementById("chart");
const chartStageEl = chartEl ? chartEl.closest(".chart-stage") : null;
const timeZoomWidgetEl = document.getElementById("timeZoomWidget");
const timeZoomRangeTextEl = document.getElementById("timeZoomRangeText");
const timeZoomFillEl = document.getElementById("timeZoomFill");
const timeZoomStartEl = document.getElementById("timeZoomStart");
const timeZoomEndEl = document.getElementById("timeZoomEnd");
const sourceSubtitleEl = document.getElementById("sourceSubtitleText");
const THEME_MODE_STORAGE_KEY = "house-price-theme-mode";
const THEME_MODE_LIGHT = "light";
const THEME_MODE_DARK = "dark";

const chart = echarts.init(chartEl, null, {
  renderer: "canvas",
});

const LEGACY_CORE_CITY_COLORS = Object.freeze({
  北京: "#5b9bd5",
  上海: "#e2843f",
  深圳: "#5d8f47",
  广州: "#e6b311",
  香港: "#1d1d1d",
  天津: "#7d8b99",
});
const LEGACY_CORE_CITY_COLORS_DARK = Object.freeze({
  北京: "#73c5ff",
  上海: "#f7b34d",
  深圳: "#74d29c",
  广州: "#f2cf6b",
  香港: "#c9d5df",
  天津: "#8db3cc",
});
const OTHER_CITY_DISTINCT_PALETTE = [
  "#c63f4b",
  "#8a58d0",
  "#0d9aa0",
  "#c0447f",
  "#58923a",
  "#c9782d",
  "#526ad1",
  "#2d7eb9",
  "#90864b",
  "#9b5bc1",
  "#ca6b56",
  "#1d9b73",
  "#b74472",
  "#4463b5",
];
const OTHER_CITY_DISTINCT_PALETTE_DARK = [
  "#ff8f99",
  "#cb9dff",
  "#66d3d9",
  "#ff9dc8",
  "#95ce74",
  "#ffbf74",
  "#9ea9ff",
  "#6fb6ff",
  "#b9bb86",
  "#d39eff",
  "#ffb595",
  "#8ddfbb",
  "#ff94b8",
  "#a5c4ff",
  "#ffd28a",
];
const OVERLAY_CITY_ORDER = ["北京", "上海", "广州", "深圳", "天津", "香港"];
const OVERLAY_CITY_ORDER_INDEX = new Map(
  OVERLAY_CITY_ORDER.map((name, index) => [name, index]),
);
const CHART_FONT_FACE = "ProjectChartSTKaiti";
const CHART_FONT_FAMILY =
  '"ProjectChartSTKaiti", "STKaiti", "Kaiti SC", "KaiTi", "BiauKai", serif';
const CHART_FONT_LOAD_TARGETS = Object.freeze([
  `400 16px "${CHART_FONT_FACE}"`,
  `600 16px "${CHART_FONT_FACE}"`,
  `700 16px "${CHART_FONT_FACE}"`,
]);
const CHART_LAYOUT_BASE_WIDTH = 1160;
const CHART_LAYOUT_ASPECT_RATIO = 0.78;
const CHART_LAYOUT_MIN_HEIGHT = 420;
const CHART_LAYOUT_MAX_HEIGHT = 1080;
const RESPONSIVE_BREAKPOINTS = Object.freeze({
  compact: 520,
  medium: 760,
  large: 1120,
});
const OVERLAY_LEFT_RATIO = 0.12;
const OVERLAY_TOP_RATIO = 0.05;
const OVERLAY_SCALE_MIN = 0.72;
const OVERLAY_SCALE_MAX = 1.3;
const CHART_GRID_LAYOUT = Object.freeze({
  left: 70,
  right: 90,
  top: 44,
  bottom: 112,
});
const RESPONSIVE_GRID_LAYOUTS = Object.freeze({
  compact: Object.freeze({
    left: 52,
    right: 34,
    top: 36,
    bottom: 92,
  }),
  medium: Object.freeze({
    left: 60,
    right: 42,
    top: 40,
    bottom: 100,
  }),
  large: Object.freeze({
    left: 66,
    right: 62,
    top: 42,
    bottom: 106,
  }),
});
const RESPONSIVE_CHART_LAYOUTS = Object.freeze({
  compact: Object.freeze({
    aspectRatio: 0.88,
    minHeight: 330,
    maxHeight: 560,
    overlayScaleMin: 0.44,
    overlayScaleMax: 0.8,
    overlayLeftRatio: 0.185,
    overlayTopRatio: 0.045,
  }),
  medium: Object.freeze({
    aspectRatio: 0.84,
    minHeight: 360,
    maxHeight: 660,
    overlayScaleMin: 0.46,
    overlayScaleMax: 0.9,
    overlayLeftRatio: 0.16,
    overlayTopRatio: 0.046,
  }),
  large: Object.freeze({
    aspectRatio: 0.74,
    minHeight: 420,
    maxHeight: 920,
    overlayScaleMin: 0.62,
    overlayScaleMax: 1.08,
    overlayLeftRatio: 0.14,
    overlayTopRatio: 0.05,
  }),
});
const RESPONSIVE_XAXIS_PRESETS = Object.freeze({
  compact: Object.freeze({
    maxLabels: 5,
    fontSize: 10.1,
    margin: 12,
    minGapPx: 72,
  }),
  medium: Object.freeze({
    maxLabels: 7,
    fontSize: 10.8,
    margin: 13,
    minGapPx: 86,
  }),
  large: Object.freeze({
    maxLabels: 10,
    fontSize: 11.8,
    margin: 14,
    minGapPx: 104,
  }),
  default: Object.freeze({
    maxLabels: 14,
    fontSize: 11.8,
    margin: 14,
    minGapPx: 104,
  }),
});
const RESPONSIVE_OVERLAY_SAFE_GAPS = Object.freeze({
  compact: 36,
  medium: 30,
  default: 18,
});
const CHART_THEME_STYLES = Object.freeze({
  [THEME_MODE_LIGHT]: Object.freeze({
    chartBackground: "#fbfeff",
    chartTextColor: "#1d435d",
    legendTextColor: "#000000",
    xAxisLineColor: "#000000",
    xAxisLabelColor: "#000000",
    yAxisLineColor: "#000000",
    yAxisLabelColor: "#000000",
    sliderHandleColor: "rgba(255, 255, 255, 0.82)",
    sliderHandleBorderColor: "rgba(26, 143, 227, 0.84)",
    sliderHandleHoverColor: "rgba(255, 255, 255, 0.95)",
    sliderHandleHoverBorderColor: "rgba(26, 143, 227, 0.95)",
    overlayLineColor: "#607786",
    tooltipBackground: "rgba(248, 253, 255, 0.98)",
    tooltipBorderColor: "rgba(150, 181, 203, 0.96)",
    tooltipTextColor: "#23506c",
    tooltipAxisPointerColor: "rgba(95, 129, 153, 0.9)",
    tooltipExtraCssText:
      "border-radius:8px;box-shadow:0 12px 26px rgba(20,48,74,.22);backdrop-filter:blur(2px);",
  }),
  [THEME_MODE_DARK]: Object.freeze({
    chartBackground: "#09131b",
    chartTextColor: "#dde7ee",
    legendTextColor: "#FFFFFF",
    xAxisLineColor: "#FFFFFF",
    xAxisLabelColor: "#FFFFFF",
    yAxisLineColor: "#FFFFFF",
    yAxisLabelColor: "#FFFFFF",
    sliderHandleColor: "rgba(245, 164, 59, 0.4)",
    sliderHandleBorderColor: "rgba(245, 164, 59, 0.95)",
    sliderHandleHoverColor: "rgba(255, 192, 105, 0.5)",
    sliderHandleHoverBorderColor: "rgba(255, 192, 105, 0.99)",
    overlayLineColor: "#FFFFFF",
    tooltipBackground: "rgba(9, 17, 24, 0.97)",
    tooltipBorderColor: "rgba(245, 164, 59, 0.62)",
    tooltipTextColor: "#dde9f2",
    tooltipAxisPointerColor: "rgba(245, 164, 59, 0.86)",
    tooltipExtraCssText:
      "border-radius:8px;box-shadow:0 18px 36px rgba(0,0,0,.56);backdrop-filter:blur(2px);",
  }),
});
const MAX_SELECTED_CITY_COUNT = 6;
const COMPARE_CITY_WHITELIST = new Set(["北京", "上海", "广州", "深圳", "天津"]);
const OVERLAY_SOURCE_PROFILES = Object.freeze({
  centaline6: {
    tableTitle: "中原领先指数",
    sourceNote: "Wind、中原",
  },
  nbs70: {
    tableTitle: "统计局指数",
    sourceNote: "国家统计局",
  },
});
const CITY_LIST_THREE_COLS_CLASS = "city-list--three-cols";
const Y_AXIS_EDGE_PADDING_MIN = 2;
const Y_AXIS_EDGE_PADDING_MAX = 8;
const Y_AXIS_DEFAULT_EXTENT = Object.freeze({
  min: 80,
  max: 120,
});
const PROVINCE_NAME_BY_CODE = Object.freeze({
  "11": "北京市",
  "12": "天津市",
  "13": "河北省",
  "14": "山西省",
  "15": "内蒙古自治区",
  "21": "辽宁省",
  "22": "吉林省",
  "23": "黑龙江省",
  "31": "上海市",
  "32": "江苏省",
  "33": "浙江省",
  "34": "安徽省",
  "35": "福建省",
  "36": "江西省",
  "37": "山东省",
  "41": "河南省",
  "42": "湖北省",
  "43": "湖南省",
  "44": "广东省",
  "45": "广西壮族自治区",
  "46": "海南省",
  "50": "重庆市",
  "51": "四川省",
  "52": "贵州省",
  "53": "云南省",
  "54": "西藏自治区",
  "61": "陕西省",
  "62": "甘肃省",
  "63": "青海省",
  "64": "宁夏回族自治区",
  "65": "新疆维吾尔自治区",
});
const PROVINCE_EXTRA_ALIASES = Object.freeze({
  "11": ["北京"],
  "12": ["天津"],
  "15": ["内蒙古", "内蒙"],
  "31": ["上海"],
  "45": ["广西"],
  "50": ["重庆"],
  "54": ["西藏"],
  "64": ["宁夏"],
  "65": ["新疆"],
});
const cityById = new Map();
const cityValidRanges = new Map();
const uiState = {
  showDrawdownAnalysis: false,
  showChartTable: !window.matchMedia("(max-width: 760px), (max-width: 1024px) and (max-height: 600px) and (pointer: coarse)").matches,
  hiddenCityNames: new Set(),
  zoomStartMonth: null,
  zoomEndMonth: null,
};
let isApplyingOption = false;
let latestRenderContext = null;
let isSyncingRangeFromSlider = false;
let timeZoomMonths = [];
let timeZoomRenderFrame = null;
let isSyncingTimeZoomInputs = false;
let textMeasureContext = null;
let resizeRenderTimer = null;
let chartFontsReadyPromise = null;
let chartFontsStrictReadyPromise = null;
const runtimeScriptLoadPromises = new Map();
const sourceDataLoadingPromises = new Map();

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function formatNumber(value, digits = 1) {
  if (!isFiniteNumber(value)) return "-";
  return Number(value).toFixed(digits);
}

function formatPercent(value, digits = 1) {
  if (!isFiniteNumber(value)) return "-";
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(digits)}%`;
}

function formatMonthZh(month) {
  if (!/^\d{4}-\d{2}$/.test(String(month))) return String(month || "-");
  const [year, m] = String(month).split("-");
  return `${year}年${Number(m)}月`;
}

function formatOverlayRangeLabel(startMonth, endMonth) {
  return `${formatMonthZh(startMonth)}－${formatMonthZh(endMonth)}`;
}

function formatOverlayBaseLabel(baseMonth) {
  return `定基${formatMonthZh(baseMonth)}＝100`;
}

function waitForChartFonts(timeoutMs = 1800) {
  if (typeof document === "undefined" || !document.fonts) {
    return Promise.resolve();
  }
  if (typeof document.fonts.load !== "function") {
    return Promise.resolve();
  }
  if (chartFontsReadyPromise) return chartFontsReadyPromise;

  const sampleText = "房价指数";
  const allLoaded =
    typeof document.fonts.check === "function" &&
    CHART_FONT_LOAD_TARGETS.every((descriptor) => document.fonts.check(descriptor, sampleText));
  if (allLoaded) {
    chartFontsReadyPromise = Promise.resolve();
    return chartFontsReadyPromise;
  }

  const loadPromise = Promise.all(
    CHART_FONT_LOAD_TARGETS.map((descriptor) => document.fonts.load(descriptor, sampleText)),
  ).catch(() => undefined);

  const timeoutPromise = new Promise((resolve) => {
    setTimeout(resolve, Math.max(0, timeoutMs));
  });

  chartFontsReadyPromise = Promise.race([loadPromise, timeoutPromise]).then(() => {
    if (!areChartFontsLoaded()) {
      chartFontsReadyPromise = null;
    }
  });

  return chartFontsReadyPromise;
}

function waitForChartFontsStrict() {
  if (typeof document === "undefined" || !document.fonts) {
    return Promise.resolve();
  }
  if (chartFontsStrictReadyPromise) return chartFontsStrictReadyPromise;

  const sampleText = "房价指数";
  const allLoaded =
    typeof document.fonts.check === "function" &&
    CHART_FONT_LOAD_TARGETS.every((descriptor) => document.fonts.check(descriptor, sampleText));
  if (allLoaded) {
    chartFontsStrictReadyPromise = Promise.resolve();
    return chartFontsStrictReadyPromise;
  }

  if (typeof document.fonts.load !== "function") {
    const fallbackReady =
      document.fonts.ready && typeof document.fonts.ready.then === "function"
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve();
    chartFontsStrictReadyPromise = fallbackReady.then(() => undefined);
    return chartFontsStrictReadyPromise;
  }

  const loadPromise = Promise.all(
    CHART_FONT_LOAD_TARGETS.map((descriptor) => document.fonts.load(descriptor, sampleText)),
  ).catch(() => undefined);
  const readyPromise =
    document.fonts.ready && typeof document.fonts.ready.then === "function"
      ? document.fonts.ready.catch(() => undefined)
      : Promise.resolve();

  chartFontsStrictReadyPromise = loadPromise
    .then(() => readyPromise)
    .then(() => undefined);

  return chartFontsStrictReadyPromise;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => {
    if (char === "&") return "&amp;";
    if (char === "<") return "&lt;";
    if (char === ">") return "&gt;";
    if (char === '"') return "&quot;";
    return "&#39;";
  });
}

function populateSelectOptions(selectEl, options) {
  if (!selectEl) return;
  selectEl.innerHTML = "";
  const fragment = document.createDocumentFragment();
  for (const option of options) {
    const optionEl = document.createElement("option");
    optionEl.value = String(option.value ?? "");
    optionEl.textContent = String(option.label ?? "");
    fragment.appendChild(optionEl);
  }
  selectEl.appendChild(fragment);
}

function getOverlayMonthTextSegments(month) {
  const normalized = normalizeMonthToken(month);
  const matched = normalized.match(/^(\d{4})-(\d{2})$/);
  if (!matched) {
    return [
      {
        text: formatMonthZh(month),
        isDigit: false,
      },
    ];
  }
  const monthNumber = String(Number(matched[2]));
  return [
    { text: matched[1], isDigit: true },
    { text: "年", isDigit: false },
    { text: monthNumber, isDigit: true },
    { text: "月", isDigit: false },
  ];
}

function renderOverlayTextSegmentsHtml(segments) {
  return segments
    .map((segment) => {
      const text = escapeHtml(segment.text);
      if (!segment.isDigit) return text;
      return `<span class="chart-stats-digit">${text}</span>`;
    })
    .join("");
}

function buildOverlayRangeHtml(startMonth, endMonth) {
  const startHtml = renderOverlayTextSegmentsHtml(getOverlayMonthTextSegments(startMonth));
  const endHtml = renderOverlayTextSegmentsHtml(getOverlayMonthTextSegments(endMonth));
  return `${startHtml}<span class="chart-stats-range-sep">－</span>${endHtml}`;
}

function buildOverlayBaseValueHtml(baseMonth) {
  const monthHtml = renderOverlayTextSegmentsHtml(getOverlayMonthTextSegments(baseMonth));
  return `${monthHtml}<span class="chart-stats-base-eq">＝</span><span class="chart-stats-digit">100</span>`;
}

function formatMonthDot(month) {
  const token = normalizeMonthToken(month);
  if (!token) return "";
  const matched = token.match(/^(\d{4})-(\d{2})$/);
  if (!matched) return token;
  return `${matched[1]}.${matched[2]}`;
}

function normalizeMonthToken(value) {
  const text = String(value || "").trim();
  if (!text) return "";
  if (/^\d{4}$/.test(text)) {
    return `${text}-01`;
  }
  const matched = text.match(/^(\d{4})[-/.](\d{1,2})$/);
  if (matched) {
    const year = matched[1];
    const month = String(Number(matched[2])).padStart(2, "0");
    return `${year}-${month}`;
  }
  return text;
}

function normalizeThemeMode(value) {
  return value === THEME_MODE_DARK ? THEME_MODE_DARK : THEME_MODE_LIGHT;
}

function readStoredThemeMode() {
  try {
    return normalizeThemeMode(window.localStorage.getItem(THEME_MODE_STORAGE_KEY));
  } catch (error) {
    return THEME_MODE_LIGHT;
  }
}

function getCurrentThemeMode() {
  const mode = document.body?.dataset?.theme;
  return normalizeThemeMode(mode);
}

function getActiveChartThemeStyle() {
  return CHART_THEME_STYLES[getCurrentThemeMode()] || CHART_THEME_STYLES[THEME_MODE_LIGHT];
}

function getThemeCoreCityPalette(themeMode = getCurrentThemeMode()) {
  return normalizeThemeMode(themeMode) === THEME_MODE_DARK
    ? LEGACY_CORE_CITY_COLORS_DARK
    : LEGACY_CORE_CITY_COLORS;
}

function getThemeCityPalette(themeMode = getCurrentThemeMode()) {
  return normalizeThemeMode(themeMode) === THEME_MODE_DARK
    ? OTHER_CITY_DISTINCT_PALETTE_DARK
    : OTHER_CITY_DISTINCT_PALETTE;
}

function applyThemeMode(nextMode, { persist = true, rerender = true } = {}) {
  const mode = normalizeThemeMode(nextMode);
  if (document.body) {
    document.body.dataset.theme = mode;
    document.body.classList.toggle("theme-dark", mode === THEME_MODE_DARK);
  }
  if (themeModeEl && themeModeEl.value !== mode) {
    themeModeEl.value = mode;
  }
  if (persist) {
    try {
      window.localStorage.setItem(THEME_MODE_STORAGE_KEY, mode);
    } catch (error) {
      // ignore storage failure
    }
  }
  if (rerender && raw) {
    render();
  }
}

function setStatus(text, isError = false) {
  statusEl.textContent = text;
  statusEl.classList.toggle("error", isError);
}

function isUsableSourceData(data) {
  return Boolean(
    data &&
      Array.isArray(data.dates) &&
      data.dates.length > 0 &&
      Array.isArray(data.cities) &&
      data.cities.length > 0 &&
      data.values &&
      typeof data.values === "object",
  );
}

function getSourceData(source) {
  if (!source) return null;
  if (isUsableSourceData(source.data)) {
    return source.data;
  }
  if (typeof window === "undefined" || !source.dataGlobalKey) {
    return null;
  }
  const globalData = window[source.dataGlobalKey];
  if (!isUsableSourceData(globalData)) {
    return null;
  }
  source.data = globalData;
  return globalData;
}

function listSelectableSources() {
  return SOURCE_CONFIGS.filter((source) => Boolean(source?.scriptPath || getSourceData(source)));
}

function listLoadedSources() {
  return SOURCE_CONFIGS.filter((source) => Boolean(getSourceData(source)));
}

function findSourceByKey(sourceKey, { loadedOnly = false } = {}) {
  const sourceList = loadedOnly ? listLoadedSources() : listSelectableSources();
  const matched = sourceList.find((source) => source.key === sourceKey);
  return matched || sourceList[0] || null;
}

function loadRuntimeScript(src) {
  const scriptSrc = String(src || "").trim();
  if (!scriptSrc) {
    return Promise.reject(new Error("missing-script-src"));
  }
  if (runtimeScriptLoadPromises.has(scriptSrc)) {
    return runtimeScriptLoadPromises.get(scriptSrc);
  }

  const loadingPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = scriptSrc;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`script-load-failed: ${scriptSrc}`));
    document.head.appendChild(script);
  }).catch((error) => {
    runtimeScriptLoadPromises.delete(scriptSrc);
    throw error;
  });

  runtimeScriptLoadPromises.set(scriptSrc, loadingPromise);
  return loadingPromise;
}

async function ensureSourceDataLoaded(source) {
  if (!source) return null;
  const readyData = getSourceData(source);
  if (readyData) return readyData;

  if (sourceDataLoadingPromises.has(source.key)) {
    return sourceDataLoadingPromises.get(source.key);
  }

  const loadingPromise = (async () => {
    if (!source.scriptPath) return null;
    await loadRuntimeScript(source.scriptPath);
    const loaded = getSourceData(source);
    return loaded || null;
  })().finally(() => {
    sourceDataLoadingPromises.delete(source.key);
  });

  sourceDataLoadingPromises.set(source.key, loadingPromise);
  return loadingPromise;
}

function listAvailableSources() {
  return listLoadedSources();
}

function scheduleIdleTask(task, timeout = 1200) {
  if (typeof window !== "undefined" && typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(() => task(), { timeout });
    return;
  }
  setTimeout(() => task(), Math.min(timeout, 480));
}

function areChartFontsLoaded() {
  if (typeof document === "undefined" || !document.fonts || typeof document.fonts.check !== "function") {
    return false;
  }
  const sampleText = "房价指数";
  return CHART_FONT_LOAD_TARGETS.every((descriptor) => document.fonts.check(descriptor, sampleText));
}

function warmupSourceDataInBackground(activeKey) {
  const sourcesToWarmup = SOURCE_CONFIGS.filter((source) => source.key !== activeKey);
  sourcesToWarmup.forEach((source) => {
    if (getSourceData(source)) return;
    scheduleIdleTask(() => {
      ensureSourceDataLoaded(source)
        .then((loadedData) => {
          if (!loadedData) return;
          if (activeSourceMeta?.key === activeKey) {
            refreshCompareSourceControl({ keepSelection: true });
          }
        })
        .catch(() => undefined);
    });
  });
}

function populateSourceSelector(availableSources) {
  if (!dataSourceEl) return;
  populateSelectOptions(
    dataSourceEl,
    availableSources.map((source) => ({
      value: source.key,
      label: source.label,
    })),
  );
  dataSourceEl.disabled = availableSources.length <= 1;
}

function buildCityMaps() {
  cityById.clear();
  cityValidRanges.clear();
  raw.cities.forEach((city) => {
    cityById.set(city.id, city);
    cityValidRanges.set(city.id, getSeriesValidRange(city.id, city.availableRange));
  });
}

function normalizeCitySearchKeyword(value = "") {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[·•・.。]/g, "");
}

function simplifyProvinceName(value = "") {
  const rawText = String(value || "").trim();
  if (!rawText) return "";
  return rawText
    .replace(/特别行政区/g, "")
    .replace(/(壮族自治区|回族自治区|维吾尔自治区|自治区)$/g, "")
    .replace(/(省|市)$/g, "")
    .replace(/壮族|回族|维吾尔/g, "")
    .trim();
}

function getCityRegCode(city) {
  const regCode = String(city?.regCode || "").trim();
  if (/^\d{6}$/.test(regCode)) return regCode;
  const cityId = String(city?.id || "").trim();
  const matched = cityId.match(/city_nbs_(\d{6})/);
  return matched ? matched[1] : "";
}

function getProvinceAliasesByCode(provinceCode) {
  const code = String(provinceCode || "").trim();
  if (!code) return [];
  const aliasSet = new Set();
  const baseName = PROVINCE_NAME_BY_CODE[code];
  const extraAliases = PROVINCE_EXTRA_ALIASES[code] || [];
  const pushAlias = (value) => {
    const text = String(value || "").trim();
    if (!text) return;
    aliasSet.add(text);
    const simplified = simplifyProvinceName(text);
    if (simplified) aliasSet.add(simplified);
  };
  pushAlias(baseName);
  extraAliases.forEach(pushAlias);
  return [...aliasSet];
}

function buildCitySearchTokens(city) {
  const cityTokenSet = new Set();
  const provinceTokenSet = new Set();
  const pushCityToken = (value) => {
    const token = normalizeCitySearchKeyword(value);
    if (token) cityTokenSet.add(token);
  };
  const pushProvinceToken = (value) => {
    const token = normalizeCitySearchKeyword(value);
    if (token) provinceTokenSet.add(token);
  };

  const cityName = String(city?.name || "").trim();
  pushCityToken(cityName);
  if (cityName.endsWith("市")) {
    pushCityToken(cityName.slice(0, -1));
  }

  const regCode = getCityRegCode(city);
  const provinceCode = regCode.slice(0, 2);
  const provinceAliases = getProvinceAliasesByCode(provinceCode);
  provinceAliases.forEach(pushProvinceToken);

  return {
    cityTokens: [...cityTokenSet],
    provinceTokens: [...provinceTokenSet],
  };
}

function applyCitySearchFilter() {
  const labels = [...cityListEl.querySelectorAll(".city-item")];
  const totalCount = labels.length;
  const isNbsSource = activeSourceMeta?.key === "nbs70";
  const keywordRaw = citySearchInputEl ? citySearchInputEl.value : "";
  const keyword = isNbsSource ? normalizeCitySearchKeyword(keywordRaw) : "";
  let visibleCount = 0;

  labels.forEach((label) => {
    const cityTokens = String(label.dataset.citySearchTokens || label.dataset.searchTokens || "")
      .split("|")
      .filter((token) => Boolean(token));
    const provinceTokens = String(label.dataset.provinceSearchTokens || "")
      .split("|")
      .filter((token) => Boolean(token));
    const cityMatched = cityTokens.some((token) => token.includes(keyword));
    const provinceMatched = provinceTokens.includes(keyword);
    const matched = !keyword || cityMatched || provinceMatched;
    label.classList.toggle("city-item-hidden", !matched);
    if (matched) visibleCount += 1;
  });

  if (citySearchHintEl) {
    if (!isNbsSource) {
      citySearchHintEl.textContent = "";
    } else if (!keyword) {
      citySearchHintEl.textContent = `可搜索城市名；按省份筛选需输入省份全称（如 江西、广西），当前 ${totalCount} 个城市。`;
    } else if (visibleCount === 0) {
      citySearchHintEl.textContent = `未找到“${String(keywordRaw || "").trim()}”相关城市，可试试省份名。`;
    } else {
      citySearchHintEl.textContent = `匹配到 ${visibleCount} / ${totalCount} 个城市。`;
    }
  }
}

function syncCitySearchUiForSource(isNbsSource) {
  if (citySearchWrapEl) {
    citySearchWrapEl.classList.toggle("is-hidden", !isNbsSource);
  }
  if (citySearchInputEl) {
    citySearchInputEl.disabled = !isNbsSource;
    if (!isNbsSource) {
      citySearchInputEl.value = "";
    }
  }
  if (!isNbsSource) {
    cityListEl.querySelectorAll(".city-item-hidden").forEach((label) => {
      label.classList.remove("city-item-hidden");
    });
    if (citySearchHintEl) {
      citySearchHintEl.textContent = "";
    }
  }
}

function collectCityCheckboxInputs({ visibleOnly = false } = {}) {
  const allInputs = [...cityListEl.querySelectorAll('input[type="checkbox"]')].filter(
    (input) => input instanceof HTMLInputElement,
  );
  if (!visibleOnly) return allInputs;
  return allInputs.filter((input) => {
    const label = input.closest(".city-item");
    return !(label instanceof HTMLElement && label.classList.contains("city-item-hidden"));
  });
}

function buildSourceSubtitle(source) {
  const baseText = String(source?.heroSubtitle || "").trim();
  if (!source || source.key !== "nbs70") return baseText;
  const sourceData = getSourceData(source);
  const dates = Array.isArray(sourceData?.dates) ? sourceData.dates : [];
  if (dates.length === 0) return baseText;
  const startMonth = normalizeMonthToken(dates[0]) || String(dates[0] || "");
  const endMonth = normalizeMonthToken(dates[dates.length - 1]) || String(dates[dates.length - 1] || "");
  if (!startMonth || !endMonth) return baseText;
  return `${baseText}｜数据范围：${startMonth} ~ ${endMonth}`;
}

async function applyDataSource(sourceKey) {
  const source = findSourceByKey(sourceKey);
  if (!source) return false;
  const previousSelectedCityNames = raw
    ? readSelectedCityIds()
      .map((cityId) => cityById.get(cityId)?.name)
      .filter(Boolean)
    : null;
  const sourceData = await ensureSourceDataLoaded(source);
  if (!isUsableSourceData(sourceData)) return false;

  source.data = sourceData;
  raw = sourceData;
  activeSourceMeta = source;
  if (sourceSubtitleEl) {
    sourceSubtitleEl.textContent = buildSourceSubtitle(source);
  }
  if (dataSourceEl && dataSourceEl.value !== source.key) {
    dataSourceEl.value = source.key;
  }
  const isNbsSource = source.key === "nbs70" || /统计局/.test(String(source.label || ""));
  if (cityBlockTitleEl) {
    cityBlockTitleEl.textContent =
      isNbsSource ? "城市（可选多至6个）" : "城市";
  }
  syncCitySearchUiForSource(isNbsSource);
  cityListEl.classList.add("city-list");
  cityListEl.classList.toggle(CITY_LIST_THREE_COLS_CLASS, isNbsSource);
  cityListEl.style.display = "grid";
  if (isNbsSource) {
    cityListEl.style.gridTemplateColumns = "repeat(3, minmax(0, 1fr))";
    cityListEl.style.columnGap = "8px";
    cityListEl.style.rowGap = "6px";
  } else {
    cityListEl.style.removeProperty("grid-template-columns");
    cityListEl.style.removeProperty("column-gap");
    cityListEl.style.removeProperty("row-gap");
  }

  uiState.hiddenCityNames.clear();
  uiState.zoomStartMonth = null;
  uiState.zoomEndMonth = null;

  buildCityMaps();
  const currentCityNameSet = new Set(sourceData.cities.map((city) => city.name));
  const nextSelectedNames = Array.isArray(previousSelectedCityNames)
    ? previousSelectedCityNames.filter((name) => currentCityNameSet.has(name))
    : source.defaultSelectedNames;
  buildCityControls(sourceData.cities, nextSelectedNames);
  applyCitySearchFilter();
  buildMonthSelects(sourceData.dates);
  refreshCompareSourceControl({ keepSelection: false });
  return true;
}

function getAlternateSourcesForCompare() {
  return listAvailableSources().filter((source) => source.key !== activeSourceMeta?.key);
}

function getCompareEligibility(selectedCityIds = readSelectedCityIds()) {
  if (selectedCityIds.length !== 1) {
    return {
      eligible: false,
      cityName: null,
      reason: "仅在单选城市时可开启跨源对比",
    };
  }
  const selectedCity = cityById.get(selectedCityIds[0]);
  if (!selectedCity) {
    return {
      eligible: false,
      cityName: null,
      reason: "当前城市不存在",
    };
  }
  if (!COMPARE_CITY_WHITELIST.has(selectedCity.name)) {
    return {
      eligible: false,
      cityName: selectedCity.name,
      reason: "仅支持北上广深天津单城对比",
    };
  }
  return {
    eligible: true,
    cityName: selectedCity.name,
    reason: "",
  };
}

function refreshCompareSourceControl({ keepSelection = true } = {}) {
  if (!compareSourceEl) return;

  const previousValue = compareSourceEl.value || "none";
  const alternatives = getAlternateSourcesForCompare();
  const eligibility = getCompareEligibility();

  const options = [{ value: "none", label: "不对比" }].concat(
    alternatives.map((source) => ({
      value: source.key,
      label: source.label,
    })),
  );
  populateSelectOptions(compareSourceEl, options);

  const canEnable = eligibility.eligible && alternatives.length > 0;
  compareSourceEl.disabled = !canEnable;

  let nextValue = "none";
  if (canEnable && keepSelection && alternatives.some((source) => source.key === previousValue)) {
    nextValue = previousValue;
  }
  compareSourceEl.value = nextValue;

  if (compareHintEl) {
    if (!eligibility.eligible) {
      compareHintEl.textContent = eligibility.reason;
    } else if (!canEnable) {
      compareHintEl.textContent = "暂无可用于对比的其他数据源";
    } else if (nextValue === "none") {
      compareHintEl.textContent = `可对 ${eligibility.cityName} 开启跨源对比`;
    } else {
      const matched = alternatives.find((source) => source.key === nextValue);
      compareHintEl.textContent = `已开启 ${eligibility.cityName} 与${matched?.label || "另一数据源"}对比`;
    }
  }
}

function enforceCitySelectionLimit(lastChangedInput = null) {
  const checkedInputs = [...cityListEl.querySelectorAll('input[type="checkbox"]:checked')];
  if (checkedInputs.length <= MAX_SELECTED_CITY_COUNT) {
    syncCitySelectionCapacityUi();
    return true;
  }

  if (lastChangedInput && lastChangedInput.checked) {
    lastChangedInput.checked = false;
  } else {
    checkedInputs.slice(MAX_SELECTED_CITY_COUNT).forEach((input) => {
      input.checked = false;
    });
  }
  syncCitySelectionCapacityUi();
  return false;
}

function syncCitySelectionCapacityUi() {
  const inputList = [...cityListEl.querySelectorAll('input[type="checkbox"]')];
  const checkedCount = inputList.reduce(
    (count, input) => count + ((input instanceof HTMLInputElement && input.checked) ? 1 : 0),
    0,
  );
  const isFull = checkedCount >= MAX_SELECTED_CITY_COUNT;

  inputList.forEach((input) => {
    if (!(input instanceof HTMLInputElement)) return;
    const shouldDisable = isFull && !input.checked;
    input.disabled = shouldDisable;
    const label = input.closest(".city-item");
    if (label) {
      label.classList.toggle("is-selection-limit-disabled", shouldDisable);
    }
  });
}

function clampNumber(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function areSetsEqual(left, right) {
  if (!(left instanceof Set) || !(right instanceof Set)) return false;
  if (left.size !== right.size) return false;
  for (const value of left) {
    if (!right.has(value)) return false;
  }
  return true;
}

function syncHiddenCityNames(nextHiddenCityNames) {
  const nextHidden =
    nextHiddenCityNames && typeof nextHiddenCityNames[Symbol.iterator] === "function"
      ? new Set(nextHiddenCityNames)
      : new Set();
  if (areSetsEqual(uiState.hiddenCityNames, nextHidden)) return false;
  uiState.hiddenCityNames = nextHidden;
  render();
  return true;
}

function toggleCityLineVisibility(cityName) {
  if (!cityName) return false;
  const nextHidden = new Set(uiState.hiddenCityNames);
  if (nextHidden.has(cityName)) {
    nextHidden.delete(cityName);
  } else {
    nextHidden.add(cityName);
  }
  return syncHiddenCityNames(nextHidden);
}

function pointToSegmentDistanceSquared(px, py, ax, ay, bx, by) {
  const abx = bx - ax;
  const aby = by - ay;
  const apx = px - ax;
  const apy = py - ay;
  const abLengthSquared = abx * abx + aby * aby;

  if (abLengthSquared <= 1e-6) {
    return apx * apx + apy * apy;
  }

  const projection = Math.min(Math.max((apx * abx + apy * aby) / abLengthSquared, 0), 1);
  const closestX = ax + abx * projection;
  const closestY = ay + aby * projection;
  const dx = px - closestX;
  const dy = py - closestY;
  return dx * dx + dy * dy;
}

function findNearestVisibleSeriesNameByPixel(
  rendered,
  hiddenCityNames,
  axisMonths,
  clickX,
  clickY,
  toPixelCoord,
  maxDistancePx = 14,
) {
  if (!Array.isArray(rendered) || rendered.length === 0) return null;
  if (!hiddenCityNames || typeof hiddenCityNames.has !== "function") return null;
  if (!Array.isArray(axisMonths) || axisMonths.length === 0) return null;
  if (!Number.isFinite(clickX) || !Number.isFinite(clickY)) return null;
  if (typeof toPixelCoord !== "function") return null;

  const maxDistanceSquared = maxDistancePx * maxDistancePx;
  let bestMatch = null;

  for (const item of rendered) {
    if (!item?.name || hiddenCityNames.has(item.name)) continue;
    const values = Array.isArray(item.normalized) ? item.normalized : [];
    let previousPoint = null;

    for (let index = 0; index < axisMonths.length; index += 1) {
      const month = axisMonths[index];
      const value = values[index];
      if (!Number.isFinite(value)) {
        previousPoint = null;
        continue;
      }

      const point = toPixelCoord(month, value);
      if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) {
        previousPoint = null;
        continue;
      }

      const pointDx = clickX - point.x;
      const pointDy = clickY - point.y;
      const pointDistanceSquared = pointDx * pointDx + pointDy * pointDy;
      if (pointDistanceSquared <= maxDistanceSquared) {
        if (!bestMatch || pointDistanceSquared < bestMatch.distanceSquared) {
          bestMatch = { name: item.name, distanceSquared: pointDistanceSquared };
        }
      }

      if (previousPoint) {
        const segmentDistanceSquared = pointToSegmentDistanceSquared(
          clickX,
          clickY,
          previousPoint.x,
          previousPoint.y,
          point.x,
          point.y,
        );
        if (segmentDistanceSquared <= maxDistanceSquared) {
          if (!bestMatch || segmentDistanceSquared < bestMatch.distanceSquared) {
            bestMatch = { name: item.name, distanceSquared: segmentDistanceSquared };
          }
        }
      }

      previousPoint = point;
    }
  }

  return bestMatch?.name || null;
}

function resolveYAxisRoundUnit(span) {
  const safeSpan = Math.max(0, Number(span) || 0);
  if (safeSpan >= 450) return 5;
  if (safeSpan >= 220) return 2;
  return 1;
}

function resolveYAxisExtent(values) {
  if (!Array.isArray(values) || values.length === 0) {
    return {
      min: Y_AXIS_DEFAULT_EXTENT.min,
      max: Y_AXIS_DEFAULT_EXTENT.max,
    };
  }

  let minValue = Math.min(...values);
  let maxValue = Math.max(...values);
  if (!isFiniteNumber(minValue) || !isFiniteNumber(maxValue)) {
    return {
      min: Y_AXIS_DEFAULT_EXTENT.min,
      max: Y_AXIS_DEFAULT_EXTENT.max,
    };
  }

  if (minValue > maxValue) {
    const swap = minValue;
    minValue = maxValue;
    maxValue = swap;
  }

  const rawSpan = Math.max(0, maxValue - minValue);
  if (rawSpan < 1e-6) {
    const center = maxValue || 100;
    const basePad = Math.max(6, Math.abs(center) * 0.06);
    minValue = center - basePad;
    maxValue = center + basePad;
  }

  const span = Math.max(1e-6, maxValue - minValue);
  const edgePad = clampNumber(span * 0.018, Y_AXIS_EDGE_PADDING_MIN, Y_AXIS_EDGE_PADDING_MAX);
  const paddedMin = minValue - edgePad;
  const paddedMax = maxValue + edgePad;
  const roundUnit = resolveYAxisRoundUnit(span);

  let extentMin = Math.floor(paddedMin / roundUnit) * roundUnit;
  let extentMax = Math.ceil(paddedMax / roundUnit) * roundUnit;
  if (extentMin === extentMax) {
    extentMax += roundUnit;
  }
  if (extentMax - extentMin < roundUnit * 2) {
    extentMin -= roundUnit;
    extentMax += roundUnit;
  }
  if (extentMin >= extentMax) {
    extentMax = extentMin + roundUnit;
  }

  return {
    min: Number(extentMin.toFixed(6)),
    max: Number(extentMax.toFixed(6)),
  };
}

function findMonthIndexByToken(months, monthValue) {
  if (!Array.isArray(months) || months.length === 0) return -1;
  const token = normalizeMonthToken(monthValue);
  if (!token) return -1;
  for (let i = 0; i < months.length; i += 1) {
    if (normalizeMonthToken(months[i]) === token) return i;
  }
  return -1;
}

function applyTimeZoomFill(startIndex, endIndex, maxIndex) {
  if (!timeZoomFillEl) return;
  if (maxIndex <= 0) {
    timeZoomFillEl.style.left = "0%";
    timeZoomFillEl.style.right = "0%";
    return;
  }
  const startPct = clampNumber((startIndex / maxIndex) * 100, 0, 100);
  const endPct = clampNumber((endIndex / maxIndex) * 100, 0, 100);
  timeZoomFillEl.style.left = `${startPct}%`;
  timeZoomFillEl.style.right = `${Math.max(0, 100 - endPct)}%`;
}

function setTimeZoomDisabled(disabled) {
  if (!timeZoomWidgetEl || !timeZoomStartEl || !timeZoomEndEl || !timeZoomRangeTextEl) return;
  timeZoomWidgetEl.classList.toggle("is-disabled", disabled);
  timeZoomStartEl.disabled = disabled;
  timeZoomEndEl.disabled = disabled;
  if (disabled) {
    timeZoomRangeTextEl.textContent = "-";
    applyTimeZoomFill(0, 0, 0);
  }
}

function syncTimeZoomWidget(months, startMonth, endMonth) {
  if (!timeZoomWidgetEl || !timeZoomStartEl || !timeZoomEndEl || !timeZoomRangeTextEl) return;
  timeZoomMonths = Array.isArray(months) ? [...months] : [];
  if (timeZoomMonths.length === 0) {
    setTimeZoomDisabled(true);
    return;
  }

  const maxIndex = Math.max(0, timeZoomMonths.length - 1);
  timeZoomStartEl.min = "0";
  timeZoomStartEl.max = String(maxIndex);
  timeZoomEndEl.min = "0";
  timeZoomEndEl.max = String(maxIndex);
  timeZoomStartEl.step = "1";
  timeZoomEndEl.step = "1";

  let startIndex = findMonthIndexByToken(timeZoomMonths, startMonth);
  let endIndex = findMonthIndexByToken(timeZoomMonths, endMonth);
  if (startIndex < 0) startIndex = 0;
  if (endIndex < 0) endIndex = maxIndex;
  if (startIndex > endIndex) {
    startIndex = 0;
    endIndex = maxIndex;
  }

  isSyncingTimeZoomInputs = true;
  timeZoomStartEl.value = String(startIndex);
  timeZoomEndEl.value = String(endIndex);
  isSyncingTimeZoomInputs = false;

  const displayStart = timeZoomMonths[startIndex] || startMonth || "";
  const displayEnd = timeZoomMonths[endIndex] || endMonth || "";
  timeZoomRangeTextEl.textContent = `${formatMonthZh(displayStart)} - ${formatMonthZh(displayEnd)}`;
  applyTimeZoomFill(startIndex, endIndex, maxIndex);
  setTimeZoomDisabled(timeZoomMonths.length <= 1);
}

function syncTimeZoomWidgetFromMonthSelects() {
  if (!raw || !Array.isArray(raw.dates) || raw.dates.length === 0) return;
  const selectedStart = startMonthEl.value;
  const selectedEnd = endMonthEl.value;
  const startIndex = raw.dates.indexOf(selectedStart);
  const endIndex = raw.dates.indexOf(selectedEnd);
  if (startIndex < 0 || endIndex < 0 || startIndex > endIndex) {
    setTimeZoomDisabled(true);
    return;
  }
  const months = raw.dates.slice(startIndex, endIndex + 1);
  let nextStartIndex = findMonthIndexByToken(months, uiState.zoomStartMonth);
  let nextEndIndex = findMonthIndexByToken(months, uiState.zoomEndMonth);
  // Reveal newly included months without undoing a manual zoom on the opposite edge.
  if (nextStartIndex < 0 || selectedStart < timeZoomMonths[0]) nextStartIndex = 0;
  if (nextEndIndex < 0 || selectedEnd > timeZoomMonths[timeZoomMonths.length - 1]) {
    nextEndIndex = months.length - 1;
  }
  if (nextStartIndex > nextEndIndex) {
    nextStartIndex = 0;
    nextEndIndex = months.length - 1;
  }

  const nextStart = months[nextStartIndex];
  const nextEnd = months[nextEndIndex];
  uiState.zoomStartMonth = normalizeMonthToken(nextStart) || nextStart;
  uiState.zoomEndMonth = normalizeMonthToken(nextEnd) || nextEnd;
  syncTimeZoomWidget(months, nextStart, nextEnd);
}

function scheduleRenderFromTimeZoom() {
  if (timeZoomRenderFrame) {
    return;
  }
  timeZoomRenderFrame = requestAnimationFrame(() => {
    timeZoomRenderFrame = null;
    if (isSyncingRangeFromSlider) {
      return;
    }
    isSyncingRangeFromSlider = true;
    try {
      render();
    } finally {
      isSyncingRangeFromSlider = false;
    }
  });
}

function applyTimeZoomFromInputs(activeHandle, { immediate = false } = {}) {
  if (
    isSyncingTimeZoomInputs ||
    !timeZoomStartEl ||
    !timeZoomEndEl ||
    !Array.isArray(timeZoomMonths) ||
    timeZoomMonths.length === 0
  ) {
    return;
  }

  const maxIndex = Math.max(0, timeZoomMonths.length - 1);
  let startIndex = Math.round(clampNumber(Number(timeZoomStartEl.value), 0, maxIndex));
  let endIndex = Math.round(clampNumber(Number(timeZoomEndEl.value), 0, maxIndex));

  if (startIndex > endIndex) {
    if (activeHandle === "start") {
      endIndex = startIndex;
    } else {
      startIndex = endIndex;
    }
  }

  isSyncingTimeZoomInputs = true;
  timeZoomStartEl.value = String(startIndex);
  timeZoomEndEl.value = String(endIndex);
  isSyncingTimeZoomInputs = false;

  const nextStartMonth = timeZoomMonths[startIndex];
  const nextEndMonth = timeZoomMonths[endIndex];
  if (!nextStartMonth || !nextEndMonth) return;

  timeZoomRangeTextEl.textContent = `${formatMonthZh(nextStartMonth)} - ${formatMonthZh(nextEndMonth)}`;
  applyTimeZoomFill(startIndex, endIndex, maxIndex);

  const normalizedStart = normalizeMonthToken(nextStartMonth) || nextStartMonth;
  const normalizedEnd = normalizeMonthToken(nextEndMonth) || nextEndMonth;
  if (uiState.zoomStartMonth === normalizedStart && uiState.zoomEndMonth === normalizedEnd) {
    return;
  }
  uiState.zoomStartMonth = normalizedStart;
  uiState.zoomEndMonth = normalizedEnd;
  if (immediate) {
    if (isSyncingRangeFromSlider) {
      return;
    }
    isSyncingRangeFromSlider = true;
    try {
      render();
    } finally {
      isSyncingRangeFromSlider = false;
    }
    return;
  }
  scheduleRenderFromTimeZoom();
}

function isTouchPortraitViewport() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(hover: none) and (pointer: coarse) and (orientation: portrait)").matches;
}

function resolveResponsiveTier(responsiveWidth) {
  if (responsiveWidth <= RESPONSIVE_BREAKPOINTS.compact) return "compact";
  if (responsiveWidth <= RESPONSIVE_BREAKPOINTS.medium) return "medium";
  if (responsiveWidth <= RESPONSIVE_BREAKPOINTS.large) return "large";
  return "default";
}

function resolveResponsiveGridLayoutPreset(responsiveWidth) {
  const tier = resolveResponsiveTier(responsiveWidth);
  return RESPONSIVE_GRID_LAYOUTS[tier] || CHART_GRID_LAYOUT;
}

function resolveResponsiveChartLayoutPreset(responsiveWidth) {
  const tier = resolveResponsiveTier(responsiveWidth);
  const preset = RESPONSIVE_CHART_LAYOUTS[tier];
  if (preset) return preset;
  return {
    aspectRatio: CHART_LAYOUT_ASPECT_RATIO,
    minHeight: CHART_LAYOUT_MIN_HEIGHT,
    maxHeight: CHART_LAYOUT_MAX_HEIGHT,
    overlayScaleMin: OVERLAY_SCALE_MIN,
    overlayScaleMax: OVERLAY_SCALE_MAX,
    overlayLeftRatio: OVERLAY_LEFT_RATIO,
    overlayTopRatio: OVERLAY_TOP_RATIO,
  };
}

function resolveResponsiveXAxisPreset(responsiveWidth) {
  const tier = resolveResponsiveTier(responsiveWidth);
  return RESPONSIVE_XAXIS_PRESETS[tier] || RESPONSIVE_XAXIS_PRESETS.default;
}

function resolveResponsiveOverlaySafeGap(responsiveWidth) {
  const tier = resolveResponsiveTier(responsiveWidth);
  if (tier === "compact") return RESPONSIVE_OVERLAY_SAFE_GAPS.compact;
  if (tier === "medium") return RESPONSIVE_OVERLAY_SAFE_GAPS.medium;
  return RESPONSIVE_OVERLAY_SAFE_GAPS.default;
}

function getResponsiveChartWidth(chartWidth) {
  if (isTouchPortraitViewport()) {
    return Math.min(chartWidth, RESPONSIVE_BREAKPOINTS.medium);
  }
  return chartWidth;
}

function resolveChartGridLayout(chartWidth) {
  const responsiveWidth = getResponsiveChartWidth(chartWidth);
  return resolveResponsiveGridLayoutPreset(responsiveWidth);
}

function resolveResponsiveChartLayout(chartWidth) {
  const responsiveWidth = getResponsiveChartWidth(chartWidth);
  return resolveResponsiveChartLayoutPreset(responsiveWidth);
}

function resolveXAxisLabelLayout(months, chartWidth, visibleStartIndex, visibleEndIndex, gridLayout) {
  const responsiveWidth = getResponsiveChartWidth(chartWidth);
  const safeStart = clampNumber(
    Number.isInteger(visibleStartIndex) ? visibleStartIndex : 0,
    0,
    Math.max(0, months.length - 1),
  );
  const safeEnd = clampNumber(
    Number.isInteger(visibleEndIndex) ? visibleEndIndex : safeStart,
    safeStart,
    Math.max(0, months.length - 1),
  );
  const span = Math.max(0, safeEnd - safeStart);

  const xAxisPreset = resolveResponsiveXAxisPreset(responsiveWidth);
  const maxLabels = xAxisPreset.maxLabels;
  const fontSize = xAxisPreset.fontSize;
  const margin = xAxisPreset.margin;

  const plotWidth = Math.max(220, chartWidth - gridLayout.left - gridLayout.right);
  const minGapPx = xAxisPreset.minGapPx;
  const maxByGap = Math.max(2, Math.floor(plotWidth / minGapPx) + 1);
  const targetLabelCount = Math.max(2, Math.min(maxLabels, maxByGap, span + 1));

  const sampledIndexes = new Set();
  if (span === 0) {
    sampledIndexes.add(safeStart);
  } else {
    for (let i = 0; i < targetLabelCount; i += 1) {
      const ratio = targetLabelCount === 1 ? 0 : i / (targetLabelCount - 1);
      const index = Math.round(safeStart + span * ratio);
      sampledIndexes.add(clampNumber(index, safeStart, safeEnd));
    }
    sampledIndexes.add(safeStart);
    sampledIndexes.add(safeEnd);
  }

  let normalizedIndexes = Array.from(sampledIndexes)
    .filter((index) => Number.isInteger(index))
    .sort((a, b) => a - b);

  const finalVisibleIndexes = new Set(normalizedIndexes);

  const visibleValues = new Set();
  finalVisibleIndexes.forEach((index) => {
    const value = months[index];
    if (typeof value === "string" && value) {
      visibleValues.add(value);
    }
  });

  return {
    margin,
    rotate: 0,
    fontSize,
    formatLabel(value) {
      const text = normalizeMonthToken(value);
      if (!text) return "";
      return text;
    },
    isLabelVisible(value, index) {
      const normalizedValue = normalizeMonthToken(value);
      if (normalizedValue && visibleValues.has(normalizedValue)) {
        return true;
      }
      if (!normalizedValue && Number.isInteger(index) && finalVisibleIndexes.has(index)) {
        return true;
      }
      return false;
    },
  };
}

function syncChartViewport({ resizeChart = true } = {}) {
  const chartWidth = chartEl.clientWidth;
  if (!chartWidth) return;
  const responsiveWidth = getResponsiveChartWidth(chartWidth);
  const gridLayout = resolveChartGridLayout(chartWidth);
  const layout = resolveResponsiveChartLayout(chartWidth);

  const chartHeight = Math.round(
    clampNumber(
      chartWidth * layout.aspectRatio,
      layout.minHeight,
      layout.maxHeight,
    ),
  );
  chartEl.style.height = `${chartHeight}px`;

  const overlayScaleRaw = clampNumber(
    (chartWidth / CHART_LAYOUT_BASE_WIDTH) * (uiState.showDrawdownAnalysis ? 0.89 : 1),
    layout.overlayScaleMin,
    layout.overlayScaleMax,
  );
  const overlayScale = Math.round(overlayScaleRaw * 100) / 100;
  const preferredLeft = Math.round(chartWidth * layout.overlayLeftRatio);
  const preferredTop = Math.round(chartHeight * layout.overlayTopRatio);
  chartStatsOverlayEl.style.transform = `scale(${overlayScale})`;

  const rawOverlayWidth = Number(chartStatsOverlayEl.offsetWidth) || 0;
  const rawOverlayHeight = Number(chartStatsOverlayEl.offsetHeight) || 0;
  const scaledOverlayWidth = rawOverlayWidth * overlayScale;
  const scaledOverlayHeight = rawOverlayHeight * overlayScale;

  const maxLeft = Math.max(8, chartWidth - scaledOverlayWidth - 8);
  const overlaySafeGap = resolveResponsiveOverlaySafeGap(responsiveWidth);
  const requestedMinLeft = gridLayout.left + overlaySafeGap;
  const minLeft = Math.min(requestedMinLeft, maxLeft);
  const finalLeft =
    scaledOverlayWidth > 0
      ? Math.round(clampNumber(preferredLeft, minLeft, maxLeft))
      : preferredLeft;

  const minTop = 8;
  const maxTop = Math.max(minTop, chartHeight - scaledOverlayHeight - 8);
  const finalTop =
    scaledOverlayHeight > 0
      ? Math.round(clampNumber(preferredTop, minTop, maxTop))
      : preferredTop;

  chartStatsOverlayEl.style.left = `${finalLeft}px`;
  chartStatsOverlayEl.style.top = `${finalTop}px`;

  if (resizeChart) {
    chart.resize();
  }
}

function bindChartWheelToPageScroll() {
  chartEl.addEventListener(
    "wheel",
    (event) => {
      const delta = Number(event.deltaY);
      if (!Number.isFinite(delta) || delta === 0) return;
      window.scrollBy({ top: delta, left: 0, behavior: "auto" });
      event.preventDefault();
      event.stopPropagation();
    },
    { passive: false, capture: true },
  );
}

function readSelectedCityIds() {
  return [...cityListEl.querySelectorAll('input[type="checkbox"]:checked')].map((el) => el.value);
}

function parseRangeText(text) {
  const match = String(text || "").match(/(\d{4}-\d{2}).*?(\d{4}-\d{2})/);
  if (!match) return null;
  return { start: match[1], end: match[2] };
}

function getSeriesValidRange(cityId, fallbackText = "") {
  const series = raw.values?.[cityId];
  if (Array.isArray(series) && series.length > 0) {
    let startIndex = -1;
    let endIndex = -1;
    for (let i = 0; i < series.length; i += 1) {
      if (isFiniteNumber(series[i])) {
        startIndex = i;
        break;
      }
    }
    for (let i = series.length - 1; i >= 0; i -= 1) {
      if (isFiniteNumber(series[i])) {
        endIndex = i;
        break;
      }
    }
    if (startIndex >= 0 && endIndex >= 0 && startIndex <= endIndex) {
      return {
        startIndex,
        endIndex,
        startMonth: raw.dates[startIndex],
        endMonth: raw.dates[endIndex],
      };
    }
  }

  const fallback = parseRangeText(fallbackText);
  if (!fallback) return null;
  const startIndex = raw.dates.indexOf(fallback.start);
  const endIndex = raw.dates.indexOf(fallback.end);
  if (startIndex < 0 || endIndex < 0 || startIndex > endIndex) return null;
  return {
    startIndex,
    endIndex,
    startMonth: fallback.start,
    endMonth: fallback.end,
  };
}

function getSelectedEffectiveRange(selectedCityIds) {
  let startIndex = -1;
  let endIndex = Number.POSITIVE_INFINITY;

  for (const cityId of selectedCityIds) {
    const range = cityValidRanges.get(cityId);
    if (!range) continue;
    startIndex = Math.max(startIndex, range.startIndex);
    endIndex = Math.min(endIndex, range.endIndex);
  }

  if (startIndex < 0 || !Number.isFinite(endIndex) || startIndex > endIndex) return null;
  return {
    startIndex,
    endIndex,
    startMonth: raw.dates[startIndex],
    endMonth: raw.dates[endIndex],
  };
}

function buildCityControls(cities, defaultSelectedNames = null) {
  cityListEl.innerHTML = "";
  const preferredNameSet =
    Array.isArray(defaultSelectedNames)
      ? new Set(defaultSelectedNames)
      : null;
  const orderedCities = [...cities].sort((a, b) => {
    const aRank = OVERLAY_CITY_ORDER_INDEX.has(a.name)
      ? OVERLAY_CITY_ORDER_INDEX.get(a.name)
      : Number.MAX_SAFE_INTEGER;
    const bRank = OVERLAY_CITY_ORDER_INDEX.has(b.name)
      ? OVERLAY_CITY_ORDER_INDEX.get(b.name)
      : Number.MAX_SAFE_INTEGER;
    if (aRank !== bRank) return aRank - bRank;
    return a.name.localeCompare(b.name, "zh-CN");
  });

  for (const city of orderedCities) {
    const label = document.createElement("label");
    label.className = "city-item";
    const searchTokens = buildCitySearchTokens(city);
    if (searchTokens.cityTokens.length > 0) {
      label.dataset.citySearchTokens = searchTokens.cityTokens.join("|");
      label.dataset.searchTokens = searchTokens.cityTokens.join("|");
    }
    if (searchTokens.provinceTokens.length > 0) {
      label.dataset.provinceSearchTokens = searchTokens.provinceTokens.join("|");
    }
    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = city.id;
    input.checked = preferredNameSet ? preferredNameSet.has(city.name) : true;
    const text = document.createElement("span");
    text.textContent = city.name;
    label.append(input, text);
    cityListEl.appendChild(label);
  }
  syncCitySelectionCapacityUi();
}

function buildMonthSelects(dates) {
  const options = dates.map((month) => ({
    value: month,
    label: month,
  }));
  populateSelectOptions(startMonthEl, options);
  populateSelectOptions(endMonthEl, options);

  const preferredBaseMonth = normalizeMonthToken(raw?.baseMonth) || "2008-01";
  const defaultStart = dates.includes(preferredBaseMonth)
    ? preferredBaseMonth
    : (dates.includes("2008-01") ? "2008-01" : dates[0]);
  const defaultEnd = dates[dates.length - 1];
  startMonthEl.value = defaultStart;
  endMonthEl.value = defaultEnd;
  syncTimeZoomWidgetFromMonthSelects();
}

function hashTextSeed(text = "") {
  const safeText = String(text);
  let hash = 0;
  for (let i = 0; i < safeText.length; i += 1) {
    hash = (hash * 131 + safeText.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function hexToRgb(hexColor) {
  const rawHex = String(hexColor || "").trim().replace(/^#/, "");
  if (!(rawHex.length === 3 || rawHex.length === 6)) return null;
  const normalizedHex =
    rawHex.length === 3
      ? rawHex
          .split("")
          .map((char) => `${char}${char}`)
          .join("")
      : rawHex;
  const parsed = Number.parseInt(normalizedHex, 16);
  if (!Number.isFinite(parsed)) return null;
  return {
    r: (parsed >> 16) & 255,
    g: (parsed >> 8) & 255,
    b: parsed & 255,
  };
}

function rgbToHsl(rgb) {
  if (!rgb) return null;
  const r = clampNumber((Number(rgb.r) || 0) / 255, 0, 1);
  const g = clampNumber((Number(rgb.g) || 0) / 255, 0, 1);
  const b = clampNumber((Number(rgb.b) || 0) / 255, 0, 1);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) {
    return {
      h: 0,
      s: 0,
      l: l * 100,
    };
  }
  const delta = max - min;
  const s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
  let h = 0;
  switch (max) {
    case r:
      h = ((g - b) / delta + (g < b ? 6 : 0)) * 60;
      break;
    case g:
      h = ((b - r) / delta + 2) * 60;
      break;
    default:
      h = ((r - g) / delta + 4) * 60;
      break;
  }
  return {
    h: (h + 360) % 360,
    s: s * 100,
    l: l * 100,
  };
}

function parseColorToHsl(color) {
  const text = String(color || "").trim();
  if (!text) return null;
  if (text.startsWith("#")) {
    return rgbToHsl(hexToRgb(text));
  }
  const hslMatch = text.match(
    /^hsl\(\s*(-?\d+(?:\.\d+)?)\s*(?:deg)?\s*,\s*(\d+(?:\.\d+)?)%\s*,\s*(\d+(?:\.\d+)?)%\s*\)$/i,
  );
  if (!hslMatch) return null;
  return {
    h: ((Number(hslMatch[1]) % 360) + 360) % 360,
    s: clampNumber(Number(hslMatch[2]), 0, 100),
    l: clampNumber(Number(hslMatch[3]), 0, 100),
  };
}

function calcHslDistance(a, b) {
  if (!a || !b) return 0;
  const hueDeltaRaw = Math.abs(a.h - b.h);
  const hueDelta = Math.min(hueDeltaRaw, 360 - hueDeltaRaw) / 180;
  const satDelta = Math.abs(a.s - b.s) / 100;
  const lightDelta = Math.abs(a.l - b.l) / 100;
  return hueDelta * 0.72 + satDelta * 0.2 + lightDelta * 0.08;
}

function getMinColorDistance(color, usedColors) {
  if (!Array.isArray(usedColors) || usedColors.length === 0) return 1;
  const target = parseColorToHsl(color);
  if (!target) return 1;
  let minDistance = Number.POSITIVE_INFINITY;
  for (const usedColor of usedColors) {
    const compared = parseColorToHsl(usedColor);
    if (!compared) continue;
    minDistance = Math.min(minDistance, calcHslDistance(target, compared));
  }
  return Number.isFinite(minDistance) ? minDistance : 1;
}

function colorFromCityName(cityName = "", index = 0, themeMode = getCurrentThemeMode()) {
  const normalizedTheme = normalizeThemeMode(themeMode);
  const seed = hashTextSeed(cityName) + index * 67;
  const hue = (seed * 37) % 360;
  const saturation = normalizedTheme === THEME_MODE_DARK ? 84 : 74;
  const lightness = normalizedTheme === THEME_MODE_DARK ? 66 : 44;
  return `hsl(${hue.toFixed(1)}, ${saturation}%, ${lightness}%)`;
}

function pickDistinctCityColor(cityName, index, usedColors, themeMode = getCurrentThemeMode()) {
  const normalizedTheme = normalizeThemeMode(themeMode);
  const palette = getThemeCityPalette(normalizedTheme);
  const seed = hashTextSeed(cityName);
  const paletteSize = palette.length;
  const candidates = [];

  if (paletteSize > 0) {
    const startOffset = seed % paletteSize;
    for (let i = 0; i < paletteSize; i += 1) {
      candidates.push(palette[(startOffset + i) % paletteSize]);
    }
  }
  for (let i = 0; i < 36; i += 1) {
    candidates.push(colorFromCityName(cityName, index + i * 2, normalizedTheme));
  }

  const distinctThreshold = 0.235;
  let bestColor = candidates[0] || colorFromCityName(cityName, index, normalizedTheme);
  let bestScore = getMinColorDistance(bestColor, usedColors);
  for (const candidate of candidates) {
    const score = getMinColorDistance(candidate, usedColors);
    if (score > bestScore) {
      bestScore = score;
      bestColor = candidate;
    }
    if (score >= distinctThreshold) {
      return candidate;
    }
  }
  return bestColor;
}

function buildSelectedCityColorMap(cityNames, themeMode = getCurrentThemeMode()) {
  const normalizedTheme = normalizeThemeMode(themeMode);
  const corePalette = getThemeCoreCityPalette(normalizedTheme);
  const orderedNames = [];
  const seen = new Set();
  for (const cityName of cityNames || []) {
    const text = String(cityName || "");
    if (!text || seen.has(text)) continue;
    seen.add(text);
    orderedNames.push(text);
  }

  const colorMap = new Map();
  const usedColors = [];
  for (const cityName of orderedNames) {
    const fixedColor = corePalette[cityName];
    if (!fixedColor) continue;
    colorMap.set(cityName, fixedColor);
    usedColors.push(fixedColor);
  }

  let nonCoreIndex = 0;
  for (const cityName of orderedNames) {
    if (colorMap.has(cityName)) continue;
    const pickedColor = pickDistinctCityColor(cityName, nonCoreIndex, usedColors, normalizedTheme);
    colorMap.set(cityName, pickedColor);
    usedColors.push(pickedColor);
    nonCoreIndex += 1;
  }
  return colorMap;
}

function getColor(cityName, index, selectedColorMap = null) {
  const corePalette = getThemeCoreCityPalette();
  if (corePalette[cityName]) return corePalette[cityName];
  if (selectedColorMap instanceof Map && selectedColorMap.has(cityName)) {
    return selectedColorMap.get(cityName);
  }
  return pickDistinctCityColor(cityName, index, Object.values(corePalette), getCurrentThemeMode());
}

function alignSeriesByMonths(dataset, series, months) {
  const monthToValue = new Map();
  dataset.dates.forEach((month, index) => {
    monthToValue.set(month, series[index]);
  });
  return months.map((month) => {
    const value = monthToValue.get(month);
    return isFiniteNumber(value) ? value : null;
  });
}

function buildAnchoredCompareSeries(
  compareSeriesByMonths,
  targetNormalizedSeries,
  months,
  preferredAnchorMonth = "2008-01",
) {
  if (
    !Array.isArray(compareSeriesByMonths) ||
    !Array.isArray(targetNormalizedSeries) ||
    !Array.isArray(months) ||
    compareSeriesByMonths.length !== targetNormalizedSeries.length ||
    compareSeriesByMonths.length !== months.length
  ) {
    return null;
  }

  const canUseAnchorIndex = (index) => (
    Number.isInteger(index) &&
    index >= 0 &&
    index < compareSeriesByMonths.length &&
    isFiniteNumber(compareSeriesByMonths[index]) &&
    compareSeriesByMonths[index] > 0 &&
    isFiniteNumber(targetNormalizedSeries[index])
  );

  let anchorIndex = findMonthIndexByToken(months, preferredAnchorMonth);
  if (!canUseAnchorIndex(anchorIndex)) {
    anchorIndex = -1;
    for (let i = 0; i < compareSeriesByMonths.length; i += 1) {
      if (canUseAnchorIndex(i)) {
        anchorIndex = i;
        break;
      }
    }
  }

  if (!canUseAnchorIndex(anchorIndex)) return null;

  const compareAnchorRaw = compareSeriesByMonths[anchorIndex];
  const targetAnchorValue = targetNormalizedSeries[anchorIndex];
  if (!isFiniteNumber(compareAnchorRaw) || compareAnchorRaw <= 0 || !isFiniteNumber(targetAnchorValue)) {
    return null;
  }

  const normalized = compareSeriesByMonths.map((value) => {
    if (!isFiniteNumber(value)) return null;
    return (value / compareAnchorRaw) * targetAnchorValue;
  });

  return {
    normalized,
    anchorIndex,
    anchorMonth: months[anchorIndex],
    targetAnchorValue,
    compareAnchorRaw,
  };
}

function resolveCompareContext(selectedCityIds) {
  if (!compareSourceEl) return null;

  const compareSourceKey = compareSourceEl.value;
  if (!compareSourceKey || compareSourceKey === "none") return null;

  const eligibility = getCompareEligibility(selectedCityIds);
  if (!eligibility.eligible) return null;

  const compareSource = findSourceByKey(compareSourceKey, { loadedOnly: true });
  if (!compareSource || compareSource.key === activeSourceMeta?.key) return null;
  const compareSourceData = getSourceData(compareSource);
  if (!compareSourceData) return null;

  const compareCity = compareSourceData.cities?.find((city) => city.name === eligibility.cityName);
  if (!compareCity) return null;

  return {
    cityName: eligibility.cityName,
    source: compareSource,
    sourceData: compareSourceData,
    city: compareCity,
  };
}

function getOverlayColumnRatios(isCrossSource) {
  return isCrossSource
    ? [0.31, 0.175, 0.17, 0.17, 0.175]
    : [0.25, 0.19, 0.19, 0.19, 0.18];
}

function updateDrawdownButton(eligibleCount) {
  const enabled = eligibleCount > 0;

  drawdownBtn.disabled = !enabled;
  drawdownBtn.setAttribute("aria-pressed", String(enabled && uiState.showDrawdownAnalysis));
  drawdownBtn.classList.toggle("enabled", enabled);

  if (!enabled) {
    drawdownBtn.textContent = "累计跌幅（不可用）";
    return;
  }

  drawdownBtn.textContent = uiState.showDrawdownAnalysis
    ? "累计跌幅（开启）"
    : "累计跌幅（关闭）";
}

function updateChartTableButton(eligibleCount) {
  const enabled = eligibleCount > 0;

  chartTableBtn.disabled = !enabled;
  chartTableBtn.setAttribute("aria-pressed", String(enabled && uiState.showChartTable));
  chartTableBtn.classList.toggle("enabled", enabled);

  if (!enabled) {
    chartTableBtn.textContent = "表格汇总（不可用）";
    return;
  }

  chartTableBtn.textContent = uiState.showChartTable
    ? "表格汇总（开启）"
    : "表格汇总（关闭）";
}

function getOverlaySourceProfile(sourceKey) {
  if (typeof sourceKey === "string" && sourceKey.includes("nbs")) {
    return OVERLAY_SOURCE_PROFILES.nbs70;
  }
  return OVERLAY_SOURCE_PROFILES.centaline6;
}

function resolveOverlayPresentation(rows) {
  const sourceKeys = [
    ...new Set((rows || []).map((row) => String(row.sourceKey || "centaline6"))),
  ];
  const isCrossSource = sourceKeys.length > 1;
  const singleSourceKey = sourceKeys[0] || "centaline6";
  const headerLabel = isCrossSource
    ? "房价数据源"
    : singleSourceKey.includes("nbs")
      ? "统计局指数"
      : "中原领先指数";
  const sourceNoteText = isCrossSource
    ? [...new Set(sourceKeys.map((sourceKey) => getOverlaySourceProfile(sourceKey).sourceNote))].join("、")
    : getOverlaySourceProfile(singleSourceKey).sourceNote;
  return {
    isCrossSource,
    headerLabel,
    sourceNoteText,
  };
}

function formatOverlayCityCellHtml(row, isCrossSource) {
  const cityName = escapeHtml(row.cityName || row.name || "-");
  if (!isCrossSource || !row.sourceLabel) {
    return `<span class="chart-stats-city-main">${cityName}</span>`;
  }
  const sourceLabel = escapeHtml(row.sourceLabel);
  return `<span class="chart-stats-city-main">${cityName}<span class="chart-stats-source-tag">（${sourceLabel}）</span></span>`;
}

function renderChartStatsOverlay(rows, startMonth, endMonth) {
  chartStatsOverlayEl.classList.remove("is-docked");
  const narrowAnalysis = chart.getWidth() < 620 && rows.length > 1 &&
    uiState.showDrawdownAnalysis && rows.some(row => row.drawdown);
  if ((!uiState.showChartTable && !narrowAnalysis) || rows.length === 0) {
    chartStatsOverlayEl.classList.remove("show");
    chartStatsOverlayEl.classList.remove("is-cross-source");
    chartStatsOverlayEl.innerHTML = "";
    syncChartViewport({ resizeChart: false });
    return;
  }

  const { isCrossSource, headerLabel, sourceNoteText } = resolveOverlayPresentation(rows);
  const rangeLabel = formatOverlayRangeLabel(startMonth, endMonth);
  const rangeHtml = buildOverlayRangeHtml(startMonth, endMonth);
  const baseLabel = formatOverlayBaseLabel(startMonth);
  const baseValueHtml = buildOverlayBaseValueHtml(startMonth);
  const escapedRangeLabel = escapeHtml(rangeLabel);
  const escapedBaseLabel = escapeHtml(baseLabel);
  const escapedSourceNoteText = escapeHtml(sourceNoteText);

  const orderedRows = [...rows].sort((a, b) => {
    const aCityName = String(a.cityName || a.name || "");
    const bCityName = String(b.cityName || b.name || "");
    const aRank = OVERLAY_CITY_ORDER_INDEX.has(aCityName)
      ? OVERLAY_CITY_ORDER_INDEX.get(aCityName)
      : Number.MAX_SAFE_INTEGER;
    const bRank = OVERLAY_CITY_ORDER_INDEX.has(bCityName)
      ? OVERLAY_CITY_ORDER_INDEX.get(bCityName)
      : Number.MAX_SAFE_INTEGER;
    if (aRank !== bRank) return aRank - bRank;
    return aCityName.localeCompare(bCityName, "zh-CN");
  });

  const compact = narrowAnalysis && !uiState.showChartTable;
  const colRatios = compact ? [0.24, 0.26, 0.24, 0.26] : getOverlayColumnRatios(isCrossSource);
  const colGroupHtml = `<colgroup>${colRatios
    .map((ratio) => `<col style="width:${(ratio * 100).toFixed(2)}%">`)
    .join("")}</colgroup>`;

  const bodyRows = orderedRows
    .map((row) => {
      const recoverText = row.recoverMonth ? formatMonthDot(row.recoverMonth) : "—";
      const drawdownText = isFiniteNumber(row.drawdownFromPeakPct)
        ? `${Math.abs(row.drawdownFromPeakPct).toFixed(1)}%` : "—";
      const peakDate = formatMonthDot(row.peakDate);
      const peak = compact ? peakDate : formatNumber(row.peakValue, 1) +
        (narrowAnalysis ? `<br><span class="peak-date">${peakDate}</span>` : "");
      const title = chart.getWidth() < 620 && isCrossSource
        ? `<span class="chart-stats-city-main">${escapeHtml(row.sourceLabel)}</span>`
        : formatOverlayCityCellHtml(row, isCrossSource);
      return `<tr>
        <td>${title}</td>
        <td>${peak}</td>
        ${compact ? "" : `<td>${formatNumber(row.latestValue, 1)}</td>`}
        <td>${drawdownText}</td>
        <td>${recoverText}</td>
      </tr>`;
    })
    .join("");

  chartStatsOverlayEl.innerHTML = `
    <div class="chart-stats-title-main">二手住宅价格指数：热点城市</div>
    <div class="chart-stats-title-sub chart-stats-title-range" aria-label="${escapedRangeLabel}">${rangeHtml}</div>
    <div class="chart-stats-title-sub chart-stats-title-base" aria-label="${escapedBaseLabel}">
      <span class="chart-stats-base-prefix">定基</span><span class="chart-stats-base-value">${baseValueHtml}</span>
    </div>
    <table>
    ${colGroupHtml}
    <thead>
      <tr>
        <th><span class="chart-stats-th-text">${chart.getWidth() < 620 ? (isCrossSource ? "数据源" : "城市") : escapeHtml(headerLabel)}</span></th>
        <th><span class="chart-stats-th-text">${compact ? "峰值月份" : "最高位置"}</span></th>
        ${compact ? "" : '<th><span class="chart-stats-th-text">当前位置</span></th>'}
        <th><span class="chart-stats-th-text">累计跌幅</span></th>
        <th><span class="chart-stats-th-text">跌回</span></th>
      </tr>
    </thead>
    <tbody>${bodyRows}</tbody>
  </table>
  <div class="chart-stats-note">*数据来源：${escapedSourceNoteText}</div>
  <div class="chart-stats-note">*图表制作：公众号 - 一座独立屋</div>
  `;
  chartStatsOverlayEl.querySelectorAll("tbody tr").forEach((tr, i) => {
    tr.style.setProperty("--line-ink", orderedRows[i].ink);
    tr.style.setProperty("--line-color", orderedRows[i].color);
  });
  if (compact) {
    chartStatsOverlayEl.querySelectorAll(":scope > div").forEach(el => el.remove());
  }
  chartStatsOverlayEl.classList.add("show");
  chartStatsOverlayEl.classList.toggle("is-cross-source", isCrossSource);
  syncChartViewport({ resizeChart: false });
}

function renderSummaryTable(rows) {
  summaryBodyEl.innerHTML = "";
  const fragment = document.createDocumentFragment();
  for (const row of rows) {
    const tr = document.createElement("tr");
    const cells = [
      row.name,
      formatNumber(row.baseValue, 2),
      `${formatNumber(row.peakValue, 1)} (${row.peakDate || "-"})`,
      `${formatNumber(row.latestValue, 1)} (${row.latestDate || "-"})`,
      formatPercent(row.momPct, 1),
      formatPercent(row.yoyPct, 1),
      formatPercent(row.drawdownFromPeakPct, 1),
      row.recoverMonth || "—",
    ];
    cells.forEach((cell) => {
      const td = document.createElement("td");
      td.textContent = String(cell ?? "-");
      tr.appendChild(td);
    });
    fragment.appendChild(tr);
  }
  summaryBodyEl.appendChild(fragment);
}

function downloadByDataURL(dataURL, filename) {
  const anchor = document.createElement("a");
  anchor.href = dataURL;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

function loadImageByURL(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("image-load-failed"));
    image.src = url;
  });
}

async function exportCurrentChartImage(pixelRatio = 2, label = "标准清晰") {
  if (!latestRenderContext) {
    setStatus("暂无可导出的图表，请先生成。", true);
    return;
  }
  await waitForChartFonts();
  const snapshot = latestRenderContext;
  if (!snapshot) return;
  try {
    const stage = chartStageEl.getBoundingClientRect();
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(stage.width * pixelRatio);
    canvas.height = Math.round(stage.height * pixelRatio);
    const ctx = canvas.getContext("2d");
    const backgroundColor = getActiveChartThemeStyle().chartBackground;
    ctx.scale(pixelRatio, pixelRatio);
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, stage.width, stage.height);
    const chartURL = chart.getDataURL({
      type: "png", pixelRatio, backgroundColor, excludeComponents: ["toolbox", "dataZoom"],
    });
    const image = await loadImageByURL(chartURL);
    if (snapshot !== latestRenderContext) {
      setStatus("图表已变化，请按当前区间重新导出。", true);
      return;
    }
    ctx.drawImage(image, 0, 0, chart.getWidth(), chart.getHeight());
    drawChartSummary(ctx, stage, chartStatsOverlayEl, getActiveChartThemeStyle().overlayLineColor);
    const suffix = pixelRatio >= 4 ? "-ultra-hd" : "";
    const filename = `house-price-base100-${snapshot.startMonth}-to-${snapshot.endMonth}${suffix}.png`;
    downloadByDataURL(canvas.toDataURL("image/png"), filename);
    setStatus(`图片已导出（${label}，含当前分析与表格设置）。`, false);
  } catch {
    setStatus("导出失败，请重试或选择标准清晰度。", true);
  }
}

function getOverlayBounds() {
  if (!chartStatsOverlayEl.classList.contains("show")) return null;
  const origin = chartEl.getBoundingClientRect();
  const box = chartStatsOverlayEl.getBoundingClientRect();
  const table = chartStatsOverlayEl.querySelector("table").getBoundingClientRect();
  return {
    left: Math.min(box.left, table.left) - origin.left,
    right: Math.max(box.right, table.right) - origin.left,
    top: box.top - origin.top, bottom: box.bottom - origin.top,
  };
}

function getTextMeasureContext() {
  if (!textMeasureContext) {
    const measureCanvas = document.createElement("canvas");
    textMeasureContext = measureCanvas.getContext("2d");
  }
  return textMeasureContext;
}

function makeOption(
  rendered,
  months,
  hiddenCityNames,
  zoomStartMonth,
  zoomEndMonth,
) {
  const axisMonths = months.map((month) => normalizeMonthToken(month));
  const zoomStartToken = typeof zoomStartMonth === "string" ? normalizeMonthToken(zoomStartMonth) : undefined;
  const zoomEndToken = typeof zoomEndMonth === "string" ? normalizeMonthToken(zoomEndMonth) : undefined;
  let visibleStartIndex = 0;
  let visibleEndIndex = Math.max(0, months.length - 1);
  if (typeof zoomStartToken === "string") {
    const idx = axisMonths.indexOf(zoomStartToken);
    if (idx >= 0) visibleStartIndex = idx;
  }
  if (typeof zoomEndToken === "string") {
    const idx = axisMonths.indexOf(zoomEndToken);
    if (idx >= 0) visibleEndIndex = idx;
  }
  if (visibleStartIndex > visibleEndIndex) {
    const temp = visibleStartIndex;
    visibleStartIndex = visibleEndIndex;
    visibleEndIndex = temp;
  }
  const selectedMap = Object.fromEntries(
    rendered.map((item) => [item.name, !hiddenCityNames.has(item.name)]),
  );
  const chartWidth = chart.getWidth();
  const chartHeight = chart.getHeight();
  const responsiveChartWidth = getResponsiveChartWidth(chartWidth);
  const gridLayout = { ...resolveChartGridLayout(chartWidth) };
  const collectWindowValues = (seriesList) =>
    seriesList.flatMap((item) =>
      item.normalized.slice(visibleStartIndex, visibleEndIndex + 1).filter(isFiniteNumber),
    );
  const visibleSeries = rendered.filter((item) => !hiddenCityNames.has(item.name));
  const visibleWindowValues = collectWindowValues(visibleSeries);
  const fallbackWindowValues = collectWindowValues(rendered);
  const allFiniteValues = rendered.flatMap((item) => item.normalized.filter(isFiniteNumber));
  const yAxisValues = visibleWindowValues.length > 0
    ? visibleWindowValues
    : fallbackWindowValues.length > 0
      ? fallbackWindowValues
      : allFiniteValues;
  const { min: yMin, max: yMax } = resolveYAxisExtent(yAxisValues);
  const chartTheme = getActiveChartThemeStyle();
  const analysis = HousingAnalysis.layout({
    series: visibleSeries, start: visibleStartIndex, end: visibleEndIndex,
    min: yMin, max: yMax, width: chartWidth, height: chartHeight,
    grid: gridLayout, table: getOverlayBounds(), font: CHART_FONT_FAMILY,
    background: chartTheme.chartBackground, ink: chartTheme.chartTextColor,
    measure(text, size, weight = 700) {
      const context = getTextMeasureContext();
      if (!context) return text.length * size;
      context.font = `${weight} ${size}px ${CHART_FONT_FAMILY}`;
      return context.measureText(text).width;
    },
  });
  chartStatsOverlayEl.classList.toggle("is-docked", analysis.dockTable);
  if (analysis.shift && !analysis.dockTable) {
    chartStatsOverlayEl.style.left = (parseFloat(chartStatsOverlayEl.style.left) + analysis.shift) + "px";
  }
  gridLayout.right = analysis.margin;
  const xAxisLabelLayout = resolveXAxisLabelLayout(
    axisMonths,
    chartWidth,
    visibleStartIndex,
    visibleEndIndex,
    gridLayout,
  );
  const compactMobile = responsiveChartWidth <= RESPONSIVE_BREAKPOINTS.compact;
  const mediumMobile =
    responsiveChartWidth > RESPONSIVE_BREAKPOINTS.compact &&
    responsiveChartWidth <= RESPONSIVE_BREAKPOINTS.medium;
  const endLabelFontSize = compactMobile ? 11 : mediumMobile ? 14 : 18;
  const legendBaseFontSize = compactMobile ? 10.8 : mediumMobile ? 12.2 : 15;
  const legendFontSize = Number((legendBaseFontSize * 1.05).toFixed(2));
  const END_LABEL_BOLD_FACTOR = 1.07;
  const LEGEND_BOLD_FACTOR = 1.08;
  const endLabelMainWeight = Math.round(700 * END_LABEL_BOLD_FACTOR);
  const endLabelSubWeight = Math.round(600 * END_LABEL_BOLD_FACTOR);
  const legendFontWeight = Math.round(700 * LEGEND_BOLD_FACTOR);
  const endLabelStrokeWidth = compactMobile ? 2.5 : 3.5;
  const legendStrokeWidth = Number(Math.max(0.06, legendFontSize * 0.008).toFixed(2));
  const xAxisLabelScale = compactMobile ? 0.98 : 1.1;
  const xAxisLabelFontSize = Number((xAxisLabelLayout.fontSize * xAxisLabelScale).toFixed(2));
  const yAxisLabelFontSize = compactMobile ? 11 : mediumMobile ? 12 : 14;
  const seriesLineWidth = compactMobile ? 1.7 : mediumMobile ? 2.1 : 3.02;
  const baseTextFontSize = compactMobile ? 12 : mediumMobile ? 13 : 14;
  const legendBottom = Math.max(
    15,
    Math.round(
      gridLayout.bottom -
        (responsiveChartWidth <= RESPONSIVE_BREAKPOINTS.compact
          ? 50
          : responsiveChartWidth <= RESPONSIVE_BREAKPOINTS.medium
            ? 58
            : 66),
    ),
  );
  return {
    graphic: analysis.graphics,
    animation: !analysis.graphics.length && visibleStartIndex !== visibleEndIndex &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    backgroundColor: chartTheme.chartBackground,
    color: rendered.map((item) => item.color),
    animationDuration: 650,
    animationDurationUpdate: 220,
    animationEasingUpdate: "cubicOut",
    textStyle: {
      fontFamily: CHART_FONT_FAMILY,
      fontSize: baseTextFontSize,
      color: chartTheme.chartTextColor,
    },
    tooltip: {
      confine: true,
      trigger: "axis",
      axisPointer: {
        type: "line",
        snap: true,
        lineStyle: {
          color: chartTheme.tooltipAxisPointerColor,
          width: 1.15,
          type: "dashed",
        },
      },
      backgroundColor: chartTheme.tooltipBackground,
      borderColor: chartTheme.tooltipBorderColor,
      borderWidth: 1,
      padding: [9, 12],
      extraCssText: chartTheme.tooltipExtraCssText,
      textStyle: {
        fontFamily: CHART_FONT_FAMILY,
        color: chartTheme.tooltipTextColor,
      },
      formatter(params) {
        const rows = Array.isArray(params) ? params : [params];
        if (!rows.length) return "";
        const axisRaw = rows[0]?.axisValue ?? rows[0]?.axisValueLabel ?? "";
        const headText = formatMonthDot(axisRaw);
        const detail = rows
          .map((item) => {
            const value = Array.isArray(item?.value)
              ? item.value[item.value.length - 1]
              : item?.value;
            const valueText = isFiniteNumber(value) ? value.toFixed(1) : "-";
            return `${item?.marker || ""} ${item?.seriesName || "-"}&nbsp;&nbsp;${valueText}`;
          })
          .join("<br/>");
        return `${headText}<br/>${detail}`;
      },
      valueFormatter(value) {
        return isFiniteNumber(value) ? value.toFixed(1) : "-";
      },
    },
    legend: {
      type: "plain",
      itemGap: compactMobile ? 6 : 10,
      bottom: compactMobile ? 8 : legendBottom,
      textStyle: {
        color: chartTheme.legendTextColor,
        fontSize: legendFontSize,
        fontWeight: legendFontWeight,
        textBorderColor: chartTheme.legendTextColor,
        textBorderWidth: legendStrokeWidth,
        fontFamily: CHART_FONT_FAMILY,
      },
      itemWidth: compactMobile ? 12 : 20,
      itemHeight: 4,
      selected: selectedMap,
    },
    toolbox: {
      right: 8,
      top: 6,
      feature: {
        myExportImage: {
          show: true,
          title: "导出图片（标准）",
          icon: "path://M128 704h768v64H128zM480 128h64v352h112L512 640 368 480h112z",
          onclick: () => exportCurrentChartImage(2, "标准清晰"),
        },
        myExportImageUltra: {
          show: true,
          title: "导出图片（超清）",
          icon: "path://M128 704h768v64H128zM480 128h64v352h112L512 640 368 480h112z",
          onclick: () => exportCurrentChartImage(4, "超清"),
        },
      },
    },
    grid: {
      left: gridLayout.left,
      right: gridLayout.right,
      top: gridLayout.top,
      bottom: gridLayout.bottom,
    },
    xAxis: {
      type: "category",
      boundaryGap: false,
      data: axisMonths,
      min: visibleStartIndex,
      max: visibleEndIndex,
      axisTick: {
        show: responsiveChartWidth > RESPONSIVE_BREAKPOINTS.medium,
        alignWithLabel: true,
        interval: (index, value) => xAxisLabelLayout.isLabelVisible(value, index),
        length: responsiveChartWidth <= RESPONSIVE_BREAKPOINTS.compact ? 4 : 5,
        lineStyle: { color: chartTheme.xAxisLineColor },
      },
      axisLine: { lineStyle: { color: chartTheme.xAxisLineColor, width: 1 } },
      axisLabel: {
        color: chartTheme.xAxisLabelColor,
        interval: 0,
        margin: xAxisLabelLayout.margin,
        rotate: xAxisLabelLayout.rotate,
        fontSize: xAxisLabelFontSize,
        fontWeight: 700,
        hideOverlap: true,
        showMinLabel: true,
        showMaxLabel: true,
        fontFamily: CHART_FONT_FAMILY,
        formatter(value, index) {
          const normalizedValue = normalizeMonthToken(value);
          if (!xAxisLabelLayout.isLabelVisible(normalizedValue || value, index)) return "";
          return xAxisLabelLayout.formatLabel(normalizedValue || value);
        },
      },
    },
    yAxis: {
      type: "value",
      min: yMin,
      max: yMax,
      scale: true,
      axisLine: { show: true, lineStyle: { color: chartTheme.yAxisLineColor, width: 1 } },
      axisTick: { show: true, inside: true, lineStyle: { color: chartTheme.yAxisLineColor } },
      splitLine: { show: false },
      axisLabel: {
        color: chartTheme.yAxisLabelColor,
        fontSize: yAxisLabelFontSize,
        fontWeight: 600,
        fontFamily: CHART_FONT_FAMILY,
        formatter(value) {
          return Number(value).toFixed(0);
        },
      },
    },
    series: rendered.map((item) => {
      const endLabelMainText = item.endLabelMain || item.name;
      const endLabelSubText = item.endLabelSub || "";
      const endLabelBoxWidth = endLabelSubText
        ? Math.round(4.1 * endLabelFontSize)
        : null;

      return {
        name: item.name,
        type: "line",
        triggerLineEvent: true,
        data: item.normalized,
        smooth: 0.15,
        showSymbol: visibleStartIndex === visibleEndIndex,
        symbol: "circle",
        symbolSize: 7,
        connectNulls: false,
        lineStyle: {
          width: seriesLineWidth * (item.lineWidthScale || 1),
          color: item.color,
          type: item.lineType || "solid",
          opacity: item.lineOpacity ?? 1,
        },
        itemStyle: {
          color: item.color,
        },
        endLabel: {
          show: !analysis.side && visibleStartIndex !== visibleEndIndex,
          position: "right",
          distance: compactMobile ? 4 : 7,
          offset: endLabelSubText ? (compactMobile ? [-10, 0] : [-12, 0]) : [0, 0],
          formatter() {
            if (endLabelSubText) {
              return `{main|${endLabelMainText}}\n{sub|${endLabelSubText}}`;
            }
            return `{main|${endLabelMainText}}`;
          },
          align: "left",
          color: item.color,
          fontFamily: CHART_FONT_FAMILY,
          fontSize: endLabelFontSize,
          padding: 0,
          rich: {
            main: {
              color: item.ink,
              fontFamily: CHART_FONT_FAMILY,
              fontWeight: endLabelMainWeight,
              textBorderColor: chartTheme.chartBackground,
              textBorderWidth: endLabelStrokeWidth,
              width: endLabelBoxWidth || undefined,
              align: endLabelSubText ? "center" : "left",
              fontSize: Math.max(
                compactMobile ? 8.6 : 10,
                Math.round(endLabelFontSize * (item.endLabelMainScale || 1)),
              ),
              lineHeight: Math.max(
                compactMobile ? 10 : 13,
                Math.round(endLabelFontSize * (item.endLabelMainScale || 1) * 1.08),
              ),
            },
            sub: {
              color: item.ink,
              fontFamily: CHART_FONT_FAMILY,
              fontWeight: endLabelSubWeight,
              textBorderColor: chartTheme.chartBackground,
              textBorderWidth: endLabelStrokeWidth,
              width: endLabelBoxWidth || undefined,
              align: endLabelSubText ? "center" : "left",
              fontSize: Math.max(
                compactMobile ? 6.8 : 8,
                Math.round(endLabelFontSize * (item.endLabelSubScale || 0.82)),
              ),
              lineHeight: Math.max(
                compactMobile ? 8 : 10,
                Math.round(endLabelFontSize * (item.endLabelSubScale || 0.82) * 1.05),
              ),
            },
          },
        },
        labelLayout: {
          moveOverlap: "shiftY",
        },
        emphasis: {
          focus: "none",
        },
      };
    }),
  };
}

function render() {
  syncChartViewport();
  latestRenderContext = null;
  const selectedCityIds = readSelectedCityIds();
  refreshCompareSourceControl({ keepSelection: true });
  const compareContext = resolveCompareContext(selectedCityIds);
  const requestedStartMonth = startMonthEl.value;
  const requestedEndMonth = endMonthEl.value;

  if (selectedCityIds.length === 0) {
    chart.clear();
    summaryBodyEl.innerHTML = "";
    footnoteEl.textContent = "";
    updateDrawdownButton(0);
    updateChartTableButton(0);
    renderChartStatsOverlay([], requestedStartMonth, requestedEndMonth);
    setStatus("请至少选择一个城市。", true);
    return;
  }

  if (selectedCityIds.length > MAX_SELECTED_CITY_COUNT) {
    setStatus(`一次最多选择 ${MAX_SELECTED_CITY_COUNT} 个城市，请减少勾选后再生成。`, true);
    return;
  }

  if (
    !requestedStartMonth ||
    !requestedEndMonth ||
    requestedStartMonth > requestedEndMonth
  ) {
    chart.clear();
    summaryBodyEl.innerHTML = "";
    footnoteEl.textContent = "";
    updateDrawdownButton(0);
    updateChartTableButton(0);
    renderChartStatsOverlay([], requestedStartMonth, requestedEndMonth);
    setStatus("时间区间无效，请确保起点不晚于终点。", true);
    return;
  }

  const requestedStartIndex = raw.dates.indexOf(requestedStartMonth);
  const requestedEndIndex = raw.dates.indexOf(requestedEndMonth);
  if (requestedStartIndex < 0 || requestedEndIndex < 0) {
    setStatus("时间索引错误，请重新选择区间。", true);
    return;
  }

  const effectiveRange = getSelectedEffectiveRange(selectedCityIds);

  if (!effectiveRange) {
    chart.clear();
    summaryBodyEl.innerHTML = "";
    footnoteEl.textContent = "";
    updateDrawdownButton(0);
    updateChartTableButton(0);
    renderChartStatsOverlay([], requestedStartMonth, requestedEndMonth);
    setStatus("所选城市不存在可用的有效数据区间。", true);
    return;
  }

  let startIndex = requestedStartIndex;
  let endIndex = requestedEndIndex;
  let wasAutoAdjusted = false;

  if (startIndex < effectiveRange.startIndex) {
    startIndex = effectiveRange.startIndex;
    wasAutoAdjusted = true;
  }
  if (endIndex > effectiveRange.endIndex) {
    endIndex = effectiveRange.endIndex;
    wasAutoAdjusted = true;
  }
  if (startIndex > endIndex) {
    startIndex = effectiveRange.startIndex;
    endIndex = effectiveRange.endIndex;
    wasAutoAdjusted = true;
  }

  const startMonth = raw.dates[startIndex];
  const endMonth = raw.dates[endIndex];
  if (wasAutoAdjusted) {
    startMonthEl.value = startMonth;
    endMonthEl.value = endMonth;
  }

  const months = raw.dates.slice(startIndex, endIndex + 1);
  const monthTokens = months.map((month) => normalizeMonthToken(month));
  const findMonthIndexByToken = (monthValue) => {
    const normalized = normalizeMonthToken(monthValue);
    if (!normalized) return -1;
    return monthTokens.findIndex((token) => token === normalized);
  };
  let viewportStartOffset = 0;
  let viewportEndOffset = months.length - 1;
  if (typeof uiState.zoomStartMonth === "string") {
    const idx = findMonthIndexByToken(uiState.zoomStartMonth);
    if (idx >= 0) viewportStartOffset = idx;
  }
  if (typeof uiState.zoomEndMonth === "string") {
    const idx = findMonthIndexByToken(uiState.zoomEndMonth);
    if (idx >= 0) viewportEndOffset = idx;
  }
  if (viewportStartOffset > viewportEndOffset) {
    viewportStartOffset = 0;
    viewportEndOffset = months.length - 1;
  }
  const viewportStartMonth = months[viewportStartOffset] || startMonth;
  const viewportEndMonth = months[viewportEndOffset] || endMonth;
  uiState.zoomStartMonth = normalizeMonthToken(viewportStartMonth) || viewportStartMonth;
  uiState.zoomEndMonth = normalizeMonthToken(viewportEndMonth) || viewportEndMonth;
  syncTimeZoomWidget(months, viewportStartMonth, viewportEndMonth);

  const rendered = [];
  const missingBase = [];
  const noDataCities = [];
  const summaryRows = [];
  let drawdownEligibleCount = 0;

  const activeSourceLegend = activeSourceMeta?.legendLabel || activeSourceMeta?.label || "当前源";
  const compareSourceLegend = compareContext?.source?.legendLabel || compareContext?.source?.label || "对比源";
  const selectedCityNames = selectedCityIds
    .map((cityId) => cityById.get(cityId)?.name)
    .filter((name) => Boolean(name));
  const selectedCityColorMap = buildSelectedCityColorMap(selectedCityNames, getCurrentThemeMode());
  let compareSeriesRendered = false;
  let compareAnchorInfo = null;

  function appendSeries({
    city,
    seriesRaw,
    dataset = raw,
    sourceKey = activeSourceMeta?.key || "centaline6",
    sourceLabel = activeSourceMeta?.legendLabel || "中原",
    displayName,
    endLabelMain = displayName,
    endLabelSub = "",
    endLabelMainScale = 1,
    endLabelSubScale = 0.82,
    colorIndex,
    lineType = "solid",
    lineWidthScale = 1,
    lineOpacity = 1,
    normalizedSeries = null,
  }) {
    const baseRaw = seriesRaw[viewportStartOffset];
    let normalized = null;
    if (Array.isArray(normalizedSeries) && normalizedSeries.length === seriesRaw.length) {
      normalized = normalizedSeries.map((value) => (isFiniteNumber(value) ? value : null));
    } else {
      if (!isFiniteNumber(baseRaw) || baseRaw <= 0) {
        missingBase.push(displayName);
        return false;
      }
      normalized = seriesRaw.map((value) => {
        if (!isFiniteNumber(value)) return null;
        return (value / baseRaw) * 100;
      });
    }
    const stats = HousingAnalysis.summarize(
      dataset, city.id, months, normalized, viewportStartOffset, viewportEndOffset,
    );
    if (!stats.latestDate) {
      noDataCities.push(displayName);
      return false;
    }
    const drawdownAnalysis = stats.drawdown;
    if (drawdownAnalysis && !uiState.hiddenCityNames.has(displayName)) {
      drawdownEligibleCount += 1;
    }

    const lineColor = getColor(city.name, colorIndex, selectedCityColorMap);
    rendered.push({
      id: city.id,
      name: displayName,
      endLabelMain,
      endLabelSub,
      endLabelMainScale,
      endLabelSubScale,
      color: lineColor,
      normalized,
      lineType,
      lineWidthScale,
      lineOpacity,
      drawdown: uiState.showDrawdownAnalysis ? drawdownAnalysis : null,
    });

    summaryRows.push({
      name: displayName,
      cityName: city.name,
      sourceKey,
      sourceLabel,
      ...stats,
      baseValue: normalized[viewportStartOffset],
    });
    return true;
  }

  selectedCityIds.forEach((cityId, idx) => {
    const city = cityById.get(cityId);
    const series = raw.values[cityId];
    if (!city || !Array.isArray(series)) return;

    const displayName =
      compareContext && selectedCityIds.length === 1 && city.name === compareContext.cityName
        ? `${city.name}（${activeSourceLegend}）`
        : city.name;

    appendSeries({
      city,
      seriesRaw: series.slice(startIndex, endIndex + 1),
      sourceKey: activeSourceMeta?.key || "centaline6",
      sourceLabel: activeSourceLegend,
      displayName,
      endLabelMain:
        compareContext && selectedCityIds.length === 1 && city.name === compareContext.cityName
          ? city.name
          : displayName,
      endLabelSub:
        compareContext && selectedCityIds.length === 1 && city.name === compareContext.cityName
          ? `（${activeSourceLegend}）`
          : "",
      endLabelMainScale:
        compareContext && selectedCityIds.length === 1 && city.name === compareContext.cityName
          ? 0.92
          : 1,
      endLabelSubScale:
        compareContext && selectedCityIds.length === 1 && city.name === compareContext.cityName
          ? 0.72
          : 0.82,
      colorIndex: idx,
      lineType: "solid",
      lineWidthScale: 1,
      lineOpacity: 1,
    });
  });

  if (compareContext) {
    const compareSourceData = compareContext.sourceData || getSourceData(compareContext.source);
    const compareSeries = compareSourceData?.values?.[compareContext.city.id];
    if (Array.isArray(compareSeries)) {
      const compareSeriesByMonths = alignSeriesByMonths(compareSourceData, compareSeries, months);
      let normalizedCompareSeries = null;
      const compareStartRaw = compareSeriesByMonths[viewportStartOffset];

      if (!isFiniteNumber(compareStartRaw) || compareStartRaw <= 0) {
        const activeSeriesRendered = rendered.find((item) => item.id === selectedCityIds[0]);
        if (activeSeriesRendered && Array.isArray(activeSeriesRendered.normalized)) {
          const anchored = buildAnchoredCompareSeries(
            compareSeriesByMonths,
            activeSeriesRendered.normalized,
            months,
            "2008-01",
          );
          if (anchored) {
            normalizedCompareSeries = anchored.normalized;
            compareAnchorInfo = {
              month: anchored.anchorMonth,
              value: anchored.targetAnchorValue,
            };
          }
        }
      }

      compareSeriesRendered = appendSeries({
        city: compareContext.city,
        dataset: compareSourceData,
        seriesRaw: compareSeriesByMonths,
        sourceKey: compareContext.source.key,
        sourceLabel: compareSourceLegend,
        displayName: `${compareContext.cityName}（${compareSourceLegend}）`,
        endLabelMain: compareContext.cityName,
        endLabelSub: `（${compareSourceLegend}）`,
        endLabelMainScale: 0.92,
        endLabelSubScale: 0.72,
        colorIndex: selectedCityIds.length + 1,
        lineType: "dashed",
        lineWidthScale: 0.94,
        lineOpacity: 0.96,
        normalizedSeries: normalizedCompareSeries,
      });
    }
  }

  if (rendered.length === 0) {
    chart.clear();
    summaryBodyEl.innerHTML = "";
    footnoteEl.textContent = "";
    updateDrawdownButton(0);
    updateChartTableButton(0);
    renderChartStatsOverlay([], viewportStartMonth, viewportEndMonth);
    setStatus("所选城市在起点月份没有可用数据，无法按统一起点定基。", true);
    return;
  }

  if (compareSeriesRendered && rendered.length === 2) {
    // Keep the primary city color, distinguish the other source in print and on screen.
    const warm = ["上海", "广州"].includes(compareContext.cityName);
    rendered[1].color = getCurrentThemeMode() === THEME_MODE_DARK
      ? (warm ? "#73c5ff" : "#f7b34d") : (warm ? "#337eb7" : "#c16727");
  }
  rendered.forEach((item, index) => {
    const rgb = echarts.color.parse(item.color);
    item.ink = getCurrentThemeMode() === THEME_MODE_DARK || !rgb ? item.color
      : "rgb(" + rgb.slice(0, 3).map(channel => Math.round(channel * 0.65)).join(",") + ")";
    summaryRows[index].color = item.color;
    summaryRows[index].ink = item.ink;
  });
  const renderedNameSet = new Set(rendered.map((item) => item.name));
  uiState.hiddenCityNames = new Set(
    [...uiState.hiddenCityNames].filter((name) => renderedNameSet.has(name)),
  );
  const visibleSummaryRows = summaryRows.filter((row) => !uiState.hiddenCityNames.has(row.name));
  latestRenderContext = {
    startMonth: viewportStartMonth,
    endMonth: viewportEndMonth,
    visibleSummaryRows,
    renderedSeries: rendered.map((item) => ({
      name: item.name,
      normalized: [...item.normalized],
    })),
    axisMonths: months.map((month) => normalizeMonthToken(month) || String(month || "")),
  };

  updateDrawdownButton(drawdownEligibleCount);
  updateChartTableButton(visibleSummaryRows.length);
  renderChartStatsOverlay(visibleSummaryRows, viewportStartMonth, viewportEndMonth);
  chartEl.setAttribute("aria-label", visibleSummaryRows.map(row =>
    row.name + "，最新指数 " + formatNumber(row.latestValue, 1) +
    (row.drawdown && uiState.showDrawdownAnalysis
      ? "，累计跌幅 " + Math.abs(row.drawdownFromPeakPct).toFixed(1) + "%" +
        (row.recoverMonth ? "，跌回 " + row.recoverMonth : "，无可匹配的峰前月份") : "")
  ).join("。") || "房价走势折线图，所有城市已隐藏");

  isApplyingOption = true;
  try {
    const option = makeOption(rendered, months, uiState.hiddenCityNames, viewportStartMonth, viewportEndMonth);
    chart.setOption(option, { notMerge: true, lazyUpdate: false });
  } finally {
    isApplyingOption = false;
  }
  for (let i = 0; i < rendered.length; i += 1) {
    chart.dispatchAction({ type: "downplay", seriesIndex: i });
  }
  chart.dispatchAction({ type: "hideTip" });
  chart.dispatchAction({ type: "updateAxisPointer", currTrigger: "leave" });
  chartTitleEl.textContent = `热点城市二手房价格走势图`;
  const sourceLabelShort = activeSourceMeta?.label || "中原领先指数（6城）";
  const compareMetaText =
    compareContext && compareSeriesRendered
      ? ` | 对比 ${compareContext.cityName}（${activeSourceLegend} vs ${compareSourceLegend}）`
      : "";
  const compareAnchorMetaText =
    compareContext && compareSeriesRendered && compareAnchorInfo?.month
      ? `（对比源按 ${compareAnchorInfo.month} 与${activeSourceLegend}对齐）`
      : "";
  chartMetaEl.textContent = `${formatMonthZh(viewportStartMonth)} - ${formatMonthZh(viewportEndMonth)} | 定基 ${formatMonthZh(viewportStartMonth)} = 100 | ${sourceLabelShort}${compareMetaText}${compareAnchorMetaText}`;

  renderSummaryTable(visibleSummaryRows);

  const missingText = missingBase.length > 0
    ? `以下城市因起点无有效值未纳入绘图：${missingBase.join("、")}。`
    : "";
  const noDataText = noDataCities.length > 0
    ? `以下城市在当前区间暂无有效值：${noDataCities.join("、")}。`
    : "";
  const modeText = `已按滑块起点 ${viewportStartMonth} 统一定基 100。`;
  const analysisText = "跌幅按区间峰值计算。回撤达到 10% 时，从该数据源的完整历史中查找峰前首次升至当前水平时最接近的月份。未达门槛或无匹配时显示“—”。";
  const compareText =
    compareContext && compareSeriesRendered
      ? `已开启 ${compareContext.cityName} 跨源对比（${activeSourceLegend} vs ${compareSourceLegend}）。`
      : "";
  const compareAnchorText =
    compareContext && compareSeriesRendered && compareAnchorInfo?.month
      ? `对比源在 ${compareAnchorInfo.month} 与${activeSourceLegend}对齐后再展开。`
      : "";
  const sourceLabel = activeSourceMeta?.sourceTitle || "中原领先指数（月度）";
  footnoteEl.textContent = `数据源：${sourceLabel}。${modeText}${compareText}${compareAnchorText}当前滑块区间：${viewportStartMonth} ~ ${viewportEndMonth}。${analysisText}${missingText}${noDataText}`;

  const compareStatusText =
    compareContext && compareSeriesRendered
      ? `，并已对比 ${compareContext.cityName}（${activeSourceLegend} vs ${compareSourceLegend}）`
      : "";
  const compareAnchorStatusText =
    compareContext && compareSeriesRendered && compareAnchorInfo?.month
      ? `，对比源按 ${compareAnchorInfo.month} 与${activeSourceLegend}对齐`
      : "";
  const statusMessage = wasAutoAdjusted
    ? `你选择的区间超出有效数据范围，已自动调整为 ${startMonth} ~ ${endMonth}；当前滑块区间 ${viewportStartMonth} ~ ${viewportEndMonth}（定基 ${viewportStartMonth}=100）${compareStatusText}${compareAnchorStatusText}。`
    : `已生成 ${rendered.length} 条走势（当前滑块区间 ${viewportStartMonth} ~ ${viewportEndMonth}，定基 ${viewportStartMonth}=100）${compareStatusText}${compareAnchorStatusText}。`;
  setStatus(statusMessage, false);
}

function bindEvents() {
  if (themeModeEl) {
    themeModeEl.addEventListener("change", () => {
      applyThemeMode(themeModeEl.value, { persist: true, rerender: true });
    });
  }

  if (dataSourceEl) {
    dataSourceEl.addEventListener("change", async () => {
      const source = findSourceByKey(dataSourceEl.value);
      if (!source) {
        setStatus("未找到可用数据源。", true);
        return;
      }

      const isNeedLoad = !getSourceData(source);
      if (isNeedLoad) {
        setStatus(`正在加载 ${source.label}...`, false);
      }
      dataSourceEl.disabled = true;
      try {
        const applied = await applyDataSource(source.key);
        if (!applied) {
          if (activeSourceMeta?.key) {
            dataSourceEl.value = activeSourceMeta.key;
          }
          setStatus("数据源切换失败，请刷新重试。", true);
          return;
        }
        render();
      } catch (error) {
        if (activeSourceMeta?.key) {
          dataSourceEl.value = activeSourceMeta.key;
        }
        setStatus("数据源切换失败，请刷新重试。", true);
      } finally {
        dataSourceEl.disabled = listSelectableSources().length <= 1;
      }
    });
  }

  if (compareSourceEl) {
    compareSourceEl.addEventListener("change", () => {
      refreshCompareSourceControl({ keepSelection: true });
      render();
    });
  }

  renderBtn.addEventListener("click", () => {
    uiState.hiddenCityNames.clear();
    render();
  });

  drawdownBtn.addEventListener("click", () => {
    if (drawdownBtn.disabled) return;
    uiState.showDrawdownAnalysis = !uiState.showDrawdownAnalysis;
    render();
  });

  chartTableBtn.addEventListener("click", () => {
    if (chartTableBtn.disabled) return;
    uiState.showChartTable = !uiState.showChartTable;
    render();
  });

  chart.getZr().on("click", (event) => {
    if (!latestRenderContext?.renderedSeries?.length || !latestRenderContext?.axisMonths?.length) return;

    const clickX = Number(event?.offsetX ?? event?.zrX);
    const clickY = Number(event?.offsetY ?? event?.zrY);
    if (!Number.isFinite(clickX) || !Number.isFinite(clickY)) return;
    if (!chart.containPixel({ gridIndex: 0 }, [clickX, clickY])) return;

    const cityName = findNearestVisibleSeriesNameByPixel(
      latestRenderContext.renderedSeries,
      uiState.hiddenCityNames,
      latestRenderContext.axisMonths,
      clickX,
      clickY,
      (month, value) => {
        const pixel = chart.convertToPixel({ xAxisIndex: 0, yAxisIndex: 0 }, [month, value]);
        if (!Array.isArray(pixel) || pixel.length < 2) return null;
        const [x, y] = pixel;
        if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
        return { x, y };
      },
      18,
    );
    if (!cityName) return;

    toggleCityLineVisibility(cityName);
  });

  chart.on("legendselectchanged", (params) => {
    if (isApplyingOption) return;
    const hidden = new Set();
    for (const [name, selected] of Object.entries(params.selected || {})) {
      if (!selected) hidden.add(name);
    }
    syncHiddenCityNames(hidden);
  });

  if (timeZoomStartEl && timeZoomEndEl) {
    timeZoomStartEl.addEventListener("input", () => {
      applyTimeZoomFromInputs("start", { immediate: true });
    });
    timeZoomEndEl.addEventListener("input", () => {
      applyTimeZoomFromInputs("end", { immediate: true });
    });
    timeZoomStartEl.addEventListener("change", () => {
      applyTimeZoomFromInputs("start", { immediate: false });
    });
    timeZoomEndEl.addEventListener("change", () => {
      applyTimeZoomFromInputs("end", { immediate: false });
    });
  }

  if (citySearchInputEl) {
    citySearchInputEl.addEventListener("input", () => {
      applyCitySearchFilter();
    });
    citySearchInputEl.addEventListener("search", () => {
      applyCitySearchFilter();
    });
  }

  cityListEl.addEventListener("change", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || target.type !== "checkbox") return;

    const passed = enforceCitySelectionLimit(target);
    refreshCompareSourceControl({ keepSelection: true });
    if (!passed) {
      setStatus(`一次最多选择 ${MAX_SELECTED_CITY_COUNT} 个城市。`, true);
    }
  });

  selectAllBtn.addEventListener("click", () => {
    const allInputs = collectCityCheckboxInputs();
    const hasActiveSearch = Boolean(citySearchInputEl && String(citySearchInputEl.value || "").trim());
    const targetInputs = hasActiveSearch ? collectCityCheckboxInputs({ visibleOnly: true }) : allInputs;
    if (hasActiveSearch && targetInputs.length === 0) {
      setStatus("当前筛选结果没有可选城市。", true);
      return;
    }
    const selectedCount = Math.min(MAX_SELECTED_CITY_COUNT, targetInputs.length);

    allInputs.forEach((input) => {
      input.checked = false;
    });
    for (let i = 0; i < selectedCount; i += 1) {
      targetInputs[i].checked = true;
    }

    syncCitySelectionCapacityUi();
    refreshCompareSourceControl({ keepSelection: true });
    if (hasActiveSearch) {
      setStatus(`已按筛选结果选择 ${selectedCount} 个城市。`, false);
      return;
    }
    setStatus(`已选择前 ${selectedCount} 个城市。`, false);
  });

  clearAllBtn.addEventListener("click", () => {
    cityListEl.querySelectorAll('input[type="checkbox"]').forEach((el) => {
      el.checked = false;
    });
    syncCitySelectionCapacityUi();
    refreshCompareSourceControl({ keepSelection: false });
  });

  startMonthEl.addEventListener("change", () => {
    if (startMonthEl.value > endMonthEl.value) endMonthEl.value = startMonthEl.value;
    syncTimeZoomWidgetFromMonthSelects();
    render();
  });

  endMonthEl.addEventListener("change", () => {
    if (endMonthEl.value < startMonthEl.value) startMonthEl.value = endMonthEl.value;
    syncTimeZoomWidgetFromMonthSelects();
    render();
  });

  window.addEventListener("resize", () => {
    syncChartViewport();
    if (resizeRenderTimer) {
      clearTimeout(resizeRenderTimer);
      resizeRenderTimer = null;
    }
    resizeRenderTimer = setTimeout(() => {
      render();
    }, 120);
  });
}

async function init() {
  const selectableSources = listSelectableSources();
  if (selectableSources.length === 0) {
    setStatus("数据源配置缺失，请先生成 house-price-data.js / house-price-data-nbs-70.js。", true);
    return;
  }

  applyThemeMode(THEME_MODE_LIGHT, { persist: false, rerender: false });

  populateSourceSelector(selectableSources);
  const defaultSource =
    selectableSources.find((source) => source.key === "centaline6") || selectableSources[0];
  if (!getSourceData(defaultSource)) {
    setStatus(`正在加载 ${defaultSource.label}...`, false);
  }
  let applied = false;
  try {
    applied = await applyDataSource(defaultSource.key);
  } catch (error) {
    applied = false;
  }
  if (!applied) {
    setStatus("初始化数据源失败，请刷新页面重试。", true);
    return;
  }

  bindEvents();
  bindChartWheelToPageScroll();
  if (!areChartFontsLoaded()) {
    setStatus("正在加载图表字体...", false);
  }
  await waitForChartFontsStrict();
  render();
  warmupSourceDataInBackground(defaultSource.key);
}

init();
