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

//images
function loadImage(src) {
    const img = new Image();
    img.src = src;
    return img;
}

const IMG = {
    balloon: loadImage('art/balloon.png'),
    balloonBig: loadImage('art/balloon-big.png'),
    galle: loadImage('art/galle.png'),
    ella: loadImage('art/ella.png'),
    sigiriya: loadImage('art/sigiriya.png'),
    orb: loadImage('art/orb.png'),
    gull: loadImage('art/gull.png'),
    cloud: loadImage('art/cloud.png'),
    card: loadImage('art/card.png'),
    title: loadImage('art/map.png'),
    banner: loadImage('art/banner.png'),
    help: loadImage('art/help.png'),
    postcard: loadImage('art/postcard.png'),
    gallePhoto: loadImage('art/galle-photo.jpg'),
    ellaPhoto:loadImage('art/ella-photo.jpg'),
    sigiriyaPhoto: loadImage('art/sigiriya-photo.jpg'),
    select: loadImage('art/levels.png')    
};

//keyboard controls
const keys = {};

window.addEventListener('keydown', function (e){
    if (e.code.startsWith('Arrow') || e.code === 'Space' ) e.preventDefault()
    keys[e.code] = true
    const stopped = gameState === 'failed' || gameState === 'complete' || gameState === 'paused'
    if (e.code === 'KeyP' || e.code === 'Escape') {
        if (gameState === 'playing') gameState = 'paused'
        else if (gameState === 'paused') gameState = 'playing'
    }
    if (e.code === 'KeyR' && stopped) resetLevel()
    if (e.code === 'KeyM' && stopped) gameState = 'select'
    if (e.code === 'KeyN' && gameState === 'complete' && levelIndex < LEVELS.length - 1) loadLevel(levelIndex + 1)
})

window.addEventListener('keyup', function (e){
    keys[e.code] = false
})

function isUpHeld(){
    return keys.ArrowUp || keys.KeyW || keys.Space
}

function isLeftHeld(){
    return keys.ArrowLeft || keys.KeyA
}

function isRightHeld(){
    return keys.ArrowRight || keys.KeyD
}

function isDownHeld() {
    return keys.ArrowDown || keys.KeyS
}

//helpers
function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value))
}
function moveTowards(value, target, step) {
    if (value<target) return Math.min(value + step, target)
    return Math.max(value - step, target)
}
function distance(x1, y1, x2, y2) {
    return Math.hypot(x2 -x1, y2 - y1)
}
function balloonTouches(cx, cy, r) {
    const envelope = distance(player.x, player.y, cx, cy) < r + BALLOON_R
    const basket = distance(player.x, player.y + BASKET_BOTTOM - 8, cx, cy) < r + 12
    return envelope || basket
}

const GROUND_Y = 480;
const BASKET_BOTTOM = 60
const RISE_ACCEL = 300
const SINK_ACCEL = 120
const MAX_VY = 180
const SIDE_ACCEL = 420
const SIDE_FRICTION = 260
const MAX_VX = 160
const BALLOON_R = 30
const CEILING_Y = 40
const VENT_ACCEL = 200
const FLAME_MAX = 100
const FLAME_DRAIN = 2
const FLAME_BURN_DRAIN = 5
const ORB_R = 14
const ORB_REFILL = 15
const HEART_MAX = 3
const SAFE_TIME = 1.5
const BIRD_R = 14
const RAIN_DRAIN = 60
const CARD_R = 16
const SAFE_LANDING = 120

let time = 0;
let gameState = 'title'
const player = {
    x: W / 2,
    y: 300,
    vx: 0,
    vy: 0,
    tilt: 0,
    onGround: false,
    flame: FLAME_MAX,
    refillGlow: 0,
    hearts: HEART_MAX,
    safeTime: 0,
    cards: 0,
    stars: 0,
}
const camera = { x: 0}

const LEVELS = [
    {
        name: 'Galle Fort',
        bg: 'galle',
        width: 4000,
        landX: 3600,
        landW: 280,
        orbs: [[450, 330],[800, 250],[1150, 320], [1500, 220], [1850, 300], [2200, 200], [2550, 200], [2900, 230], [3250, 300]],
        cards: [[1300, 110], [2100, 420], [3150, 120]],
        birds: [
            {x: 1500, y: 160, amp: 40, speed: 90},
            {x: 2300, y: 260, amp: 50, speed: 100},
            {x: 3100, y: 200, amp: 60, speed: 80}
        ],
        hills: [{x: 1000, w: 450, h: 150}, {x: 2350, w: 500, h: 200}],
        rain: [{x: 3100, y: 190, w: 180}],
        photo:'gallePhoto',
        photoTop:0.15,
        photoBy: 'Ceylon Frames, Pexels',
        fact: ['This old fort sits by the sea.', 'The Portuguese started it in 1588.', 'Later, the Dutch took it over', 'and made it much bigger.'],
    },
    {
        name: 'Ella',
        bg: 'ella',
        width: 4400,
        landX: 4000,
        landW: 240,
        orbs: [[500, 300], [850, 220], [1150, 190],[1500, 330], [1920, 150], [2250, 300], [2650, 230], [3000, 170], [3450, 280], [3800, 300]],
        cards: [[1550, 420], [1925, 90], [3600, 120]],
        birds: [
            {x: 1300, y: 200, amp: 50, speed: 90},
            {x: 2300, y: 180, amp: 60, speed: 110},
            {x: 3300, y: 240, amp: 70, speed: 100},
            {x: 3800, y: 150, amp: 50, speed: 90}
        ],
        hills: [{x: 900, w: 500, h: 170}, {x: 1700, w: 450, h: 220}, {x: 2700, w: 600, h: 190}],
        rain: [{x: 2450, y: 200, w: 180}],
        photo: 'ellaPhoto',
        photoTop: 0.14,
        photoBy: 'Hendrik Cornelissen, Unsplash',
        fact: ['This is the Nine Arches Bridge.', 'It is made of brick, stone', 'and cement, with no steel.', 'Trains still cross it today.'],    
    },
    {
        name: 'Sigiriya',
        bg: 'sigiriya',
        width: 4600,
        landX: 4200,
        landW: 190,
        orbs: [[450, 300],[800, 200], [1150, 330], [1500, 260], [1800, 140], [2100, 110], [2850, 320], [3200, 220], [3600, 300], [3950, 250]],
        cards: [[1000, 420], [2100, 70], [3250, 120]],
        birds: [
            {x: 900, y: 260, amp: 60, speed: 100 },
            {x: 1450, y: 160, amp: 50, speed: 90},
            {x: 2750, y: 180, amp: 70, speed: 110},
            {x: 3300, y: 280, amp: 60, speed: 100},
            {x: 3900, y: 150, amp: 50, speed: 120},
            {x: 3600, y: 260, amp: 70, speed: 120}

        ],
        hills: [{x: 1650, w: 900, h: 270}, {x: 3050, w: 400, h: 190}],
        rain: [{x: 3550, y: 190, w: 200}],
        photo: 'sigiriyaPhoto',
        photoTop: 0.32,
        photoBy: 'Michael Swigunski, Pexels',
        fact: ['King Kashyapa built his palace', 'on top of this rock, about', '1500 years ago. Two giant lion', 'paws still guard the stairs.'],
    } 
]
let levelIndex = 0
let level = LEVELS[0]
let LEVEL_W = level.width
let LAND_X = level.landX
let LAND_W = level.landW
let ORB_SPOTS = level.orbs
let CARD_SPOTS = level.cards
let BIRD_SPOTS = level.birds
let HILLS = level.hills
let RAIN_CLOUDS = level.rain
let savedStars = LEVELS.map(function() {return 0})
try {
    const old = JSON.parse(localStorage.getItem('whoosh-up'))
    if (old) savedStars = LEVELS.map(function (l, i){return old[i] || 0})
} catch (err) {
}

function saveStars(){
    savedStars[levelIndex] = Math.max(savedStars[levelIndex], player.stars)
    try {
        localStorage.setItem('whoosh-up', JSON.stringify(savedStars))
    } catch (err) {
    } 
}
function isUnlocked(n) {
    return n === 0 || savedStars[n - 1]>0
}

let orbs = ORB_SPOTS.map(function (p, i){
    return { x: p[0], y: p[1], taken: false, phase:i }
})
let popups = []

function makeBirds() {
    return BIRD_SPOTS.map(function (b, i){
        return {x: b.x, y: b.y, baseY: b.y, amp: b.amp, speed: b.speed, phase: i}
    })
}
let birds = makeBirds()

let cards = CARD_SPOTS.map(function (p) {
    return {x: p[0], y:p[1], taken: false}
     
})

function loadLevel(n) {
    levelIndex = n
    level = LEVELS[n]
    LEVEL_W = level.width
    LAND_X = level.landX
    LAND_W = level.landW
    ORB_SPOTS = level.orbs
    CARD_SPOTS = level.cards
    BIRD_SPOTS = level.birds
    HILLS = level.hills
    RAIN_CLOUDS = level.rain
    orbs = ORB_SPOTS.map(function(p, i){
        return {x: p[0], y: p[1], taken: false, phase: i}
    })
    cards = CARD_SPOTS.map(function (p){
        return {x: p[0], y: p[1], taken: false}
    })
    resetLevel()
}

function resetLevel() {
    player.cards = 0
    player.stars = 0
    for (const c of cards) c.taken = false
    player.x = W/2
    player.y = 300
    player.vx = 0
    player.vy = 0
    player.flame = FLAME_MAX
    player.shownFlame = FLAME_MAX
    player.refillGlow = 0
    player.hearts = HEART_MAX
    player.safeTime = 0
    camera.x = 0
    for (const o of orbs) o.taken = false
    birds = makeBirds()
    popups = []
    gameState = 'playing'
}

function updateOrbs() {
    for (const o of orbs) {
        if (o.taken) continue
        if (balloonTouches(o.x, orbY(o), ORB_R)){
            o.taken = true
            player.flame = Math.min(FLAME_MAX, player.flame + ORB_REFILL)
            popups.push({x: o.x, y: orbY(o), life: 1})

            player.refillGlow = 0.4
            playSound('orb')
        }
    }
}

function hitPlayer(pushX, pushY) {
    player.vx = pushX
    player.vy = pushY
    if (player.safeTime > 0) return
    player.hearts -= 1
    player.safeTime = SAFE_TIME
    playSound('bump')
    if (player.hearts <= 0) {
        gameState='failed'
        playSound('lose')
    } 
}

function updateBirds(dt) {
    for (const b of birds) {
        if (b.x - camera.x > W + 60) continue
        b.x -= b.speed * dt
        b.y = b.baseY + Math.sin(time*2.5 + b.phase)*b.amp
        if(balloonTouches(b.x, b.y, BIRD_R)) hitPlayer(-150, -60)
    }
}

function hillHeight(x){
    for (const hill of HILLS) {
        if (x > hill.x && x < hill.x + hill.w){
            return Math.sin((x - hill.x)/hill.w*Math.PI)*hill.h
        }
    }
    return 0
}

function checkHills(){
    const points = [
        [player.x - 13, player.y + BASKET_BOTTOM],
        [player.x + 13, player.y + BASKET_BOTTOM],
        [player.x - BALLOON_R, player.y],
        [player.x + BALLOON_R, player.y]
    ]
    for (const p of points) {
        const h = hillHeight(p[0])
        if (h>0 && p[1] > GROUND_Y - h){
            const goingUp = hillHeight(p[0]+5) > hillHeight(p[0]-5)
            hitPlayer(goingUp ? -120: 120, -220)
            return
        }
    }
}

function checkRain(dt){
    for (const c of RAIN_CLOUDS) {
        const insideX = Math.abs(player.x - c.x) < c.w / 2+18
        const belowTop = player.y + BASKET_BOTTOM > c.y
        if (insideX && belowTop) {
            player.flame = Math.max(0,player.flame - RAIN_DRAIN * dt)
        }
    }
}

function updateCards(){
    for(const c of cards){
        if(c.taken) continue
        if(balloonTouches(c.x, c.y, CARD_R)){
            c.taken = true
            player.cards += 1
            playSound('card')
        }
    }
}

function isOverMat() {
    return player.x > LAND_X && player.x < LAND_X + LAND_W
}

function checkLanding(speed){
    if (gameState !== 'playing') return
    if (speed > SAFE_LANDING) {
        hitPlayer(player.vx * 0.3, -100)
        return
    }
    player.stars = 1
    if (player.cards === cards.length) player.stars += 1
    if (player.flame > 30) player.stars += 1
    saveStars()
    gameState = 'complete'
    playSound('win')
}

function update(dt) {
    time += dt;
    player.safeTime = Math.max(0, player.safeTime - dt)

    //flame running out
    const burning = isUpHeld() && player.flame > 0
    let drain = FLAME_DRAIN
    if(burning) drain += FLAME_BURN_DRAIN
    player.flame = Math.max(0, player.flame - drain * dt)

    //up and down
    if (burning){
        player.vy -= RISE_ACCEL * dt // to rise fast
    } else {
        player.vy += SINK_ACCEL * dt // to fall down fast
    }
     if(isDownHeld()) {
        player.vy += VENT_ACCEL *dt
    }
    const maxDown = isDownHeld() ? 280 : MAX_VY
    player.vy = clamp(player.vy, -MAX_VY, maxDown) 

    //sideways
    let dir = 0
    if (isLeftHeld()) dir -= 1
    if (isRightHeld()) dir += 1
    if (dir !== 0) {
        player.vx += dir * SIDE_ACCEL * dt
    } else {
        player.vx = moveTowards(player.vx, 0, SIDE_FRICTION * dt)
    }

    //to move
    player.vx = clamp(player.vx, -MAX_VX, MAX_VX)
    player.x += player.vx * dt
    player.y += player.vy * dt

    updateOrbs()
    updateCards()
    updateBirds(dt)
    checkHills()
    checkRain(dt)

    //grass
    player.onGround = false
    if (player.y + BASKET_BOTTOM > GROUND_Y) {
        const landSpeed = player.vy
        player.y = GROUND_Y - BASKET_BOTTOM
        if (player.vy > 0) player.vy = 0
        player.onGround = true
        if (isOverMat()) {
            checkLanding(landSpeed)
        } else if (player.flame <= 0){
            gameState = 'failed'
            playSound('lose')
        }
    }

    //limiting at the top
    if (player.y - BALLOON_R < CEILING_Y) {
        player.y = CEILING_Y + BALLOON_R
        if (player.vy < 0) player.vy = 0
    }

    //limiting in the sides
    if (player.x < BALLOON_R) {
        player.x = BALLOON_R
        player.vx = 0    
    }
    if (player.x > LEVEL_W - BALLOON_R) {
        player.x = LEVEL_W - BALLOON_R
        player.vx = 0
    }

    //leaning towards moving side and the swaying
    if (player.onGround) {
        player.tilt = player.vx * 0.001
    } else {
        player.tilt = Math.sin(time * 1.5) * 0.05 + player.vx * 0.001;
    }

    updateCamera(dt)

    for (const p of popups) {
        p.y -= 40 * dt
        p.life -= dt
    }
    popups = popups.filter(function (p) { return p.life > 0})

    player.refillGlow = Math.max(0, player.refillGlow - dt)
}

function updateCamera(dt){
    const target = player.x - W * 0.35
    camera.x += (target - camera.x) * Math.min(1, 5 * dt)
    camera.x = clamp(camera.x, 0, LEVEL_W - W)
}

function drawBalloon(b){
    const img = IMG.balloon;
    if (!img.complete || img.naturalWidth === 0) return;

    const s = 30 / (img.naturalWidth * 0.365);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;

    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.tilt);
    ctx.drawImage(img, -w * 0.527, -h * 0.366, w, h);
    ctx.restore()
}

function drawBackground(img, factor){
    if(!img.complete || img.naturalWidth ===0) return
    const offset = camera.x * factor
    const x = -(offset % W)
    ctx.drawImage(img, x, 0, W, H)
    ctx.drawImage(img,x + W, 0, W, H)
}

function orbY(o){
    return o.y + Math.sin(time * 2 + o.phase) * 6
}

function drawOrbs() {
    const img = IMG.orb
    if (!img.complete || img.naturalWidth === 0) return
    const size = ORB_R * 6
    for (const o of orbs) {
        if (o.taken) continue
        ctx. drawImage(img, o.x - size / 2, orbY(o) - size / 2, size, size)
    }
}

function drawStats(){
    ctx.fillStyle='#3B2A3A'
    ctx.beginPath()
    ctx.roundRect(10, 10, 236, 94, 16)
    ctx.fill()
    ctx.fillStyle='#FBF5E8'
    ctx.beginPath()
    ctx.roundRect(13, 13, 230, 84, 13)
    ctx.fill()
}

function drawFlameBar(){
    const iconSize = 44
    const iconY = 36 - iconSize / 2
    if (IMG.orb.complete) ctx.drawImage(IMG.orb, 16, iconY, iconSize, iconSize)
    const x = 62, y = 27, w = 168, h = 18
    const fraction = player.flame / FLAME_MAX

    const low = player.flame < 30
    const blink = low && Math.floor(time * 4) % 2 === 0

    ctx.fillStyle = '#E6DAC2'
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, 7)
    ctx.fill()

    if (fraction > 0) {
        ctx.fillStyle = low ? (blink ? '#E9877F': '#8E2F3C') : '#F0A23A'
        ctx.beginPath()
        ctx.roundRect(x, y, Math.max(h, w * fraction), h, 7)
        ctx.fill()
    }

    if (player.refillGlow > 0 ){
        ctx.fillStyle = 'rgba(255, 255, 255, ' + player.refillGlow + ')'
        ctx.beginPath()
        ctx.roundRect(x, y, w, h, 7)
        ctx.fill()
    }

    ctx.strokeStyle = '#3B2A3A'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, 7)
    ctx.stroke()

}

function drawBirds() {
    const img = IMG.gull
    if (!img.complete || img.naturalWidth === 0)return
    const w = 52
    const h = w*img.naturalHeight/img.naturalWidth
    for (const b of birds){
        ctx.drawImage(img, b.x - w/2, b.y - h/2, w, h)
    }
}

function drawHearts(){
    ctx.font = '26px sans-serif'
    ctx.fillStyle='#D9404A'
    for (let i = 0; i < HEART_MAX; i++) {
        const lost = i >= player.hearts
        const justLost = i === player.hearts
        ctx.globalAlpha = lost?0.2:1
        if (justLost && Math.floor(time*10)%2===0) ctx.globalAlpha = 1
        ctx.fillText('❤️', 22+i*29, 82)
    }
    ctx.globalAlpha = 1
}

function drawHills(){
    ctx.fillStyle = '#73BD6F'
    for (const hill of HILLS) {
        ctx.beginPath()
        ctx.moveTo(hill.x, GROUND_Y)
        for (let x= hill.x; x <= hill.x + hill.w; x+= 5){
            ctx.lineTo(x, GROUND_Y - hillHeight(x))
        }
        ctx.lineTo(hill.x + hill.w, GROUND_Y)
        ctx.fill()
    }
}

function drawRain(){
    const img = IMG.cloud
    for (const c of RAIN_CLOUDS) {
        const top = c.y+40
        const fall = GROUND_Y - top
        ctx.strokeStyle='#6E96C8'
        ctx.lineWidth = 2
        ctx.beginPath()
        for (let i=0; i < c.w /14; i++) {
            const rx = c.x - c.w / 2 + 8 + i * 14
            const ry = top + (time*260+i*37)%fall
            ctx.moveTo(rx, ry)
            ctx.lineTo(rx-3, ry+10)
        }
        ctx.stroke()
        if (img.complete && img.naturalWidth > 0){
            const h = c.w * img.naturalHeight / img. naturalWidth
            ctx.drawImage(img, c.x - c.w / 2, c.y + 44 - h, c.w, h)
        }
    }
}

function drawCards(){
    const img = IMG.card
    if (!img.complete || img.naturalWidth === 0) return
    const w = 40
    const h = w*img.naturalHeight/img.naturalWidth
    for (const c of cards) {
        if (c.taken) continue
        ctx.save()
        ctx.translate(c.x, c.y)
        ctx.rotate(Math.sin(time * 2+c.x)*0.2)
        ctx.drawImage(img, -w/2, -h/2, w, h)
        ctx.restore()
    }
}

function drawCardCount(){
    const img = IMG.card
    if (img.width === 0) return
    const w = 32
    const h = w * img.height / img.width
    for (let i=0; i<cards.length; i++){
        ctx.globalAlpha=i<player.cards ? 1:0.25
        ctx.drawImage(img, 124 +i*37, 73 - h /2, w, h)
    }
    ctx.globalAlpha=1
}

function levelBox(n) {
    return {x: 65 + n *290, y: 145, w: 250, h:235}
}

const FLY_BTN = {x: 125, y: 335, w: 215, h: 62}
const HELP_BTN = {x: 125, y: 420, w: 215, h: 58}
const BACK_BTN = {x: 380, y: 455, w: 200, h: 54}
const SOUND_BTN = {x:834, y: 16, w: 46, h: 46}
const PAUSE_BTN = {x: 896, y:16, w: 46, h: 46}
const GO_BTN = {x: 365, y: 210, w: 230, h: 56}
const AGAIN_BTN = {x: 365, y: 290, w: 230, h: 56}
const PLACES_BTN = {x: 365, y:370, w: 230, h:56}
const NEXT_BTN = {x: 135, y: 470, w: 210, h: 50}
const REPLAY_BTN = {x: 375, y: 470, w: 210, h: 50}
const MAP_BTN = {x: 615, y: 470, w: 210, h: 50}

function isInside(mx, my, b){
    return mx>b.x && mx<b.x+b.w && my>b.y && my<b.y + b.h
}
canvas.addEventListener('click', function (e) {
    const rect = canvas.getBoundingClientRect()
    const mx = (e.clientX - rect.left) * W / rect.width
    const my = (e.clientY - rect.top) * H /rect.height

    if (gameState === 'playing'){
        if (isInside(mx, my, PAUSE_BTN)) gameState = 'paused'
        if (isInside(mx, my, SOUND_BTN)){
            soundOn = !soundOn
            localStorage.setItem('whoosh-sound', soundOn ? 'on': 'off')
        }
        return
    }
    if (gameState === 'paused' || gameState === 'failed'){
        if (gameState === 'paused' && isInside(mx, my, GO_BTN)) gameState = 'playing'
        if (isInside(mx, my, AGAIN_BTN)) resetLevel()
        if (isInside(mx, my, PLACES_BTN)) gameState = 'select'
        return
    }

    if (gameState === 'complete'){
        if(isInside(mx,my, NEXT_BTN)){
            if (levelIndex < LEVELS.length - 1) loadLevel(levelIndex + 1)
            else gameState = 'title'
        }
        else if (isInside(mx, my, REPLAY_BTN)) resetLevel()
        else if (isInside(mx, my, MAP_BTN)) gameState = 'select'
        return
    }

    if (gameState === 'title'){
        if (isInside(mx, my, FLY_BTN)) gameState = 'select'
        if (isInside(mx, my, HELP_BTN)) gameState = 'help'
        return
    }
    if (gameState === 'help'){
        if (isInside(mx, my, BACK_BTN)) gameState = 'title'
        return
    }
    if (gameState === 'select'){
        if (isInside(mx, my, BACK_BTN)) gameState = 'title'
        for (let n = 0; n < LEVELS.length; n++){
            if (isInside(mx, my, levelBox(n)) && isUnlocked(n)){
                loadLevel(n)
                return
            }
        }
    }
})

function drawButton(b, text) {
    ctx.fillStyle = '#FBF5E8'
    ctx.beginPath()
    ctx.roundRect(b.x, b.y, b.w, b.h, 16)
    ctx.fill()
    ctx.strokeStyle = '#3B2A3A'
    ctx. lineWidth = 3
    ctx.stroke()
    ctx.fillStyle='#3B2A3A'
    ctx.font = 'bold 24px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(text, b.x + b.w/2, b.y+b.h/2+8)
    ctx.textAlign = 'left'
}

const mouse = {x: 0, y: 0}
canvas.addEventListener('mousemove', function (e){
    const rect = canvas.getBoundingClientRect()
    mouse.x = (e.clientX - rect.left)*W/rect.width
    mouse.y = (e.clientY - rect.top)*H/rect.height
})

function drawTitleBalloon(x, y, h, turn){
    if (!IMG.balloonBig.complete) return
    const w=h*IMG.balloonBig.width / IMG.balloonBig.height
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(turn)
    ctx.drawImage(IMG.balloonBig, -w /2, -h/2,w, h)
    ctx.restore()
}

function drawTitleGull(t) {
    if (!IMG.gull.complete) return
    const x = W+60-(t*60)%(W+200)
    const y = 300+Math.sin(t*2)*12
    ctx.drawImage(IMG.gull, x, y, 56, 56*IMG.gull.height /IMG.gull.width)
}

function drawBanner(){
    ctx.strokeStyle = '#8C6B57'
    ctx.lineWidth=5
    ctx.beginPath()
    ctx.moveTo(812, 255)
    ctx.quadraticCurveTo(750, 240, 690, 105)
    ctx.moveTo(812, 260)
    ctx.quadraticCurveTo(750,280,690,235)
    ctx.stroke()
    if(IMG.banner.width>0)ctx.drawImage(IMG.banner, 20, 70, 680,210)
}

function drawSign(b, text, color){
    ctx.save()
    ctx.translate(b.x + b.w/2, b.y+b.h/2)
    if (isInside(mouse.x, mouse.y, b)){
        ctx.scale(1.07, 1.07)
        ctx.rotate(-0.03)
    }
    ctx.fillStyle='#3B2A3A'
    ctx.beginPath()
    ctx.roundRect(-b.w/2-4, -b.h/2-4,b.w+8,b.h+14,20)
    ctx.fill()
    ctx.fillStyle=color
    ctx.beginPath()
    ctx.roundRect(-b.w/2, -b.h/2,b.w,b.h, 16)
    ctx.fill()
    ctx.fillStyle='#FBF5E8'
    ctx.font='31px Chewy, sans-serif'
    ctx.textAlign='center'
    ctx.fillText(text,0,11)
    ctx.restore()
}

function drawTitle(){
    const t = performance.now()/1000
    ctx.fillStyle='#6BB6C2'
    ctx.fillRect(0,0, W,H)
    if(IMG.title.width>0) ctx.drawImage(IMG.title, 0, 0, W, H)
    drawTitleGull(t)

    ctx.save()
    ctx.translate(0,Math.sin(t*1.6)*6)
    drawBanner()
    drawTitleBalloon(850,165,320,0.06)
    ctx.restore()
    drawSign(FLY_BTN, "Let's fly!", '#C2413B')
    drawSign(HELP_BTN, 'How to play', '#2F7D78')
}

const HELP_KEYS=['go up', 'move sideways', 'come down faster', 'pause']
const HELP_THINGS = ['fuel for your flame', 'collect all three for a star', 'loses a heart', 'eats your flame']

function drawHelp(){
    ctx.fillStyle='#6BB6C2'
    ctx.fillRect(0, 0, W, H)
    if (IMG.help.width > 0) ctx.drawImage(IMG.help, 0, 0, W, H)
    
    ctx.textAlign = 'center'
    ctx.fillStyle = '#C2413B'
    ctx.font = '32px Chewy, sans-serif'
    ctx.fillText('Land softly on the mat to win!', 260, 375)
    ctx.textAlign='left'
    ctx.fillStyle='#3B2A3A'
    ctx.font='25px Chewy, sans-serif'
    for (let i=0; i<4; i++) {
        const y = 138+i*55
        ctx.fillText(HELP_KEYS[i], 215, y)
        ctx.fillText(HELP_THINGS[i], 615,y)
    }
    drawSign(BACK_BTN, 'Back', '#C2413B')
}


function drawSelect(){
    if (IMG.select.width > 0) ctx.drawImage(IMG.select, 0, 0, W, H)
    ctx.textAlign = 'center'
    for (let n=0; n < LEVELS.length; n++) {
        const x = [193, 475, 769][n]
        if (!isUnlocked(n)){
            ctx.fillStyle='rgba(59, 42, 58, 0.7)'
            ctx.fillRect(x - 112, 168, 224, 126)
            ctx.fillStyle='#FBF5E8'
            ctx.font = '60px Chewy, sans-serif'
            ctx.fillText('?', x, 240)
            ctx.font = '19px Chewy, sans-serif'
            ctx.fillText('land in ' + LEVELS[n-1].name + ' first', x, 276)
        }

        ctx.fillStyle = '#3B2A3A'
        ctx.font = '27px Chewy, sans-serif'
        ctx.fillText(LEVELS[n].name, x, 324)
        ctx.font = '30px sans-serif'
        for (let i = 0; i < 3; i++) {
            ctx.fillStyle = i < savedStars[n] ? '#E8A93A' : '#E3DACB'
            ctx.fillText('★', x + (i-1)*36, 362)
        }
    }
    ctx.textAlign = 'left'
    drawButton(BACK_BTN, 'Back', '#C2413B')
}

function drawSoundButton(){
    drawSign(SOUND_BTN, '♪', soundOn ? '#2F7D78' : '#A89A8C')
}

const TOUCH_BTNS = [
    {key: 'ArrowLeft', icon: '◄', x: 20, y: 430, w: 90, h: 90},
    {key: 'ArrowRight', icon: '►', x: 125, y: 430, w: 90, h: 90},
    {key: 'ArrowDown', icon: '▼', x: 745, y: 430, w: 90, h: 90},
    {key: 'ArrowUp', icon:  '▲', x: 850, y: 430, w: 90, h:90},
]
let usesTouch = false

function readTouches(e) {
    usesTouch = true
    const rect = canvas.getBoundingClientRect()
    for (const b of TOUCH_BTNS) {
        keys[b.key] = false
        for (const finger of e.touches) {
            const x = (finger.clientX - rect.left) * W / rect.width
            const y = (finger.clientY - rect.top) * H / rect.height
            if (isInside(x, y, b)) keys[b.key]=true
        }
    }
}
canvas.addEventListener('touchstart', readTouches)
canvas.addEventListener('touchmove', readTouches)
canvas.addEventListener('touchend', readTouches)
canvas.addEventListener('touchcancel', readTouches)
canvas.addEventListener('contextmenu', function (e) {e.preventDefault()})

function drawTouchButtons(){
    if (!usesTouch) return
    ctx.textAlign = 'center'
    ctx.font = '38px sans-serif'
    for (const b of TOUCH_BTNS){
        ctx.globalAlpha = keys[b.key] ? 0.9: 0.55
        ctx.fillStyle = b.key === 'ArrowUp' ? '#E8902E' : '#FBF5E8'
        ctx.beginPath()
        ctx.arc(b.x + 45, b.y +45, 45, 0 , Math.PI * 2)
        ctx.fill()
        ctx.fillStyle='#3B2A3A'
        ctx.fillText(b.icon, b.x +45, b.y + 58)
    }
    ctx,globalAlpha = 1
    ctx.textAlign = 'left'
}

function drawPauseButton(){
    drawSign(PAUSE_BTN, ' ', '#FBF5E8')
    ctx.fillStyle = '#3B2A3A'
    ctx.fillRect(PAUSE_BTN.x + 13, PAUSE_BTN.y + 12, 7, 22)
    ctx.fillRect(PAUSE_BTN.x + 26, PAUSE_BTN.y + 12, 7, 22)
}

function drawPause() {
    ctx.fillStyle = 'rgba(59, 42, 58, 0.6)'
    ctx.fillRect(0, 0, W, H)
    ctx.textAlign = 'center'
    ctx.fillStyle = '#FBF5E8'
    ctx.font = '64px Chewy, sans-serif'
    ctx.fillText('Paused', W/2, 165)
    ctx.textAlign = 'left'
    drawSign(GO_BTN, 'Keep flying', '#2F7D78')
    drawSign(AGAIN_BTN, 'Start again', '#E8902E')
    drawSign(PLACES_BTN, 'All places', '#C2413B')
}

function drawWinScreen(){
    ctx.fillStyle='rgba(59,42,58,0.6)'
    ctx.fillRect(0, 0, W, H)
    if (IMG.postcard.width > 0) ctx.drawImage(IMG.postcard, 90, 50, 800, 410)

    const photo = IMG[level.photo]
    if (photo.width > 0){
        const cut = photo.width*185/351
        const top = Math.min(photo.height * level.photoTop, photo.height - cut)
        ctx.drawImage(photo, 0, top, photo.width, cut, 114, 137, 351, 185)
    }

    ctx.fillStyle = 'rgba(59, 42, 58, 0.7)'
    ctx.fillRect(114, 302, 351, 20)
    ctx.textAlign = 'left'
    ctx.fillStyle = '#FBF5E8'
    ctx.font = '13px sans-serif'
    ctx.fillText('Photo: ' + level.photoBy, 121, 317)

    ctx.textAlign = 'center'
    ctx.fillStyle = '#C2413B'
    ctx.font = '32px Chewy, sans-serif'
    ctx.fillText('You landed in ' + level.name + '!', 400, 102)

    const earned = [true, player.cards === cards.length, player.flame > 30]
    const names = ['landed', 'all cards', 'flame over 30']
    for (let i = 0; i<3; i++){
        const x = 180+i*115
        ctx.fillStyle=earned[i] ? '#E8A93A' : '#E3DACB'
        ctx.font = '50px sans-serif'
        ctx.fillText('★', x, 372)
        ctx.fillStyle = '#3B2A3A'
        ctx.font = '18px Chewy, sans-serif'
        ctx.fillText(names[i], x, 400)
    }

    ctx.textAlign = 'left'
    ctx.fillStyle = '#2F7D78'
    ctx.font = '28px Chewy, sans-serif'
    ctx.fillText('Did you know?', 500, 195)
    ctx.fillStyle = '#3B2A3A'
    ctx.font = '22px Chewy, sans-serif'
    for (let i = 0; i<level.fact.length; i++) {
        ctx.fillText(level.fact[i], 500, 228+i*30)
    }

    const last = levelIndex === LEVELS.length - 1
    drawSign(NEXT_BTN, last ? 'Home' : 'Next place', '#2F7D78')
    drawSign(REPLAY_BTN, 'Fly again', '#E8902E')
    drawSign(MAP_BTN, 'All places', '#C2413B')
}

//const last = lastTime === LEVEL_W * 120

function drawMat(){
    ctx.fillStyle = '#8E2F3C'
    ctx.fillRect(LAND_X, GROUND_Y - 4, LAND_W, 12)
    ctx.fillStyle = '#FBF5E8'
    for (let x = LAND_X + 10; x < LAND_X + LAND_W - 10; x+=40){
        ctx.fillRect(x, GROUND_Y-1, 20, 6)
    }
}

function drawLandingHint() {
    const nearMat = player.x > LAND_X - 100 && player.x < LAND_X + LAND_W + 100
    if (gameState !== 'playing' || player.onGround || !nearMat) return
    const tooFast = player.vy > SAFE_LANDING
    ctx.font = 'bold 18px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = tooFast ? '#8E2F3C': '#2F7D78'
    ctx.fillText(tooFast ? 'Too fast! Tap UP' : 'Gentle... good!', player.x, player.y - 45)
    ctx.textAlign = 'left'
}

function draw(){
    if (gameState === 'title'){
        drawTitle()
        return
    }
    if (gameState === 'help') {
        drawHelp()
        return
    }
    if (gameState === 'select') {
        drawSelect()
        return
    }

    drawBackground(IMG[level.bg], 0.15)

    ctx.fillStyle = '#8fbf73'
    ctx.fillRect(0, GROUND_Y,W,H - GROUND_Y)

    ctx.save()
    ctx.translate(-camera.x, 0)
    drawMat()
    drawHills()
    drawOrbs()
    drawCards()
    drawRain()
    
    drawBirds()
    if (player.safeTime>0 && Math.floor(time*12)%2 === 0) ctx.globalAlpha = 0.4
    drawBalloon(player)

    ctx.globalAlpha = 1
    drawLandingHint()
    ctx.restore()

    if (gameState !== 'complete'){
        drawStats()
        drawFlameBar()
        drawHearts()
        drawCardCount()
    }

    if (gameState==='playing') {
        drawPauseButton()
        drawSoundButton()
        drawTouchButtons()
    }
    if (gameState === 'paused') drawPause()
    if (gameState === 'complete') drawWinScreen()

    if (gameState === 'failed') {
        ctx.fillStyle = 'rgba(59, 42,58, 0.6)'
        ctx.fillRect(0, 0, W, H)
        ctx.fillStyle = '#FBF5E8'
        ctx.textAlign = 'center'
        ctx.font = '64px Chewy, sans-serif'
        ctx.fillText('Oh noo!', W/2, 230)
        ctx.textAlign = 'left'
        drawSign(AGAIN_BTN, 'Try again', '#E8902E')
        drawSign(PLACES_BTN, 'All places', '#C2413B')
    }
}

let soundOn = localStorage.getItem('whoosh-sound') !== 'off'

function loadSound(src, volume) {
    const sound = new Audio(src)
    sound.volume = volume
    return sound
}

const SOUNDS = {
    flame: loadSound('sounds/flame.mp3', 0.4),
    orb: loadSound('sounds/orb.mp3', 0.6),
    card: loadSound('sounds/card.mp3', 0.6),
    bump: loadSound('sounds/bump.mp3', 0.6),
    win: loadSound('sounds/win.mp3', 0.6),
    lose: loadSound('sounds/lose.mp3', 0.6)
}
SOUNDS.flame.loop = true

function playSound(name){
    if (!soundOn) return
    SOUNDS[name].currentTime = 0
    SOUNDS[name].play().catch(function() {})
}

function updateFlameSound(){
    const burning = gameState === 'playing' && isUpHeld() && player.flame > 0
    if (burning && soundOn) {
        if (SOUNDS.flame.paused) SOUNDS.flame.play().catch(function (){})
    } else {
        SOUNDS.flame.pause()
    }
}

let lastTime = performance.now();

function gameLoop(now) {
    let dt = (now - lastTime) / 1000;
    lastTime = now;
    if (dt > 0.05) dt = 0.05;

    if (gameState === 'playing') update(dt)
    draw()
    updateFlameSound()

    requestAnimationFrame(gameLoop)
}
requestAnimationFrame(gameLoop);