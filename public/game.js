const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const coinsEl = document.getElementById("coins");
const connectionEl = document.getElementById("connection");
const connectionWrap = connectionEl.parentElement;
const socket = io();

const WORLD_WIDTH = 2600;
const GRAVITY = 0.62;
const keys = {};
let remote = { x: 0, jump: false, action: false };
let previousJump = false;
let cameraX = 0;
let score = 0;
let won = false;

const platforms = [
  {x:0,y:470,w:520,h:70}, {x:610,y:420,w:230,h:120},
  {x:930,y:365,w:210,h:175}, {x:1230,y:430,w:270,h:110},
  {x:1580,y:370,w:220,h:170}, {x:1880,y:440,w:300,h:100},
  {x:2240,y:390,w:360,h:150}
];
const coins = [
  {x:260,y:410,taken:false},{x:700,y:360,taken:false},
  {x:1010,y:305,taken:false},{x:1350,y:370,taken:false},
  {x:1660,y:310,taken:false},{x:2010,y:380,taken:false},
  {x:2380,y:330,taken:false}
];
const player = {x:70,y:390,w:34,h:48,vx:0,vy:0,onGround:false,face:1};

function reset() {
  player.x=70; player.y=390; player.vx=0; player.vy=0;
  cameraX=0; score=0; won=false;
  coins.forEach(c => c.taken=false);
  coinsEl.textContent=score;
}
socket.on("connect", () => {
  connectionEl.textContent="Controller connected";
  connectionWrap.classList.add("connected");
});
socket.on("disconnect", () => {
  connectionEl.textContent="Waiting for controller";
  connectionWrap.classList.remove("connected");
});
socket.on("controller-input", input => { remote = input; });

window.addEventListener("keydown", e => {
  keys[e.code]=true;
  if(["ArrowLeft","ArrowRight","Space","ArrowUp"].includes(e.code)) e.preventDefault();
  if(e.code==="KeyR") reset();
});
window.addEventListener("keyup", e => { keys[e.code]=false; });

function update() {
  if (won) return;
  const left = keys.ArrowLeft || keys.KeyA;
  const right = keys.ArrowRight || keys.KeyD;
  const direction = (right?1:0) - (left?1:0);
  const move = Math.abs(direction) > 0 ? direction : remote.x;
  player.vx = move * 4.3;
  if (move) player.face = Math.sign(move);

  const jumpNow = keys.Space || keys.ArrowUp || remote.jump;
  if (jumpNow && !previousJump && player.onGround) {
    player.vy = -12.5;
    player.onGround = false;
  }
  previousJump = jumpNow;

  player.vy += GRAVITY;
  if (player.vy > 14) player.vy = 14;
  player.x += player.vx;
  player.x = Math.max(0, Math.min(WORLD_WIDTH-player.w, player.x));

  const oldBottom = player.y + player.h;
  player.y += player.vy;
  player.onGround = false;
  for (const p of platforms) {
    const overlapsX = player.x + player.w > p.x && player.x < p.x + p.w;
    const crossedTop = oldBottom <= p.y && player.y + player.h >= p.y;
    if (overlapsX && crossedTop && player.vy >= 0) {
      player.y = p.y - player.h;
      player.vy = 0;
      player.onGround = true;
    }
  }
  if (player.y > canvas.height + 150) reset();

  for (const c of coins) {
    if (!c.taken && Math.hypot((player.x+player.w/2)-c.x,(player.y+player.h/2)-c.y)<30) {
      c.taken=true; score++; coinsEl.textContent=score;
    }
  }
  if (player.x > 2480) won=true;
  cameraX = Math.max(0, Math.min(WORLD_WIDTH-canvas.width, player.x-canvas.width*0.36));
}

function drawBackground() {
  const sky = ctx.createLinearGradient(0,0,0,canvas.height);
  sky.addColorStop(0,"#79cafa"); sky.addColorStop(1,"#d6f4ff");
  ctx.fillStyle=sky; ctx.fillRect(0,0,canvas.width,canvas.height);
  // Distant hills
  for(let i=0;i<8;i++){
    const x=((i*210-cameraX*0.25)%(canvas.width+260))-130;
    ctx.fillStyle=i%2?"#8bcf9e":"#a6dfad";
    ctx.beginPath(); ctx.arc(x,420,125,Math.PI,0); ctx.fill();
  }
  // Clouds
  for(let i=0;i<6;i++){
    const x=((i*260-cameraX*0.12)%(canvas.width+180))-80;
    ctx.fillStyle="#ffffffcc";
    ctx.beginPath(); ctx.arc(x,95+(i%3)*38,24,0,Math.PI*2);
    ctx.arc(x+25,88+(i%3)*38,31,0,Math.PI*2);
    ctx.arc(x+54,98+(i%3)*38,22,0,Math.PI*2); ctx.fill();
  }
}
function drawWorld() {
  ctx.save(); ctx.translate(-cameraX,0);
  for(const p of platforms){
    ctx.fillStyle="#9b633c"; ctx.fillRect(p.x,p.y,p.w,p.h);
    ctx.fillStyle="#55b85c"; ctx.fillRect(p.x,p.y,p.w,13);
    ctx.fillStyle="#c18a55";
    for(let x=p.x+18;x<p.x+p.w-8;x+=42) ctx.fillRect(x,p.y+30,17,7);
  }
  for(const c of coins){
    if(c.taken) continue;
    ctx.fillStyle="#f6b92f"; ctx.beginPath(); ctx.arc(c.x,c.y,11,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle="#fff0a6"; ctx.lineWidth=3; ctx.stroke();
    ctx.fillStyle="#fff4bf"; ctx.fillRect(c.x-2,c.y-6,3,12);
  }
  // Goal flag
  ctx.fillStyle="#46536f"; ctx.fillRect(2530,285,7,105);
  ctx.fillStyle="#ff647c"; ctx.beginPath(); ctx.moveTo(2537,287); ctx.lineTo(2590,305); ctx.lineTo(2537,324); ctx.fill();

  // Pixel-style hero
  ctx.fillStyle="#26385d"; ctx.fillRect(player.x+5,player.y+8,24,36);
  ctx.fillStyle="#f6c59c"; ctx.fillRect(player.x+7,player.y,22,20);
  ctx.fillStyle="#e85e65"; ctx.fillRect(player.x+4,player.y-4,27,9);
  ctx.fillStyle="#fff"; ctx.fillRect(player.x+(player.face>0?21:9),player.y+7,6,6);
  ctx.fillStyle="#26385d"; ctx.fillRect(player.x+8,player.y+42,7,6); ctx.fillRect(player.x+22,player.y+42,7,6);
  ctx.restore();
}
function drawOverlay() {
  if(!won) return;
  ctx.fillStyle="#101526bb"; ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.textAlign="center";
  ctx.fillStyle="#fff"; ctx.font="bold 46px system-ui";
  ctx.fillText("LEVEL COMPLETE!",canvas.width/2,canvas.height/2-10);
  ctx.font="20px system-ui"; ctx.fillText(`You collected ${score} coins · Press R to play again`,canvas.width/2,canvas.height/2+34);
}
function frame() {
  update(); drawBackground(); drawWorld(); drawOverlay();
  requestAnimationFrame(frame);
}
reset();
frame();