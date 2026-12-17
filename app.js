(function () {
  "use strict";

  window.IND_VEN_REPORTS = window.IND_VEN_REPORTS || {};

  const state = {
    dates: Array.isArray(window.IND_VEN_DATES) ? window.IND_VEN_DATES.slice() : [],
    selectedDate: null,
    countryFilter: "all", // "all" | "india" | "vietnam" | "metals"
    categoryFilter: "全部",
    searchQuery: ""
  };

  const els = {
    dateSelect: document.getElementById("dateSelect"),
    updatedAtText: document.getElementById("updatedAtText"),
    dailyInsightText: document.getElementById("dailyInsightText"),
    macroGrid: document.getElementById("macroGrid"),
    categoryPills: document.getElementById("categoryPills"),
    searchInput: document.getElementById("searchInput"),
    newsFeedContainer: document.getElementById("newsFeedContainer"),
    countAll: document.getElementById("countAll"),
    countIndia: document.getElementById("countIndia"),
    countVietnam: document.getElementById("countVietnam"),
    countMetals: document.getElementById("countMetals"),
    copyBriefBtn: document.getElementById("copyBriefBtn"),
    copyBtnText: document.getElementById("copyBtnText"),
    printBtn: document.getElementById("printBtn"),
    archiveStatusText: document.getElementById("archiveStatusText")
  };

  function escapeHtml(str) {
    if (str == null) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDateLabel(dateStr) {
    const parts = dateStr.split("-");
    if (parts.length !== 3) return dateStr;
    const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    const weekdays = ["日", "一", "二", "三", "四", "五", "六"];
    const w = isNaN(d.getTime()) ? "" : `（週${weekdays[d.getDay()]}）`;
    return `${dateStr}${w}`;
  }

  function populateDateSelect() {
    els.dateSelect.innerHTML = "";
    if (!state.dates.length) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "尚無簡報資料";
      els.dateSelect.appendChild(opt);
      return;
    }
    state.dates.forEach((dateStr, idx) => {
      const opt = document.createElement("option");
      opt.value = dateStr;
      opt.textContent = idx === 0 ? `${formatDateLabel(dateStr)} · 最新` : formatDateLabel(dateStr);
      els.dateSelect.appendChild(opt);
    });
    state.selectedDate = state.dates[0];
    els.dateSelect.value = state.selectedDate;
    els.archiveStatusText.textContent = `已收錄 ${state.dates.length} 日歷史簡報`;
  }

  function loadDayReport(dateStr) {
    if (!dateStr) {
      els.newsFeedContainer.innerHTML = `<div class="empty-state">尚未建立任何每日新聞檔案。</div>`;
      return;
    }
    if (window.IND_VEN_REPORTS[dateStr]) {
      renderReport(window.IND_VEN_REPORTS[dateStr]);
      return;
    }

    els.newsFeedContainer.innerHTML = `<div class="loading-state">正在載入 ${escapeHtml(dateStr)} 簡報資料…</div>`;
    const script = document.createElement("script");
    script.src = `data/days/${encodeURIComponent(dateStr)}.js`;
    script.onload = function () {
      if (window.IND_VEN_REPORTS[dateStr]) {
        renderReport(window.IND_VEN_REPORTS[dateStr]);
      } else {
        els.newsFeedContainer.innerHTML = `<div class="empty-state">找不到 ${escapeHtml(dateStr)} 的簡報資料結構。</div>`;
      }
    };
    script.onerror = function () {
      els.newsFeedContainer.innerHTML = `<div class="empty-state">無法載入檔案 <code>data/days/${escapeHtml(dateStr)}.js</code>。</div>`;
    };
    document.body.appendChild(script);
  }

  function renderMacroCards(report) {
    const macro = report.macro || {};
    const countries = [
      { key: "india", flag: "🇮🇳", name: "印度經濟速覽", tag: "SOUTH ASIA ENGINE" },
      { key: "vietnam", flag: "🇻🇳", name: "越南經濟速覽", tag: "ASEAN MANUFACTURING HUB" }
    ];

    els.macroGrid.innerHTML = countries
      .map((c) => {
        const info = macro[c.key];
        if (!info) return "";
        const metricsHtml = (info.metrics || [])
          .map(
            (m) => `
          <div class="metric-box">
            <div class="metric-label" title="${escapeHtml(m.label)}">${escapeHtml(m.label)}</div>
            <div class="metric-value">${escapeHtml(m.value)}</div>
            ${m.sub ? `<div class="metric-sub">${escapeHtml(m.sub)}</div>` : ""}
          </div>`
          )
          .join("");

        return `
        <article class="macro-card ${c.key}">
          <div class="macro-header">
            <h2 class="macro-title"><span>${c.flag}</span><span>${escapeHtml(c.name)}</span></h2>
            <span class="macro-badge">${escapeHtml(info.stance || c.tag)}</span>
          </div>
          <div class="metrics-row">${metricsHtml}</div>
          <p class="macro-summary"><strong>總體定調：</strong>${escapeHtml(info.summary)}</p>
        </article>`;
      })
      .join("");
  }

  function getAllItems(report) {
    const india = (report.india || []).map((item, i) => ({
      ...item,
      country: "india",
      countryName: "印度",
      rank: i + 1
    }));
    const vietnam = (report.vietnam || []).map((item, i) => ({
      ...item,
      country: "vietnam",
      countryName: "越南",
      rank: i + 1
    }));
    const metals = (report.metals || []).map((item, i) => ({
      ...item,
      country: "metals",
      countryName: "黃金白銀",
      rank: i + 1
    }));
    return { india, vietnam, metals, all: [...india, ...vietnam, ...metals] };
  }

  function renderCategoryPills(allItems) {
    const cats = new Set(["全部"]);
    allItems.forEach((item) => {
      if (item.category) cats.add(item.category);
    });
    if (!cats.has(state.categoryFilter)) {
      state.categoryFilter = "全部";
    }
    els.categoryPills.innerHTML = Array.from(cats)
      .map(
        (cat) =>
          `<button class="cat-pill ${cat === state.categoryFilter ? "active" : ""}" data-category="${escapeHtml(cat)}" type="button">${escapeHtml(cat)}</button>`
      )
      .join("");
  }

  function matchesFilters(item) {
    if (state.categoryFilter !== "全部" && item.category !== state.categoryFilter) {
      return false;
    }
    const q = state.searchQuery.trim().toLowerCase();
    if (!q) return true;
    const haystack = [
      item.title,
      item.summary,
      item.impact,
      item.keyMetric,
      item.category,
      item.source
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  }

  function impactBadgeClass(level) {
    if (!level) return "impact-medium";
    if (level.includes("利多") || level.includes("擴張") || level.includes("正面")) {
      return "impact-positive";
    }
    if (level.includes("高") || level.includes("重大") || level.includes("緊縮")) {
      return "impact-high";
    }
    return "impact-medium";
  }

  function renderNewsCard(item) {
    const rankStr = String(item.rank).padStart(2, "0");
    const safeUrl = item.url && /^https?:\/\//i.test(item.url) ? item.url : "";
    const sourceHtml = safeUrl
      ? `<a class="source-link" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">來源：${escapeHtml(item.source || "新聞報導")} ↗</a>`
      : `<span>來源：${escapeHtml(item.source || "綜合財經報導")}</span>`;

    return `
    <article class="news-card ${item.country}">
      <div class="card-top">
        <div class="card-tags">
          <span class="rank-num">#${rankStr}</span>
          <span class="category-tag">${escapeHtml(item.category || "經濟要聞")}</span>
        </div>
        <span class="impact-badge ${impactBadgeClass(item.impactLevel)}">${escapeHtml(item.impactLevel || "重要關注")}</span>
      </div>
      <h3 class="card-title">${escapeHtml(item.title)}</h3>
      ${item.keyMetric ? `<div class="key-metric-pill">📊 ${escapeHtml(item.keyMetric)}</div>` : ""}
      <p class="card-summary">${escapeHtml(item.summary)}</p>
      <div class="impact-box">
        <div class="impact-box-title">💡 經濟與產業影響評估</div>
        <p>${escapeHtml(item.impact)}</p>
      </div>
      <div class="card-footer">
        ${sourceHtml}
        <span>${escapeHtml(item.publishedDate || state.selectedDate || "")}</span>
      </div>
    </article>`;
  }

  function renderFeed(report) {
    const { india, vietnam, metals } = getAllItems(report);
    const filteredIndia = india.filter(matchesFilters);
    const filteredVietnam = vietnam.filter(matchesFilters);
    const filteredMetals = metals.filter(matchesFilters);

    els.countIndia.textContent = String(filteredIndia.length);
    els.countVietnam.textContent = String(filteredVietnam.length);
    if (els.countMetals) els.countMetals.textContent = String(filteredMetals.length);
    els.countAll.textContent = String(filteredIndia.length + filteredVietnam.length + filteredMetals.length);

    if (state.countryFilter === "all") {
      if (!filteredIndia.length && !filteredVietnam.length && !filteredMetals.length) {
        els.newsFeedContainer.innerHTML = `<div class="empty-state">目前篩選條件下沒有符合的新聞，請嘗試清除搜尋字詞或切換分類。</div>`;
        return;
      }
      els.newsFeedContainer.innerHTML = `
        <div class="dual-columns">
          <section class="country-column" aria-label="印度五大經濟新聞">
            <div class="column-header india">
              <h2><span>🇮🇳</span><span>印度五大經濟要聞</span></h2>
              <span class="column-sub">顯示 ${filteredIndia.length} / ${india.length} 則</span>
            </div>
            ${
              filteredIndia.length
                ? filteredIndia.map(renderNewsCard).join("")
                : `<div class="empty-state">印度分類無符合條件之新聞</div>`
            }
          </section>
          <section class="country-column" aria-label="越南五大經濟新聞">
            <div class="column-header vietnam">
              <h2><span>🇻🇳</span><span>越南五大經濟要聞</span></h2>
              <span class="column-sub">顯示 ${filteredVietnam.length} / ${vietnam.length} 則</span>
            </div>
            ${
              filteredVietnam.length
                ? filteredVietnam.map(renderNewsCard).join("")
                : `<div class="empty-state">越南分類無符合條件之新聞</div>`
            }
          </section>
          <section class="country-column" aria-label="黃金白銀全球要聞">
            <div class="column-header metals">
              <h2><span>🥇</span><span>黃金白銀全球要聞</span></h2>
              <span class="column-sub">顯示 ${filteredMetals.length} / ${metals.length} 則</span>
            </div>
            ${
              filteredMetals.length
                ? filteredMetals.map(renderNewsCard).join("")
                : `<div class="empty-state">本日簡報未有黃金白銀新聞</div>`
            }
          </section>
        </div>`;
    } else {
      const list = state.countryFilter === "india" ? filteredIndia : state.countryFilter === "vietnam" ? filteredVietnam : filteredMetals;
      const label = state.countryFilter === "india" ? "🇮🇳 印度五大經濟要聞" : state.countryFilter === "vietnam" ? "🇻🇳 越南五大經濟要聞" : "🥇 黃金白銀全球要聞";
      els.newsFeedContainer.innerHTML = `
        <div class="single-column">
          <div class="column-header ${state.countryFilter}">
            <h2>${label}</h2>
            <span class="column-sub">共 ${list.length} 則</span>
          </div>
          ${
            list.length
              ? list.map(renderNewsCard).join("")
              : `<div class="empty-state">目前篩選條件下沒有符合的新聞。</div>`
          }
        </div>`;
    }
  }

  function renderReport(report) {
    els.updatedAtText.textContent = `更新時間：${report.updatedAt || report.date}`;
    els.dailyInsightText.textContent = report.dailyInsight || "";
    renderMacroCards(report);
    const { all } = getAllItems(report);
    renderCategoryPills(all);
    renderFeed(report);
  }

  function buildPlainBriefText(report) {
    const lines = [];
    lines.push(`【印越每日經貿簡報】${report.date}`);
    lines.push(`更新時間：${report.updatedAt || report.date}`);
    if (report.dailyInsight) {
      lines.push(`\n今日核心觀察：\n${report.dailyInsight}`);
    }
    lines.push("\n━━ 🇮🇳 印度五大經濟新聞 ━━");
    (report.india || []).forEach((item, idx) => {
      lines.push(`${idx + 1}. [${item.category}] ${item.title}（${item.keyMetric || ""}）`);
      lines.push(`   摘要：${item.summary}`);
      lines.push(`   影響：${item.impact}`);
    });
    lines.push("\n━━ 🇻🇳 越南五大經濟新聞 ━━");
    (report.vietnam || []).forEach((item, idx) => {
      lines.push(`${idx + 1}. [${item.category}] ${item.title}（${item.keyMetric || ""}）`);
      lines.push(`   摘要：${item.summary}`);
      lines.push(`   影響：${item.impact}`);
    });
    if ((report.metals || []).length) {
      lines.push("\n━━ 🥇 黃金白銀全球要聞 ━━");
      (report.metals || []).forEach((item, idx) => {
        lines.push(`${idx + 1}. [${item.category}] ${item.title}（${item.keyMetric || ""}）`);
        lines.push(`   摘要：${item.summary}`);
        lines.push(`   影響：${item.impact}`);
      });
    }
    return lines.join("\n");
  }

  function bindEvents() {
    els.dateSelect.addEventListener("change", function (e) {
      state.selectedDate = e.target.value;
      loadDayReport(state.selectedDate);
    });

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", function () {
        document.querySelectorAll(".tab-btn").forEach((b) => {
          b.classList.remove("active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-selected", "true");
        state.countryFilter = btn.dataset.country || "all";
        const report = window.IND_VEN_REPORTS[state.selectedDate];
        if (report) renderFeed(report);
      });
    });

    els.categoryPills.addEventListener("click", function (e) {
      const btn = e.target.closest(".cat-pill");
      if (!btn) return;
      state.categoryFilter = btn.dataset.category || "全部";
      const report = window.IND_VEN_REPORTS[state.selectedDate];
      if (report) {
        const { all } = getAllItems(report);
        renderCategoryPills(all);
        renderFeed(report);
      }
    });

    els.searchInput.addEventListener("input", function (e) {
      state.searchQuery = e.target.value || "";
      const report = window.IND_VEN_REPORTS[state.selectedDate];
      if (report) renderFeed(report);
    });

    els.copyBriefBtn.addEventListener("click", async function () {
      const report = window.IND_VEN_REPORTS[state.selectedDate];
      if (!report) return;
      const text = buildPlainBriefText(report);
      try {
        await navigator.clipboard.writeText(text);
        els.copyBtnText.textContent = "已複製！";
        setTimeout(() => {
          els.copyBtnText.textContent = "複製今日簡報";
        }, 2000);
      } catch (_err) {
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        els.copyBtnText.textContent = "已複製！";
        setTimeout(() => {
          els.copyBtnText.textContent = "複製今日簡報";
        }, 2000);
      }
    });

    els.printBtn.addEventListener("click", function () {
      window.print();
    });
  }

  function init() {
    populateDateSelect();
    bindEvents();
    loadDayReport(state.selectedDate);
  }

  init();
})();
