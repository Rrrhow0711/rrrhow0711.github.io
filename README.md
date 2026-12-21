# Hao’s Room

[個人首頁](https://rrrhow0711.github.io/) · [機票比價](https://rrrhow0711.github.io/flights/) · [電腦比價](https://rrrhow0711.github.io/parts/) · [作品集](https://rrrhow0711.github.io/portfolio/) · [技術筆記](https://rrrhow0711.github.io/notes/)

這個儲存庫由 GitHub Pages 從 main 根目錄發佈，無需編譯。每個入口都有 index.html，支援直接開啟與重新整理。

- 首頁、作品集與技術筆記共用 room/ 的樣式、動畫與內容。三頁的 HTML 外框相同，修改外框時請同步更新。
- 兩個比價頁共用 prices.css。電腦價格讀取 /pc-parts-prices/data/prices.json，機票讀取原本的 Google 試算表及 /pc-parts-prices/flights/data/ 歷史資料。
- [pc-parts-prices](https://github.com/Rrrhow0711/pc-parts-prices) 需要持續發布才能提供資料並保留舊書籤。沿用原本的更新方式即可，無需另存價格到此儲存庫。
- Pixelify Sans 字型授權見 room/font-license.txt。

## Google 搜尋列

首頁最上方的搜尋列（`#gsearch`）是一般表單，按 Enter 後在新分頁開啟 Google 搜尋結果。樣式在 room/links.css。輸入時由 room/search.js 向 Google 取得建議字詞（suggestqueries.google.com，非正式公開介面），取不到時不影響搜尋。

## 首頁捷徑

桌機左右分列，直向裝置在房間下方顯示一列。所有連結都在新分頁開啟。圖示儲存在 room/brands/，瀏覽首頁不需要向捷徑網站發送請求。

- [Muse](https://muse.ai/images/landing/brand/muse-app-icon.svg) 採用 Meta 官網的 App 圖示。
- Twitch 和 YouTube 使用 [Simple Icons](https://simpleicons.org/) 的圖形並套用品牌配色。
- ChatGPT 和 Claude 使用 [Lobe Icons](https://github.com/lobehub/lobe-icons) 的 OpenAI 與 Claude 圖形，附有 [MIT 授權](room/brands/lobehub-license.txt)。商標屬於各自的權利人。
