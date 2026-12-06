//canvas
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const W = 960;
const H = 540;

//test
ctx.fillStyle = '#9fc7d9'
ctx.fillRect(0, 0, W, H);

ctx.fillStyle = '#8e2f3c'
ctx.beginPath();
ctx.arc(480, 270, 30, 0, Math.PI * 2);
ctx.fill();

function resizeCanvas() {
    const scale = Math.min(windows.innerWidth / W, window.innerHeight / H);
    canvas.style.width = Math.floor(W * scale) + 'px';
    canvas.style.height = Math.floor(H * scale) + 'px';
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

/*
//pallette and fonts
const PALLETTE = {
    maroon: '#8e2f3c',
    saffron: ' #f0a23a',
    flameCore: '#fbe3a0',
    teal: '#2f7d78',
    gold: '#e8c35a',
    cream: '#f6ecd8',
    paper: '#fbf5e8',
    rose: '#e9877f',
    basket: '#b9804f',
    basketDark: '#8f5f3a',
    ink: '#3b2a3a',
    white: '#ffffff'
};
const INK = PALLETTE.ink;

const FONT = '"Baloo 2", "Trebuchet MS", sans-serif';

//small helpers
function roundRectPath(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

function drawText(text, x, y, size, color, align = 'center'){
    ctx.font = '700' + size + 'px ' + FONT;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.fillStyle = INK;
    ctx.fillText(text, x + 2, y + 3);
    ctx.strokeStyle = INK;
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
}

function drawLabel(text, x, y, size, color, align = 'center', weight = 600){
    ctx.font = weight + ' ' + size + 'px ' + FONT;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
}

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

*/