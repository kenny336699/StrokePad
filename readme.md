# StrokePad 手寫板

## 📋 專案簡介

**StrokePad 手寫板** 是一款 Chrome 擴充功能，提供繁體中文手寫辨識輸入板。讓你可以在瀏覽器上直接用滑鼠或觸控筆手寫輸入，支援即時辨識與選字功能。

## ✨ 主要功能

- 📝 **手寫輸入**：在畫布上手寫中文字符
- 🔍 **即時辨識**：自動辨識手寫內容並顯示候選字
- 📋 **選字功能**：從多個候選字中選擇正確的字符
- 📋 **複製功能**：一鍵複製選中的字符到剪貼板
- 🎨 **清除功能**：清空畫布重新輸入

## 🗂️ 專案結構

```
handwrite/
├── manifest.json      # Chrome 擴充功能配置檔
├── popup.html         # 使用者介面
├── popup.js           # 邏輯與辨識 API 串接
├── style.css          # 樣式表
├── readme.md          # 說明文件
└── icon.png           # 擴充功能圖示（128x128 像素）
```

## 🔧 安裝方法

### 開發者模式安裝

1. 在 Chrome 瀏覽器中輸入：`chrome://extensions/`
2. 開啟右上角的 **開發者模式** 開關
3. 點擊 **載入未封裝的擴充功能**
4. 選擇本專案的資料夾
5. 擴充功能會出現在工具列中

## 📖 使用說明

1. 點擊 Chrome 工具列中的 StrokePad 圖示
2. 在出現的畫布上手寫文字
3. 自動辨識後，下方會顯示候選字
4. 點擊候選字進行選擇
5. 點擊 **複製選字** 按鈕複製到剪貼板
6. 點擊 **清除** 重新開始

## 🔑 關鍵技術

- **Chrome Extension API (Manifest V3)**：最新的 Chrome 擴充功能標準
- **HTML5 Canvas**：實現手寫畫布
- **Google API 整合**：用於手寫辨識

## ⚙️ 配置文件說明

### manifest.json

```json
{
  "manifest_version": 3,
  "name": "StrokePad 手寫板",
  "version": "1.0",
  "description": "繁體中文手寫辨識輸入板，支援即時辨識與選字",
  "permissions": ["activeTab", "clipboardWrite"],
  "host_permissions": [
    "https://www.google.com/*"
  ],
  "action": {
    "default_popup": "popup.html",
    "default_icon": "icon.png"
  }
}
```

## 📝 文件說明

- **popup.html**：擴充功能彈窗的 HTML 結構，包含畫布、候選字列表和控制按鈕
- **popup.js**：處理畫布繪製、手寫辨識、選字邏輯和 API 呼叫
- **style.css**：定義使用者介面的樣式

    <script src="popup.js"></script>
</body>
</html>
4. 關鍵邏輯 (popup.js)
開發重點在於如何將畫布座標轉化為 API 需要的數據結構：[[x1,x2...], [y1,y2...], [t1,t2...]]。

A. 繪圖與座標記錄
JavaScript
let ink = []; // 儲存所有筆劃
let currentStroke = [[], [], []]; // 當前筆劃 [x, y, t]
let isDrawing = false;

const canvas = document.getElementById('paintCanvas');
const ctx = canvas.getContext('2d');

// 初始化畫布樣式
canvas.width = 350;
canvas.height = 300;
ctx.lineWidth = 4;
ctx.lineCap = 'round';
ctx.strokeStyle = '#2c3e50';

canvas.onmousedown = (e) => {
    isDrawing = true;
    currentStroke = [[], [], []]; 
    addPoint(e.offsetX, e.offsetY);
};

canvas.onmousemove = (e) => {
    if (!isDrawing) return;
    addPoint(e.offsetX, e.offsetY);
    // 繪圖程式碼... (見前次對話)
};

window.onmouseup = () => {
    if (!isDrawing) return;
    isDrawing = false;
    ink.push(currentStroke); // 將完整的一劃存入
    recognize(); // 停筆即辨識
};

function addPoint(x, y) {
    currentStroke[0].push(x);
    currentStroke[1].push(y);
    currentStroke[2].push(Date.now());
}
B. 串接 Google 手寫 API
JavaScript
async function recognize() {
    const url = "https://www.google.com.tw/inputtools/request?ime=handwriting&app=autofill&maxresults=8&out=json";
    const requestBody = {
        options: "enable_pre_space",
        requests: [{
            writing_guide: { "writing_area_width": 350, "writing_area_height": 300 },
            ink: ink,
            language: "zh-TW"
        }]
    };

    const response = await fetch(url, {
        method: "POST",
        body: JSON.stringify(requestBody)
    });
    const data = await response.json();
    
    if (data[0] === "SUCCESS") {
        renderCandidates(data[1][0][1]);
    }
}

function renderCandidates(list) {
    const bar = document.getElementById('candidates');
    bar.innerHTML = '';
    list.forEach(word => {
        const btn = document.createElement('div');
        btn.className = 'word';
        btn.innerText = word;
        btn.onclick = () => {
            navigator.clipboard.writeText(word); // 點選直接複製
            clearAll();
        };
        bar.appendChild(btn);
    });
}
5. 樣式美化 (style.css)
為了符合現代開發工具的感覺，建議採用簡潔設計。

CSS
body { width: 370px; margin: 0; padding: 10px; background: #f8f9fa; }
.candidates-bar {
    height: 45px;
    background: white;
    margin-bottom: 10px;
    display: flex;
    overflow-x: auto;
    align-items: center;
    border-bottom: 2px solid #3498db;
}
.word {
    padding: 5px 15px;
    font-size: 20px;
    cursor: pointer;
    flex-shrink: 0;
}
.word:hover { background: #e1f5fe; }
canvas { background: #fff; border: 1px dashed #ccc; cursor: url('pen.png'), crosshair; }
.footer { display: flex; justify-content: space-between; margin-top: 10px; }
6. 開發與調試建議
延遲請求：為了節省 API 流量，你可以加上 setTimeout，等使用者停筆 500ms 後再發送請求，而不是每一劃都發送。

多語言支援：你可以增加一個切換按鈕，修改 language: "en" 即可支援英文辨識。

深色模式：身為開發者，考慮 prefers-color-scheme: dark 的 CSS 適配會讓產品更專業。