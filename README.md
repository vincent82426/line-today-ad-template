# LINE TODAY 上刊圖模板

用於 LINE TODAY「看看」沉浸式廣告的靜態圖片製作與卡片預覽。上傳主圖與廠商 Logo，調整裁切、廠商名稱、標題和內文，再下載素材。

## 專屬連結

開啟完整的專屬連結即可使用。直接開首頁會看到提示。分享時請保留網址尾端的 `#k=` 及其後所有字元，並限於信任的對象。任何取得完整連結的人都可以使用及轉傳，請勿把連結放在 GitHub、公開文件或網址縮短服務。

GitHub Pages 提供公開的入口、樣式、字型、示範素材和加密檔。編輯介面與執行程式封裝在 `editor.bin`。瀏覽器使用網址片段內的 256 位元隨機金鑰，在本機以 AES-GCM 驗證並解密。網址片段不會隨 HTTP 請求傳給網站，但可能保留在瀏覽紀錄、書籤或同步裝置中。網站不會把金鑰寫入 Cookie、localStorage 或 sessionStorage。

此機制限制新版線上編輯器的開啟方式。持有連結的人可以取得解密後的程式。更換連結無法收回已下載的副本、已開啟的分頁或先前已公開的歷史版本。若需依帳號撤銷權限，須使用具備身分驗證的伺服器。

## 圖片與版型

- 「正式素材類型」預設為「影音」。選擇「圖片」時，音量圖示會隱藏，CTA 會延伸到卡片右側的留白邊界。兩種預覽和下載都會套用所選版型。
- 上傳主圖後會依原比例置中填滿卡片，這個尺寸為 100%。可輸入 100–300% 或用拉桿放大。X、Y 位置以卡片像素計算，預設都為 0，正值分別向右、向下。數字欄、拉桿、預覽拖曳與手機雙指縮放會同步，並限制在主圖仍能覆蓋卡片的範圍。
- 「螢幕截圖」顯示卡片在指定 LINE TODAY 畫面中的樣子，可下載 869 × 1884 px 的 PNG。在「螢幕截圖設定」可更換上方時間與「分類」右邊的兩個名稱。兩個類別預設為空白，超出畫面右側的按鈕與文字會自然裁切。
- 「下載卡片示意圖」可輸出 798 × 1192 px 的 JPG 或 PNG。卡片文字使用 Adobe 思源黑體臺灣版。廠商名稱為 28 px Regular（400），標題為 43 px Semibold（600）、行距 61 px，內文為 32 px Regular（400），按鈕文字為 28 px Semibold（600）。文字大小與位置以指定截圖和 PSD 為準。
- 主標最後一行固定在內文上方，廣告標記與廠商資訊會隨主標行數移動。在「CTA 按鈕文字」可更換按鈕文案，預設為「瞭解詳情」。
- 安全範圍依 LINE 設計指南的 888 × 1152 px 中央範圍繪製，工具也會依官方上架資料表提醒文案字數。安全範圍線只在編輯器內顯示。
- 頁面中的所有圖片處理都在瀏覽器完成。示範用的是獨立的照片、圖示和文案，螢幕截圖底圖保留原參考圖的卡片外區域。

[LINE 官方進稿規格與設計指南](https://tw.linebiz.com/download/line-guaranteed-ads/)

## 維護與發布

使用 Node.js 20 以上版本，無需安裝套件。請將完整連結另存為儲存庫以外的 `../line-private/link.txt`，僅放網址一行，並妥善備份。遺失連結且無其他備份時，無法從加密檔還原編輯器。

1. 在專案根目錄執行 `node tools/editor.mjs unpack ../line-private`，還原 `editor.html`（頁面內容）和 `app.js`。還原時不會覆寫既有檔案。
2. 在私人目錄修改編輯器，執行 `node --check ../line-private/app.js` 與 `node tools/editor.mjs pack ../line-private`。這會以原連結和全新的隨機 IV 更新加密檔。入口、公開樣式和素材可直接在專案中修改。
3. 執行 `python3 -m http.server 3000 --bind 127.0.0.1`，以 `http://127.0.0.1:3000/` 測試未授權的提示。再將完整連結從 `#` 開始的部分附加到測試網址，確認可開啟及下載。請勿在私人目錄啟動伺服器。
4. 確認提交內容沒有完整連結或明文編輯器，推送至 `main`。GitHub Pages 從此分支根目錄發布。

若要更換連結，先將已還原的 `editor.html` 和 `app.js` 複製到儲存庫外另一個空目錄，再以 `node tools/editor.mjs new-link ../line-new` 指定該目錄。這會建立新的 `link.txt` 並重新加密。測試後只發布更新的 `editor.bin`，另行私下分享新連結。

[GitHub Pages 發布設定](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 示範素材

- 示範照片來自 [Unsplash](https://images.unsplash.com/photo-1472396961693-142e6e269027)，適用 [Unsplash License](https://unsplash.com/license)。
- Adobe [Source Han Sans](https://github.com/adobe-fonts/source-han-sans) 由網站載入，無須安裝。可變字型載入失敗時，會改用從同一字型製作的 Taiwan Card Sans（固定 400、600 字重）。若兩者都無法載入，預覽和下載會使用裝置的替代字型。兩套網站字型均採 SIL Open Font License，授權文件在 [assets/OFL-SourceHanSans.txt](assets/OFL-SourceHanSans.txt)。
- 時鐘的跨平台替代字型取自 [Inter](https://github.com/rsms/inter) 的數字子集，只在自訂時間時載入。授權文件在 [assets/OFL-Inter.txt](assets/OFL-Inter.txt)。
