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
