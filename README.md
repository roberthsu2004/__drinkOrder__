# 🥤 辦公室飲料點單名冊 (Office Tea & Beverage Registry)

一個專為辦公室團隊打造的便利飲料點單與對帳管理系統。本專案前端採用 **React + Vite + Tailwind CSS (v4)** 進行建置，並整合 **Google Apps Script (GAS)** 連線，實現無縫的雲端雙向同步與資料持久化儲存。

## 🌟 主要功能特點

1. **茶飲規格定制**：
   - 支援全方位客製化甜度（無糖、微糖、半糖、少糖、正常糖）與溫度調整（去冰、微冰、少冰、正常冰、溫熱）。
   - 預設提供多款人氣精選經典茶飲、鮮奶系列及鮮果茶，並支援快速分類標籤切換與即時搜尋過濾。

2. **現場訂單管理**：
   - 使用者可以輕鬆登記、修改或移除自訂的點單項目。
   - 系統設有刪除確認的防錯點按機制，確保資料的準確性。

3. **實時對帳儀表板**：
   - 即時計算今日採購總杯數、合算金額、登記總人數。
   - 貼心推薦今日熱門冠軍飲品（👑 Top Drink），協助團購主快速統計。

4. **一鍵匯出與對帳**：
   - 支援 **Excel CSV 檔案下載**，內建 UTF-8 BOM，相容微軟 Excel 直接開啟不發失亂碼。
   - 支援 **一鍵複製彙整報表**，格式完美，可直接貼上至 Line 或 Slack 群組進行統計與收款。
   - 支援 **下載純文字店家簡報檔 (.txt)**，供店家直接點餐使用。

5. **離線暫存模擬模式**：
   - 當雲端後端 Apps Script API 無法連線（或遇到 CORS 限制）時，系統會自動切換為本機 LocalStorage 暫存模式，確保點單體驗不中斷。

---

## 🛠️ 開發與本機運行指引

### 準備工作
請確保您的本機已安裝 [Node.js](https://nodejs.org/) (建議版本 v18 以上)。

### 1. 安裝相依套件
在專案根目錄下執行：
```bash
npm install
```

### 2. 啟動開發伺服器
啟動 Vite 開發伺服器以在瀏覽器中進行即時預覽（預設埠號為 `3000`）：
```bash
npm run dev
```
啟動後，請在瀏覽器中打開 `http://localhost:3000`。

### 3. 生產環境打包與建置
建置經過優化與壓縮的前端靜態檔案（產出至 `dist/` 目錄）：
```bash
npm run build
```

### 4. 語法與 TypeScript 編譯檢查
執行 tsc 進行型別靜態檢查：
```bash
npm run lint
```

---

## 📂 專案結構簡介

```text
├── index.html          # 前端 HTML 入口文件
├── package.json        # 專案相依套件與腳本設定
├── tsconfig.json       # TypeScript 編譯器配置
├── vite.config.ts      # Vite 構建配置 (已整合 React 與 Tailwind CSS v4)
└── src/
    ├── main.tsx        # React 應用入口點
    ├── App.tsx         # 點單系統核心元件與 Apps Script API 對接邏輯
    └── index.css       # 全域樣式與 Tailwind CSS 引入及自訂主題 (Theme)
```
