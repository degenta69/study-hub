/* Fig 3 · Consistent hashing on a turntable.
   The object: a sorting turntable on a bearing. The rim is the hash space (0 at the brass index mark,
   increasing clockwise). Server posts stand on the rim; key beads sit on the track. Each bead belongs
   to the first post clockwise from it. Add or remove a post and only the beads in one arc change owner. */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { k, figurePage } from "../page.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const W = 620, H = 440;
const PLATE = { x: -100, y: -100, w: 200, d: 200, r: 8 };
const R_TT = 74, Z_TT = 6, H_TT = 8, TOP = Z_TT + H_TT; // turntable top at z 14
const R_TRACK = 50, R_POST = 61;

const RACK = [0, 1, 2, 3].map((i) => [-92 + 7 + i * 9, 68 + 11]);
const P = k.fitProjection([...k.boxCorners(PLATE, -16, 0), [0, -R_TT, TOP + 22], [R_TT, 0, TOP + 22]], W, H, { pad: 22, azimuth: 45 });
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (pts, style) => k.dotsSvg(pts, style);
const byDepth = (pts) => [...pts].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));

function base() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -16, 10, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(PLATE, 18))) {
    out.push(S(k.cylinder(x, y, 7.5, -16, 1.6, P, 24), { tone: "lo" }), S(k.cylinder(x, y, 5.6, -14.4, 4.4, P, 24), { tone: "mid" }));
  }
  out.push(S(k.slabOf(PLATE, -10, 10, P, 8, 1.4), { tone: "mid", inner: L(k.sideSeam(PLATE, -5, P, 8), { tone: "faint" }) }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 5), 0, P, 8), { tone: "lo" }));
  const sc = k.corners(PLATE, 10);
  out.push(L(sc.map(([x, y]) => k.ring(x, y, 2, 0, P, 14)).join(""), { tone: "lo" }), D(sc.map(([x, y]) => at([x, y, 0])), { size: 0.45 }));
  // label plate (front-right) and a ruler along the front-left edge
  const lab = { x: 52, y: 80, w: 40, d: 11, r: 1 };
  out.push(S(k.slabOf(lab, 0, 0.8, P, 3), { tone: "lo", crease: "none" }), L(k.planOutline(k.insetPlan(lab, 1.4), 0.8, P, 3), { tone: "faint" }));
  [[3, 30], [6, 22], [8.4, 26]].forEach(([dy, len]) => out.push(L(k.lineOnTop([lab.x + 4, lab.y + dy], [lab.x + 4 + len, lab.y + dy], 0.8, P), { tone: "lo", free: true })));
  out.push(D([at([lab.x + 2, lab.y + 5.5, 0.8]), at([lab.x + lab.w - 2, lab.y + 5.5, 0.8])], { size: 0.4 }));
  const strip = { x: 76, y: -86, w: 6, d: 120, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const t = k.topTicks(strip.y + 4, strip.y + strip.d - 4, 4, 5, strip.x + 0.8, 0.6, [1.8, 3.4], P, "y");
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  // spare-post rack, front left: the servers you can still add
  const rack = { x: -92, y: 68, w: 40, d: 22, r: 2 };
  out.push(S(k.slabOf(rack, 0, 6, P, 3, 0.6), { tone: "mid", inner: L(k.sideSeam(rack, 3, P, 3), { tone: "faint" }) }));
  out.push(L(RACK.map(([x, y]) => k.ring(x, y, 3.6, 6, P, 18)).join(""), { tone: "lo" }));
  out.push(D([at([rack.x + 3, rack.y + 3, 6]), at([rack.x + rack.w - 3, rack.y + rack.d - 3, 6])], { size: 0.45 }));
  // the brass index mark: hash 0, fixed to the plate at the back of the turntable
  const ix = { x: -3, y: -R_TT - 14, w: 6, d: 12, r: 1.2 };
  out.push(S(k.slabOf(ix, 0, 5, P, 2, 0.4), { tone: "mid" }), S(k.slabOf({ x: -1.4, y: -R_TT - 4, w: 2.8, d: 4.2, r: 0.6 }, 5, TOP - 5 + 1, P, 2), { tone: "hi", crease: "lo" }));
  out.push(D([at([0, -R_TT - 10, 5])], { size: 0.45 }));
  return out.join("");
}

function turntable() {
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: -R_TT, y: -R_TT, w: 2 * R_TT, d: 2 * R_TT, r: R_TT }, 0, 2, P)}" style="filter:blur(6px)"/>`];
  out.push(S(k.cylinder(0, 0, R_TT + 3, 0, 2.5, P, 96), { tone: "lo" }));          // bearing race
  out.push(S(k.cylinder(0, 0, R_TT - 4, 2.5, Z_TT - 2.5, P, 96), { tone: "mid" })); // bearing body
  out.push(S(k.cylinder(0, 0, R_TT, Z_TT, H_TT, P, 120, 1), { tone: "mid", crease: "lo", inner: L(k.sideArc(0, 0, R_TT, Z_TT + 3, P, 80), { tone: "faint" }) }));
  out.push(L(k.knurl(0, 0, R_TT, Z_TT + 3.4, TOP, 150, P, 0.3), { tone: "lo" }));
  // hash ruler around the rim: 64 ticks, a major every 8
  out.push(L(k.ring(0, 0, R_TT - 2, TOP, P, 120), { tone: "lo" }));
  const t = k.radialTicks(0, 0, R_TT - 2.6, 64, 8, TOP, [1.6, 3.6], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  // the bead track: a shallow groove ring
  out.push(L(k.ring(0, 0, R_TRACK + 4, TOP, P, 120) + k.ring(0, 0, R_TRACK - 4, TOP, P, 120), { tone: "faint" }));
  // centre hub with spindle and four screws
  out.push(S(k.cylinder(0, 0, 13, TOP, 2.4, P, 48, 0.5), { tone: "mid" }), S(k.cylinder(0, 0, 4, TOP + 2.4, 3, P, 24), { tone: "hi", crease: "lo" }));
  out.push(D([0, 1, 2, 3].map((i) => at([Math.sin(i * Math.PI / 2 + 0.6) * 9, -Math.cos(i * Math.PI / 2 + 0.6) * 9, TOP + 2.4])), { size: 0.45 }));
  return out.join("");
}

/* ---------- model ---------- */
const MODEL = `
const NKEYS=48, R_TRACK=${R_TRACK}, R_POST=${R_POST}, TOP=${TOP};
function fnv(s){var h=0x811c9dc5;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;}h^=h>>>15;h=Math.imul(h,0x2c1b3c6d)>>>0;h^=h>>>12;return h>>>0;}
const KEYS=[];for(var i=0;i<NKEYS;i++){var h=fnv('user:'+(1000+i*37));KEYS.push({id:i,h:h,a:h/4294967296*Math.PI*2});}
function postsOf(nodes,vn){var p=[];nodes.forEach(function(n){for(var v=0;v<vn;v++){var h=fnv('server-'+n+'#'+v);p.push({node:n,v:v,h:h,a:h/4294967296*Math.PI*2});}});return p.sort(function(a,b){return a.h-b.h;});}
function ownerOf(h,posts){for(var i=0;i<posts.length;i++)if(posts[i].h>=h)return posts[i].node;return posts[0].node;}
function owners(nodes,vn){var posts=postsOf(nodes,vn);return KEYS.map(function(k){return ownerOf(k.h,posts);});}
function modOwners(nodes){return KEYS.map(function(k){return nodes[k.h%nodes.length];});}
`;

function dynamicSvg(posts, own, prevOwn, drop, litNode, P, k, R_TRACK, R_POST, TOP, KEYS, nodes) {
  const pt = (a, r) => [Math.sin(a) * r, -Math.cos(a) * r];
  const items = [];
  // ownership arcs on the track: from the previous post (exclusive) to this post, alternating tones
  let arcs = "";
  const sorted = posts.slice();
  sorted.forEach((p, i) => {
    const prev = sorted[(i - 1 + sorted.length) % sorted.length];
    let a0 = prev.a, a1 = p.a; if (a1 <= a0) a1 += Math.PI * 2;
    const n = Math.max(2, Math.ceil((a1 - a0) / 0.05)), pts = [];
    for (let j = 0; j <= n; j++) { const a = a0 + (a1 - a0) * j / n; pts.push(pt(a, R_TRACK)); }
    const tone = nodes.indexOf(p.node) % 2 ? "mid" : "hi";
    arcs += k.lineSvg(k.onTop(pts, TOP, P), { tone: nodes.indexOf(p.node) % 2 ? "lo" : "hi" }).replace('<path', '<path style="stroke-width:2.2"');
  });
  KEYS.forEach((key, i) => {
    const [x, y] = pt(key.a, R_TRACK), moved = prevOwn && prevOwn[i] !== own[i];
    const tone = nodes.indexOf(own[i]) % 2 ? "mid" : "hi";
    items.push({ d: k.depthOf([x, y, TOP], P), svg: k.solidSvg(k.cylinder(x, y, 2.3, TOP, 2.2, P, 16), moved ? { tone: "hi", lit: true } : { tone, crease: "none" }) });
  });
  posts.forEach((p) => {
    const [x, y] = pt(p.a, R_POST), z = TOP + (p.node === litNode ? drop : 0);
    const big = p.v === 0, h = big ? 18 : 11, r = big ? 3.6 : 2.6;
    let s = k.solidSvg(k.cylinder(x, y, r + 1.4, TOP, 1.4, P, 20), { tone: "lo" });
    s += k.solidSvg(k.cylinder(x, y, r, z + 1.4, h, P, 22, 0.4), p.node === litNode ? { tone: "hi", lit: true } : { tone: "hi", crease: "lo" });
    s += k.solidSvg(k.cylinder(x, y, r + 0.8, z + 1.4 + h, 2, P, 22, 0.4), { tone: "mid" });
    s += k.lineSvg(k.knurl(x, y, r + 0.8, z + 1.4 + h, z + 3.4 + h, 14, P, 0.3), { tone: "lo" });
    items.push({ d: k.depthOf([x, y, TOP], P) + 0.01, svg: s });
  });
  items.sort((a, b) => a.d - b.d);
  return arcs + items.map((i) => i.svg).join("");
}

/* render the starting state in Node too, so the static picture (and the thumbnail) shows posts and beads */
const M = new Function(MODEL + "return { postsOf, owners, KEYS };")();
const START = ["A", "B", "C", "D"];
const dynStart = dynamicSvg(M.postsOf(START, 1), M.owners(START, 1), null, 0, null, P, k, R_TRACK, R_POST, TOP, M.KEYS, START);
const sparesStart = RACK.map(([x, y]) => S(k.cylinder(x, y, 2.6, 6, 12, P, 20, 0.4), { tone: "hi", crease: "lo" }) + S(k.cylinder(x, y, 3.4, 18, 2, P, 20, 0.4), { tone: "mid" })).join("");
const svg = k.figureSvg({
  width: W, height: H,
  label: "A sorting turntable on a bearing, its rim ruled as the hash space with zero at a brass index mark. Server posts stand near the rim at the angles their names hash to, and forty-eight key beads sit in a track at the angles their keys hash to. Each bead belongs to the first post clockwise from it; arcs on the track show each post's share. Adding or removing a post changes the owner of only the beads in one arc.",
  body: [base(), turntable(), `<g data-part="dyn">${dynStart}</g>`, `<g data-part="spares">${sparesStart}</g>`],
});

const live = `
${MODEL}
const P=${JSON.stringify(P)};
const dynamicSvg=${dynamicSvg.toString()};
const k={lineSvg,onTop,solidSvg,cylinder,depthOf,knurl};
const RACK=${JSON.stringify(RACK)};
const stage=document.querySelector('.iso-stage'),svg=stage.querySelector('svg'),readout=document.querySelector('[data-readout]'),dyn=svg.querySelector('[data-part="dyn"]');
const still=matchMedia('(prefers-reduced-motion: reduce)');
var nodes=['A','B','C','D'], vn=1, own=owners(nodes,vn), prev=null, lit=null, drop=0, dropV=0, next=4, msg='';
function spares(){var n=Math.max(0,8-nodes.length),h='';for(var i=0;i<RACK.length;i++){if(i>=n)continue;var x=RACK[i][0],y=RACK[i][1];h+=solidSvg(cylinder(x,y,2.6,6,12,P,20,0.4),{tone:'hi',crease:'lo'})+solidSvg(cylinder(x,y,3.4,18,2,P,20,0.4),{tone:'mid'});}svg.querySelector('[data-part="spares"]').innerHTML=h;}
function render(){spares();dyn.innerHTML=dynamicSvg(postsOf(nodes,vn),own,prev,drop,lit,P,k,R_TRACK,R_POST,TOP,KEYS,nodes);}
function say(){var counts={};own.forEach(function(o){counts[o]=(counts[o]||0)+1;});var vals=nodes.map(function(n){return counts[n]||0;});
  var t=nodes.length+' servers'+(vn>1?' ×'+vn:'')+' · busiest '+Math.max.apply(null,vals)+'/'+KEYS.length+(msg?' · '+msg:'');
  if(readout.textContent!==t)readout.textContent=t;stage.setAttribute('aria-valuetext',t);}
function change(newNodes,newVn,added){
  var before=own,beforeMod=modOwners(nodes);
  nodes=newNodes;vn=newVn;own=owners(nodes,vn);prev=before;
  var moved=own.filter(function(o,i){return o!==before[i];}).length;
  var afterMod=modOwners(nodes),modMoved=added!==undefined?afterMod.filter(function(o,i){return o!==beforeMod[i];}).length:null;
  msg=moved+' moved'+(modMoved!==null?' (mod N: '+modMoved+')':'');
  lit=added||null;drop=added&&!still.matches?26:0;dropV=0;render();say();run();
}
function addNode(){if(nodes.length>=8)return;var n=String.fromCharCode(65+next++);if(next>12)next=4;change(nodes.concat([n]),vn,n);}
function removeNode(){if(nodes.length<=2)return;var gone=nodes[nodes.length-1];change(nodes.slice(0,-1),vn,undefined);lit=null;render();}
function toggleV(){change(nodes,vn>1?1:4,undefined);}
var frame=0,last=0,visible=false,touring=true,tt=0,ti=0;
function tick(now){var dt=last?Math.min((now-last)/1000,1/30):1/60;last=now;
  var animating=false;
  if(drop>0||Math.abs(dropV)>0.01){for(var s=0;s<4;s++){dropV+=(-drop*260-dropV*16)*dt/4;drop+=dropV*dt/4;}if(drop<0){drop=0;dropV=-dropV*0.25;}if(Math.abs(drop)<0.02&&Math.abs(dropV)<0.5){drop=0;dropV=0;}render();animating=true;}
  if(touring){tt+=dt;if(tt>3.4){tt=0;var step=ti++%6;if(step<2)addNode();else if(step<4)removeNode();else toggleV();}}
  frame=visible&&(animating||touring)?requestAnimationFrame(tick):0;}
function run(){if(!frame&&visible){last=0;frame=requestAnimationFrame(tick);}}
new IntersectionObserver(function(e){visible=e[e.length-1].isIntersecting;if(visible)run();},{rootMargin:'120px 0px'}).observe(stage);
if(still.matches)touring=false;
var idleT=0;function user(){touring=false;clearTimeout(idleT);idleT=setTimeout(function(){touring=!still.matches;run();},15000);}
stage.addEventListener('click',function(){user();addNode();});
stage.addEventListener('keydown',function(e){var u=true;if(e.key==='a'||e.key==='A'||e.key==='Enter')addNode();else if(e.key==='r'||e.key==='R'||e.key==='Backspace')removeNode();else if(e.key==='v'||e.key==='V')toggleV();else u=false;if(u){e.preventDefault();user();}});
window.FIG={run:function(a){user();
  if(a==='reset'){nodes=['A','B','C','D'];vn=1;own=owners(nodes,vn);prev=null;lit=null;msg='';next=4;render();say();}
  else if(a==='add')addNode();else if(a==='remove')removeNode();
  else if(a==='virtual'){change(nodes,4,undefined);} }};
render();say();
`;

const plate = k.plateHtml({
  fig: "Fig 3",
  title: "Hash ring",
  hint: "Click: add · R remove · V virtual",
  readout: "4 servers",
  keys: [
    { mark: "raised", label: "Server posts (tall) and their virtual posts (short)" },
    { mark: "lit", label: "Keys that changed owner in the last step" },
  ],
  caption: "The rim is the hash space, starting at the brass index mark and running clockwise. Server names and key names hash to angles. Each key belongs to the first post clockwise from it, and the arcs on the track show each server's share. Add a server and only the keys in the arc just before it move; with hash mod N, most keys would. Virtual posts (four per server) cut the ring into more, smaller arcs, so the load evens out.",
  body: `<div class="iso-stage" tabindex="0" role="application" aria-label="Hash ring. Press A or click to add a server, R to remove one, V to toggle virtual nodes.">${svg}</div>`,
});

figurePage({
  file: join(HERE, "index.html"), n: 3, total: 3,
  title: "Consistent hashing: add a server, move a few keys",
  intro: "Sharding with hash(key) mod N reshuffles almost everything when N changes. A hash ring moves only the keys next to the server that joined or left.",
  plate,
  steps: [
    { label: "Four servers", action: "reset", text: "Keys and servers hash onto the same ring. Each key walks clockwise to the first server post." },
    { label: "Add a server", action: "add", text: "A new post drops in. Only the beads in the arc just before it change owner; the readout compares that with mod N." },
    { label: "Remove a server", action: "remove", text: "Its beads move to the next post clockwise. Nothing else on the ring changes." },
    { label: "Virtual nodes", action: "virtual", text: "Each server gets four posts spread around the ring. Shares get more even, and a failed server's keys spread over many neighbours." },
  ],
  notes: [
    "Hash both keys and servers onto a ring; a key belongs to the next server clockwise.",
    "Adding or removing one of N servers moves about 1/N of the keys, versus most keys with mod N.",
    "Virtual nodes give each server many positions, smoothing load and spreading recovery.",
    "Used by Dynamo-style stores, Cassandra, caches and load balancers with sticky routing.",
  ],
  related: [["Hands-on lab: ring", "../../../backend-sprint/#lab-ring"], ["← Circuit breaker", "../circuit-breaker/"], ["All Visual Lab lessons", "../../"]],
  script: live,
});
