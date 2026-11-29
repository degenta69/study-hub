/* Fig 1 · Card catalog: an index lookup vs a full table scan.
   The object: a library card catalog. 12 drawers x 100 cards = 1,200 rows.
   Index (sorted drawers + labels): read the labels, open ONE drawer, binary-search ~7 cards.
   Heap (unsorted): open drawers in order and read every card until the key turns up. */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { k, figurePage } from "../page.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const W = 640, H = 430;

/* ---------- model (shared with the page) ---------- */
const COLS = 4, ROWS = 3, PER = 100, N = COLS * ROWS * PER;
const MODEL = `
const COLS=${COLS},ROWS=${ROWS},PER=${PER},N=${N};
/* drawers are numbered 0..11 left-to-right, top row first, the way a catalog is read */
function drawerOf(i){var row=Math.floor(i/COLS);return {c:i%COLS,r:ROWS-1-row};}
function indexLookup(key){var d=Math.floor((key-1)/PER),slot=(key-1)%PER,reads=0,lo=0,hi=PER-1;while(lo<=hi){var mid=(lo+hi)>>1;reads++;if(mid===slot)break;if(mid<slot)lo=mid+1;else hi=mid-1;}return {drawer:d,slot:slot,cards:reads,drawers:1};}
/* in a heap the rows are in insertion order, not key order: a fixed shuffle */
function heapPos(key){return ((key*7919)%N+N)%N;}
function scanLookup(key){var p=heapPos(key);return {drawer:Math.floor(p/PER),slot:p%PER,cards:p+1,drawers:Math.floor(p/PER)+1};}
`;

/* ---------- world ---------- */
const PLINTH = { x: -126, y: -48, w: 252, d: 104, r: 4 };
const PL_H = 10, FOOT_H = 6;
const CARC = { x: -116, y: -40, w: 232, d: 80, r: 2 };
const FRONT = CARC.y + CARC.d;            // y = 40, the drawer face plane
const DW = 52, DH = 30, GAP = 4;
const CARC_H = ROWS * DH + (ROWS + 1) * GAP; // 106
const dx0 = (c) => CARC.x + GAP + c * (DW + GAP);
const dz0 = (r) => GAP + r * (DH + GAP);

const P = k.fitProjection(
  [...k.boxCorners(PLINTH, -PL_H - FOOT_H, 0), ...k.boxCorners({ x: CARC.x - 3, y: CARC.y - 3, w: CARC.w + 6, d: CARC.d + 6 }, 0, CARC_H + 9), [dx0(0), FRONT + 64, dz0(0)]],
  W, H, { pad: 26, azimuth: 58 },
);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (pts, style) => k.dotsSvg(pts, style);
const byDepth = (pts) => [...pts].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));

function base() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLINTH, -PL_H - FOOT_H, PL_H, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(PLINTH, 16))) {
    out.push(S(k.slabOf({ x: x - 7, y: y - 7, w: 14, d: 14, r: 2 }, -PL_H - FOOT_H, 1.6, P, 3), { tone: "lo" }));
    out.push(S(k.slabOf({ x: x - 5.5, y: y - 5.5, w: 11, d: 11, r: 1.5 }, -PL_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 3, 0.4), { tone: "mid" }));
  }
  const seam = k.sideSeam(PLINTH, -PL_H / 2, P, 6);
  out.push(S(k.slabOf(PLINTH, -PL_H, PL_H, P, 6, 1.2), { tone: "mid", inner: L(seam, { tone: "faint" }) }));
  // brass ruler strip along the front edge of the plinth: shelf positions every 4 units
  const strip = { x: CARC.x + 2, y: PLINTH.y + PLINTH.d - 10, w: CARC.w - 4, d: 6, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const t = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 4, 5, strip.y + 0.8, 0.6, [1.8, 3.4], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(D([at([strip.x + 2, strip.y + 3, 0.6]), at([strip.x + strip.w - 2, strip.y + 3, 0.6])], { size: 0.45 }));
  // label plate on the plinth, right of the carcass front
  const plate = { x: CARC.x + CARC.w - 44, y: FRONT + 2, w: 38, d: 6, r: 1 };
  out.push(S(k.slabOf(plate, 0, 0.8, P, 3), { tone: "lo", crease: "none" }));
  out.push(L(k.planOutline(k.insetPlan(plate, 1.2), 0.8, P, 3), { tone: "faint" }));
  [[4, 26], [4, 18]].forEach(([dx, len], i) => out.push(L(k.lineOnTop([plate.x + dx, plate.y + 2.2 + i * 1.8], [plate.x + dx + len, plate.y + 2.2 + i * 1.8], 0.8, P), { tone: "lo", free: true })));
  out.push(D([at([plate.x + 2, plate.y + 3, 0.8]), at([plate.x + plate.w - 2, plate.y + 3, 0.8])], { size: 0.4 }));
  // corner screws on the plinth top
  const screws = [[PLINTH.x + 6, PLINTH.y + 6], [PLINTH.x + PLINTH.w - 6, PLINTH.y + 6], [PLINTH.x + 6, PLINTH.y + PLINTH.d - 6], [PLINTH.x + PLINTH.w - 6, PLINTH.y + PLINTH.d - 6]];
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 1.8, 0, P, 14)).join(""), { tone: "lo" }), D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.45 }));
  return out.join("");
}

function carcass() {
  const out = [];
  // toe kick, body, crown
  out.push(S(k.slabOf(k.insetPlan(CARC, -1), 0, 2, P, 3), { tone: "lo" }));
  out.push(S(k.slabOf(CARC, 2, CARC_H - 2, P, 3, 0.6), { tone: "mid", inner: L(k.sideSeam(CARC, CARC_H - 8, P, 3), { tone: "faint" }) }));
  // raised panel on the visible side (x max face)
  const side = { x: CARC.x + CARC.w, y: CARC.y + 8, w: 1.2, d: CARC.d - 16, r: 0.6 };
  out.push(S(k.slabOf(side, 12, CARC_H - 24, P, 2, 0.4), { tone: "mid", crease: "faint" }));
  // crown moulding: two steps
  out.push(S(k.slabOf(k.insetPlan(CARC, -1.6), CARC_H, 3, P, 3, 0.5), { tone: "mid" }));
  const crown = k.insetPlan(CARC, -3.4);
  out.push(S(k.slabOf(crown, CARC_H + 3, 4, P, 3, 1), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(crown, 5), CARC_H + 7, P, 3), { tone: "faint" }));
  // brass reading ledge on top: where the drawer labels would be checked
  out.push(D(k.corners(crown, 6).map(([x, y]) => at([x, y, CARC_H + 7])), { size: 0.45 }));
  // frame rails between drawers, drawn on the face: horizontal rails edge to edge
  const rails = [];
  for (let r = 1; r < ROWS; r++) { const z = dz0(r) - GAP / 2; rails.push(k.segment([CARC.x, FRONT, z], [CARC.x + CARC.w, FRONT, z], P)); }
  for (let c = 1; c < COLS; c++) { const x = dx0(c) - GAP / 2; rails.push(k.segment([x, FRONT, 2], [x, FRONT, CARC_H], P)); }
  out.push(L(rails.join(""), { tone: "lo" }));
  return out.join("");
}

/* one drawer: tray (if pulled out by `out`), cards, then the panel. Built in Node for the closed
   state and again in the page (same function, via toString) while a drawer moves. */
function drawerSvg(c, r, out, lift, litSlot, P, k) {
  const DW = 52, DH = 30, GAP = 4, FRONT = 40, CX = -116;
  const x0 = CX + GAP + c * (DW + GAP), z0 = GAP + r * (DH + GAP);
  const S = (p, s) => k.solidSvg(p, s), L = (d, s) => k.lineSvg(d, s);
  const parts = [];
  if (out > 0.5) {
    // the dark opening the drawer came out of, then its side walls
    const hole = [[x0 + 1, FRONT, z0 + 1], [x0 + DW - 1, FRONT, z0 + 1], [x0 + DW - 1, FRONT, z0 + DH - 1], [x0 + 1, FRONT, z0 + DH - 1]].map((q) => k.iso(q, P));
    parts.push(`<path class="iso-shade" data-shade="0" d="M${hole.map((q) => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L')}Z"/>`);
    parts.push(L(k.segment([x0 + 1, FRONT, z0 + 1], [x0 + DW - 1, FRONT, z0 + 1], P) + k.segment([x0 + DW - 1, FRONT, z0 + 1], [x0 + DW - 1, FRONT, z0 + DH - 1], P) + k.segment([x0 + DW - 1, FRONT, z0 + DH - 1], [x0 + 1, FRONT, z0 + DH - 1], P) + k.segment([x0 + 1, FRONT, z0 + DH - 1], [x0 + 1, FRONT, z0 + 1], P), { tone: "lo" }));
    const tray = { x: x0 + 2.5, y: FRONT, w: DW - 5, d: out, r: 0.6 };
    parts.push(S(k.slabOf(tray, z0 + 1.5, DH - 8, P, 2, 0.4), { tone: "mid" }));
    const well = k.insetPlan(tray, 1.6);
    if (well.d > 1) parts.push(L(k.planOutline(well, z0 + DH - 6.5, P, 2), { tone: "lo" }));
    // index cards stand on edge every 3 units, sorted front to back; draw back to front
    const cardsVisible = [];
    for (let j = 0; j < 24; j++) {
      const y = FRONT + out - 3 - j * 3;
      if (y < FRONT + 1.5) break;
      cardsVisible.push({ j, y });
    }
    cardsVisible.reverse().forEach(({ j, y }) => {
      const lit = j === litSlot;
      const dz = lit ? lift : 0;
      const card = { x: x0 + 5, y, w: DW - 10, d: 0.5, r: 0.2 };
      parts.push(S(k.slabOf(card, z0 + 3 + dz, DH - 7.5, P, 1), lit ? { tone: "hi", lit: true, crease: "none" } : { tone: "hi", crease: "none" }));
      if (j % 5 === 0 && !lit) parts.push(S(k.slabOf({ x: x0 + 5 + (j % 10 === 0 ? 4 : 28), y, w: 9, d: 0.5, r: 0.2 }, z0 + DH - 4.5, 1.8, P, 1), { tone: "mid", crease: "none" }));
    });
    // the drawer rod that keeps cards from being lifted out runs along the bottom
    parts.push(L(k.segment([x0 + DW / 2, FRONT + 0.5, z0 + 4], [x0 + DW / 2, FRONT + out, z0 + 4], P), { tone: "faint" }));
  }
  const y = FRONT + out;
  const panel = { x: x0, y, w: DW, d: 2.4, r: 0.8 };
  parts.push(S(k.slabOf(panel, z0, DH, P, 2, 0.5), { tone: "mid" }));
  // brass label holder with its card (rule lines stand for the printed range)
  const yh = y + 2.4;
  parts.push(S(k.slabOf({ x: x0 + 16, y: yh, w: 20, d: 0.9, r: 0.3 }, z0 + 18, 8, P, 1), { tone: "hi", crease: "lo" }));
  parts.push(L(k.segment([x0 + 19, yh + 0.9, z0 + 23.2], [x0 + 31, yh + 0.9, z0 + 23.2], P) + k.segment([x0 + 19, yh + 0.9, z0 + 20.8], [x0 + 27, yh + 0.9, z0 + 20.8], P), { tone: "lo", free: true }));
  // cup pull with two screws
  parts.push(S(k.slabOf({ x: x0 + 19, y: yh, w: 14, d: 2.6, r: 1.2 }, z0 + 8, 3.2, P, 3, 0.4), { tone: "hi", crease: "lo" }));
  parts.push(k.dotsSvg([k.iso([x0 + 17.5, yh, z0 + 9.6], P), k.iso([x0 + 34.5, yh, z0 + 9.6], P)], { size: 0.45 }));
  // rod-lock knob at the bottom of the panel
  parts.push(L(k.sideRing([x0 + DW / 2, yh, z0 + 4], 1.4, "y", P, 16), { tone: "lo" }));
  parts.push(k.dotsSvg([k.iso([x0 + DW / 2, yh, z0 + 4], P)], { size: 0.4, tone: "mid" }));
  return parts.join("");
}

function drawers() {
  const out = [];
  for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) out.push(`<g data-drawer="${c}-${r}">${drawerSvg(c, r, 0, 0, -1, P, k)}</g>`);
  return out.join("");
}

const svg = k.figureSvg({
  width: W, height: H,
  label: "A library card catalog: a cabinet of twelve drawers on a plinth, each drawer holding one hundred index cards in key order. Looking up a key with the index means reading the drawer labels, pulling one drawer and checking about seven cards; scanning means pulling drawers one after another and reading every card until the key appears.",
  body: [base(), carcass(), drawers()],
});

const live = `
${MODEL}
const P=${JSON.stringify(P)};
const drawerSvg=${drawerSvg.toString()};
const k={slabOf,solidSvg,lineSvg,dotsSvg,insetPlan,planOutline,segment,sideRing,iso};
const stage=document.querySelector('.iso-stage'), svg=stage.querySelector('svg'), readout=document.querySelector('[data-readout]');
const still=matchMedia('(prefers-reduced-motion: reduce)');
const G={};document.querySelectorAll('[data-drawer]').forEach(function(g){G[g.dataset.drawer]=g;});
const state={};for(var i=0;i<COLS*ROWS;i++){state[i]={out:0,target:0,lift:0,liftT:0,lit:-1};}
let key=742, mode='index', plan=[], step=0, timer=0, frame=0, last=0, visible=false, touring=true, idle=0, done=null;
function keyOfDrawer(i){var d=drawerOf(i);return d.c+'-'+d.r;}
function say(t){if(readout.textContent!==t)readout.textContent=t;stage.setAttribute('aria-valuetext',t);}
function start(){
  for(var i=0;i<COLS*ROWS;i++){state[i].target=0;state[i].liftT=0;state[i].lit=-1;}
  var res=mode==='index'?indexLookup(key):scanLookup(key);
  plan=[];
  if(mode==='index'){plan.push({d:res.drawer,dwell:0.9,cards:res.cards,final:true,slot:res.slot});}
  else{for(var d=0;d<res.drawer;d++)plan.push({d:d,dwell:0.32,cards:PER});plan.push({d:res.drawer,dwell:0.9,cards:res.slot+1,final:true,slot:res.slot});}
  step=0;timer=0;done={res:res,read:0,drawers:0};
  say(mode==='index'?'index · key '+key+' · reading labels…':'scan · key '+key+' · reading cards…');
  run();
}
function advance(dt){
  if(!plan.length||step>=plan.length)return;
  var s=plan[step],st=state[s.d];timer+=dt;
  st.target=46;
  if(timer>s.dwell*0.35&&s.final){st.lit=Math.round(s.slot*23/99);st.liftT=9;}
  if(timer>=s.dwell){
    done.read+=s.cards;done.drawers++;
    if(s.final){step=plan.length;var r=done.res;
      say((mode==='index'?'index':'scan')+' · key '+key+' · '+r.drawers+' drawer'+(r.drawers>1?'s':'')+', '+r.cards+' card'+(r.cards>1?'s':'')+' read');
    }else{st.target=0;step++;timer=0;}
  }else if(!s.final){say('scan · key '+key+' · drawer '+(done.drawers+1)+' · '+(done.read+Math.round(s.cards*timer/s.dwell))+' cards read');}
}
function draw(){
  for(var i=0;i<COLS*ROWS;i++){var st=state[i],d=drawerOf(i);
    var sig=st.out.toFixed(1)+'|'+st.lift.toFixed(1)+'|'+st.lit;
    if(st.sig!==sig){st.sig=sig;G[d.c+'-'+d.r].innerHTML=drawerSvg(d.c,d.r,st.out,st.lift,st.lit,P,k);}
  }
}
function tick(now){
  var dt=last?Math.min((now-last)/1000,1/30):1/60;last=now;var calm=still.matches;
  advance(calm?10:dt);
  var moving=false;
  for(var i=0;i<COLS*ROWS;i++){var st=state[i];
    var nx=calm?st.target:st.out+(st.target-st.out)*(1-Math.exp(-dt/0.16));if(Math.abs(nx-st.target)<0.05)nx=st.target;
    var nl=calm?st.liftT:st.lift+(st.liftT-st.lift)*(1-Math.exp(-dt/0.2));if(Math.abs(nl-st.liftT)<0.05)nl=st.liftT;
    if(nx!==st.out||nl!==st.lift)moving=true;st.out=nx;st.lift=nl;}
  draw();
  var busy=moving||(plan.length&&step<plan.length);
  if(!busy&&touring){idle+=dt;if(idle>2.6){idle=0;tour();}}
  frame=visible&&(busy||touring)?requestAnimationFrame(tick):0;
}
function run(){if(!frame&&visible){last=0;frame=requestAnimationFrame(tick);}}
var tourKeys=[742,58,1103,431],tourI=0;
function tour(){var t=tourI++;key=tourKeys[Math.floor(t/2)%tourKeys.length];mode=t%2?'scan':'index';start();}
function user(){touring=false;clearTimeout(idle.t);clearTimeout(window.__idleT);window.__idleT=setTimeout(function(){touring=!still.matches;run();},12000);}
new IntersectionObserver(function(e){visible=e[e.length-1].isIntersecting;if(visible)run();},{rootMargin:'120px 0px'}).observe(stage);
if(still.matches)touring=false;
stage.addEventListener('pointerup',function(ev){var b=svg.getBoundingClientRect();var share=Math.min(1,Math.max(0,(ev.clientX-b.left)/b.width));user();key=1+Math.round(share*(N-1));start();});
stage.addEventListener('keydown',function(ev){var used=true;
  if(ev.key==='ArrowRight'||ev.key==='ArrowUp')key=Math.min(N,key+97);else if(ev.key==='ArrowLeft'||ev.key==='ArrowDown')key=Math.max(1,key-97);
  else if(ev.key==='i'||ev.key==='I')mode='index';else if(ev.key==='s'||ev.key==='S')mode='scan';else if(ev.key!=='Enter')used=false;
  if(!used)return;ev.preventDefault();user();start();});
window.FIG={run:function(a){user();var p=a.split(':');if(p[0]==='mode')mode=p[1];if(p[1]&&p[0]==='key')key=+p[1];if(p[2])mode=p[2];start();}};
start();
`;

const plate = k.plateHtml({
  fig: "Fig 1",
  title: "Card catalog",
  hint: "Click a spot · I index · S scan",
  readout: "index · key 742",
  keys: [
    { mark: "lit", label: "The card for the key you asked for" },
    { mark: "raised", label: "Twelve drawers of 100 cards: 1,200 rows" },
  ],
  caption: "Each drawer holds one hundred cards in key order, and the brass label on its front says which range it holds. With the index you read the labels, pull one drawer and binary-search about seven cards. Without one (a heap, rows in the order they were inserted) you pull drawers one after another and read every card until the key turns up: about half the table on average.",
  body: `<div class="iso-stage" tabindex="0" role="application" aria-label="Card catalog. Click across the cabinet to pick a key, press I for an index lookup or S for a full scan, arrow keys to change the key.">${svg}</div>`,
});

figurePage({
  file: join(HERE, "index.html"), n: 1, total: 3,
  title: "Indexes: one drawer instead of all of them",
  intro: "A database index is a sorted structure that tells you where a row lives, so you stop reading everything. This card catalog is the same idea in wood and brass.",
  plate,
  steps: [
    { label: "Index lookup", action: "key:742:index", text: "Read the drawer labels, pull the one drawer whose range holds 742, and binary-search it: 7 cards." },
    { label: "Full table scan", action: "key:742:scan", text: "Same key, no index. Rows sit in insertion order, so you pull drawers and read cards until it appears." },
    { label: "An early row", action: "key:58:scan", text: "A scan can be lucky when the row was inserted early. Its cost depends on where the row happens to sit, the index's does not." },
    { label: "Back to the index", action: "key:1103:index", text: "Whatever the key, the index costs one drawer and about log₂(100) ≈ 7 card reads. That is why indexed lookups stay flat as tables grow." },
  ],
  notes: [
    "An index is a sorted copy of one or more columns that points at the rows, usually a B-tree.",
    "A lookup costs about log(n) reads instead of n, so it stays fast as the table grows.",
    "It is not free: every insert and update also has to update the index, and it takes space.",
    "Without a usable index the database does a sequential (full table) scan.",
  ],
  related: [["Hands-on lab: index", "../../../backend-sprint/#lab-index"], ["Next machine →", "../circuit-breaker/"]],
  script: live,
});
