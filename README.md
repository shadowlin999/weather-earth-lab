# 探索天氣的變化：互動地球實驗室

國小自然六上「單元一：探索天氣的變化」教學用互動網頁。

## 內容
- `index.html`：完整可執行的成品網頁（單一檔案，離線可用，「真實天氣」的官方連結需要網路；教學示例及自備的相容存檔可離線使用）
- `src/`：原始碼
  - `page.html`：版面與樣式
  - `data.js`：氣溫、二氧化碳等資料
  - 各單元 `.js`（`core.js`、`globe.js`、`water.js`…）
  - `vendor/three.min.js`：three.js r160（3D 地球用）

## 重建 index.html
改完 `src/` 內的檔案後，在倉庫根目錄執行：

```
python3 src/build.py
```

只需要 Python 3，不用另外安裝套件。產生的 `index.html` 要一起 commit，Vercel 才會部署新版本。

## 部署
本倉庫串接 Vercel，`main` 分支有變動時自動重新部署。

## 版本紀錄
見本倉庫的 commit 歷史。
