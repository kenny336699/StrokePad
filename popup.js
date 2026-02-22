let ink = [];
let currentStroke = [[], [], []];
let isDrawing = false;
let recognizeTimer = null;
let selectedWord = '';

const canvas = document.getElementById('paintCanvas');
const ctx = canvas.getContext('2d');

canvas.width = 350;
canvas.height = 300;
ctx.lineWidth = 4;
ctx.lineCap = 'round';
ctx.lineJoin = 'round';
ctx.strokeStyle = '#2c3e50';

canvas.onmousedown = (e) => {
    isDrawing = true;
    currentStroke = [[], [], []];
    ctx.beginPath();
    ctx.moveTo(e.offsetX, e.offsetY);
    addPoint(e.offsetX, e.offsetY);
};

canvas.onmousemove = (e) => {
    if (!isDrawing) return;
    addPoint(e.offsetX, e.offsetY);
    ctx.lineTo(e.offsetX, e.offsetY);
    ctx.stroke();
};

window.onmouseup = () => {
    if (!isDrawing) return;
    isDrawing = false;
    ink.push(currentStroke);
    clearTimeout(recognizeTimer);
    recognizeTimer = setTimeout(recognize, 500);
};

function addPoint(x, y) {
    currentStroke[0].push(x);
    currentStroke[1].push(y);
    currentStroke[2].push(Date.now());
}

async function recognize() {
    if (ink.length === 0) return;
    const url = "https://www.google.com/inputtools/request?ime=handwriting&app=mobilesearch&cs=1&oe=UTF-8";
    const requestBody = {
        options: "enable_pre_space",
        requests: [{
            writing_guide: { writing_area_width: 350, writing_area_height: 300 },
            ink: ink,
            language: "zh_TW"
        }]
    };

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(requestBody)
        });
        const data = await response.json();
        if (data[0] === "SUCCESS") {
            renderCandidates(data[1][0][1]);
        }
    } catch (e) {
        document.getElementById('candidates').innerText = '辨識失敗，請重試';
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
            selectedWord = word;
            navigator.clipboard.writeText(word);
            clearAll();
        };
        bar.appendChild(btn);
    });
}

function clearAll() {
    ink = [];
    currentStroke = [[], [], []];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    document.getElementById('candidates').innerText = '等待手寫輸入...';
}

document.getElementById('clearBtn').onclick = clearAll;

document.getElementById('copyBtn').onclick = () => {
    const bar = document.getElementById('candidates');
    const first = bar.querySelector('.word');
    if (first) {
        navigator.clipboard.writeText(first.innerText);
        clearAll();
    }
};
