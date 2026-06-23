const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('highScore');
const overlay = document.getElementById('overlay');
const startState = document.getElementById('startState');
const gameOverState = document.getElementById('gameOverState');
const startButton = document.getElementById('startButton');
const restartButton = document.getElementById('restartButton');
const homeButton = document.getElementById('homeButton');
const finalScoreEl = document.getElementById('finalScore');
const finalHighScoreEl = document.getElementById('finalHighScore');

const touchJump = document.getElementById('touchJump');
const touchDuck = document.getElementById('touchDuck');

const diffEasyBtn = document.getElementById('diffEasy');
const diffNormalBtn = document.getElementById('diffNormal');
const diffHardBtn = document.getElementById('diffHard');

let isPlaying = false;
let isGameOver = false;
let score = 0;
let highScore = parseInt(localStorage.getItem('dino_high_score')) || 0;
highScoreEl.textContent = String(highScore).padStart(5, '0');

let difficulty = 'normal';
let gameSpeed = 7.0;
let minSpawnInterval = 75;
let maxSpawnInterval = 120;

function setDifficulty(level) {
    difficulty = level;
    
    [diffEasyBtn, diffNormalBtn, diffHardBtn].forEach(btn => {
        btn.className = "py-2 px-3 rounded-lg border text-sm font-bold transition-all duration-200 border-slate-700 text-slate-400 hover:text-slate-200";
    });

    if (level === 'easy') {
        diffEasyBtn.className = "py-2 px-3 rounded-lg border text-sm font-bold transition-all duration-200 border-green-500 bg-green-500/10 text-green-400 shadow-md shadow-green-500/10";
        gameSpeed = 5.2; minSpawnInterval = 110; maxSpawnInterval = 175;
    } else if (level === 'normal') {
        diffNormalBtn.className = "py-2 px-3 rounded-lg border text-sm font-bold transition-all duration-200 border-yellow-500 bg-yellow-500/10 text-yellow-400 shadow-md shadow-yellow-500/10";
        gameSpeed = 7.0; minSpawnInterval = 75; maxSpawnInterval = 120;
    } else if (level === 'hard') {
        diffHardBtn.className = "py-2 px-3 rounded-lg border text-sm font-bold transition-all duration-200 border-rose-500 bg-rose-500/10 text-rose-400 shadow-md shadow-rose-500/10";
        gameSpeed = 9.2; minSpawnInterval = 40; maxSpawnInterval = 75;
    }
}

diffEasyBtn.addEventListener('click', () => setDifficulty('easy'));
diffNormalBtn.addEventListener('click', () => setDifficulty('normal'));
diffHardBtn.addEventListener('click', () => setDifficulty('hard'));

let frameCount = 0;
function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const VIEW_WIDTH = 800;
const VIEW_HEIGHT = 400;

function scaleX(val) { return (val / VIEW_WIDTH) * (canvas.width / window.devicePixelRatio); }
function scaleY(val) { return (val / VIEW_HEIGHT) * (canvas.height / window.devicePixelRatio); }

const keys = { jump: false, duck: false };

const dino = {
    x: 80, y: 320, baseY: 320, width: 52, height: 60, duckHeight: 35,
    vy: 0, gravity: 0.65, jumpForce: -13.5, isJumping: false, isDucking: false, animFrame: 0,
    
    reset() {
        this.y = this.baseY; this.vy = 0; this.isJumping = false; this.isDucking = false;
    },

    update() {
        if (keys.duck && !this.isJumping) {
            this.isDucking = true; this.height = this.duckHeight; this.y = this.baseY + (60 - this.duckHeight);
        } else {
            this.isDucking = false; this.height = 60; if (!this.isJumping) this.y = this.baseY;
        }

        if (keys.jump && !this.isJumping && !this.isDucking) {
            this.vy = this.jumpForce; this.isJumping = true;
        }

        if (this.isJumping) {
            this.vy += this.gravity; this.y += this.vy;
            if (this.y >= this.baseY) { this.y = this.baseY; this.vy = 0; this.isJumping = false; }
        }

        if (frameCount % 6 === 0) { this.animFrame = (this.animFrame + 1) % 4; }
    },

    draw() {
        ctx.save();
        ctx.translate(scaleX(this.x), scaleY(this.y));
        const w = scaleX(this.width), h = scaleY(this.height);
        const dinoGreen = '#22c55e', bellyGreen = '#86efac', spikeOrange = '#f97316';

        if (this.isDucking) {
            ctx.fillStyle = dinoGreen; ctx.beginPath(); ctx.moveTo(w * 0.1, h * 0.7); ctx.quadraticCurveTo(0, h * 0.5, -w * 0.15, h * 0.6); ctx.quadraticCurveTo(-w * 0.05, h * 0.85, w * 0.2, h * 0.9); ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.roundRect(w * 0.05, h * 0.4, w * 0.75, h * 0.6, scaleX(14)); ctx.fill();
            ctx.fillStyle = bellyGreen; ctx.beginPath(); ctx.roundRect(w * 0.25, h * 0.65, w * 0.4, h * 0.35, scaleX(10)); ctx.fill();
            ctx.fillStyle = dinoGreen; ctx.beginPath(); ctx.roundRect(w * 0.5, h * 0.2, w * 0.45, h * 0.65, scaleX(12)); ctx.fill();
            ctx.fillStyle = spikeOrange; ctx.beginPath(); ctx.moveTo(w * 0.2, h * 0.4); ctx.lineTo(w * 0.25, h * 0.25); ctx.lineTo(w * 0.3, h * 0.4); ctx.moveTo(w * 0.4, h * 0.4); ctx.lineTo(w * 0.45, h * 0.25); ctx.lineTo(w * 0.5, h * 0.4); ctx.fill();
            ctx.strokeStyle = '#1e293b'; ctx.lineWidth = scaleX(2.5); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(w * 0.76, h * 0.52, scaleX(4), Math.PI, 0, false); ctx.stroke();
            ctx.fillStyle = '#f43f5e'; ctx.beginPath(); ctx.arc(w * 0.8, h * 0.65, scaleX(3.5), 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)'; ctx.lineWidth = scaleX(2.5); ctx.beginPath(); ctx.ellipse(w * 0.7, h * 0.45, scaleX(18), scaleX(15), 0, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'; ctx.beginPath(); ctx.arc(w * 0.62, h * 0.35, scaleX(5), Math.PI * 1.2, Math.PI * 1.7); ctx.stroke();
        } else {
            ctx.fillStyle = dinoGreen; ctx.beginPath(); ctx.moveTo(w * 0.1, h * 0.5); const tailY = this.isJumping ? h * 0.65 : h * 0.55; ctx.quadraticCurveTo(-w * 0.18, tailY, -w * 0.2, h * 0.45); ctx.quadraticCurveTo(-w * 0.08, h * 0.72, w * 0.2, h * 0.75); ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.roundRect(w * 0.05, h * 0.4, w * 0.68, h * 0.42, scaleX(16)); ctx.fill();
            ctx.fillStyle = bellyGreen; ctx.beginPath(); ctx.roundRect(w * 0.3, h * 0.5, w * 0.32, h * 0.28, scaleX(12)); ctx.fill();
            ctx.fillStyle = dinoGreen; ctx.beginPath(); ctx.roundRect(w * 0.22, h * 0.02, w * 0.65, h * 0.48, scaleX(18)); ctx.fill();
            ctx.fillStyle = spikeOrange; ctx.beginPath(); ctx.moveTo(w * 0.15, h * 0.4); ctx.lineTo(w * 0.1, h * 0.28); ctx.lineTo(w * 0.22, h * 0.4); ctx.moveTo(w * 0.32, h * 0.02); ctx.lineTo(w * 0.38, -h * 0.08); ctx.lineTo(w * 0.44, h * 0.02); ctx.moveTo(w * 0.52, h * 0.02); ctx.lineTo(w * 0.58, -h * 0.08); ctx.lineTo(w * 0.64, h * 0.02); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(w * 0.62, h * 0.2, scaleX(9), 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(w * 0.64, h * 0.2, scaleX(6.5), 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(w * 0.61, h * 0.16, scaleX(2.5), 0, Math.PI * 2); ctx.arc(w * 0.68, h * 0.24, scaleX(1.2), 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#1e293b'; ctx.lineWidth = scaleX(2); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(w * 0.74, h * 0.33, scaleX(3.5), 0, Math.PI); ctx.stroke();
            ctx.fillStyle = '#f43f5e'; ctx.beginPath(); ctx.arc(w * 0.52, h * 0.3, scaleX(4), 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = dinoGreen; ctx.beginPath(); ctx.roundRect(w * 0.68, h * 0.48, w * 0.12, h * 0.1, scaleX(3)); ctx.fill();
            ctx.fillStyle = '#16a34a';
            if (this.isJumping) {
                ctx.roundRect(w * 0.2, h * 0.78, w * 0.13, h * 0.18, scaleX(4)); ctx.roundRect(w * 0.45, h * 0.78, w * 0.13, h * 0.14, scaleX(4));
            } else {
                const leg1H = this.animFrame % 2 === 0 ? h * 0.2 : h * 0.1; const leg2H = this.animFrame % 2 === 0 ? h * 0.1 : h * 0.2;
                ctx.roundRect(w * 0.2, h * 0.78, w * 0.13, leg1H, scaleX(4)); ctx.roundRect(w * 0.45, h * 0.78, w * 0.13, leg2H, scaleX(4));
            }
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)'; ctx.lineWidth = scaleX(2.5); ctx.beginPath(); ctx.arc(w * 0.55, h * 0.22, scaleX(27), 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)'; ctx.beginPath(); ctx.arc(w * 0.55, h * 0.22, scaleX(25), Math.PI * 1.2, Math.PI * 1.6); ctx.stroke();
            ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.roundRect(-w * 0.08, h * 0.45, w * 0.18, h * 0.22, scaleX(4)); ctx.fill();
            ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = scaleX(2); ctx.strokeRect(-w * 0.05, h * 0.45, w * 0.15, h * 0.22);
        }
        ctx.restore();
    }
};

class Obstacle {
    constructor() {
        const types = ['rock', 'ufo', 'drone'];
        this.type = types[Math.floor(Math.random() * types.length)];
        this.x = VIEW_WIDTH + 50;
        
        if (this.type === 'rock') {
            this.width = Math.random() > 0.5 ? 45 : 30; this.height = Math.random() > 0.5 ? 60 : 45; this.y = VIEW_HEIGHT - 50 - this.height;
        } else if (this.type === 'ufo') {
            this.width = 50; this.height = 35; this.y = VIEW_HEIGHT - 110;
        } else { 
            this.width = 40; this.height = 30; this.y = VIEW_HEIGHT - 165;
        }
    }
    update() { this.x -= gameSpeed; }
    draw() {
        ctx.save(); ctx.translate(scaleX(this.x), scaleY(this.y));
        const w = scaleX(this.width), h = scaleY(this.height);
        if (this.type === 'rock') {
            ctx.fillStyle = '#64748b'; ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(w * 0.2, h * 0.4); ctx.lineTo(w * 0.5, 0); ctx.lineTo(w * 0.8, h * 0.3); ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#475569'; ctx.beginPath(); ctx.arc(w * 0.3, h * 0.5, w * 0.15, 0, Math.PI * 2); ctx.arc(w * 0.65, h * 0.6, w * 0.1, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#10b981'; ctx.fillRect(w * 0.4, h * 0.1, w * 0.15, h * 0.1);
        } else if (this.type === 'ufo') {
            ctx.fillStyle = '#a855f7'; ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.6, w * 0.5, h * 0.3, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#c084fc'; ctx.beginPath(); ctx.arc(w * 0.5, h * 0.4, w * 0.25, Math.PI, 0); ctx.fill();
            ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(w * 0.25, h * 0.65, scaleX(3), 0, Math.PI * 2); ctx.arc(w * 0.5, h * 0.65, scaleX(3), 0, Math.PI * 2); ctx.arc(w * 0.75, h * 0.65, scaleX(3), 0, Math.PI * 2); ctx.fill();
        } else if (this.type === 'drone') {
            ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.roundRect(w * 0.2, h * 0.2, w * 0.6, h * 0.6, scaleX(5)); ctx.fill();
            ctx.fillStyle = '#fecdd3'; ctx.beginPath(); ctx.arc(w * 0.5, h * 0.5, scaleX(5), 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#991b1b'; ctx.fillRect(0, h * 0.4, w * 0.2, h * 0.2); ctx.fillRect(w * 0.8, h * 0.4, w * 0.2, h * 0.2);
        }
        ctx.restore();
    }
}

class Star {
    constructor() {
        this.x = Math.random() * VIEW_WIDTH; this.y = Math.random() * (VIEW_HEIGHT - 100); this.size = Math.random() * 2.5 + 0.5; this.speed = Math.random() * 0.4 + 0.1; this.twinkleFactor = Math.random() * 0.05 + 0.02;
    }
    update() {
        const speedMult = isPlaying ? (gameSpeed / 7.0) : 1.0; this.x -= this.speed * speedMult; if (this.x < -10) this.x = VIEW_WIDTH + 10;
    }
    draw() {
        const pulse = Math.sin(frameCount * this.twinkleFactor) * 0.3 + 0.7; ctx.fillStyle = `rgba(168, 85, 247, ${pulse})`; ctx.beginPath(); ctx.arc(scaleX(this.x), scaleY(this.y), scaleX(this.size), 0, Math.PI * 2); ctx.fill();
    }
}

class ShootingStar {
    constructor() { this.reset(); }
    reset() { this.x = Math.random() * VIEW_WIDTH + VIEW_WIDTH * 0.2; this.y = Math.random() * (VIEW_HEIGHT * 0.4); this.length = Math.random() * 50 + 30; this.speed = Math.random() * 4 + 4; this.alpha = 1.0; }
    update() { this.x -= this.speed; this.y += this.speed * 0.35; this.alpha -= 0.02; if (this.alpha <= 0 || this.x < -50) this.reset(); }
    draw() {
        ctx.save(); const grad = ctx.createLinearGradient(scaleX(this.x), scaleY(this.y), scaleX(this.x + this.length), scaleY(this.y - this.length * 0.35)); grad.addColorStop(0, `rgba(255, 255, 255, ${this.alpha})`); grad.addColorStop(1, 'rgba(236, 72, 153, 0)');
        ctx.strokeStyle = grad; ctx.lineWidth = scaleX(1.5); ctx.beginPath(); ctx.moveTo(scaleX(this.x), scaleY(this.y)); ctx.lineTo(scaleX(this.x + this.length), scaleY(this.y - this.length * 0.35)); ctx.stroke(); ctx.restore();
    }
}

const stars = []; for (let i = 0; i < 45; i++) stars.push(new Star());
const shootingStars = [new ShootingStar(), new ShootingStar()];

function drawGround() {
    ctx.strokeStyle = 'rgba(168, 85, 247, 0.4)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, scaleY(VIEW_HEIGHT - 50)); ctx.lineTo(scaleX(VIEW_WIDTH), scaleY(VIEW_HEIGHT - 50)); ctx.stroke();
    ctx.strokeStyle = 'rgba(236, 72, 153, 0.15)'; ctx.lineWidth = 1; const segmentWidth = 40; const offset = (frameCount * gameSpeed) % segmentWidth;
    for (let x = -offset; x < VIEW_WIDTH; x += segmentWidth) { ctx.beginPath(); ctx.moveTo(scaleX(x), scaleY(VIEW_HEIGHT - 50)); ctx.lineTo(scaleX(x - 20), scaleY(VIEW_HEIGHT)); ctx.stroke(); }
}

let obstacles = [];
let nextObstacleSpawn = 80;

function checkCollision(rect1, rect2) {
    const marginX = 8, marginY = 6;
    return (rect1.x + marginX < rect2.x + rect2.width - marginX && rect1.x + rect1.width - marginX > rect2.x + marginX && rect1.y + marginY < rect2.y + rect2.height - marginY && rect1.y + rect1.height - marginY > rect2.y + marginY);
}

function update() {
    frameCount++;
    stars.forEach(star => star.update());
    shootingStars.forEach(ss => ss.update());

    if (!isPlaying || isGameOver) return;

    if (frameCount % 5 === 0) { score += 1; scoreEl.textContent = String(score).padStart(5, '0'); }

    dino.update();

    nextObstacleSpawn--;
    if (nextObstacleSpawn <= 0) {
        obstacles.push(new Obstacle());
        nextObstacleSpawn = Math.floor(Math.random() * (maxSpawnInterval - minSpawnInterval)) + minSpawnInterval;
    }

    for (let i = obstacles.length - 1; i >= 0; i--) {
        const obs = obstacles[i]; obs.update();
        if (obs.x < -100) { obstacles.splice(i, 1); continue; }
        if (checkCollision(dino, obs)) { triggerGameOver(); break; }
    }
}

function draw() {
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#090514'); grad.addColorStop(0.5, '#120a2a'); grad.addColorStop(1, '#05020a');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, canvas.width, canvas.height);

    stars.forEach(star => star.draw()); shootingStars.forEach(ss => ss.draw());
    drawGround(); obstacles.forEach(obs => obs.draw()); dino.draw();
}

let lastTime = 0, accumulator = 0; const FIXED_DELTA = 1000 / 60;

function gameLoop(timestamp) {
    if (!timestamp) { requestAnimationFrame(gameLoop); return; }
    if (!lastTime) lastTime = timestamp; let elapsed = timestamp - lastTime; lastTime = timestamp;
    if (elapsed > 100) elapsed = 100;
    accumulator += elapsed;
    while (accumulator >= FIXED_DELTA) { update(); accumulator -= FIXED_DELTA; }
    draw();
    requestAnimationFrame(gameLoop);
}

function startGame() {
    isGameOver = false; isPlaying = true; score = 0; frameCount = 0;
    setDifficulty(difficulty);
    obstacles = []; nextObstacleSpawn = 80; dino.reset();
    overlay.classList.add('hidden'); startState.classList.add('hidden'); gameOverState.classList.add('hidden');
}

function triggerGameOver() {
    isPlaying = false; isGameOver = true;
    if (score > highScore) { highScore = score; localStorage.setItem('dino_high_score', highScore); highScoreEl.textContent = String(highScore).padStart(5, '0'); }
    finalScoreEl.textContent = score; finalHighScoreEl.textContent = String(highScore).padStart(5, '0');
    overlay.classList.remove('hidden'); gameOverState.classList.remove('hidden'); startState.classList.add('hidden'); 
}

homeButton.addEventListener('click', () => {
    isGameOver = false; isPlaying = false;
    overlay.classList.remove('hidden'); startState.classList.remove('hidden'); gameOverState.classList.add('hidden');
});

window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); if (!isPlaying && !isGameOver) startGame(); else if (isGameOver) startGame(); else keys.jump = true; }
    if (e.code === 'ArrowDown') { e.preventDefault(); keys.duck = true; }
});
window.addEventListener('keyup', (e) => { if (e.code === 'Space' || e.code === 'ArrowUp') keys.jump = false; if (e.code === 'ArrowDown') keys.duck = false; });
startButton.addEventListener('click', startGame); restartButton.addEventListener('click', startGame);

const handleJumpStart = (e) => { e.preventDefault(); if (!isPlaying && !isGameOver) startGame(); else if (isGameOver) startGame(); else keys.jump = true; };
const handleJumpEnd = () => { keys.jump = false; };
const handleDuckStart = (e) => { e.preventDefault(); keys.duck = true; };
const handleDuckEnd = () => { keys.duck = false; };

touchJump.addEventListener('touchstart', handleJumpStart); touchJump.addEventListener('touchend', handleJumpEnd); touchJump.addEventListener('mousedown', handleJumpStart); touchJump.addEventListener('mouseup', handleJumpEnd);
touchDuck.addEventListener('touchstart', handleDuckStart); touchDuck.addEventListener('touchend', handleDuckEnd); touchDuck.addEventListener('mousedown', handleDuckStart); touchDuck.addEventListener('mouseup', handleDuckEnd);
window.addEventListener('mouseup', () => { keys.jump = false; keys.duck = false; });

setDifficulty('normal');
draw();
requestAnimationFrame(gameLoop);
