# 印越每日經貿簡報（India & Vietnam Daily Economic Brief）

本專案是一個純靜態、免架設伺服器的繁體中文財經簡報網頁，每日自動搜尋並彙整**印度**與**越南**對經濟具重大影響力的五大核心新聞與總體指標。

## 使用方式

直接雙擊開啟 [index.html](index.html) 即可在瀏覽器中瀏覽（支援 `file://` 本地直接開啟，不需啟動任何後端伺服器）。

## 檔案結構

- `index.html`：主網頁結構（繁體中文）
- `styles.css`：版面樣式與列印樣式
- `app.js`：資料載入、日期切換、國家／類別篩選、關鍵字搜尋與一鍵複製簡報功能
- `data/manifest.js`：歷史簡報日期索引陣列 `window.IND_VEN_DATES`（最新日期在最前面）
- `data/days/YYYY-MM-DD.js`：各日期的結構化簡報資料，註冊於 `window.IND_VEN_REPORTS["YYYY-MM-DD"]`

## 每日自動更新機制

已透過 Antigravity 內置定時自動化設定為 **每天早上 08:00（`Asia/Shanghai`）** 自動執行：
1. 搜尋當日印度與越南最重要之經濟、央行貨幣政策、通膨、GDP、FDI、製造業 PMI 與外貿新聞。
2. 篩選出印度 5 則、越南 5 則最具經濟影響力的新聞，以繁體中文撰寫摘要與經濟影響評估，並更新總體指標卡片。
3. 將當日檔案寫入 `data/days/YYYY-MM-DD.js`，並將 `"YYYY-MM-DD"` 插入 `data/manifest.js` 最前方（若當日已存在則更新內容、不重複插入索引）。
