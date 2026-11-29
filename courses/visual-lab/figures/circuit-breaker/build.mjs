/* Fig 2 · Circuit breaker: closed, open, half-open.
   The object: a feed block, a breaker and a timer relay clipped to a DIN rail on a bench board,
   wired to the service they protect. Requests run along the cables as pulses. */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { k, figurePage } from "../page.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const W = 640, H = 420;
const THRESH = 5, COOL = 5;

const PLATE = { x: -150, y: -62, w: 300, d: 124, r: 6 };
const RAIL = { x: -132, y: -8, w: 182, d: 16, r: 1 };
const FEED = { x: -120, y: -22, w: 24, d: 44, r: 2 }, FEED_H = 18;
const BRK = { x: -40, y: -26, w: 42, d: 52, r: 2.5 }, BRK_H = 26;
const TMR = { x: 6, y: -26, w: 32, d: 52, r: 2.5 }, TMR_H = 22;
const SVC = { x: 64, y: -34, w: 64, d: 70, r: 3 }, SVC_H = 34;
const BX = BRK.x + BRK.w / 2;               // breaker centre line x = -19
const DIAL = [TMR.x + TMR.w / 2, 4], DIAL_R = 11;
const HANDLE = { closed: -8, half: 0, open: 8 };  // handle travel along y

const P = k.fitProjection([...k.boxCorners(PLATE, -16, 0), ...k.boxCorners(SVC, 0, SVC_H + 8), ...k.boxCorners(BRK, 0, BRK_H + 8)], W, H, { pad: 24, azimuth: 38 });
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (pts, style) => k.dotsSvg(pts, style);
const byDepth = (pts) => [...pts].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
const screwHead = (x, y, z, r = 2.2) => S(k.cylinder(x, y, r, z, 1.2, P, 18), { tone: "mid" }) + L(k.lineOnTop([x - r * 0.7, y], [x + r * 0.7, y], z + 1.2, P), { tone: "lo" });

function board() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -16, 10, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(PLATE, 18))) {
    out.push(S(k.cylinder(x, y, 7, -16, 1.6, P, 24), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.2, -14.4, 4.4, P, 24), { tone: "mid" }));
  }
  out.push(S(k.slabOf(PLATE, -10, 10, P, 6, 1.4), { tone: "mid", inner: L(k.sideSeam(PLATE, -5, P, 6), { tone: "faint" }) }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 5), 0, P, 6), { tone: "lo" }));
  const sc = k.corners(PLATE, 10);
  out.push(L(sc.map(([x, y]) => k.ring(x, y, 2, 0, P, 14)).join(""), { tone: "lo" }), D(sc.map(([x, y]) => at([x, y, 0])), { size: 0.45 }));
  // ruler along the front edge, label plate front-left
  const strip = { x: -132, y: PLATE.y + PLATE.d - 11, w: 180, d: 6, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const t = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 4, 5, strip.y + 0.8, 0.6, [1.8, 3.4], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  // DIN rail (top-hat) with mounting slots, screwed at both ends
  out.push(S(k.slabOf(RAIL, 0, 1.2, P, 2), { tone: "lo" }));
  out.push(S(k.slabOf({ x: RAIL.x, y: RAIL.y + 3, w: RAIL.w, d: RAIL.d - 6, r: 0.6 }, 1.2, 2.2, P, 2, 0.3), { tone: "mid" }));
  const slots = [];
  for (let x = RAIL.x + 6; x < RAIL.x + RAIL.w - 6; x += 13) slots.push(k.planOutline({ x, y: -1.6, w: 6, d: 3.2, r: 1.5 }, 3.4, P, 3));
  out.push(L(slots.join(""), { tone: "faint" }));
  out.push(D([at([RAIL.x + 3, 0, 3.4]), at([RAIL.x + RAIL.w - 3, 0, 3.4])], { size: 0.5 }));
  return out.join("");
}

function feed() {
  const out = [];
  out.push(S(k.slabOf(FEED, 3.4, FEED_H - 3.4, P, 3, 0.6), { tone: "mid", inner: L(k.sideSeam(FEED, 10, P, 3), { tone: "faint" }) }));
  out.push(screwHead(FEED.x + 12, -14, FEED_H), screwHead(FEED.x + 12, 14, FEED_H));
  // rate knob with pointer, and the "request sent" pip
  out.push(S(k.cylinder(FEED.x + 12, 0, 4.2, FEED_H, 3.4, P, 28), { tone: "mid" }));
  out.push(L(k.knurl(FEED.x + 12, 0, 4.2, FEED_H, FEED_H + 3.4, 28, P), { tone: "lo" }));
  out.push(L(k.lineOnTop([FEED.x + 12, 0], [FEED.x + 15.6, -1.6], FEED_H + 3.4, P), { tone: "hi", free: "end" }));
  out.push(`<g data-part="sendpip">${S(k.cylinder(FEED.x + 4.5, 0, 1.4, FEED_H, 0.6, P, 14), { tone: "lo" })}</g>`);
  return out.join("");
}

function wireBack() {
  // feed terminal → down between the blocks → up behind/left of the breaker, to the top of the breaker's line side
  const pts = [[FEED.x + 12, -14, FEED_H + 1.2], [FEED.x + 20, -14, FEED_H + 3], [-78, -14, 3], [-56, -16, 3], [-46, -20, 30]];
  return { pts, svg: `<path class="iso-line" data-tone="mid" data-wire="a1" d="${k.pathOf ? "" : ""}M${pts.map((p) => at(p).map((v) => v.toFixed(1)).join(" ")).join("L")}"/>` + D([at(pts[0])], { size: 1.1, tone: "mid" }) };
}
function wireOver() {
  const pts = [[-46, -20, 30], [BX, -20, BRK_H + 2.4]];
  return { pts, svg: k.wireSvg(at(pts[0]), at(pts[1]), { tone: "mid", ends: "to", size: 1.1 }) };
}
function wireLoad() {
  const pts = [[BX, 20, BRK_H + 2.4], [BX, 33, BRK_H + 3], [BX, 44, 3], [96, 44, 3], [96, 39, 9], [96, SVC.y + SVC.d + 0.6, 14]];
  return { pts, svg: `<path class="iso-line" data-tone="mid" d="M${pts.map((p) => at(p).map((v) => v.toFixed(1)).join(" ")).join("L")}"/>` + D([at(pts[0]), at(pts[pts.length - 1])], { size: 1.1, tone: "mid" }) };
}

function breaker() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BRK, 3.4, 2, P)}" style="filter:blur(4px)"/>`];
  const seams = [8, 14, 20].map((z) => k.sideSeam(BRK, z, P, 3)).join("");
  out.push(S(k.slabOf(BRK, 3.4, BRK_H - 3.4, P, 3, 0.8), { tone: "mid", inner: L(seams, { tone: "faint" }) }));
  // raised escutcheon around the handle, handle slot
  const esc = { x: BX - 9, y: -16, w: 18, d: 32, r: 2 };
  out.push(S(k.slabOf(esc, BRK_H, 1.6, P, 3, 0.4), { tone: "mid" }));
  out.push(S(k.slabOf({ x: BX - 4, y: -12.5, w: 8, d: 25, r: 2 }, BRK_H + 1.6, 0.2, P, 3), { tone: "lo", crease: "none" }));
  out.push(L(k.planOutline({ x: BX - 4, y: -12.5, w: 8, d: 25, r: 2 }, BRK_H + 1.8, P, 3), { tone: "lo" }));
  // terminals: line (back) and load (front), each a screw in a raised clamp
  for (const y of [-20, 20]) {
    out.push(S(k.slabOf({ x: BX - 5, y: y - 4, w: 10, d: 8, r: 1.2 }, BRK_H, 1.2, P, 2), { tone: "lo" }));
    out.push(screwHead(BX, y, BRK_H + 1.2));
  }
  // failure counter pips (rebuilt live), label plate
  out.push(`<g data-part="pips">${pipsSvg(0)}</g>`);
  const lab = { x: BX + 11, y: -12, w: 7, d: 24, r: 1 };
  out.push(S(k.slabOf(lab, BRK_H, 0.6, P, 2), { tone: "lo", crease: "none" }));
  [[3, 16], [5.2, 10]].forEach(([dx, len]) => out.push(L(k.lineOnTop([lab.x + dx - 1, lab.y + 4], [lab.x + dx - 1, lab.y + 4 + len], BRK_H + 0.6, P), { tone: "lo", free: true })));
  // DIN clip tab at the front foot
  out.push(S(k.slabOf({ x: BX - 6, y: BRK.y + BRK.d, w: 12, d: 2.2, r: 0.6 }, 3.4, 4, P, 2), { tone: "lo" }));
  return out.join("");
}
function pipsSvg(n, P2 = P, k2 = k) {
  let s = "";
  for (let i = 0; i < 5; i++) {
    const x = -33, y = -10 + i * 5, z = 26;
    s += k2.solidSvg(k2.cylinder(x, y, 1.5, z, 0.7, P2, 14), { tone: i < n ? "hi" : "lo" });
    if (i < n) s += k2.lineSvg(k2.ring(x, y, 2.4, z, P2, 16), { tone: "red" });
  }
  return s;
}
function handle() {
  const out = [];
  out.push(S(k.slabOf({ x: BX - 3, y: -3, w: 6, d: 6, r: 1.2 }, BRK_H + 1.6, 3, P, 2), { tone: "mid" }));
  out.push(S(k.slabOf({ x: BX - 5.5, y: -2.6, w: 11, d: 5.2, r: 1.6 }, BRK_H + 4.6, 4.2, P, 3, 0.5), { tone: "hi", lit: true }));
  out.push(L(k.lineOnTop([BX - 3.5, -0.8], [BX + 3.5, -0.8], BRK_H + 8.8, P) + k.lineOnTop([BX - 3.5, 0.8], [BX + 3.5, 0.8], BRK_H + 8.8, P), { tone: "lo" }));
  return out.join("");
}
function timer() {
  const out = [];
  out.push(S(k.slabOf(TMR, 3.4, TMR_H - 3.4, P, 3, 0.8), { tone: "mid", inner: L([9, 15].map((z) => k.sideSeam(TMR, z, P, 3)).join(""), { tone: "faint" }) }));
  const [x, y] = DIAL;
  out.push(S(k.cylinder(x, y, DIAL_R, TMR_H, 3, P, 56, 0.6), { tone: "hi", crease: "lo" }));
  out.push(L(k.knurl(x, y, DIAL_R, TMR_H, TMR_H + 3, 60, P, 0.3), { tone: "lo" }));
  out.push(L(k.ring(x, y, DIAL_R - 1.6, TMR_H + 3, P, 56), { tone: "lo" }));
  const tk = k.radialTicks(x, y, DIAL_R - 2.2, 25, 5, TMR_H + 3, [1, 2.2], P);
  out.push(L(tk.minor, { tone: "lo" }), L(tk.major, { tone: "mid" }));
  out.push(L(k.ring(x, y, 1.3, TMR_H + 3, P, 14), { tone: "mid" }));
  out.push(`<path data-part="needle" class="iso-line" data-tone="hi" data-free="start" style="stroke-width:1" d="${needleAt(0)}"/>`);
  // set-screw knob and the probe lamp (half-open)
  out.push(S(k.cylinder(x, -18, 3.2, TMR_H, 3, P, 22), { tone: "mid" }), L(k.knurl(x, -18, 3.2, TMR_H, TMR_H + 3, 20, P), { tone: "lo" }));
  out.push(`<g data-part="probe">${S(k.cylinder(x, 20, 2.2, TMR_H, 1.2, P, 16), { tone: "lo" })}</g>`);
  out.push(screwHead(TMR.x + 5, -21, TMR_H, 1.6), screwHead(TMR.x + 5, 21, TMR_H, 1.6));
  // comb busbar link between breaker and timer
  out.push(S(k.slabOf({ x: BRK.x + BRK.w - 3, y: -24, w: TMR.x - BRK.x - BRK.w + 8, d: 3, r: 0.8 }, TMR_H - 4, 1.4, P, 2), { tone: "lo" }));
  return out.join("");
}
function needleAt(share) {
  const a = share * Math.PI * 2, [x, y] = DIAL, r = DIAL_R - 3;
  return k.lineOnTop([x - Math.sin(a) * 2, y + Math.cos(a) * 2], [x + Math.sin(a) * r, y - Math.cos(a) * r], TMR_H + 3.2, P);
}
function service() {
  const out = [`<path class="iso-halo" d="${k.haloOf(SVC, 0, 2, P)}" style="filter:blur(5px)"/>`];
  out.push(S(k.slabOf(SVC, 0, SVC_H, P, 4, 1), { tone: "mid", inner: L(k.sideSeam(SVC, 6, P, 4) + k.sideSeam(SVC, SVC_H - 5, P, 4), { tone: "faint" }) }));
  // vents: closed slots on the lid
  const v = [];
  for (let i = 0; i < 6; i++) v.push(k.planOutline({ x: SVC.x + 8 + i * 5.4, y: SVC.y + 8, w: 2.4, d: 24, r: 1.2 }, SVC_H, P, 3));
  out.push(L(v.join(""), { tone: "lo" }));
  // status lamp: bezel + lens; lens is lit while the service answers
  const lx = SVC.x + 46, ly = SVC.y + 16;
  out.push(S(k.cylinder(lx, ly, 6, SVC_H, 2, P, 32, 0.4), { tone: "mid" }));
  out.push(`<g data-part="lamp">${lampSvg(true)}</g>`);
  // fault switch: slot + lever (moves along x)
  out.push(L(k.planOutline({ x: SVC.x + 10, y: SVC.y + 44, w: 22, d: 5, r: 2.5 }, SVC_H, P, 3), { tone: "lo" }));
  out.push(`<g data-part="lever">${S(k.slabOf({ x: SVC.x + 11, y: SVC.y + 44.6, w: 5, d: 3.8, r: 1.2 }, SVC_H, 4, P, 2, 0.4), { tone: "hi" })}</g>`);
  // label plate and corner screws
  const lab = { x: SVC.x + 38, y: SVC.y + 40, w: 20, d: 20, r: 1 };
  out.push(S(k.slabOf(lab, SVC_H, 0.6, P, 2), { tone: "lo", crease: "none" }), L(k.planOutline(k.insetPlan(lab, 1.4), SVC_H + 0.6, P, 2), { tone: "faint" }));
  [[4, 12], [8, 8], [12, 10]].forEach(([dy, len]) => out.push(L(k.lineOnTop([lab.x + 3, lab.y + dy], [lab.x + 3 + len, lab.y + dy], SVC_H + 0.6, P), { tone: "lo", free: true })));
  const sc = k.corners(SVC, 4);
  out.push(D(sc.map(([x, y]) => at([x, y, SVC_H])), { size: 0.45 }));
  // input terminal on the front face, where the load cable lands
  out.push(L(k.sideRing([96, SVC.y + SVC.d, 14], 2.4, "y", P, 18), { tone: "mid" }));
  return out.join("");
}
function lampSvg(on, P2 = P, k2 = k) {
  const lx = 64 + 46, ly = -34 + 16;
  return k2.solidSvg(k2.cylinder(lx, ly, 4, 36, 2.4, P2, 28), { tone: on ? "hi" : "lo", crease: "none" }) + (on ? k2.lineSvg(k2.ring(lx, ly, 4.8, 38.4, P2, 28), { tone: "green" }) : "");
}

const A = wireBack(), B = wireOver(), C = wireLoad();
const svg = k.figureSvg({
  width: W, height: H,
  label: "A bench board with a DIN rail. On the rail sit a feed block that sends requests, a circuit breaker with a three-position handle and five failure pips, and a timer relay with a dial. A cable runs from the breaker to a service box with a status lamp and a fault switch. Requests travel along the cables; after five failures in a row the breaker opens and fails requests fast until the timer runs out, then lets one probe through.",
  body: [board(), feed(), A.svg, breaker(), B.svg, `<g data-part="handle">${handle()}</g>`, timer(), service(), C.svg, `<g data-part="pulses"></g>`],
});

const live = `
const P=${JSON.stringify(P)}, THRESH=${THRESH}, COOL=${COOL}, BRK_H=${BRK_H};
const HANDLE=${JSON.stringify(HANDLE)};
const PATH_IN=${JSON.stringify(A.pts.concat(B.pts.slice(1)))}, PATH_OUT=${JSON.stringify(C.pts)};
const pipsSvg=${pipsSvg.toString()};
const lampSvg=${lampSvg.toString()};
const DIAL=${JSON.stringify(DIAL)}, DIAL_R=${DIAL_R}, TMR_H=${TMR_H};
function needleAt(share){var a=share*Math.PI*2,x=DIAL[0],y=DIAL[1],r=DIAL_R-3;return lineOnTop([x-Math.sin(a)*2,y+Math.cos(a)*2],[x+Math.sin(a)*r,y-Math.cos(a)*r],TMR_H+3.2,P);}
const k2={solidSvg,lineSvg,cylinder,ring};
const stage=document.querySelector('.iso-stage'),svg=stage.querySelector('svg'),readout=document.querySelector('[data-readout]');
const q=(s)=>svg.querySelector('[data-part="'+s+'"]');
const handleEl=q('handle'),pipsEl=q('pips'),lampEl=q('lamp'),leverEl=q('lever'),needle=q('needle'),probeEl=q('probe'),pulses=q('pulses'),sendpip=q('sendpip');
const still=matchMedia('(prefers-reduced-motion: reduce)');
const ptsIn=PATH_IN.map(function(p){return iso(p,P);}),ptsOut=PATH_OUT.map(function(p){return iso(p,P);});
function lens(pts){var L=[0];for(var i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));return L;}
const lenIn=lens(ptsIn),lenOut=lens(ptsOut);
function along(pts,L,t){var d=t*L[L.length-1];for(var i=1;i<pts.length;i++){if(d<=L[i]){var f=(d-L[i-1])/((L[i]-L[i-1])||1);return [pts[i-1][0]+(pts[i][0]-pts[i-1][0])*f,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*f];}}return pts[pts.length-1];}
var S={state:'closed',fails:0,timer:0,healthy:true,probe:false,served:0,fast:0,lost:0};
var hy=HANDLE.closed,lx=0,pk=[],clock=0,frame=0,last=0,visible=false,touring=true,tourT=0,tourI=0;
function setState(s){S.state=s;if(s==='open')S.timer=COOL;if(s==='closed'){S.fails=0;}if(s!=='half')S.probe=false;}
function send(){
  sendpip.innerHTML=solidSvg(cylinder(-120+4.5,0,1.4,18,0.6,P,14),{tone:'hi'});setTimeout(function(){sendpip.innerHTML=solidSvg(cylinder(-120+4.5,0,1.4,18,0.6,P,14),{tone:'lo'});},160);
  pk.push({leg:'in',t:0,kind:'req'});
}
function atBreaker(p){
  if(S.state==='open'||(S.state==='half'&&S.probe)){S.fast++;p.dead=true;flash(ptsIn[ptsIn.length-1],'red');return;}
  if(S.state==='half')S.probe=true;
  p.leg='out';p.t=0;
}
function atService(p){
  p.dead=true;var end=ptsOut[ptsOut.length-1];
  if(S.healthy){S.served++;flash(end,'green');if(S.state==='half'){setState('closed');}else S.fails=0;}
  else{S.lost++;flash(end,'red');if(S.state==='half'){setState('open');}else{S.fails++;if(S.fails>=THRESH)setState('open');}}
}
var flashes=[];function flash(pt,tone){flashes.push({pt:pt,tone:tone,t:0});}
function readoutText(){var st=S.state==='half'?'half-open':S.state;return st+' · '+S.fails+'/'+THRESH+' failures · '+(S.healthy?'service up':'service down')+(S.state==='open'?' · retry in '+S.timer.toFixed(1)+' s':'');}
function draw(){
  handleEl.setAttribute('transform',translateAlong(P,[0,hy,0]));
  leverEl.setAttribute('transform',translateAlong(P,[lx,0,0]));
  var ps=S.fails+'';if(pipsEl.dataset.n!==ps){pipsEl.dataset.n=ps;pipsEl.innerHTML=pipsSvg(S.fails,P,k2);}
  var ls=S.healthy?'1':'0';if(lampEl.dataset.on!==ls){lampEl.dataset.on=ls;lampEl.innerHTML=lampSvg(S.healthy,P,k2);}
  var share=S.state==='open'?S.timer/COOL*0.96:0;needle.setAttribute('d',needleAt(share));
  var pr=S.state==='half'?'1':'0';if(probeEl.dataset.on!==pr){probeEl.dataset.on=pr;probeEl.innerHTML=solidSvg(cylinder(DIAL[0],20,2.2,TMR_H,1.2,P,16),{tone:S.state==='half'?'hi':'lo'})+(S.state==='half'?lineSvg(ring(DIAL[0],20,3,TMR_H+1.2,P,16),{tone:'hi'}):'');}
  var h='';pk.forEach(function(p){var pt=p.leg==='in'?along(ptsIn,lenIn,p.t):along(ptsOut,lenOut,p.t);h+='<circle cx="'+pt[0].toFixed(1)+'" cy="'+pt[1].toFixed(1)+'" r="1.9" style="fill:var(--anatomy-lit)"/>';});
  flashes.forEach(function(f){var r=2+f.t*9,o=Math.max(0,1-f.t);h+='<circle cx="'+f.pt[0].toFixed(1)+'" cy="'+f.pt[1].toFixed(1)+'" r="'+r.toFixed(1)+'" style="fill:none;stroke:var(--anatomy-'+f.tone+');stroke-width:1.2;opacity:'+o.toFixed(2)+'"/>';});
  pulses.innerHTML=h;
  var t=readoutText();if(readout.textContent!==t)readout.textContent=t;stage.setAttribute('aria-valuetext',t);
}
function tick(now){
  var dt=last?Math.min((now-last)/1000,1/30):1/60;last=now;var calm=still.matches;
  clock+=dt;if(clock>0.85){clock=0;send();}
  if(S.state==='open'){S.timer-=dt;if(S.timer<=0){S.timer=0;setState('half');}}
  pk.forEach(function(p){p.t+=dt/(p.leg==='in'?0.7:0.75);if(p.t>=1){p.t=1;if(p.leg==='in')atBreaker(p);else atService(p);}});
  pk=pk.filter(function(p){return !p.dead;});
  flashes.forEach(function(f){f.t+=dt/0.6;});flashes=flashes.filter(function(f){return f.t<1;});
  var ty=HANDLE[S.state==='half'?'half':S.state];hy=calm?ty:hy+(ty-hy)*(1-Math.exp(-dt/0.12));
  var tx=S.healthy?0:14;lx=calm?tx:lx+(tx-lx)*(1-Math.exp(-dt/0.15));
  if(touring){tourT+=dt;if(tourT>9){tourT=0;tourI++;S.healthy=tourI%2===0;}}
  draw();
  frame=visible?requestAnimationFrame(tick):0;
}
function run(){if(!frame&&visible){last=0;frame=requestAnimationFrame(tick);}}
new IntersectionObserver(function(e){visible=e[e.length-1].isIntersecting;if(visible)run();},{rootMargin:'120px 0px'}).observe(stage);
var idle=0;function user(){touring=false;clearTimeout(idle);idle=setTimeout(function(){touring=true;},20000);}
stage.addEventListener('click',function(){user();S.healthy=!S.healthy;});
stage.addEventListener('keydown',function(e){if(e.key==='f'||e.key==='F'||e.key===' '||e.key==='Enter'){e.preventDefault();user();S.healthy=!S.healthy;}else if(e.key==='h'||e.key==='H'){user();S.healthy=true;}});
window.FIG={run:function(a){user();pk=[];flashes=[];
  if(a==='healthy'){S.healthy=true;setState('closed');}
  else if(a==='break'){S.healthy=false;setState('closed');}
  else if(a==='open'){S.healthy=false;setState('open');}
  else if(a==='probe-ok'){S.healthy=true;setState('open');S.timer=1.2;}
  else if(a==='probe-fail'){S.healthy=false;setState('open');S.timer=1.2;}
  draw();}};
draw();
`;

const plate = k.plateHtml({
  fig: "Fig 2",
  title: "Circuit breaker",
  hint: "Click or F: break the service",
  readout: "closed · 0/5 failures · service up",
  keys: [
    { mark: "lit", label: "Breaker handle: back is closed, middle is half-open, front is open" },
    { mark: "red", label: "Failure pips: consecutive failures, five trips it" },
    { mark: "green", label: "Service lamp: answering" },
  ],
  caption: `Requests leave the feed block every 0.85 s and run along the cable to the service. While the breaker is closed they pass; each failed answer lights a pip, and ${THRESH} in a row trip it. Open, the breaker rejects requests at once, without touching the service, while the timer counts down ${COOL} s. Then it goes half-open and lets exactly one probe through: success closes it, failure opens it again.`,
  body: `<div class="iso-stage" tabindex="0" role="application" aria-label="Circuit breaker. Press F or click to break or heal the service.">${svg}</div>`,
});

figurePage({
  file: join(HERE, "index.html"), n: 2, total: 3,
  title: "Circuit breaker: stop calling a sick service",
  intro: "When a dependency is failing, retrying it harder makes things worse. A circuit breaker notices, stops sending traffic for a while, then tests carefully before trusting it again.",
  plate,
  steps: [
    { label: "Healthy traffic", action: "healthy", text: "The breaker is closed. Every request reaches the service and the lamp stays lit." },
    { label: "The service breaks", action: "break", text: "Answers start failing. Each one lights a pip; at five in a row the handle snaps to open." },
    { label: "Open: fail fast", action: "open", text: "Requests now stop at the breaker and fail instantly. The service gets room to recover, and callers do not wait on timeouts." },
    { label: "Half-open probe succeeds", action: "probe-ok", text: "When the timer runs out the breaker lets one probe through. The service answered, so the breaker closes and traffic resumes." },
    { label: "Half-open probe fails", action: "probe-fail", text: "Still broken: the probe fails and the breaker opens again for another full cool-down." },
  ],
  notes: [
    "Three states: closed (normal), open (fail fast), half-open (one trial request).",
    "Trip on a failure threshold or error rate over a window; reset after a cool-down.",
    "It protects both sides: callers stop waiting on timeouts and the dependency gets time to recover.",
    "Pair it with timeouts, retries with backoff and a fallback (cached or degraded answer).",
  ],
  related: [["Hands-on lab: circuit", "../../../backend-sprint/#lab-circuit"], ["← Card catalog", "../card-catalog/"], ["Next machine →", "../hash-ring/"]],
  script: live,
});
