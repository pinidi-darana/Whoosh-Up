//canvas
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const W = 960;
const H = 540;

function resizeCanvas() {
    const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
    canvas.style.width = Math.floor(W * scale) + 'px';
    canvas.style.height = Math.floor(H * scale) + 'px';
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

let time = 0;
const player = {
    x: W / 2,
    y: 300,
};

function update(dt) {
    time += dt;
    player.y = H / 2 + Math.sin(time * 2) * 10;
}

function draw() {
    ctx.fillStyle = '#9fc7d9';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#8E2f3c';
    ctx.beginPath();
    ctx.arc(player.x, player.y, 30, 0, Math.PI * 2);
    ctx.fill();
}

let lastTime = performance.now();

function gameLoop(now) {
    let dt = (now - lastTime) / 1000;
    lastTime = now;
    if (dt > 0.05) dt = 0.05;

    update(dt);
    draw();

    requestAnimationFrame(gameLoop);
}
requestAnimationFrame(gameLoop);
