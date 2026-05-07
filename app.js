const STORAGE_KEY = "portfolio-command-center-v4";

const COLORS = {
  Stocks: "#90021F",
  ETFs: "#FFD801",
  Crypto: "#a88cff",
  Commodities: "#173d7a",
  Cash: "#f2f6f3",
};

const PORTFOLIO_START_DATE = new Date("2025-01-01T12:00:00");

const seededHoldings = [
  ["AAPL", "Apple Inc.", "Stocks", 60, 209.8, 287.51],
  ["ADIAS??", "Adidas position", "Stocks", 25, 97.75, 110.25],
  ["AMD", "Advanced Micro Devices", "Stocks", 40, 179.79, 421.39],
  ["AMZN", "Amazon", "Stocks", 50, 179.17, 274.99],
  ["ASML.AS", "ASML Holding", "Stocks", 10, 704.89, 1533.26],
  ["AVGO", "Broadcom", "Stocks", 20, 298.99, 425.44],
  ["BA-.L", "Boeing London", "Stocks", 200, 23.93, 28.4],
  ["CRWD", "CrowdStrike", "Stocks", 30, 329.24, 468.07],
  ["CSCO", "Cisco", "Stocks", 60, 68.68, 91.64],
  ["CVS", "CVS Health", "Stocks", 100, 49.08, 86.86],
  ["CYBR", "CyberArk", "Stocks", 20, 417.94, 517.05],
  ["DLR", "Digital Realty", "Stocks", 25, 172.27, 199.58],
  ["EQIX", "Equinix", "Stocks", 5, 772.16, 1087.96],
  ["GEV", "GE Vernova", "Stocks", 10, 665.03, 1119.62],
  ["GOOGL", "Alphabet", "Stocks", 65, 171.35, 398.04],
  ["HO.PA", "Thales", "Stocks", 15, 273.26, 283.14],
  ["HON", "Honeywell", "Stocks", 20, 223.15, 216.86],
  ["IBIT", "iShares Bitcoin Trust", "ETFs", 500, 54.84, 46.19],
  ["IBM", "IBM", "Stocks", 20, 257.06, 225.71],
  ["INTC", "Intel", "Stocks", 200, 25.25, 113.01],
  ["IONQ", "IonQ", "Stocks", 125, 41.22, 52.52],
  ["JNJ", "Johnson & Johnson", "Stocks", 30, 173.98, 224.48],
  ["LLY", "Eli Lilly", "Stocks", 10, 703.19, 987.07],
  ["LMT", "Lockheed Martin", "Stocks", 15, 452.37, 514.17],
  ["MCD", "McDonald's", "Stocks", 10, 300.53, 284.04],
  ["META", "Meta Platforms", "Stocks", 15, 404, 612.88],
  ["NESN.SW", "Nestle", "Stocks", 50, 95.86, 100.89],
  ["NEE", "NextEra Energy", "Stocks", 45, 71.12, 95.39],
  ["NET", "Cloudflare", "Stocks", 50, 209.4, 248.58],
  ["NKE", "Nike", "Stocks", 100, 78.76, 43.85],
  ["NVDA", "NVIDIA", "Stocks", 150, 68.86, 207.83],
  ["NVO", "Novo Nordisk", "Stocks", 100, 48.74, 48.74],
  ["PANW", "Palo Alto Networks", "Stocks", 60, 183.2, 183.68],
  ["PG", "Procter & Gamble", "Stocks", 35, 154.81, 147.92],
  ["PLTR", "Palantir", "Stocks", 500, 24.46, 133.79],
  ["PYPL", "PayPal", "Stocks", 100, 69.06, 46.27],
  ["QCOM", "Qualcomm", "Stocks", 35, 149.47, 192.52],
  ["RHM.DE", "Rheinmetall", "Stocks", 5, 1993.57, 1693.85],
  ["RO.SW", "Roche", "Stocks", 10, 319.78, 424.55],
  ["RTX", "RTX", "Stocks", 40, 100.91, 176.68],
  ["SAP.DE", "SAP", "Stocks", 15, 288.32, 175.46],
  ["SHOP", "Shopify", "Stocks", 20, 125.27, 105.44],
  ["SONY", "Sony", "Stocks", 175, 24.52, 20.72],
  ["TSLA", "Tesla", "Stocks", 40, 232.71, 398.73],
  ["TSM", "Taiwan Semiconductor", "Stocks", 45, 242.62, 419.42],
  ["UL", "Unilever", "Stocks", 44.4, 67.62, 61.06],
  ["ZS", "Zscaler", "Stocks", 30, 252.75, 138.83],
  ["USD", "United States Dollars", "Cash", 42564.8, 1, 1],
].map(([symbol, name, assetClass, quantity, cost, price]) => ({
  id: crypto.randomUUID(),
  symbol,
  name,
  assetClass,
  quantity,
  cost,
  price,
  scenarioPrice: price,
  scenarioPercent: "",
}));

const defaultState = {
  holdings: seededHoldings,
  transactions: [],
  watchlist: [],
  currency: "USD",
  fxRate: 45.23,
  range: "ALL",
  performerMode: "absolute",
  moversMode: "absolute",
};

let state = loadState();
let chartHoverIndex = null;
let chartPoints = [];

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const el = {
  totalWorth: $("#totalWorth"),
  totalGainLine: $("#totalGainLine"),
  chartHoverMeta: $("#chartHoverMeta"),
  investedCapital: $("#investedCapital"),
  totalProfit: $("#totalProfit"),
  cashTotal: $("#cashTotal"),
  bestPerformer: $("#bestPerformer"),
  worstPerformer: $("#worstPerformer"),
  worthChart: $("#worthChart"),
  allocationChart: $("#allocationChart"),
  allocationList: $("#allocationList"),
  moversList: $("#moversList"),
  holdingSearch: $("#holdingSearch"),
  assetFilter: $("#assetFilter"),
  sortMode: $("#sortMode"),
  holdingsTable: $("#holdingsTable"),
  transactionList: $("#transactionList"),
  watchList: $("#watchList"),
  scenarioValue: $("#scenarioValue"),
  scenarioProfit: $("#scenarioProfit"),
  scenarioDelta: $("#scenarioDelta"),
  scenarioTable: $("#scenarioTable"),
  fxRate: $("#fxRate"),
};

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return structuredClone(defaultState);
  try {
    const parsed = JSON.parse(saved);
    return {
      ...structuredClone(defaultState),
      ...parsed,
      holdings: parsed.holdings?.map((item) => ({
        ...item,
        scenarioPrice: item.scenarioPrice ?? item.price,
        scenarioPercent: item.scenarioPercent ?? "",
      })),
    };
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function valueOf(item, price = item.price) {
  return Number(item.quantity) * Number(price);
}

function costOf(item) {
  return Number(item.quantity) * Number(item.cost);
}

function gainOf(item, price = item.price) {
  return valueOf(item, price) - costOf(item);
}

function gainPctOf(item, price = item.price) {
  const cost = costOf(item);
  return cost ? (gainOf(item, price) / cost) * 100 : 0;
}

function totals() {
  const value = state.holdings.reduce((sum, item) => sum + valueOf(item), 0);
  const cost = state.holdings.reduce((sum, item) => sum + costOf(item), 0);
  const profit = value - cost;
  const cash = state.holdings
    .filter((item) => item.assetClass === "Cash")
    .reduce((sum, item) => sum + valueOf(item), 0);
  const best = [...state.holdings]
    .filter((item) => item.assetClass !== "Cash")
    .sort((a, b) => gainPctOf(b) - gainPctOf(a))[0];
  return { value, cost, profit, profitPct: cost ? (profit / cost) * 100 : 0, cash, best };
}

function convert(value) {
  return state.currency === "TRY" ? value * Number(state.fxRate || 1) : value;
}

function money(value, digits = 2) {
  return new Intl.NumberFormat(state.currency === "TRY" ? "tr-TR" : "en-US", {
    style: "currency",
    currency: state.currency,
    maximumFractionDigits: digits,
  }).format(convert(value || 0));
}

function rawMoney(value, digits = 2) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: digits,
  }).format(value || 0);
}

function pct(value) {
  return `${(value || 0).toFixed(2)}%`;
}

function signedPct(value) {
  const numeric = value || 0;
  const sign = numeric > 0 ? "+" : "";
  return `${sign}${numeric.toFixed(2)}%`;
}

function signedMoney(value, digits = 2) {
  const sign = value > 0 ? "+" : "";
  return `${sign}${money(value, digits)}`;
}

function signedMoneyForItem(item) {
  const sign = gainOf(item) > 0 ? "+" : "";
  return `${sign}${money(gainOf(item))}`;
}

function parseFlexibleNumber(value) {
  const normalized = String(value).trim().replace("%", "").replace(",", ".");
  if (!normalized) return 0;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

function num(value) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 6 }).format(value || 0);
}

function scenarioNumber(value) {
  return Number(value || 0).toFixed(2);
}

function rankingValue(item, mode, direction = "best") {
  const value = mode === "relative" ? gainPctOf(item) : gainOf(item);
  return direction === "best" ? value : -value;
}

function holdingsOnly() {
  return state.holdings.filter((item) => item.assetClass !== "Cash");
}

function performanceValueMarkup(item) {
  const gain = gainOf(item);
  const tone = gain >= 0 ? "positive" : "negative";
  return `
    <span class="performer-values ${tone}">
      <span class="performer-abs">${signedMoney(gain)}</span>
      <span class="metric-badge">${signedPct(gainPctOf(item))}</span>
    </span>
  `;
}

function renderMainPnl(profit, costBasis) {
  const profitPct = costBasis ? (profit / costBasis) * 100 : 0;
  el.totalGainLine.innerHTML = `
    <span>${signedMoney(profit)}</span>
    <span class="pnl-badge">${signedPct(profitPct)}</span>
  `;
  el.totalGainLine.className = profit >= 0 ? "positive" : "negative";
}

function renderHero() {
  const t = totals();
  el.totalWorth.textContent = money(t.value, 0);
  renderMainPnl(t.profit, t.cost);
  el.chartHoverMeta.textContent = "";
  el.investedCapital.textContent = money(t.cost, 0);
  el.totalProfit.textContent = signedMoney(t.profit);
  el.totalProfit.className = t.profit >= 0 ? "positive" : "negative";
  el.cashTotal.textContent = money(t.cash);
  renderPerformerMetric();
  drawWorthChart();
}

function classTotals() {
  const total = totals().value;
  return Object.keys(COLORS).map((assetClass) => {
    const value = state.holdings
      .filter((item) => item.assetClass === assetClass)
      .reduce((sum, item) => sum + valueOf(item), 0);
    return {
      assetClass,
      value,
      pct: total ? (value / total) * 100 : 0,
      color: COLORS[assetClass],
    };
  });
}

function renderPerformerMetric() {
  const mode = state.performerMode;
  const holdings = holdingsOnly();
  const best = [...holdings].sort((a, b) => rankingValue(b, mode, "best") - rankingValue(a, mode, "best"))[0];
  const worst = [...holdings].sort((a, b) => rankingValue(b, mode, "worst") - rankingValue(a, mode, "worst"))[0];
  el.bestPerformer.innerHTML = best
    ? `<span class="performer-symbol">${best.symbol}</span>${performanceValueMarkup(best)}`
    : "-";
  el.worstPerformer.innerHTML = worst
    ? `<span class="performer-symbol">${worst.symbol}</span>${performanceValueMarkup(worst)}`
    : "-";
}

function renderOverview() {
  const rows = classTotals().filter((item) => item.value > 0);
  el.allocationList.innerHTML = rows
    .map(
      (item) => `
        <div class="allocation-row">
          <span class="dot" style="background:${item.color}"></span>
          <div>
            <strong>${item.assetClass}</strong>
            <div class="subtle">${money(item.value)}</div>
          </div>
          <strong>${pct(item.pct)}</strong>
        </div>
      `,
    )
    .join("");
  drawDonut(el.allocationChart, rows);

  const mode = state.moversMode;
  const holdings = holdingsOnly();
  const gainers = [...holdings]
    .sort((a, b) => rankingValue(b, mode, "best") - rankingValue(a, mode, "best"))
    .slice(0, 3);
  const losers = [...holdings]
    .sort((a, b) => rankingValue(b, mode, "worst") - rankingValue(a, mode, "worst"))
    .slice(0, 3);
  const movers = [...gainers, ...losers];
  el.moversList.innerHTML = movers
    .map((item) => {
      const gain = gainOf(item);
      const isPositive = gain >= 0;
      return `
        <div class="mover-row">
          <span class="mover-icon">${isPositive ? "🔥" : "❄️"}</span>
          <div>
            <strong>${item.symbol}</strong>
            <div class="subtle">${item.name}</div>
          </div>
          <div class="mover-values ${isPositive ? "positive" : "negative"}">
            <strong>${signedMoney(gain)}</strong>
            <span>${signedPct(gainPctOf(item))}</span>
          </div>
        </div>
      `;
    })
    .join("");
}

function sortedHoldings() {
  const query = el.holdingSearch.value.trim().toLowerCase();
  const filter = el.assetFilter.value;
  const mode = el.sortMode.value;
  const items = state.holdings
    .filter((item) => item.assetClass !== "Cash")
    .filter((item) => filter === "all" || item.assetClass === filter)
    .filter((item) => `${item.symbol} ${item.name}`.toLowerCase().includes(query));

  const sorters = {
    alphabetical: (a, b) => a.symbol.localeCompare(b.symbol),
    highestHoldings: (a, b) => valueOf(b) - valueOf(a),
    lowestHoldings: (a, b) => valueOf(a) - valueOf(b),
    highestPrice: (a, b) => b.price - a.price,
    lowestPrice: (a, b) => a.price - b.price,
    biggestAbsoluteGainers: (a, b) => gainOf(b) - gainOf(a),
    biggestAbsoluteLosers: (a, b) => gainOf(a) - gainOf(b),
    biggestRelativeGainers: (a, b) => gainPctOf(b) - gainPctOf(a),
    biggestRelativeLosers: (a, b) => gainPctOf(a) - gainPctOf(b),
  };

  return items.sort(sorters[mode]);
}

function renderHoldings() {
  const totalValue = totals().value;
  el.holdingsTable.innerHTML = sortedHoldings()
    .map((item) => {
      const gain = gainOf(item);
      const gainPct = gainPctOf(item);
      const currentValue = valueOf(item);
      const currentWeight = totalValue ? (currentValue / totalValue) * 100 : 0;
      return `
        <tr>
          <td>
            <div class="stock-cell">
              <div class="asset-title-line">
                <strong>${item.symbol}</strong>
                <span class="pill">${item.assetClass}</span>
              </div>
              <span>${item.name}</span>
            </div>
          </td>
          <td class="quantity-cell">${num(item.quantity)}</td>
          <td>${money(item.cost)}</td>
          <td>${money(costOf(item))}</td>
          <td>${money(item.price)}</td>
          <td>${money(currentValue)} <span class="value-weight">(${pct(currentWeight)})</span></td>
          <td class="gain-cell ${gain >= 0 ? "positive" : "negative"}">${signedMoney(gain)} <span>${signedPct(gainPct)}</span></td>
          <td>
            <div class="row-actions">
              <button class="mini-button" data-action="edit" data-id="${item.id}" type="button">Edit</button>
              <button class="mini-button" data-action="delete" data-id="${item.id}" type="button">Delete</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

function renderTransactions() {
  if (!state.transactions.length) {
    el.transactionList.innerHTML = `<div class="empty-state">No transactions yet.</div>`;
    return;
  }

  el.transactionList.innerHTML = [...state.transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(
      (item) => `
        <div class="activity-item">
          <strong>${item.type} · ${item.symbol} · ${rawMoney(Number(item.amount))}</strong>
          <span class="subtle">${item.date}${item.note ? ` · ${item.note}` : ""}</span>
        </div>
      `,
    )
    .join("");
}

function renderWatchlist() {
  if (!state.watchlist.length) {
    el.watchList.innerHTML = `<div class="empty-state">No watchlist items yet.</div>`;
    return;
  }

  el.watchList.innerHTML = state.watchlist
    .map(
      (item) => `
        <div class="watch-card">
          <span class="pill">${item.assetClass}</span>
          <strong>${item.symbol}</strong>
          <span class="subtle">${item.name}</span>
          <strong>${item.alert ? `Alert: ${rawMoney(Number(item.alert))}` : "No alert"}</strong>
        </div>
      `,
    )
    .join("");
}

function renderScenario() {
  renderScenarioSummary();
  el.scenarioTable.innerHTML = state.holdings
    .filter((item) => item.assetClass !== "Cash")
    .sort((a, b) => a.symbol.localeCompare(b.symbol))
    .map((item) => {
      const gain = gainOf(item, item.scenarioPrice);
      return `
        <tr>
          <td>
            <div class="stock-cell">
              <strong>${item.symbol}</strong>
              <span>${item.name}</span>
            </div>
          </td>
          <td class="quantity-cell">${num(item.quantity)}</td>
          <td>${money(item.cost)}</td>
          <td>${money(item.price)}</td>
          <td>
            <input class="scenario-percent" data-id="${item.id}" inputmode="decimal" type="text" value="${item.scenarioPercent}" placeholder="+/- %" />
          </td>
          <td>
            <input class="scenario-price" data-id="${item.id}" inputmode="decimal" type="text" value="${item.scenarioPrice}" />
          </td>
          <td class="scenario-value-cell">${money(valueOf(item, item.scenarioPrice))}</td>
          <td class="scenario-gain-cell gain-cell ${gain >= 0 ? "positive" : "negative"}">${signedMoney(gain)} · ${signedPct(gainPctOf(item, item.scenarioPrice))}</td>
        </tr>
      `;
    })
    .join("");
}

function renderScenarioSummary() {
  const scenarioValue = state.holdings.reduce((sum, item) => sum + valueOf(item, item.scenarioPrice), 0);
  const scenarioCost = state.holdings.reduce((sum, item) => sum + costOf(item), 0);
  const currentValue = totals().value;
  const scenarioProfit = scenarioValue - scenarioCost;
  const delta = scenarioValue - currentValue;

  el.scenarioValue.textContent = money(scenarioValue);
  el.scenarioProfit.textContent = signedMoney(scenarioProfit);
  el.scenarioProfit.className = scenarioProfit >= 0 ? "positive" : "negative";
  el.scenarioDelta.textContent = signedMoney(delta);
  el.scenarioDelta.className = delta >= 0 ? "positive" : "negative";
}

function renderScenarioRow(row, item, sourceInput) {
  const gain = gainOf(item, item.scenarioPrice);
  const priceInput = row.querySelector(".scenario-price");
  const percentInput = row.querySelector(".scenario-percent");
  if (sourceInput !== priceInput) priceInput.value = item.scenarioPrice;
  if (sourceInput !== percentInput) percentInput.value = item.scenarioPercent;
  row.querySelector(".scenario-value-cell").textContent = money(valueOf(item, item.scenarioPrice));
  const gainCell = row.querySelector(".scenario-gain-cell");
  gainCell.textContent = `${signedMoney(gain)} · ${signedPct(gainPctOf(item, item.scenarioPrice))}`;
  gainCell.className = `scenario-gain-cell gain-cell ${gain >= 0 ? "positive" : "negative"}`;
}

function chartMultiplier(index, count, range) {
  const t = index / (count - 1);
  const wave = Math.sin(t * Math.PI * 6) * 0.012 + Math.sin(t * Math.PI * 17) * 0.004;
  const jump = t > 0.08 ? 0.18 : 0;
  const lateJump = t > 0.78 ? 0.12 : 0;
  const dip = Math.exp(-((t - 0.72) ** 2) / 0.012) * 0.09;

  const shapes = {
    "1H": 0.992 + t * 0.012 + Math.sin(t * Math.PI * 3) * 0.003,
    "1W": 0.965 + t * 0.035 - Math.exp(-((t - 0.72) ** 2) / 0.02) * 0.012,
    "1M": 0.91 + t * 0.09 + wave,
    YTD: 1.035 - t * 0.07 + wave - Math.exp(-((t - 0.66) ** 2) / 0.014) * 0.045,
    "1Y": 0.62 + jump + t * 0.2 + wave * 1.3,
    ALL: 0.52 + jump + lateJump + t * 0.18 + wave * 1.6 - dip,
  };

  return shapes[range] ?? shapes.ALL;
}

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function addMinutes(date, minutes) {
  const next = new Date(date);
  next.setMinutes(next.getMinutes() + minutes);
  return next;
}

function daysBetween(start, end) {
  return Math.max(1, Math.floor((end - start) / 86400000) + 1);
}

function chartDatesForRange(range) {
  const now = new Date();
  if (range === "1H") {
    const start = addMinutes(now, -60);
    return Array.from({ length: 24 }, (_, index) => addMinutes(start, (60 / 23) * index));
  }
  if (range === "1W") {
    return Array.from({ length: 7 }, (_, index) => addDays(now, index - 6));
  }
  if (range === "1M") {
    const daysInCurrentMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    return Array.from({ length: daysInCurrentMonth }, (_, index) =>
      addDays(now, index - daysInCurrentMonth + 1),
    );
  }
  if (range === "YTD") {
    const start = new Date(now.getFullYear(), 0, 1, 12);
    return Array.from({ length: daysBetween(start, now) }, (_, index) => addDays(start, index));
  }
  if (range === "1Y") {
    return Array.from({ length: 365 }, (_, index) => addDays(now, index - 364));
  }
  return Array.from({ length: daysBetween(PORTFOLIO_START_DATE, now) }, (_, index) =>
    addDays(PORTFOLIO_START_DATE, index),
  );
}

function chartLabel(date, range) {
  const options =
    range === "1H"
      ? { hour: "numeric", minute: "2-digit" }
      : { month: "short", day: "numeric", year: "numeric" };
  return new Intl.DateTimeFormat("en-US", options).format(date);
}

function makeChartSeries() {
  const base = totals().value;
  const dates = chartDatesForRange(state.range);
  const count = dates.length;
  return dates.map((date, index) => {
    const multiplier = chartMultiplier(index, count, state.range);
    return {
      label: chartLabel(date, state.range),
      valueUsd: base * multiplier,
    };
  });
}

function drawWorthChart() {
  const canvas = el.worthChart;
  const ctx = canvas.getContext("2d");
  const width = canvas.clientWidth;
  const height = canvas.clientHeight || Number(canvas.getAttribute("height"));
  const ratio = window.devicePixelRatio || 1;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.scale(ratio, ratio);

  const series = makeChartSeries();
  const values = series.map((point) => convert(point.valueUsd));
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const range = maxValue - minValue || 1;
  const min = minValue - range * 0.08;
  const max = maxValue + range * 0.08;
  const pad = 18;
  const labelPad = 88;
  const chartHeight = height - pad * 2;
  const chartWidth = width - pad * 2 - labelPad;
  const isUp = values.at(-1) >= values[0];
  const lineColor = isUp ? "#24c96b" : "#ff4f5e";

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#0b1013";
  ctx.fillRect(0, 0, width, height);

  const topY = pad + 12;
  const bottomY = height - pad - 12;
  ctx.strokeStyle = "rgba(242, 246, 243, 0.55)";
  ctx.lineWidth = 2;
  ctx.setLineDash([2, 8]);
  [topY, bottomY].forEach((y) => {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  ctx.fillStyle = "rgba(242, 246, 243, 0.66)";
  ctx.font = "800 16px Inter, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(money(maxValue / (state.currency === "TRY" ? state.fxRate : 1), 0), width - pad, topY - 8);
  ctx.fillText(money(minValue / (state.currency === "TRY" ? state.fxRate : 1), 0), width - pad, bottomY + 24);

  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, isUp ? "rgba(36, 201, 107, 0.36)" : "rgba(255, 79, 94, 0.32)");
  gradient.addColorStop(1, isUp ? "rgba(36, 201, 107, 0)" : "rgba(255, 79, 94, 0)");

  ctx.beginPath();
  chartPoints = series.map((point, index) => {
    const x = pad + (index / (series.length - 1)) * chartWidth;
    const y = pad + (1 - (convert(point.valueUsd) - min) / (max - min || 1)) * chartHeight;
    return { ...point, x, y, displayValue: convert(point.valueUsd) };
  });
  chartPoints.forEach((point, index) => {
    const { x, y } = point;
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.lineTo(pad + chartWidth, height - pad);
  ctx.lineTo(pad, height - pad);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();

  ctx.beginPath();
  chartPoints.forEach((point, index) => {
    const { x, y } = point;
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 3;
  ctx.stroke();

  if (chartHoverIndex !== null && chartPoints[chartHoverIndex]) {
    const point = chartPoints[chartHoverIndex];
    ctx.strokeStyle = "rgba(242, 246, 243, 0.55)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(point.x, pad);
    ctx.lineTo(point.x, height - pad);
    ctx.stroke();
    ctx.fillStyle = lineColor;
    ctx.beginPath();
    ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f2f6f3";
    ctx.font = "850 15px Inter, sans-serif";
    ctx.textAlign = point.x > width - 180 ? "right" : "left";
    const labelX = point.x > width - 180 ? point.x - 10 : point.x + 10;
    ctx.fillText(money(point.valueUsd, 0), labelX, Math.max(24, point.y - 14));
  }
}

function drawDonut(canvas, segments) {
  const ctx = canvas.getContext("2d");
  const size = canvas.width;
  const center = size / 2;
  const outerRadius = center - 18;
  const innerRadius = center - 76;
  const total = segments.reduce((sum, item) => sum + item.value, 0);
  ctx.clearRect(0, 0, size, size);
  if (!total) return;
  let start = -Math.PI / 2;
  const gap = 0.035;

  function segmentPath(from, to, inner, outer) {
    ctx.beginPath();
    ctx.arc(center, center, outer, from, to);
    ctx.arc(center, center, inner, to, from, true);
    ctx.closePath();
  }

  segments.forEach((segment) => {
    const angle = (segment.value / total) * Math.PI * 2;
    const segmentGap = angle > gap * 2 ? gap : angle * 0.18;
    const from = start + segmentGap;
    const to = start + angle - segmentGap;
    segmentPath(from - 0.004, to + 0.004, innerRadius - 2, outerRadius + 2);
    ctx.fillStyle = "#050607";
    ctx.fill();
    segmentPath(from, to, innerRadius, outerRadius);
    ctx.fillStyle = segment.color;
    ctx.fill();
    start += angle;
  });
}

function render() {
  saveState();
  renderHero();
  renderOverview();
  renderHoldings();
  renderTransactions();
  renderWatchlist();
  renderScenario();
}

function openHoldingForm(item) {
  $("#holdingDialogTitle").textContent = item ? "Edit Holding" : "Add Holding";
  $("#holdingId").value = item?.id || "";
  $("#symbolInput").value = item?.symbol || "";
  $("#nameInput").value = item?.name || "";
  $("#classInput").value = item?.assetClass || "Stocks";
  $("#quantityInput").value = item?.quantity || "";
  $("#costInput").value = item?.cost || "";
  $("#priceInput").value = item?.price || "";
  $("#holdingDialog").showModal();
}

function saveHolding() {
  const id = $("#holdingId").value || crypto.randomUUID();
  const next = {
    id,
    symbol: $("#symbolInput").value.trim().toUpperCase(),
    name: $("#nameInput").value.trim(),
    assetClass: $("#classInput").value,
    quantity: Number($("#quantityInput").value),
    cost: Number($("#costInput").value),
    price: Number($("#priceInput").value),
    scenarioPrice: Number($("#priceInput").value),
    scenarioPercent: "",
  };
  const index = state.holdings.findIndex((item) => item.id === id);
  if (index >= 0) {
    next.scenarioPrice = state.holdings[index].scenarioPrice ?? next.price;
    state.holdings[index] = next;
  } else {
    state.holdings.push(next);
  }
}

$$(".segment").forEach((button) => {
  button.addEventListener("click", () => {
    state.currency = button.dataset.currency;
    chartHoverIndex = null;
    $$(".segment").forEach((item) => item.classList.toggle("active", item === button));
    render();
  });
});

$$(".range-tabs button").forEach((button) => {
  button.addEventListener("click", () => {
    state.range = button.dataset.range;
    chartHoverIndex = null;
    $$(".range-tabs button").forEach((item) => item.classList.toggle("active", item === button));
    renderHero();
  });
});

$$(".tab").forEach((button) => {
  button.addEventListener("click", () => {
    chartHoverIndex = null;
    renderHero();
    $$(".tab").forEach((item) => item.classList.toggle("active", item === button));
    $$(".tab-panel").forEach((panel) => panel.classList.toggle("active", panel.id === button.dataset.tab));
  });
});

$("#openHoldingDialog").addEventListener("click", () => openHoldingForm());
$("#openTransactionDialog").addEventListener("click", () => {
  $("#transactionDateInput").valueAsDate = new Date();
  $("#transactionDialog").showModal();
});
$("#openWatchDialog").addEventListener("click", () => $("#watchDialog").showModal());

$$("[data-close-dialog]").forEach((button) => {
  button.addEventListener("click", () => {
    $(`#${button.dataset.closeDialog}`).close();
  });
});

$("#holdingForm").addEventListener("submit", (event) => {
  event.preventDefault();
  saveHolding();
  $("#holdingDialog").close();
  render();
});

$("#transactionForm").addEventListener("submit", (event) => {
  event.preventDefault();
  state.transactions.push({
    id: crypto.randomUUID(),
    type: $("#transactionTypeInput").value,
    symbol: $("#transactionSymbolInput").value.trim().toUpperCase(),
    date: $("#transactionDateInput").value,
    amount: Number($("#transactionAmountInput").value),
    note: $("#transactionNoteInput").value.trim(),
  });
  $("#transactionDialog").close();
  event.currentTarget.reset();
  render();
});

$("#watchForm").addEventListener("submit", (event) => {
  event.preventDefault();
  state.watchlist.push({
    id: crypto.randomUUID(),
    symbol: $("#watchSymbolInput").value.trim().toUpperCase(),
    name: $("#watchNameInput").value.trim(),
    assetClass: $("#watchClassInput").value,
    alert: Number($("#watchAlertInput").value) || 0,
  });
  $("#watchDialog").close();
  event.currentTarget.reset();
  render();
});

el.holdingsTable.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const item = state.holdings.find((holding) => holding.id === button.dataset.id);
  if (button.dataset.action === "edit" && item) openHoldingForm(item);
  if (button.dataset.action === "delete") {
    state.holdings = state.holdings.filter((holding) => holding.id !== button.dataset.id);
    render();
  }
});

el.scenarioTable.addEventListener("input", (event) => {
  if (!event.target.matches(".scenario-price, .scenario-percent")) return;
  const item = state.holdings.find((holding) => holding.id === event.target.dataset.id);
  if (!item) return;
  const row = event.target.closest("tr");

  if (event.target.matches(".scenario-percent")) {
    const percentMove = parseFlexibleNumber(event.target.value);
    item.scenarioPercent = event.target.value.trim();
    item.scenarioPrice = scenarioNumber(Number(item.price) * (1 + percentMove / 100));
  } else {
    const nextPrice = parseFlexibleNumber(event.target.value);
    item.scenarioPrice = nextPrice;
    item.scenarioPercent = item.price ? (((nextPrice / item.price) - 1) * 100).toFixed(2) : "";
  }

  renderScenarioRow(row, item, event.target);
  renderScenarioSummary();
  saveState();
});

$("#resetScenario").addEventListener("click", () => {
  state.holdings = state.holdings.map((item) => ({
    ...item,
    scenarioPrice: item.price,
    scenarioPercent: "",
  }));
  render();
});

el.holdingSearch.addEventListener("input", renderHoldings);
el.assetFilter.addEventListener("change", renderHoldings);
el.sortMode.addEventListener("change", renderHoldings);
el.fxRate.addEventListener("input", () => {
  state.fxRate = Number(el.fxRate.value) || 1;
  render();
});
window.addEventListener("resize", renderHero);

el.worthChart.addEventListener("mousemove", (event) => {
  if (!chartPoints.length) return;
  const rect = el.worthChart.getBoundingClientRect();
  const x = event.clientX - rect.left;
  chartHoverIndex = chartPoints.reduce((closestIndex, point, index) => {
    const closestDistance = Math.abs(chartPoints[closestIndex].x - x);
    return Math.abs(point.x - x) < closestDistance ? index : closestIndex;
  }, 0);
  const point = chartPoints[chartHoverIndex];
  el.totalWorth.textContent = money(point.valueUsd, 0);
  renderMainPnl(point.valueUsd - totals().cost, totals().cost);
  el.chartHoverMeta.textContent = point.label;
  drawWorthChart();
});

el.worthChart.addEventListener("mouseleave", () => {
  chartHoverIndex = null;
  renderHero();
});

function updateToggleLabels(selector, activeValue, dataName) {
  $$(selector).forEach((button) => {
    const isActive = button.dataset[dataName] === activeValue;
    button.classList.toggle("active", isActive);
    if (button.dataset[dataName] === "absolute") button.textContent = isActive ? "Absolute" : "Abs";
    if (button.dataset[dataName] === "relative") button.textContent = isActive ? "Relative" : "Rel";
  });
}

$$("[data-performer-mode]").forEach((button) => {
  button.addEventListener("click", () => {
    state.performerMode = button.dataset.performerMode;
    updateToggleLabels("[data-performer-mode]", state.performerMode, "performerMode");
    renderPerformerMetric();
    saveState();
  });
});

$$("[data-movers-mode]").forEach((button) => {
  button.addEventListener("click", () => {
    state.moversMode = button.dataset.moversMode;
    updateToggleLabels("[data-movers-mode]", state.moversMode, "moversMode");
    renderOverview();
    saveState();
  });
});

el.fxRate.value = state.fxRate;
$$(".segment").forEach((item) => item.classList.toggle("active", item.dataset.currency === state.currency));
$$(".range-tabs button").forEach((item) => item.classList.toggle("active", item.dataset.range === state.range));
updateToggleLabels("[data-performer-mode]", state.performerMode, "performerMode");
updateToggleLabels("[data-movers-mode]", state.moversMode, "moversMode");
render();
