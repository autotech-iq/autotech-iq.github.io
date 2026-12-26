/* Drawn assets: icons, merchant patterns, merchant marks, QR codes. All inline SVG, no image files. */
const ICON = {
  home:'<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  wallet:'<rect x="3" y="8" width="18" height="12" rx="2.5"/><path d="M5.5 8V6.5A1.5 1.5 0 0 1 7 5h10a1.5 1.5 0 0 1 1.5 1.5V8M3 13h18"/>',
  code:'<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2.5v2.5H14zM19.9 14v.01M20 17.5V20h-2.5M14 20v.01"/>',
  store:'<path d="M4 10v9a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-9M3 9l2-5h14l2 5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0M10 20v-5h4v5"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1-3.8 4-5.5 7.5-5.5s6.5 1.7 7.5 5.5"/>',
  bell:'<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6.5 2 6.500H4S6 15 6 10M10 20h4"/>',
  belloff:'<path d="M8.5 5A6 6 0 0 1 18 10c0 2.5.5 4.1 1 5.100M16 16.500H4S6 15 6 10c0-.7.1-1.3.3-1.900M10 20h4M4 3l16 18"/>',
  back:'<path d="m15 5-7 7 7 7"/>', next:'<path d="m9 5 7 7-7 7"/>', close:'<path d="M6 6l12 12M18 6 6 18"/>',
  search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  pin:'<path d="M12 21s7-6 7-11.500a7 7 0 0 0-14 0C5 15 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  pinoff:'<path d="M8 4a7 7 0 0 1 11 5.500c0 1.7-.7 3.5-1.6 5M15 18c-1.6 1.9-3 3-3 3s-7-6-7-11.500c0-.7.1-1.3.3-2M4 3l16 18"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
  gift:'<path d="M4 12h16v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM3 8h18v4H3zM12 8v12M12 8S10.5 3.5 8 4.5 8.5 8 12 8zM12 8s1.5-4.5 4-3.500S15.5 8 12 8z"/>',
  tag:'<path d="M4 5v6.500L12.5 20l7-7L11 4.500H4.500z"/><circle cx="8.3" cy="8.8" r="1"/>',
  check:'<path d="m5 12.5 4.5 4.500L19 7.5"/>', lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.500c5 5.5 5 11.5 0 17-5-5.5-5-11.5 0-17z"/>',
  moon:'<path d="M20 14.500A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.500z"/>',
  sliders:'<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/>',
  phone:'<path d="M5 4h4l1.5 4.500L8.5 10a12 12 0 0 0 5.5 5.500l1.5-2L20 15v4a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1z"/>',
  receipt:'<path d="M6 3.500h12V20.500l-3-2-3 2-3-2-3 2zM9 8.500h6M9 12.500h6"/>',
  route:'<path d="M20.5 3.5 3.5 10.500l7 3 3 7z"/>', plus:'<path d="M12 5v14M5 12h14"/>',
  info:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.01"/>', out:'<path d="M14 4H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h8M10 12h10M17 8.500l3.5 3.5-3.5 3.5"/>',
  shield:'<path d="M12 3.5 5 6v5.500c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/>', hour:'<path d="M7 4h10M7 20h10M8 4c0 5 8 6 8 16M16 4c0 5-8 6-8 16"/>',
  sort:'<path d="M8 5v14M4.500 15.500 8 19l3.500-3.500M16 19V5M12.500 8.500 16 5l3.500 3.500"/>', up:'<path d="M12 19V5M6 11l6-6 6 6"/>', down:'<path d="M12 5v14M6 13l6 6 6-6"/>', grip:'<path d="M5 9h14M5 15h14"/>',
  del:'<path d="M9 5h10a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9l-6-7zM11.5 9.500l5 5M16.500 9.500l-5 5"/>', undo:'<path d="M8 5 4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11H8"/>', more:'<path stroke-width="3" d="M5 12v.01M12 12v.01M19 12v.01"/>', link:'<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700l-1.500 1.500M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700l1.500-1.500"/>',
  chart:'<path d="M4 20h16M6.5 16v-5M12 16V5M17.500 16V9"/>', people:'<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 19.500c.8-3.200 3.300-4.500 6.500-4.500s5.700 1.300 6.500 4.500M15.500 5.300a3.500 3.500 0 0 1 0 6.400M18 15.300c2 .6 3.100 2 3.500 4.200"/>', badge:'<rect x="4" y="5" width="16" height="15" rx="2.500"/><path d="M10 3h4v4h-4zM8.500 16.500c.5-1.500 1.800-2.200 3.500-2.200s3 .7 3.500 2.200"/><circle cx="12" cy="11.300" r="1.700"/>', edit:'<path d="M5 19l1-4L16 5l3 3L9 18zM14 7l3 3"/>',
  list:'<path d="M9 6h11M9 12h11M9 18h11M4.5 6v.01M4.5 12v.01M4.5 18v.01"/>', scan:'<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 12h10"/>',
};
const icon = (n, c='') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;

/* Card patterns: one motif per merchant, drawn in its tint colour */
const range = n => [...Array(n).keys()];
const PAT = {
  waves: () => range(9).map(i => `<path d="M-10 ${22+i*24}c40-22 60 22 100 0s60 22 100 0 60 22 100 0 60 22 100 0" fill="none" stroke="currentColor" stroke-width="7"/>`).join(''),
  arches: () => range(6).map(i => `<circle cx="262" cy="214" r="${28+i*30}" fill="none" stroke="currentColor" stroke-width="15"/>`).join(''),
  bars: () => [96,130,74,150,112,88,160,120,70,140,104].map((h,i) => `<rect x="${66+i*24}" y="${200-h}" width="${i%3==1?18:12}" height="${h}" rx="2" fill="currentColor"/>`).join(''),
  leaves: () => range(3).map(c => range(8).map(i => `<path d="M${170+c*62} ${20+i*30}q-26-4-30-30q28 2 30 24q2-22 30-24q-4 26-30 30z" fill="currentColor"/>`).join('')).join(''),
  flowers: () => [[250,60,46],[150,130,30],[300,160,36],[200,18,20],[214,176,22]].map(([x,y,r]) => range(5).map(k => `<ellipse cx="${x}" cy="${y-r*.62}" rx="${r*.34}" ry="${r*.56}" transform="rotate(${k*72} ${x} ${y})" fill="currentColor"/>`).join('')).join(''),
  diamonds: () => range(5).map(r => range(8).map(c => `<path d="M${40+c*44+(r%2)*22} ${10+r*44}l17 17-17 17-17-17z" fill="currentColor"/>`).join('')).join(''),
  circles: () => `<circle cx="150" cy="104" r="58" fill="none" stroke="currentColor" stroke-width="18"/><circle cx="276" cy="104" r="58" fill="none" stroke="currentColor" stroke-width="18"/><path d="M203 92q10-12 20 0" fill="none" stroke="currentColor" stroke-width="16"/>`,
  lanes: () => range(5).map(i => `<rect x="${120+i*17}" y="${20+i*17}" width="${320-i*34}" height="${160-i*34}" rx="${80-i*17}" fill="none" stroke="currentColor" stroke-width="8"/>`).join(''),
};
const pattern = x => { const m=typeof x==='string'?M(x):x; if(m&&!m.pat) return m.art?`<img class="pat art" src="${m.art}" alt=""><span class="veil"></span>`:''; return patternSVG(m?m.pat:x); };
const patternSVG = id => `<svg class="pat" viewBox="0 0 324 200" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">${PAT[id]()}</svg>`;

/* Merchant marks, 24 by 24, solid */
const MARK = {
  waves:'<path d="M3 8c3-3 6 3 9 0s6 3 9 0M3 13c3-3 6 3 9 0s6 3 9 0M3 18c3-3 6 3 9 0s6 3 9 0" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  arches:'<path fill-rule="evenodd" d="M2 21v-8a10 10 0 0 1 20 0v8zM7 21v-6.500c0-3.500 5-4 5-7.500 3 2 5 4.500 5 7.500V21z" fill="currentColor"/>',
  bars:'<path d="M3 5h4v14H3zM9 3h3v16H9zM14.2 6.600l3.7-1.2 4 12.8-3.7 1.200zM2 21h20v1.500H2z" fill="currentColor"/>',
  leaves:'<path d="M12 11q-7-5-10 1 6-2 10-1zm0 0q-3-8-8-7 5 2 8 7zm0 0q3-8 8-7-5 2-8 7zm0 0q7-5 10 1-6-2-10-1zm-1.3 0h2.600l1 12h-4.600z" fill="currentColor"/>',
  flowers:range(5).map(k=>`<ellipse cx="12" cy="6" rx="3.3" ry="5" transform="rotate(${k*72} 12 12)" fill="currentColor"/>`).join(''),
  diamonds:'<path d="M12 1.5 17 6.500l-5 5-5-5zM6 8l5 5-5 5-5-5zM18 8l5 5-5 5-5-5zM12 14l5 4.5-5 4.5-5-4.500z" fill="currentColor"/>',
  circles:'<circle cx="6" cy="13" r="4.3" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="18" cy="13" r="4.3" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M10 12q2-2 4 0" fill="none" stroke="currentColor" stroke-width="2.4"/>',
  lanes:'<path d="M2 20 9 4h4L6 20zM10 20l7-16h5l-7 16z" fill="currentColor"/>',
};

const vars = m => `--mb:${m.bg};--mf:${m.fg};--mt:${m.tint};--mw:'${m.font}','Readex Pro';--mz:${m.size};--ms:${m.shape}`;
const mark = (m, sz=48) => `<span class="mark" style="${vars(m)};--sz:${sz}px">${m.logo?`<img src="${m.logo}" alt="">`:m.sign||m.pat?`<svg viewBox="0 0 24 24" aria-hidden="true">${m.sign||MARK[m.pat]}</svg>`:`<b style="font-size:${Math.round(sz*.44)}px">${[...T(m.name).replace(/&#\d+;/g,'')][0]||''}</b>`}</span>`;

/* Real, scannable QR codes */
function qrCells(text){ const q = qrcode(0,'M'); q.addData(text); q.make(); const n=q.getModuleCount(), out=[]; for(let y=0;y<n;y++)for(let x=0;x<n;x++) if(q.isDark(y,x)) out.push([x,y]); return {n,out}; }
function qrSVG(text){ const {n,out}=qrCells(text); return `<svg viewBox="-2 -2 ${n+4} ${n+4}" shape-rendering="crispEdges" role="img" aria-label="${L('رمز QR لعضويتك','Your membership QR code')}"><rect x="-2" y="-2" width="${n+4}" height="${n+4}" fill="#fff"/><path fill="#0B1020" d="${out.map(([x,y])=>`M${x} ${y}h1v1h-1z`).join('')}"/></svg>`; }

/* Landing picture: one QR code whose cells take the colours of the merchants */
function mosaic(){
  const {n,out}=qrCells('AUTO TECH LOYALTY / ONE CODE'); 
  const seed=[['arches',.18,.16],['leaves',.52,.1],['lanes',.86,.2],['bars',.3,.46],['flowers',.66,.42],['circles',.92,.6],['diamonds',.14,.84],['waves',.5,.8]];
  const col={arches:'#F4B63C',leaves:'#2FA36F',lanes:'#FF6B45',bars:'#D9D2F8',flowers:'#F5BDC9',circles:'#BDE1F3',diamonds:'#FBEBCB',waves:'#B4374A'};
  const g={}; seed.forEach(s=>g[s[0]]='');
  out.forEach(([x,y])=>{ let b=9,w; for(const [id,a,c] of seed){ const d=Math.hypot(x/n-a,y/n-c); if(d<b){b=d;w=id;} } g[w]+=`<rect x="${x+.05}" y="${y+.05}" width=".9" height=".9" rx=".14"/>`; });
  return `<svg class="mosaic" viewBox="0 0 ${n} ${n}" role="img" aria-label="${L('رمز واحد بألوان كل المتاجر','One code in the colours of every store')}">${seed.map(([id],i)=>`<g fill="${col[id]}" style="--k:${i}">${g[id]}</g>`).join('')}</svg>`;
}

/* Pixel pictures for empty states: . empty, b soft, a ink, c blue */
const PIX = {
  wallet:['.........','.bbbbbbb.','.bbbbbbb.','aaaaaaaaa','a.......a','a.....cca','a.......a','aaaaaaaaa'],
  bell:['....a....','...aaa...','..a...a..','..a...a..','..a...a..','.a.....a.','aaaaaaaaa','....c....'],
  pin:['..aaaaa..','.a.....a.','.a.ccc.a.','.a.ccc.a.','..a...a..','...a.a...','....a....','.bbbbbbb.'],
  list:['aaaaaaaaa','a.......a','a.cc.bb.a','a.......a','a.bbbbb.a','a.......a','a.bbb...a','a.a.a.a.a'],
  search:['..aaaa...','.a....a..','a..bb..a.','a..bb..a.','.a....a..','..aaaa...','......cc.','.......cc'],
};
const px = k => `<div class="px" aria-hidden="true">${PIX[k].join('').split('').map(c=>`<i class="${c}"></i>`).join('')}</div>`;
