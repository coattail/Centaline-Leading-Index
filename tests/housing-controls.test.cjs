const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const vm = require("node:vm");

const source = readFileSync(resolve(__dirname, "../app.js"), "utf8");
function extract(startToken, endToken) {
  const start = source.indexOf(startToken);
  const end = source.indexOf(endToken, start);
  assert.notEqual(start, -1, startToken);
  assert.notEqual(end, -1, endToken);
  return source.slice(start, end + endToken.length);
}

test("date selectors reveal the expanded edge and redraw with the opposite zoom preserved", () => {
  const dates = ["2025-01", "2025-02", "2025-03", "2025-04", "2025-05"];
  const changes = {};
  const selector = (key) => ({ addEventListener(event, fn) { changes[key] = fn; } });
  const frames = [];
  const context = {
    raw: { dates },
    startMonthEl: selector("start"), endMonthEl: selector("end"),
    timeZoomMonths: dates.slice(1, 4),
    uiState: { zoomStartMonth: dates[2], zoomEndMonth: dates[2] },
    syncTimeZoomWidget(months) { context.timeZoomMonths = months; },
    render() { frames.push([context.uiState.zoomStartMonth, context.uiState.zoomEndMonth]); },
  };
  vm.runInNewContext([
    extract("function normalizeMonthToken(", "\n}"),
    extract("function findMonthIndexByToken(", "\n}"),
    extract("function syncTimeZoomWidgetFromMonthSelects(", "\n}"),
    extract('startMonthEl.addEventListener("change"', "\n  });"),
    extract('endMonthEl.addEventListener("change"', "\n  });"),
  ].join("\n"), context);
  context.startMonthEl.value = dates[0];
  context.endMonthEl.value = dates[3];
  changes.start();
  context.uiState.zoomStartMonth = dates[1];
  context.endMonthEl.value = dates[4];
  changes.end();
  context.endMonthEl.value = dates[0];
  changes.end();
  assert.deepEqual(frames, [[dates[0], dates[2]], [dates[1], dates[4]], [dates[0], dates[0]]]);
});

test("select all preserves the existing selection when the search has no matches", () => {
  const inputs = [{ checked: false }, { checked: true }];
  let click, error;
  vm.runInNewContext(extract('selectAllBtn.addEventListener("click"', "\n  });"), {
    selectAllBtn: { addEventListener(event, fn) { click = fn; } },
    citySearchInputEl: { value: "不存在的城市" },
    collectCityCheckboxInputs: ({ visibleOnly } = {}) => visibleOnly ? [] : inputs,
    MAX_SELECTED_CITY_COUNT: 6,
    syncCitySelectionCapacityUi() {},
    refreshCompareSourceControl() {},
    setStatus(message, isError) { error = isError; },
  });
  click();
  assert.equal(error, true);
  assert.deepEqual(inputs.map((input) => input.checked), [false, true]);
});
