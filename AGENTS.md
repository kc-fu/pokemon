# Pokémon 2D Arena — Agent 開發規範與專案指引

本專案為可公開遊玩的「寶0夢 2D 全世代大對決（Mega 進化競技場）」前端網頁遊戲，採用 Vite 6 + Tailwind CSS v4 + Tone.js，同時支援線上 GitHub Pages 與完全離線本機／電腦教室執行。

## 必讀檔案
- 開始新任務或續作前，請先閱讀 [PROGRESS.md](./PROGRESS.md) 了解目前進度、已完成功能、已知狀態與待辦清單。
- 完成顯著功能或修復後，請同步更新 [PROGRESS.md](./PROGRESS.md)。

## 專案目錄結構
- `index.html`：四大畫面 DOM（主畫面「寶0夢全世代大對決」、圖鑑選角、2D 戰場、勝負結算）與全螢幕 Mega 動畫浮層
- `開始遊戲.bat` / `start-game.command` / `scripts/`：零環境一鍵離線本機與區網伺服器啟動腳本（`serve-local.mjs` ＋ Windows 內建 PowerShell 5.1 `.NET TcpListener` 備援 `serve-local.ps1`）
- `src/main.js`：應用程式啟動與模組接線
- `src/styles/main.css`：Tailwind v4、三端自適應樣式（`desktop` / `tablet` / `mobile-portrait` / `mobile-landscape`）、虛擬搖桿與 Mega 動畫樣式
- `src/data/`：`types.js`、`abilities.js`、`items.js`、`dexTypes.js`（全國 `#0001–#1025` 官方標準屬性表）、`punNames.js`（全 1,025 隻諧音梗繁中命名）、`eyeBars.js`（全 1,154 張立繪二輪視覺校準純黑眼部細條座標表）、`forms.js`（Gen 1 至《寶可夢傳說 Z-A》全 87 隻／97 種 Mega 與 32 種特殊型態）、`pokedex.js`（離線即載入全 1,025 隻＋PokéAPI 線上增強）、`moves.js`
- `src/audio/`：`sfx.js`（Tone.js 程式合成音效引擎，含 Mega 與隱藏神獸降臨多階段過場音效，`maxPolyphony = 48`）、`bgm.js`（6 首情景獨立多軌合成 BGM：主畫面／選角／戰鬥／Mega 決戰／勝利／戰敗）
- `src/engine/`：`state.js`、`geometry.js`、`fighter.js`、`ai.js`（純本地零 Token AI）、`skills.js`、`megaCutscene.js`、`godDescentCutscene.js`（動態掛載之神\*阿爾宙斯全螢幕天界撕裂與創世光柱降臨動畫）、`renderer.js`（含《阿爾宙斯》風格 18 屬性 3D 雕刻石板雙層環繞渲染）、`battle.js`
- `src/ui/`：`screens.js`、`controls.js`
- `src/utils/`：`eyeMosaic.js`（純黑細條眼部遮罩渲染與 LRU 快取）、`uiHelpers.js`（優先偵測 `./sprites/manifest.json` 離線立繪包，否則降級 PokéAPI CDN）、`storage.js`
- `_inbox/code_artifact.html`：原始單檔初版參考（已列入 `.gitignore`，勿刪除、勿推送）

## 核心規則（不可違反）
1. **零 AI Token 消耗**：所有敵方 AI 與難度邏輯必須為純前端本地運算（`src/engine/ai.js`），禁止在遊戲流程中呼叫任何 LLM / AI API。
2. **Mega 進化規則與動畫**：
   - 一場對局中，**玩家與敵方每方皆限用 1 次 Mega 進化**（`battle.playerMegaUsed` / `battle.enemyMegaUsed`）。
   - 玩家與敵方觸發 Mega 進化皆須播放**同等完整規格**的全螢幕動畫（`src/engine/megaCutscene.js`），播放期間透過 `battle.cinematicLock` 完整凍結模擬迴圈與所有操作輸入。
3. **前搖範圍與判定一致**：
   - 折線前搖使用 `points`（`[x, y]` 陣列）與 `width`，扇形前搖使用 `spread`。
   - 施法者自身為起點／中心的招式（`melee`、`dash`、`beam`、`cone`、`nova`、`chain`、`sweep` 及同類神獸特招）必須啟用 `followOwner: true`，確保前搖顯示與實際傷害判定隨寶可夢移動即時同步。
4. **三端版型相容**：修改 UI 時必須同時兼顧電腦（鍵盤 `WASD` + `IOKL` + `8/9/0` + `M` + `P/Esc`）、平板與手機（等比 `1000:520` 戰場 + 多點觸控虛擬搖桿 + `100dvh` / `safe-area`）。
5. **Windows 環境與批次檔編碼規範**：
   - 此工作區為 Windows PowerShell 5.1（執行原則擋 `npm.ps1`），請使用 `npm.cmd` / `npx.cmd`。
   - `開始遊戲.bat` 必須維持 **100% 純 ASCII＋CRLF**（搭配 `pushd "%~dp0"`）避免繁體中文 CP950 亂碼斷行；中文輸出集中於具 **UTF-8 BOM** 的 `scripts/serve-local.ps1`。
6. **隱藏彩蛋保密與離線優先**：
   - 隱藏「神\*阿爾宙斯」召喚方式**絕不可**出現在任何畫面 UI、提示文字、HTML 註解或 `README.md` 中。
   - 修改圖鑑或立繪載入邏輯時，必須維持 1,025 隻離線完整載入與 `./sprites/` 本機離線立繪優先降級鏈。

## 常用驗證指令
```powershell
npm.cmd run dev      # 本機開發伺服器（支援同區網手機/平板測試）
npm.cmd run build    # 建置正式版至 dist/
```
