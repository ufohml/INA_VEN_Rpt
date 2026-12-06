window.IND_VEN_REPORTS = window.IND_VEN_REPORTS || {};

window.IND_VEN_REPORTS["2026-12-06"] = {
  date: "2026-12-06",
  updatedAt: "2026-12-06 12:20 (Asia/Shanghai)",
  dailyInsight:
    "印度與越南今日均展現強勁的製造業與資本投資動能，但貨幣政策路徑出現分化：印度央行（RBI）因應通膨突破 6% 上限而意外大幅升息 50 個基點至 6.00%，短期壓抑股市高檔追價並墊高企業融資成本；反觀越南通膨在 11 月明顯降溫（月減 1.41%），央行維持 4.50% 寬鬆偏穩基調，搭配前 11 月註冊 FDI 暴增 73% 與外貿破兆美元，持續吸引跨國製造鏈進駐。",
  macro: {
    india: {
      stance: "審慎緊縮（升息抗通膨）",
      metrics: [
        { label: "Q2 FY27 GDP", value: "7.9%", sub: "全年預測上調至 7.5%" },
        { label: "基準利率 Repo", value: "6.00%", sub: "12/4 意外升息 50 bps" },
        { label: "10月 CPI 通膨", value: "6.09%", sub: "突破央行 6% 上限" },
        { label: "外匯存底", value: "$6,994億", sub: "約支應 10 個月進口" }
      ],
      summary:
        "經濟成長超預期強勁（Q2 年增 7.9%），但食品與農業物價推升通膨突破警戒線，促使央行果斷加大緊縮力道；半導體本土商轉與外資長線投資仍支撐結構面。"
    },
    vietnam: {
      stance: "穩健擴張（外資與出口驅動）",
      metrics: [
        { label: "前9月 GDP", value: "9.01%", sub: "世銀上調全年至 7.4%" },
        { label: "再融資利率", value: "4.50%", sub: "11月 CPI 月減 1.41%" },
        { label: "11M 註冊 FDI", value: "$580億+", sub: "年增近 73% 創高" },
        { label: "11月製造業 PMI", value: "52.1", sub: "連續 17 個月擴張" }
      ],
      summary:
        "全年貿易總額跨越 1 兆美元里程碑，製造業 FDI 與工業生產（IIP +13%）雙雙走強，同時 11 月物價回落讓越南央行保有支持 15% 信貸成長的政策空間。"
    }
  },
  india: [
    {
      category: "貨幣政策",
      impactLevel: "高影響 · 緊縮",
      title: "印度央行意外大幅升息 50 個基點至 6.00%，延續審慎緊縮立場",
      keyMetric: "Repo Rate +50 bps → 6.00%",
      summary:
        "印度央行（RBI）貨幣政策委員會於 12 月 4 日決議將政策附買回利率上調 50 個基點至 6.00%，高於市場普遍預期的 25 個基點；同時 SDF 調升至 5.75%，MSF 與銀行利率調至 6.25%，維持「審慎緊縮（calibrated tightening）」政策基調。",
      impact:
        "商業銀行預計將逐步傳導升息壓力，推高企業營運貸款、房貸與車貸利率，短期恐壓抑利率敏感型內需消費與地產類股表現，但有助於穩固盧比匯率並抑制通膨預期擴散。",
      source: "RBI / Forbes India / The Hindu",
      publishedDate: "2026-12-04"
    },
    {
      category: "總體經濟",
      impactLevel: "高影響 · 利多",
      title: "Q2 實質 GDP 年增 7.9% 優於預期，RBI 上調 FY27 全年成長預測至 7.5%",
      keyMetric: "FY27 成長預測 7.1% → 7.5%",
      summary:
        "受惠於強勁的民間消費、固定資本投資以及製造與服務業反彈，印度 2027 財年第 2 季（7–9 月）實質 GDP 成長率達 7.9%。RBI 總裁隨即將 FY27 全年成長預測由 7.1% 上修至 7.5%，財政部亦表態升息不至於阻斷民間資本支出動能。",
      impact:
        "強勁的經濟底氣顯示印度企業獲利與基礎建設投資仍具韌性，為央行提供「先抗通膨、不怕失速」的升息空間，也強化跨國企業持續加碼印度內需市場的中長期信心。",
      source: "ORF / The Hindu / The Quint",
      publishedDate: "2026-12-05"
    },
    {
      category: "通膨物價",
      impactLevel: "高影響",
      title: "10 月 CPI 通膨攀升至 6.09% 突破央行容忍上限，財年通膨預估上修",
      keyMetric: "CPI 6.09%（央行上限 6.0%）",
      summary:
        "印度 10 月零售通膨率（CPI）升至 6.09%，為兩年來首度突破 RBI 設定的 6% 容忍上限。央行同步將本財年整體 CPI 通膨預測上調至 5.3%，指出聖嬰現象（El Niño）延長衝擊農業產出並帶動價格壓力外溢。",
      impact:
        "食品與農產品價格若持續高檔，將壓縮中低收入家庭的可支配所得，並影響快速消費品（FMCG）與鄉村零售需求；後續須密切觀察政府供給面干預措施與冬季作物收成進度。",
      source: "ICIS / Forbes India",
      publishedDate: "2026-12-05"
    },
    {
      category: "外資與製造",
      impactLevel: "結構性利多",
      title: "印度半導體製造 12 月邁入商轉關鍵期，ASML 與本土大廠加速擴產",
      keyMetric: "Semicon 2.0 規模 ₹1.275 兆",
      summary:
        "2026 年 12 月成為印度本土晶片生態系重要里程碑，Micron、CG Power（CG Semi）、Kaynes Technology 與 Tata Electronics 等廠區陸續朝商業化量產推進；在 Semicon 2.0 政策帶動下，微影設備巨頭 ASML 亦強化在地支援布局。",
      impact:
        "有助於降低印度對電子與晶片進口的長期依賴，帶動古吉拉特邦、阿薩姆邦與奧里薩邦的上下游封測、材料及設備供應鏈聚落成形，吸引更多科技製造 FDI 進駐。",
      source: "PIB / ANI News / Economic Times",
      publishedDate: "2026-12-05"
    },
    {
      category: "金融市場",
      impactLevel: "中高影響",
      title: "外資存底近 7,000 億美元護盤盧比，Sensex 與 Nifty 創高後因升息震盪",
      keyMetric: "外匯存底 $6,994 億美元",
      summary:
        "印度外匯存底維持在約 6,994 億美元高檔（相當於約 10 個月進口額），有效緩衝全球匯市波動。股市方面，近期受海外 AI 權值股修正影響，部分外資（FII/FPI）轉向配置印度股市推升指數走高，但 12 月初在 RBI 升息與油價波動下出現獲利了結回檔。",
      impact:
        "充沛外匯存底降低外資大幅撤離時的匯率失序風險；短線股匯市場將重新定價「高利率維持更久」的情境，資金預期偏向銀行利差受惠股與現金流穩健之防禦性標的。",
      source: "Economic Times / Trading Economics",
      publishedDate: "2026-12-06"
    }
  ],
  vietnam: [
    {
      category: "外資與製造",
      impactLevel: "高影響 · 利多",
      title: "前 11 月註冊 FDI 暴增 73% 突破 580 億美元，實際到位資金創五年新高",
      keyMetric: "註冊 FDI $580 億+（YoY +73%）",
      summary:
        "據越南國家統計局（NSO）最新數據，2026 年前 11 個月越南註冊外人直接投資（FDI）年增近 73%，一舉突破 580 億美元；實際到位資金達 268 億美元（年增 13.6%），創五年同期新高。其中加工製造業吸金 150.7 億美元（佔比約 47.8%），新加坡、南韓、盧森堡與中國居前。",
      impact:
        "顯示全球供應鏈「中國+1」與科技製造分散佈局仍高度青睞越南，強勁的實際到位資金將直接轉化為未來數季的廠房建設、設備進口與工業區用地需求。",
      source: "Vietnam NSO / Fibre2Fashion / SGGP",
      publishedDate: "2026-12-05"
    },
    {
      category: "貿易與基建",
      impactLevel: "高影響 · 利多",
      title: "商品進出口總額跨越 1 兆美元里程碑，公共投資執行年增逾 20%",
      keyMetric: "外貿總額 > $1 兆美元",
      summary:
        "受惠年底歐美節慶與工業補庫需求，越南今年商品進出口貿易總額歷史性突破 1 兆美元大關。同時政府加速推動基礎建設，前 11 個月公共投資實際執行金額突破 914 兆越南盾（年增逾 20%，達成年度計畫逾 77%）。",
      impact:
        "兆元外貿規模確立越南作為東協核心出口樞紐地位，惟製造業原物料進口需求強勁也使整體貿易順差受到一定擠壓；公共基建加速撥款則直接挹注鋼鐵、營建與物流運輸業動能。",
      source: "LuatVietnam / SGGP / The Investor",
      publishedDate: "2026-12-05"
    },
    {
      category: "製造與工業",
      impactLevel: "結構性利多",
      title: "11 月製造業 PMI 報 52.1 連 17 月擴張，前 11 月工業生產年增 13%",
      keyMetric: "PMI 52.1 ｜ IIP YoY +13%",
      summary:
        "S&P Global 最新公布的 11 月越南製造業 PMI 維持在 52.1 擴張區間，已連續 17 個月呈現營運改善；前 11 個月工業生產指數（IIP）更年增 13%，創 2019 年以來最快增速，尤以基本金屬、電子、電腦與光學產品呈雙位數跳升。",
      impact:
        "新訂單與企業信心持續回溫，預示年底至明年第 1 季出口與製造產能利用率維持高檔，電子零組件及金屬加工產業鏈訂單能見度顯著提升。",
      source: "VietnamNet / VnEconomy",
      publishedDate: "2026-12-04"
    },
    {
      category: "總體經濟",
      impactLevel: "高影響 · 利多",
      title: "前 9 月 GDP 強彈 9.01%，世界銀行與亞銀相繼上調全年經濟預測",
      keyMetric: "9M GDP 9.01%（WB 估 7.4%）",
      summary:
        "承接前 9 個月 GDP 高達 9.01% 的高速成長，國際金融機構近期紛紛上修越南 2026 年全年展望：世界銀行（World Bank）調升至 7.4%，亞洲開發銀行（ADB）預估近 7.8%；首都河內全年 GRDP 亦有望跨越 10% 大關。",
      impact:
        "高速成長大幅改善企業與消費者信心，帶動內需零售與服務業復甦，同時提升越南在東協區域經濟中的成長領先地位。",
      source: "VIR / VnExpress / LuatVietnam",
      publishedDate: "2026-12-05"
    },
    {
      category: "貨幣與通膨",
      impactLevel: "中高影響",
      title: "11 月 CPI 月減 1.41% 通膨降溫，越南央行維持 4.50% 利率穩匯市",
      keyMetric: "11月 CPI 月減 1.41%（年增 3.14%）",
      summary:
        "越南 11 月 CPI 較上月明顯回落 1.41%，年增率放緩至 3.14%，前 11 個月平均通膨率為 4.44%（核心通膨 4.19%），可控於 4.5% 年度目標之內。越南國家銀行（SBV）將再融資利率維持在 4.50%，並持續透過外匯調節穩住越南盾，引導全年信貸成長朝約 15% 推進。",
      impact:
        "物價壓力趨緩解除央行短期被迫升息的風險，穩定的低利率環境與充裕信貸配額有利於製造業擴產與銀行資產品質改善，搭配穆迪 Ba1 穩定評等展望支撐 VN-Index 權值股表現。",
      source: "Vietnam NSO / The Investor / SBSC",
      publishedDate: "2026-12-05"
    }
  ]
};
